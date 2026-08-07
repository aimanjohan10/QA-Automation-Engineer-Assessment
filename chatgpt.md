# ChatGPT workflow instructions

## Objective

Maintain a safe Playwright TypeScript suite for the public GSC guest-booking journey. Tests may browse and select one ticket/seat but must stop before confirmation or payment.

## Working rules

1. Use `@playwright/test` with TypeScript page objects in `pages/` and shared journey code in `utils/`.
2. Keep `workers: 1`; never parallelise booking tests because a selected seat may create a temporary hold.
3. Select the first visible and enabled live movie, date, cinema, and showtime. Do not hard-code inventory that can expire.
4. Prefer accessible roles, labels, URLs, and stable application classes. Never use generated Angular `_ngcontent-*` attributes.
5. Use Playwright auto-waiting, web-first assertions, and navigation waits. Do not add arbitrary `waitForTimeout` calls.
6. Use the guest journey by default. Authenticated ticket/seat coverage may use a dedicated sample account only through `GSC_MOBILE` and `GSC_PASSWORD`; never add or store credentials, personal data, or payment data.
7. Select no more than one seat. Never click a confirmation, purchase, or payment button.
8. When GSC redirects to login and authentication environment variables are absent, use a descriptive runtime skip rather than a false pass.
9. Preserve screenshots, video, the HTML report, and failure traces as execution evidence.
10. Verify changes with `npx playwright test --list` and an appropriate headed run before delivery.
11. Keep Postman and k6 deterministic by targeting the local `qa-api` service; do not performance-test the public GSC production site.
12. Mobile tests may use only the Android system Settings application unless an explicitly authorised test APK is supplied.
13. Keep the GitHub Actions jobs independently runnable so one testing layer does not hide results from another.

## Interview demonstration

Run:

```powershell
npx playwright test --headed
```

Then open the report with:

```powershell
npx playwright show-report
```
