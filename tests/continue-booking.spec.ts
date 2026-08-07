import { test, expect } from '@playwright/test';
import { reachBookingStage } from '../utils/booking-helper';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test('select one seat and continue no further than review or checkout', async ({ page }) => {
  const { booking, selection } = await reachBookingStage(page);
  test.skip(booking.isGuestLoginGate(), 'Set GSC_MOBILE and GSC_PASSWORD to continue beyond the GSC login gate.');

  await booking.selectOneTicketIfRequired();
  const seat = await booking.selectOneAvailableSeat();
  test.skip(!seat, 'The current auditorium does not expose a reliable available-seat DOM selector.');

  await expect(booking.page.locator('body')).toContainText(seat!);
  expect(await booking.totalAmount()).toBeGreaterThan(0);
  await booking.verifySelectionSummary([
    selection.movie,
    selection.cinema,
    selection.date,
    selection.showtime,
  ]);
  await booking.continueToReview();
  await expect(booking.page).toHaveURL(/review|checkout|login/i);
});
