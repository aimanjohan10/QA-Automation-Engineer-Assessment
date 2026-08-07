import { expect, type Locator, type Page } from '@playwright/test';

export class GscHomePage {
  readonly page: Page;
  readonly nowShowingTab: Locator;
  readonly nowShowingPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nowShowingTab = page.getByRole('tab', { name: /now showing/i });
    this.nowShowingPanel = page.getByRole('tabpanel', { name: /now showing/i });
  }

  async open(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(this.page).toHaveTitle(/golden screen cinemas|gsc/i);
  }

  async verifyLoaded(): Promise<void> {
    await expect(this.nowShowingTab).toBeVisible();
    await expect(this.nowShowingTab).toHaveAttribute('aria-selected', 'true');
  }

  async firstAvailableMovie(): Promise<{ buyNow: Locator; card: Locator; title: string }> {
    await this.nowShowingTab.scrollIntoViewIfNeeded();
    await this.page.evaluate(() => {
      document.querySelectorAll<HTMLElement>('.swiper').forEach((element) => {
        const swiper = (element as HTMLElement & {
          swiper?: { autoplay?: { stop: () => void } };
        }).swiper;
        swiper?.autoplay?.stop();
      });
    });
    const links = this.nowShowingPanel.locator(
      'a[href*="epaymentwebapp.gsc.com.my"][href*="showtime"]',
    ).filter({ hasText: /buy now/i });

    await expect.poll(() => links.count(), {
      message: 'At least one bookable movie should be displayed',
    }).toBeGreaterThan(0);

    for (let index = 0; index < await links.count(); index += 1) {
      const link = links.nth(index);
      const card = link.locator('xpath=ancestor::*[contains(@class, "swiper-slide")][1]');
      const image = card.locator('img[alt]').first();
      const fullyInViewport = await image.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= window.innerWidth;
      });
      if (!(await image.isVisible()) || !fullyInViewport) continue;
      // The card's enabled link is revealed by a continuously moving carousel overlay.
      if (!(await link.isEnabled())) continue;

      const title = (await image.getAttribute('alt'))?.replace(/\s*(movie poster.*|—.*)$/i, '').trim()
        || (await card.innerText()).replace(/buy now|view more/gi, '').trim().split('\n')[0]
        || 'Selected movie';
      return { buyNow: link, card, title };
    }

    throw new Error('No visible, enabled Buy Now link was found in Now Showing.');
  }

  async selectFirstAvailableMovie(): Promise<{ bookingPage: Page; title: string }> {
    const { buyNow, card, title } = await this.firstAvailableMovie();
    await expect(async () => {
      await card.hover();
      await expect(buyNow).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });

    if (await buyNow.getAttribute('target') === '_blank') {
      const [bookingPage] = await Promise.all([
        this.page.context().waitForEvent('page'),
        buyNow.click(),
      ]);
      await bookingPage.waitForLoadState('domcontentloaded');
      await expect(bookingPage).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
      return { bookingPage, title };
    }

    await Promise.all([
      this.page.waitForURL(/epaymentwebapp\.gsc\.com\.my/, { timeout: 30_000 }),
      buyNow.click(),
    ]);
    return { bookingPage: this.page, title };
  }
}
