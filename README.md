# GSC Playwright automation

Four independent end-to-end scenarios cover browsing movies, selecting a dynamic date/cinema/showtime, continuing a booking with one seat, and negative validation. Tests use the public guest journey and never click a confirmation or payment action.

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

# Run all GSC tests explicitly headed
npm run test:gsc:headed

# Run one test file
npx playwright test tests/browse-select.spec.ts --headed

# Run one test by its title
npx playwright test -g "select a dynamic date" --headed

# Open the latest HTML report
npx playwright show-report
```

Reports are written to `playwright-report/`. Screenshots and videos are retained under `test-results/` for interview evidence and failure diagnosis; traces are retained when a test fails.

## Safety and live-site behavior

- `workers: 1` prevents parallel temporary seat holds.
- Each test starts from `https://www.gsc.com.my` and dynamically chooses the first visible enabled option.
- Exactly one seat is selected when the live seat map exposes a reliable available-seat selector.
- The suite stops at review, login, or checkout and never confirms or pays.
- As of the last DOM inspection, GSC redirects guests to `/login` immediately after showtime selection. Seat and negative-validation tests therefore report a descriptive skip at that boundary. They will exercise later stages automatically if GSC restores a guest path and compatible DOM controls are present.

Because movie inventory and the booking UI are third-party live data, a run requires internet access and at least one bookable movie/showtime.

## Expected current result

The browse and showtime scenarios should pass. If GSC continues to require authentication immediately after selecting a showtime, the seat-selection and negative-validation scenarios produce descriptive skips. This is an external guest-journey restriction, not a false pass, and no credentials or purchase action are attempted.

## React test dashboard

Build and start the optional local dashboard:

```powershell
npm run dashboard
```

Open `http://127.0.0.1:4173`. The dashboard lists all four scenarios and can launch one individual test in a visible Chromium window. It displays the current status and recent Playwright output. Only the predefined test files are accepted, and a second run is blocked while a test is active.
