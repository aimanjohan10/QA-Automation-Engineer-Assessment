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
  private selectedCinemaPanel: Locator | null = null;
  private selectedCinema = '';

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
    const enabledDates = this.page.locator('button.date-option-container:not(:disabled)');
    await expect(enabledDates.first()).toBeVisible();
    const date = normalize(await enabledDates.first().innerText());
    await enabledDates.first().click();
    await expect(enabledDates.first()).toHaveClass(/active/);
    return date;
  }

  async selectFirstCinemaWithShowtime(): Promise<string> {
    const panels = this.page.locator('mat-expansion-panel').filter({ has: this.showtimes });
    await expect(panels.first(), 'At least one cinema/location should contain a showtime').toBeVisible();

    for (let index = 0; index < await panels.count(); index += 1) {
      const panel = panels.nth(index);
      const candidates = panel.locator('.showtime-option-container[role="button"]');
      if (!(await panel.isVisible()) || await candidates.count() === 0) continue;

      const header = panel.locator('mat-expansion-panel-header').first();
      if (await header.getAttribute('aria-expanded') === 'false') await header.click();
      await expect(header).toHaveAttribute('aria-expanded', 'true');
      const cinema = normalize(await header.innerText());
      if (!cinema || !/\p{L}/u.test(cinema)) throw new Error('Cinema/location heading could not be captured.');

      this.selectedCinemaPanel = panel;
      this.selectedCinema = cinema;
      return cinema;
    }
    throw new Error('No visible cinema/location with an enabled showtime was found.');
  }

  async firstEnabledShowtime(): Promise<Locator> {
    if (!this.selectedCinemaPanel) await this.selectFirstCinemaWithShowtime();
    const candidates = this.selectedCinemaPanel!.locator('.showtime-option-container[role="button"]');
    await expect(candidates.first(), 'An enabled showtime should exist').toBeVisible();

    for (let index = 0; index < await candidates.count(); index += 1) {
      const candidate = candidates.nth(index);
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
    const showtimeText = normalize(await showtime.innerText());
    const movie = normalize((await this.page.locator('h1, h2').filter({ hasNotText: /showtime/i }).first().textContent()) ?? '');
    const activeDate = this.page.locator('button.date-option-container.active');

    await expect(activeDate).toBeVisible();
    await expect(this.selectedCinemaPanel!).toContainText(this.selectedCinema);
    await expect(showtime).toContainText(/\d{1,2}:\d{2}\s*(?:AM|PM)/i);
    await expect(this.page.locator('body')).toContainText(movie);

    const date = normalize(await activeDate.innerText());
    await showtime.click();
    await this.page.waitForURL(/\/(login|ticket|seat|booking|checkout|showtime)/i, { timeout: 30_000 });
    return { cinema: this.selectedCinema, date, movie, showtime: showtimeText };
  }
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
