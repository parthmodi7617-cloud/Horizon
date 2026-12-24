# Horizon | Shree Ganesh Polymers

**Working draft for both teammates to review.** The credit position and product rationale below are proposals. Confirm or change them in your own words before submission.

## 1 · Credit note | 29 November 2026

**Proposed decision — yes with conditions, hold disbursement.** Annual earnings appear sufficient for the requested ₹45 lakh loan. Collection timing could still leave the Chakan business short of cash. The proposed Sunrise condition already fails on the latest books.

**Funding proposal.** Assume the bank finances 80% of the price. ₹45 lakh ÷ 0.80 = ₹56.25 lakh estimated machine cost. Mr. Kulkarni would bring ₹11.25 lakh (20%) in fresh funds. This limits bank exposure to four-fifths of cost and preserves working capital if funded externally by the owner. Verify the quotation and evidence of unborrowed funds before release. Reassess if either differs.

**Sales and collections.** Sales excluding GST were ₹655.78 lakh from December 2025 through 29 November 2026. May sales of ₹53.28 lakh fell to ₹46.77 lakh in June and ₹47.51 lakh in July. Units fell from 246,199 to 201,937 and 207,873. August recovered to ₹54.14 lakh. Ask for the order book and production records to explain the dip. Three customers account for 47.92% of net sales.

Customer balances including GST total ₹105.77 lakh against ₹35.12 lakh payable. ₹12.36 lakh is on invoices older than 60 days, including ₹7.35 lakh over 90. Age runs from invoice date because contractual due dates are unavailable. Sunrise accounts for ₹10.27 lakh of the older ₹12.36 lakh, about 83%. Its total is ₹21.07 lakh. Ashoka owes more at ₹25.55 lakh but its oldest open invoice is 43 days old. Check the ₹2.10 lakh August Bharat Rail bill separately because later invoices cleared.

**Repayment.** Existing principal is ₹14.80 lakh. At an assumed 12% annual rate for 60 months, the reducing-balance EMI is ₹45 lakh × 0.01 ÷ (1 − 1.01⁻⁶⁰), about ₹1,00,100. Operating earnings of ₹123.92 lakh divided by ₹15.72 lakh recorded debt service plus ₹12.01 lakh new annual payments gives **4.47× indicative cover**. This ignores stock changes, depreciation, tax and conversion of earnings into cash.

| Independent 12-month replay | Net bank movement after EMI | Months with net outflows |
|---|---:|---:|
| Recorded movement ₹42.41 lakh less 12 EMIs | +₹30.39 lakh | 4 |
| Remove each historical Sunrise receipt once | −₹9.89 lakh | 6 |
| Sales fall 15%, receipts fall 15% in the same months | −₹69.81 lakh | 10 |

All costs, supplier payments, GST and existing debt payments stay unchanged. Loan plus fresh equity cover the purchase at inception. No machine income is assumed. Negative movement means cash fell during a month. The closing ₹66.91 lakh balance masks a reconstructed low of −₹14.03 lakh on 20 January. Opening customer and supplier balances are zero. Reconcile with 12 months of bank statements and any overdraft facility.

**Before release**, verify GST and income-tax returns, the machine quotation and debt schedule. Get a written Sunrise plan and proof of collection. Require no unpaid Sunrise bill older than 60 days at release. Decline if verified cash and committed facilities cannot cover scheduled payments, or if material bank discrepancies remain unexplained. Missing permission leaves repayment unassessed.

Detailed calculations and invoice references are in [DATA_AUDIT.md](DATA_AUDIT.md).

---

## 2 · AI architecture | From Tally to evidence

```mermaid
flowchart TD
  X["Tally XML"] --> P["fast-xml-parser and voucher checks"]
  P --> D["SQLite books and workflow"]
  D --> V["TypeScript calculations and permitted view"]
  Q["Question and role"] --> A["Next.js API and access check"]
  A --> V
  V --> R{"Eligible for external routing?"}
  R -->|Yes| G["Groq receives question only"]
  R -->|No| L["Local bilingual rules"]
  G -->|Failure| L
  G -->|Allowed intent| T["Typed lookup in permitted view"]
  L --> T
  T --> C["Check sharing version again"]
  C --> U["React answer, evidence or refusal"]
```

**Owner identity.** The organiser confirmed that “Capital - Rajesh Mehta” identifies Mr. Kulkarni. The source label stays intact. The audit maps it to one owner. Opening capital is not evidence of fresh cash.

**Storage.** Node.js 24 uses built-in SQLite for one portable case. Ledgers, vouchers, voucher lines, stock lines and bill allocations retain references for joins. Match bills by party and reference so payments against newer invoices leave older exceptions intact. A versioned workflow stores permissions, one request, reply and condition. TypeScript uses integer paise, signed postings and dated checkpoints. SQL joins suit exact amounts and dates. Semantic search could return a similar invoice for the wrong period.

**Answering.** The Next.js API checks the owner key and prepares a role-specific view. For eligible questions, Groq’s openai/gpt-oss-20b selects a permitted intent through a strict schema. Only the question goes to the provider. A question can contain sensitive details, so keep routing optional. A missing key, timeout or invalid response falls back to local rules. Code selects amounts and invoice references. Templates render English or Hindi. The model has no SQL access. Unsupported questions receive a limitation or access message.

**Examples.** An owner asking why Sunrise comes before Ashoka gets the older unpaid value and vouchers for both. A lender asking about October needs collection access and an accepted rule to see the replay. The October check uses only vouchers through 31 October. It identifies SGP/2608/0186 and 0187, worth ₹5.25 lakh together.

**Disclosure.** A restricted lender sees a filtered set of buyers. Hiding Sunrise removes the aggregate receivables, cash scenarios, replay and dependent evidence. Incomplete files use local routing. A version check rejects stale model responses. Revocation cannot recall an earlier disclosure. Anyone with the export or the demo server files can read the underlying fictional case. A real deployment needs authenticated roles, isolation between cases, access logs and protected storage.

**Checks.** Vitest exercises voucher counts and reconciliation, ageing thresholds, repayment, consent changes, bilingual prompts and mocked provider failures. Sixteen one-paisa imbalances remain documented. A two-session Chromium walkthrough checks the mobile owner, desktop lender, permission changes and invoice drill-down.

---

## 3 · Product choices for discussion

The owner needs to decide who to call before applying for a loan. An invoice block gives a specific bill to discuss. Ranking by total alone would send him to Ashoka. The lender needs to understand what the file supports and what still needs permission. Replaying the same rule at four dates makes the October deterioration visible.

The prototype leaves out automatic WhatsApp sending, document verification, continuous monitoring and a credit score. Each would require services or evidence beyond this export. The owner reviews the message and the lender remains responsible for the decision.

**Next test.** Give an owner five seconds to find the first call, then ask them to explain what the bank will receive. Ask a credit officer to identify the first failing month, open the proof and explain why a partial file prevents a recommendation. Record errors and time to completion. These tests have yet to be conducted.
