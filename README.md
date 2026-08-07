# GSC Playwright automation

Four independent end-to-end scenarios cover browsing movies, selecting a dynamic date/cinema/showtime, continuing a booking with one seat, and negative validation. Tests use the public guest journey and never click a confirmation or payment action.

## Coverage

| Layer | Tooling | Implementation |
| --- | --- | --- |
| Web | Playwright + TypeScript | GSC page objects and four scenarios |
| Cross-browser | Chromium, Firefox, WebKit | Three serial Playwright projects |
| API | Postman + Newman | Five local API requests with positive, contract, and negative assertions |
| Performance | k6 | Thresholded health and movie-list load scenario |
| Mobile | Appium + UiAutomator2 | Native Android Settings navigation smoke test |
| CI/CD | GitHub Actions | Browser matrix, API, k6, dashboard, and Android emulator jobs |

## Run

```powershell
npm install
npx playwright install chromium
npx playwright test --headed
```

Local runs are headed by default so Chromium is visibly open. The explicit `--headed` command above is the command to demonstrate during the interview. In CI, the configuration uses headless mode automatically.

Other useful commands:

```powershell
# Run all GSC tests
npm run test:gsc

# Run the complete Chromium, Firefox, and WebKit matrix
npm run test:cross-browser

# Run all GSC tests explicitly headed
npm run test:gsc:headed

# Run one test file
npx playwright test tests/browse-select.spec.ts --headed

# Run one test by its title
npx playwright test -g "select a dynamic date" --headed

# Open the latest HTML report
npx playwright show-report
```

Reports are written to `playwright-report/`. Failure screenshots, videos, and traces are retained under `test-results/`; GitHub Actions uploads them as downloadable evidence.
The GitHub Actions browser matrix is serialized to prevent concurrent live booking journeys. CI retries one failed live-site test once.

## Safety and live-site behavior

- `workers: 1` prevents parallel temporary seat holds.
- Each test starts from `https://www.gsc.com.my` and dynamically chooses the first visible enabled option.
- Exactly one seat is selected when the live seat map exposes a reliable available-seat selector.
- The suite stops at review, login, or checkout and never confirms or pays.
- As of the last DOM inspection, GSC redirects guests to `/login` immediately after showtime selection. Seat and negative-validation tests therefore report a descriptive skip at that boundary. They will exercise later stages automatically if GSC restores a guest path and compatible DOM controls are present.

Because movie inventory and the booking UI are third-party live data, a run requires internet access and at least one bookable movie/showtime.

## API tests with Postman

The collection targets a deterministic local Express API. The Newman runner starts and stops that API automatically:

```powershell
npm run test:api
```

The collection and environment can also be imported from `postman/` into the Postman desktop application. Newman writes JUnit evidence to `test-results/newman-results.xml`.

## Performance tests with k6

Install [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/), then use two terminals:

```powershell
# Terminal 1
npm run api:start

# Terminal 2
npm run test:load
```

The defaults run 5 virtual users for 15 seconds. Override them with `VUS`, `DURATION`, and `BASE_URL`. Thresholds require under 1% failed requests, p95 below 500 ms, and over 99% successful checks.

## Android mobile test with Appium

Prerequisites are Java, Android SDK/platform tools, and a running Android emulator or connected device with USB debugging enabled.

```powershell
# One-time driver installation
npm run appium:install-driver

# Confirm UiAutomator2 is installed
npm run check:appium

# Terminal 1: start Appium
npm run appium:start

# Terminal 2: run the native Settings test
npm run test:appium
```

The test launches `com.android.settings`, validates the current Android package, navigates into Network/Connections, asserts the page source, saves `test-results/appium-android-settings.png`, and closes the session.

## CI/CD

`.github/workflows/qa.yml` runs on pushes, pull requests, and manual dispatch. It includes:

- independent Chromium, Firefox, and WebKit jobs;
- Newman API contract tests with JUnit evidence;
- a k6 threshold job;
- the React dashboard production build;
- an Android emulator with Appium and UiAutomator2;
- uploaded Playwright, Newman, and Appium artifacts.

## Dependency audit note

`npm audit` currently reports transitive advisories under Newman/Postman runtime packages and the Appium UiAutomator2 extension. npm's proposed complete fix force-downgrades Newman to the breaking `2.1.2` release, so this project deliberately does not apply `npm audit fix --force`. Keep Newman and the Appium driver updated, process only trusted local collections, and review upstream releases before submission.

## Expected current result

The browse and showtime scenarios do not require authentication. To exercise the ticket/seat and negative-validation stages, supply a dedicated sample account through environment variables:

```powershell
$env:GSC_MOBILE="your Malaysian mobile number without +60"
$env:GSC_PASSWORD="your sample-account password"
npx playwright test tests/continue-booking.spec.ts tests/booking-validation.spec.ts --headed --project=desktop-chromium
```

Credentials are never stored in the repository. Credential-bearing tests disable screenshots, video, and traces to prevent values appearing in artifacts. Without both variables, those scenarios report a descriptive skip at login. With the sample account, negative validation verifies that the browser remains at ticket/seat selection when no valid selection or Continue control exists. Continuation still reports a descriptive skip when the current auditorium does not expose a reliable available-seat selector. No purchase or payment action is attempted.

## React test dashboard

Build and start the optional local dashboard:

```powershell
npm run dashboard
```

Open `http://127.0.0.1:4173`. The dashboard lists all four scenarios and can launch one individual test in a visible Chromium window. It displays the current status and recent Playwright output. Only the predefined test files are accepted, and a second run is blocked while a test is active.
