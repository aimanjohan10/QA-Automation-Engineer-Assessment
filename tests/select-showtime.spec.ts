import { test, expect } from '@playwright/test';
import { GscHomePage } from '../pages/GscHomePage';
import { ShowtimePage } from '../pages/ShowtimePage';

test('select a dynamic date, cinema and enabled showtime', async ({ page }) => {
  const home = new GscHomePage(page);
  await home.open();
  const { bookingPage, title: movie } = await home.selectFirstAvailableMovie();

  const showtimes = new ShowtimePage(bookingPage);
  await showtimes.verifyLoaded();
  await showtimes.selectFirstAvailableDate();
  await expect(await showtimes.firstEnabledShowtime()).toBeVisible();
  const selection = await showtimes.selectFirstEnabledShowtime();

  await expect(bookingPage).toHaveURL(/\/(login|ticket|seat|booking|checkout)/i);
  expect(movie, 'Selected movie title should be captured').not.toBe('Selected movie');
  expect(selection.date, 'Selected date should be captured').toMatch(/\w+\s+\d{1,2}\s+\w+/);
  expect(selection.showtime, 'Selected showtime should include a valid time').toMatch(/\d{1,2}:\d{2}\s*(?:AM|PM)/i);
  expect(selection.cinema, 'Selected cinema/location should be captured').toBeTruthy();
});
