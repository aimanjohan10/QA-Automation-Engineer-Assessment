const assert = require('node:assert/strict');
const path = require('node:path');
const { remote } = require('webdriverio');

async function run() {
  const driver = await remote({
    hostname: process.env.APPIUM_HOST || '127.0.0.1',
    port: Number(process.env.APPIUM_PORT || 4723),
    path: '/',
    logLevel: 'info',
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:appPackage': 'com.android.settings',
      'appium:appActivity': '.Settings',
      'appium:noReset': true,
      'appium:newCommandTimeout': 120,
    },
  });

  try {
    assert.equal(await driver.getCurrentPackage(), 'com.android.settings');
    const settingsList = await driver.$('android=new UiSelector().scrollable(true)');
    await settingsList.waitForDisplayed({ timeout: 15_000 });
    const network = await driver.$('android=new UiSelector().textMatches("Network.*|Connections")');
    await network.waitForDisplayed({ timeout: 15_000 });
    await network.click();
    assert.match(await driver.getPageSource(), /Network|Internet|Connections/i);
    await driver.saveScreenshot(path.resolve('test-results/appium-android-settings.png'));
    console.log('PASS: Android Settings opened and navigation was verified.');
  } finally {
    await driver.deleteSession();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
