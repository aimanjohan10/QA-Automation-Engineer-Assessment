import { test, expect } from '@playwright/test';
import { reachBookingStage } from '../utils/booking-helper';

test('cannot continue without selecting a ticket or seat', async ({ page }) => {
  const { booking } = await reachBookingStage(page);
  test.skip(booking.isGuestLoginGate(), 'GSC currently requires login before the ticket/seat validation stage.');

  const urlBefore = booking.page.url();
  if (await booking.continueButton.isDisabled()) {
    await expect(booking.continueButton).toBeDisabled();
    return;
  }

  await booking.continueButton.click();
  const validation = booking.page.getByText(/select.*(ticket|seat)|ticket.*required|seat.*required/i);
  await expect.poll(async () => (await validation.isVisible()) || booking.page.url() === urlBefore).toBeTruthy();
});
