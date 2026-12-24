# Horizon UI verification

The Linux test environment used Node.js 24.24.0. No provider credentials were used.

| Check | Result |
|---|---|
| TypeScript check | Passed |
| Vitest | 67 tests across three files passed |
| Next.js production build | Passed |
| Chromium owner at 360 × 820 and lender at 1300 × 880 | Passed on a disposable production-mode copy |
| Hindi comparison | Both buyer amounts, age, evidence and permission denial tested. No horizontal overflow on the mobile comparison screen. |
| Loan | Selected monthly bar and both stresses. Checked the ₹69.81 lakh drop. |
| Lender loop | Summary-only refusal, request, disclosure, reply, proposal, acceptance, playback, pause, October failure, withholding and refusal passed. |

See docs/smoke.mjs and the six screenshots. Test coverage includes 16 paired English and Hindi prompts, a separate two-buyer comparison and simulated provider responses. No live Groq request, Windows run, Docker build, public deployment or human translation review was performed. The demo does not provide production security or a complete inference audit.

The 24 December update adds three tests for the funding calculation, the owner alias and bilingual responses with access checks. The updated walkthrough also checks the June data point, the sales stress selection and overflow on core phone screens.
