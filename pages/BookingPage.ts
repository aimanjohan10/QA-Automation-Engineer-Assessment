import { expect, type Locator, type Page } from '@playwright/test';

export class BookingPage {
  readonly page: Page;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.continueButton = page.getByRole('button', { name: /continue|next|proceed|review|checkout/i }).last();
  }

  isGuestLoginGate(): boolean {
    return /\/login(?:[/?#]|$)/i.test(this.page.url());
  }

  async selectOneTicketIfRequired(): Promise<void> {
    const addTicket = this.page.getByRole('button', { name: /add|increase|plus|\+/i }).filter({ visible: true }).first();
    if (await addTicket.count() && await addTicket.isVisible()) await addTicket.click();
  }

  async selectOneAvailableSeat(): Promise<string | null> {
    const seats = this.page.locator(
      '[data-seat-status="available"], [data-status="available"], button.seat:not([disabled]), .seat.available',
    );
    for (let index = 0; index < await seats.count(); index += 1) {
      const seat = seats.nth(index);
      if (!(await seat.isVisible()) || !(await seat.isEnabled())) continue;
      const label = await seat.getAttribute('aria-label')
        || await seat.getAttribute('data-seat-number')
        || (await seat.textContent())?.trim()
        || `seat-${index + 1}`;
      await seat.click();
      return label;
    }
    return null;
  }

  async totalAmount(): Promise<number> {
    const total = this.page.getByText(/total/i).locator('xpath=following::*[contains(normalize-space(.), "RM")][1]')
      .or(this.page.getByText(/RM\s*\d+(?:\.\d{2})?/i).last());
    const text = await total.textContent();
    return Number(text?.match(/RM\s*([\d,.]+)/i)?.[1].replace(/,/g, '') ?? 0);
  }

  async verifySelectionSummary(expected: string[]): Promise<void> {
    const body = this.page.locator('body');
    await expect(body).toContainText(new RegExp(expected.filter(Boolean).map(escapeRegExp).join('|'), 'i'));
  }

  async continueToReview(): Promise<void> {
    await expect(this.continueButton).toBeEnabled();
    await this.continueButton.click();
    await expect(this.page.locator('body')).toContainText(/review|checkout|log in|sign in/i);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
