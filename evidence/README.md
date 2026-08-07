# Execution evidence

Generated evidence is intentionally kept out of Git because Playwright videos and reports are large and change every run.

- Local headed runs write the HTML report to `playwright-report/` and failure screenshots/videos to `test-results/`.
- GitHub Actions uploads per-browser Playwright reports and diagnostics for 14 days.
- Newman uploads `test-results/newman-results.xml`.
- Appium uploads its server log and Android screenshot.

For the interview, run `npx playwright test --headed`, then open the report with `npx playwright show-report`. Download the corresponding GitHub Actions artifacts before sharing the submission externally.
