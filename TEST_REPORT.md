# Horizon verification · 25 December 2026

The uploaded v2 baseline passed 84 tests. Eleven additional checks cover invoice history, authorisation, comparisons, intent routing and Marathi fallback.

| Check | Result |
|---|---|
| Clean install | npm ci with the supplied lockfile on Linux, Node.js 24.24.0 |
| Unit and integration tests | 95 passed across five files |
| Static checks | TypeScript passed |
| Production build | Next.js production build passed |
| Mobile owner | 360 × 820, English and Hindi, invoice proof, monthly cash, sales stress and preview |
| Lender | 1300 × 880, restricted answer, access request, reply, proposal and acceptance |
| Invoice history | First failed check, September to October on one invoice, owner withdrawal with evidence open |
| Privacy | The open invoice closes on refresh, the lender loses the assessment and the restricted question is refused |

## Browser reproduction

Use an isolated copy with an empty workflow. Start the production server on loopback port 3000. In a second terminal in the same copy, run these Linux shell commands. This changes the sample workflow and regenerates screenshots.

```bash
npm install --no-save --package-lock=false playwright-core@1.66.1 @sparticuz/chromium@158.0.1
export HORIZON_TEST_COPY=yes
node docs/smoke.mjs
```

The bundled Chromium distribution targets Linux. On Windows, use WSL for browser automation. Normal local operation does not need browser testing dependencies. The verification run installed those packages outside the app and ran the same script from that directory.

The browser walkthrough uses the local answer path. No real lender, external provider, live deployment, Windows runtime, translation review or production security audit was tested. Withdrawal changes future access. It cannot erase information already observed.
