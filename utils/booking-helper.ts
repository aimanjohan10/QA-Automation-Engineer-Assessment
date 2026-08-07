import { expect, type Page } from '@playwright/test';
import { BookingPage } from '../pages/BookingPage';
import { GscHomePage } from '../pages/GscHomePage';
import { LoginPage } from '../pages/LoginPage';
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
  let selection = await showtimes.selectFirstEnabledShowtime();
  await expect(bookingPage).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
  const booking = new BookingPage(bookingPage);
  if (booking.isGuestLoginGate() && process.env.GSC_MOBILE && process.env.GSC_PASSWORD) {
    await new LoginPage(bookingPage).loginFromEnvironment();
    await bookingPage.goBack({ waitUntil: 'domcontentloaded' });
    await bookingPage.reload({ waitUntil: 'domcontentloaded' });
    const authenticatedShowtimes = new ShowtimePage(bookingPage);
    await authenticatedShowtimes.verifyLoaded();
    await authenticatedShowtimes.selectFirstAvailableDate();
    selection = await authenticatedShowtimes.selectFirstEnabledShowtime();
  }
  return { booking: new BookingPage(bookingPage), selection };
}
