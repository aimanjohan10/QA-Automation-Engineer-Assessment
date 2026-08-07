import { expect, type Locator, type Page } from '@playwright/test';

export interface ShowtimeSelection {
  cinema: string;
  date: string;
  movie: string;
  showtime: string;
}

export class ShowtimePage {
  readonly page: Page;
  readonly dates: Locator;
  readonly showtimes: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dates = page.locator('button.date-option-container');
    this.showtimes = page.locator('.showtime-option-container[role="button"]');
  }

  async verifyLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
    await expect(this.page.getByText(/select date/i).first()).toBeVisible();
  }

  async selectFirstAvailableDate(): Promise<string> {
    const enabledDates = this.dates.filter({ hasNot: this.page.locator('[disabled]') });
    await expect(enabledDates.first()).toBeVisible();
    const date = (await enabledDates.first().innerText()).replace(/\s+/g, ' ').trim();
    await enabledDates.first().click();
    await expect(enabledDates.first()).toHaveClass(/active/);
    return date;
  }

  async firstEnabledShowtime(): Promise<Locator> {
    await expect(this.showtimes.first(), 'An enabled showtime should exist').toBeVisible();
    for (let index = 0; index < await this.showtimes.count(); index += 1) {
      const candidate = this.showtimes.nth(index);
      const classes = (await candidate.getAttribute('class')) ?? '';
      const ariaDisabled = await candidate.getAttribute('aria-disabled');
      if (await candidate.isVisible() && ariaDisabled !== 'true' && !/disabled|sold-out/i.test(classes)) {
        return candidate;
      }
    }
    throw new Error('No visible, enabled showtime was found.');
  }

  async selectFirstEnabledShowtime(): Promise<ShowtimeSelection> {
    const showtime = await this.firstEnabledShowtime();
    const showtimeText = (await showtime.innerText()).replace(/\s+/g, ' ').trim();
    const section = showtime.locator('xpath=ancestor::app-cinema-showtimes[1]');
    const sectionText = await section.count() ? await section.innerText() : '';
    const cinema = sectionText.split('\n').map((value) => value.trim()).find(Boolean) ?? 'Selected cinema';
    const movie = (await this.page.locator('h1, h2').filter({ hasNotText: /showtime/i }).first().textContent())?.trim()
      ?? 'Selected movie';
    const activeDate = (await this.dates.filter({ has: this.page.locator('.active') }).first().innerText().catch(() => ''))
      || (await this.dates.filter({ hasText: /./ }).first().innerText());

    await showtime.click();
    await this.page.waitForURL(/\/(login|ticket|seat|booking|checkout|showtime)/i, { timeout: 30_000 });
    return { cinema, date: activeDate.replace(/\s+/g, ' ').trim(), movie, showtime: showtimeText };
  }
}
