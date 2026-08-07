import { test, expect } from '@playwright/test';
import { GscHomePage } from '../pages/GscHomePage';

test('browse Now Showing and open the first bookable movie', async ({ page }) => {
  const home = new GscHomePage(page);
  await home.open();
  await home.verifyLoaded();
  await home.firstAvailableMovie();
  const { bookingPage } = await home.selectFirstAvailableMovie();

  await expect(bookingPage).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
  await expect(bookingPage.locator('body')).not.toBeEmpty();
});
