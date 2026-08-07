import { expect, type Page } from '@playwright/test';
import { BookingPage } from '../pages/BookingPage';
import { GscHomePage } from '../pages/GscHomePage';
import { ShowtimePage, type ShowtimeSelection } from '../pages/ShowtimePage';

export async function reachBookingStage(page: Page): Promise<{
  booking: BookingPage;
  selection: ShowtimeSelection;
}> {
  const home = new GscHomePage(page);
  await home.open();
  await home.verifyLoaded();
  const { bookingPage } = await home.selectFirstAvailableMovie();

  const showtimes = new ShowtimePage(bookingPage);
  await showtimes.verifyLoaded();
  await showtimes.selectFirstAvailableDate();
  const selection = await showtimes.selectFirstEnabledShowtime();
  await expect(bookingPage).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
  return { booking: new BookingPage(bookingPage), selection };
}
