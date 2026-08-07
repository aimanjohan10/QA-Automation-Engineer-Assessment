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

  async firstAvailableMovie(): Promise<{ buyNow: Locator; title: string }> {
    await this.nowShowingTab.scrollIntoViewIfNeeded();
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
      if (!(await image.isVisible())) continue;
      // The card's enabled link is revealed by a continuously moving carousel overlay.
      if (!(await link.isEnabled())) continue;

      const title = (await image.getAttribute('alt'))?.replace(/\s*(movie poster.*|—.*)$/i, '').trim()
        || (await card.innerText()).replace(/buy now|view more/gi, '').trim().split('\n')[0]
        || 'Selected movie';
      return { buyNow: link, title };
    }

    throw new Error('No visible, enabled Buy Now link was found in Now Showing.');
  }

  async selectFirstAvailableMovie(): Promise<string> {
    const { buyNow, title } = await this.firstAvailableMovie();
    // GSC opens Buy Now in a new tab. Keep the test in one page while still exercising the click.
    await buyNow.evaluate((element) => element.removeAttribute('target'));
    await Promise.all([
      this.page.waitForURL(/epaymentwebapp\.gsc\.com\.my/, { timeout: 30_000 }),
      buyNow.dispatchEvent('click'),
    ]);
    return title;
  }
}
