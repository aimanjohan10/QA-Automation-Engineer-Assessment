import { test, expect } from '@playwright/test';
import { reachBookingStage } from '../utils/booking-helper';

test('select one seat and continue no further than review or checkout', async ({ page }) => {
  const { booking, selection } = await reachBookingStage(page);
  test.skip(booking.isGuestLoginGate(), 'GSC currently requires login after showtime selection; guest seat selection is unavailable.');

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
