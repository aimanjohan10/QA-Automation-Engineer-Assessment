# AI implementation notes

- Kept the existing repository and preserved pre-existing deletions under `app/` and `tests/`.
- Used page objects for homepage, showtime, and booking responsibilities; the helper only composes the independent journey.
- Preferred accessible roles and live stable GSC classes over generated Angular attributes.
- Dynamic selection deliberately avoids a hard-coded cinema, movie, date, or session.
- Runtime skips document genuine external preconditions: the current login gate and seat maps without reliable available-seat DOM hooks.
- No account credentials, purchase confirmation, payment details, or payment button interactions are present.
- AI helped inspect the live accessibility/DOM structure, propose page-object boundaries, generate the initial TypeScript implementation, and interpret Playwright traces. All generated code was compiled and exercised against the live site; selectors and assertions were revised from actual run evidence.
- AI also scaffolded the deterministic QA API, Postman collection, k6 thresholds, Appium Android smoke test, cross-browser projects, and GitHub Actions matrix. Postman and k6 were executed locally; Appium driver installation was verified, while device execution still requires an emulator or connected Android device.
- Authenticated GSC coverage reads a dedicated sample account only from runtime environment variables. Credential-bearing tests disable traces and media artifacts to avoid leaking authentication data.
