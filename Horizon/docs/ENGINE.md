# Horizon • Financial engine

Phase 1 of the ₹45 lakh machine-loan prototype. Runs locally using Node.js 24, its built-in SQLite module, TypeScript and Vitest. No credentials required. This document describes the original engine only. See the root README for the integrated web app.

Extract the ZIP and open the Horizon folder in VS Code. In PowerShell run

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run audit
npm.cmd run check
npm.cmd test
```

On macOS or Linux use npm in place of npm.cmd. Setup rebuilds the five imported tables transactionally from the supplied XML. Audit regenerates DATA_AUDIT.md and data/evidence.json with voucher references. The tests independently import the XML into memory. All money in JSON is signed integer paise. Rates and ratios are numeric. Node may print an experimental SQLite warning.

## Scope

The package includes the original challenge XML and a local owner-side audit. Keep the raw export, database and audit outside any lender-facing assets. The condition function demonstrates a permission check only. No browser interface, AI, identity, shared state, or lender access policy has been implemented. The report is a working calculation sheet, not a credit decision.

## Code map

- src/import.ts reads ledger masters, voucher lines, inventory and bill allocations. Only the XML dialect in this exercise is supported.
- src/finance.ts matches invoices by party and reference at the chosen date. Days are measured in UTC. Age is time since invoice, with payment terms unknown.
- src/report.ts produces the internal audit. Sales exclude GST while receivables use invoiced balances including GST.
- tests/books.test.ts checks the benchmark amounts, all 16 party accounts, replay, exceptions, EMI and stresses.

The bank balance starts from the bank ledger only. Cash in hand is separate. Operating earnings equal sales less raw material purchases, direct costs and indirect costs excluding loan interest. The service proxy uses principal plus interest actually paid and 12 illustrative EMIs. It assumes the historical service pattern repeats. See DECISIONS.md before using these assumptions in a demo.
