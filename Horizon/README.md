# Horizon • Owner and lender

A local Next.js demo for Shree Ganesh Polymers. One application serves a responsive React frontend and a TypeScript API backed by SQLite. Use Node.js 24 with npm. No AI key required.

![Owner dashboard showing Sunrise invoices and the proposed loan](docs/Desktop.png)

## The two-minute evidence check

1. Expand **Why Sunrise before Ashoka?** on the owner dashboard. Both bars share the same scale. The striped portion shows the amount on bills older than 60 days.
2. Open invoice **0186**. Switch between September and October to see the same bill cross the age threshold. A blank checkpoint means the bill was absent from the open list.
3. On the lender side, after consent and acceptance, select **First failed check**. Click a newly flagged bill. Leave the invoice open while the owner hides Sunrise and confirms. The next refresh closes the evidence and removes the dependent assessment. Previously seen data cannot be recalled.

[Compare the buyers](docs/Compare.png) · [Follow one invoice](docs/Invoice.png)

## What to try

- **Owner** • Open one of the coral invoice tickets. Check its date and matched receipts. Select June on the sales line to see the dip.
- **Loan** • Compare the three annual cash changes side by side. Change the term, then restore 12% and 60 months for the demo.
- **Share** • Watch the request, reply, condition and decision steps. Open Preview to see the lender access checklist before confirming.
- **Lender** • After acceptance, replay the historical checkpoints. The decision card remains dated 29 November while the replay changes dates. Click October to inspect the first two flagged bills.
- **Privacy** • Restrict Sunrise last. The lender loses the total, the cash scenarios and the condition history.

[Phone](docs/Owner.png) · [Hindi](docs/Hindi.png) · [Loan](docs/Loan.png) · [Lender](docs/Lender.png) · [Restricted lender](docs/Privacy.png)

## Clarifications · 24 December 2026

The requested loan is ₹45 lakh. The assumed machine price is ₹56.25 lakh with a proposed 20% fresh owner contribution of ₹11.25 lakh. Open Loan or ask “Owner contribution?” in the full view. Only the requested principal is financed. Confirm the supplier quote and owner funding before approval. The monthly scenarios exclude any draw from existing operating cash for this contribution.

The organiser confirmed that the original “Capital - Rajesh Mehta” ledger belongs to Mr. Kulkarni. The audit applies this alias and preserves the original Tally data.

## Run on Windows

Extract the ZIP, open the extracted folder containing package.json in VS Code and run in PowerShell.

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
4. Owner → Share. Include collections, confirm and send a reply. The lender can now inspect all customers. Leave Hide Sunrise unchecked for this step.
5. Lender → Requests → Propose 60-day condition. Owner → Share → Accepted. Lender → Home. Compare September with October. Open the two flagged bills. The replay is historical.
6. Select Hide Sunrise and dependent totals, then confirm. The other buyers remain visible under Bills. The overall balance, historical rule and cash scenarios disappear. This resets the conversation and condition. Active tabs refresh approximately every 2.5 seconds. Information previously seen cannot be recalled.

## Ask Horizon

The application works offline after dependency installation. To enable Groq, copy .env.example to .env.local alongside package.json. Set GROQ_API_KEY in that local file and restart the server. Do not paste keys in chat or commit the file. Leave GROQ_MODEL at its default unless using another model supporting strict JSON schema. With an API key, the question itself may be sent to Groq. No ledger rows, invoice attachments, workflow history or customer lists are appended. Do not type private information into questions.

Ask displays Groq when the server accepts a model-selected intent, Local when using the rules and Local fallback when a provider call fails. An incomplete lender view always uses local rules. The model can classify a request but cannot generate user-visible amounts, query the database, or expand access. A workflow version change during the provider call invalidates the answer.

Try "पहले किसे फोन करें?", "October condition?", "Existing debt" and "Sales fall 15%?". Invoice buttons open evidence. Sales and debt answers use representative references when available. Cash stress is a scenario from the fixed 12% and 60-month example. It does not inherit temporary Loan controls.

The additional privacy toggle is specific to Sunrise. When enabled, other open buyers remain visible. The raw database and any earlier downloaded records remain accessible to anyone holding those files. Lender access is for the local demo only.

## Verification

Run npm test, npm run check and npm run audit. See DATA_AUDIT.md for financial workings. docs/smoke.mjs records the two-browser test for a clean disposable Linux copy with playwright-core and @sparticuz/chromium installed separately and HORIZON_TEST_COPY=yes. It changes the demo state. Screenshots are in docs.

## Limits

Single local sample case, one current request and reply, English and Hindi interface with source names preserved. Ask supports English and Hindi questions with server-calculated answers. A local vocabulary check recognises common Marathi questions and offers English or Hindi. It does not cover all phrasing. Invoice citations open on the collection answer. Other answers include representative references. No automatic messaging, document upload, production identity, or remote hosting. The counteroffer records a response without running a second rule. The lender can propose the 60-day condition again. Preview illustrates the scope of a share. Authorising collections lets the lender inspect the underlying invoices, even before accepting the condition.

Use only the fictional export. The owner key separates local views. Anyone with access to the files, terminal or private link can access owner records. Anyone with server access can act as the demo lender. Keep the server on loopback. Avoid real financial data and never publish generated keys or databases. Delete data/owner.key with the server stopped to rotate the key. Re-running setup preserves the workflow. To reset, remove data/books.sqlite with the server stopped and run setup again.

## Phase 5 walkthrough

Use the small role label to identify the current side. The adjacent button opens the other side or shows access instructions. Choose हिंदी in the header to switch language. Ask responds in the language of the question. Names, technical labels and entered messages can retain their source language. A fluent teammate should review the Hindi copy.

Try “Why call Sunrise before Ashoka?” and open a voucher from each customer. On Loan, select individual bars to compare cash movements across scenarios. Under Business summary, expand the sales dip for units. After a condition is accepted, Play history advances through four checkpoints. Rehearse with [DEMO.md](DEMO.md).

## Optional container rehearsal

Use a single Node process with persistent writable storage. An ephemeral serverless filesystem would lose the loan workflow. The following commands are for a private local rehearsal with Docker installed. The container recipe is untested.

```powershell
docker build -t horizon-demo .
docker run --name horizon-local -d -p 127.0.0.1:3000:3000 -v horizon-data:/app/data horizon-demo
docker exec horizon-local node src/launch.ts
```

Run the last command privately after startup to retrieve the owner link. The named volume keeps the database and key between runs. Keep public access disabled. The root directory contains both the React app in pages and the server in pages/api and src. A repository can distribute the sample without running a public web server. Before publishing, review staged files. Exclude all generated databases, keys, private notes, chat exports and CVs.
