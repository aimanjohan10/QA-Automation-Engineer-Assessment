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
  await home.selectFirstAvailableMovie();

  const showtimes = new ShowtimePage(page);
  await showtimes.verifyLoaded();
  await showtimes.selectFirstAvailableDate();
  const selection = await showtimes.selectFirstEnabledShowtime();
  await expect(page).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
  return { booking: new BookingPage(page), selection };
}
