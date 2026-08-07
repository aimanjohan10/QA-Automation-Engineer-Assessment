import { test, expect } from '@playwright/test';
import { GscHomePage } from '../pages/GscHomePage';

test('browse Now Showing and open the first bookable movie', async ({ page }) => {
  const home = new GscHomePage(page);
  await home.open();
  await home.verifyLoaded();
  await home.firstAvailableMovie();
  await home.selectFirstAvailableMovie();

  await expect(page).toHaveURL(/epaymentwebapp\.gsc\.com\.my/);
  await expect(page.locator('body')).not.toBeEmpty();
});
