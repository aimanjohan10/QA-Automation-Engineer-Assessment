import { test, expect } from '@playwright/test';
import { reachBookingStage } from '../utils/booking-helper';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test('cannot continue without selecting a ticket or seat', async ({ page }) => {
  const { booking } = await reachBookingStage(page);
  test.skip(booking.isGuestLoginGate(), 'Set GSC_MOBILE and GSC_PASSWORD to reach ticket/seat validation.');

  const urlBefore = booking.page.url();
  if (await booking.continueButton.count() === 0) {
    await expect(booking.page).toHaveURL(/\/(ticket|seat)-selection/i);
    await expect(booking.page).toHaveURL(urlBefore);
    return;
  }
  if (await booking.continueButton.isDisabled()) {
    await expect(booking.continueButton).toBeDisabled();
    return;
  }

  await booking.continueButton.click();
  const validation = booking.page.getByText(/select.*(ticket|seat)|ticket.*required|seat.*required/i);
  await expect.poll(async () => (await validation.isVisible()) || booking.page.url() === urlBefore).toBeTruthy();
});
