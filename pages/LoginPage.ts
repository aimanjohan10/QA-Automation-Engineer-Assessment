import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(readonly page: Page) {}

  async loginFromEnvironment(): Promise<void> {
    const mobile = process.env.GSC_MOBILE?.replace(/\D/g, '').replace(/^60/, '').replace(/^0/, '');
    const password = process.env.GSC_PASSWORD;
    if (!mobile || !password) {
      throw new Error('Set GSC_MOBILE and GSC_PASSWORD to run authenticated booking stages.');
    }

    const phoneInput = this.page.locator('#phoneNo');
    const passwordInput = this.page.locator('#password');
    await expect(phoneInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await phoneInput.fill(mobile);
    await passwordInput.fill(password);

    try {
      const signInResponsePromise = this.page.waitForResponse((response) =>
        response.url().endsWith('/api/SignIn') && response.request().method() === 'POST',
      );
      const profileResponsePromise = this.page.waitForResponse((response) =>
        response.url().endsWith('/api/GetMemberProfile'),
      );
      await this.page.getByRole('button', { name: /^login$/i }).click();
      const signInResponse = await signInResponsePromise;
      const payload = await signInResponse.json() as { Data?: { Token?: string } };
      if (!signInResponse.ok() || !payload.Data?.Token) throw new Error('GSC rejected the sample account login.');
      await profileResponsePromise;
      const acknowledgement = this.page.getByRole('button', { name: /i got it/i });
      await expect(acknowledgement).toBeVisible();
      await acknowledgement.click();
      await expect(acknowledgement).toBeHidden();
    } catch (error) {
      // Do not leave credentials visible in a failure screenshot or interactive browser.
      await phoneInput.fill('').catch(() => undefined);
      await passwordInput.fill('').catch(() => undefined);
      throw error;
    }

    if (await passwordInput.isVisible().catch(() => false)) await passwordInput.fill('');
  }
}
