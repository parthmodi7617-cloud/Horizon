# Horizon • Owner and lender

A local Next.js demo for Shree Ganesh Polymers. One application serves a responsive React frontend and a TypeScript API backed by SQLite. Use Node.js 24 with npm. No AI key required.

## Run on Windows

Extract the ZIP, open Horizon in VS Code and run in PowerShell.

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run dev
```

On macOS or Linux substitute npm for npm.cmd. Keep port 3000 free. For production-mode local testing replace the dev command with npm run build followed by npm start.

Open the complete OWNER link printed by the server. The fragment is a private local demo key and is removed after loading. Click Lender in the owner header to open a separate lender tab. A fresh browser with the plain address http://127.0.0.1:3000/ starts in lender mode. Do not duplicate the owner tab since it may copy the session key.

## Demonstration path

1. Owner → Bills. Click an invoice to see the voucher and age. Check Loan with both stresses.
2. Owner → Share. Check only the sales summary. Preview and confirm. Lender → Ask → Who to call first? Check that customer information stays withheld.
3. Lender → Requests. Send a question asking for collection evidence.
4. Owner → Share. Include collections, confirm and send a reply. The lender can now inspect all customers. Sharing is by section. Sunrise is withheld together with all buyer evidence and dependent cash figures.
5. Lender → Requests → Propose 60-day condition. Owner → Share → Accepted. Lender → Home. Compare September with October. Open the two flagged bills. The replay is historical.
6. Revoke collections by unchecking it and confirming. This resets the conversation and condition. Active tabs refresh approximately every 2.5 seconds. Information previously seen cannot be recalled.

## Verification

Run npm test, npm run check and npm run audit. See DATA_AUDIT.md for financial workings. docs/smoke.mjs records the two-browser test for a clean disposable Linux copy with playwright-core and @sparticuz/chromium installed separately and HORIZON_TEST_COPY=yes. It changes the demo state. Screenshots are in docs.

## Limits

Single local sample case, one current request and reply, English only. Ask uses fixed intent rules and server-calculated answers. Invoice citations open on the collection answer. Other answers include representative references. No live model, automatic messaging, document upload, production identity, or remote hosting. The counteroffer records a response without running a second rule. The lender can propose the 60-day condition again. Preview illustrates the scope of a share. Authorising collections lets the lender inspect the underlying invoices, even before accepting the condition.

Use only the fictional export. The owner key separates local views. Anyone with access to the files, terminal or private link can access owner records. Anyone with server access can act as the demo lender. Keep the server on loopback. Avoid real financial data and never publish generated keys or databases. Delete data/owner.key with the server stopped to rotate the key. Re-running setup preserves the workflow. To reset, remove data/books.sqlite with the server stopped and run setup again.
