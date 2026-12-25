import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
import { analyse, condition, emi, sum } from "./finance.ts";
const db = new DatabaseSync("data/books.sqlite", { readOnly: true });
const x = analyse(db);
const replay = ["2026-08-31", "2026-09-30", "2026-10-31", "2026-11-29"].map(
  (d) => condition(db, d, true),
);
const inr = (n: number) =>
  "₹" +
  (n / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
import {displayLedger, sourceCapital, funding} from "./funding.ts";
const ledger = db.prepare("SELECT name FROM ledgers WHERE name=?").get(sourceCapital);
const summary = [
  "# Horizon · Financial audit",
  "Owner-only working paper • " + x.asOf + " • Shree Ganesh Polymers",
  "## Purchase assumptions and owner identity",
  "",
  "Assumed price " + inr(funding.price) + " = requested loan " + inr(funding.loan) + " + proposed fresh owner contribution " + inr(funding.contribution) + " (20%). Verify both the quotation and the contribution.",
  "",
  ledger ? "Source ledger “" + ledger.name + "” maps to “" + displayLedger(String(ledger.name)) + "” per the organiser. The original ledger is preserved. Its balance is not proof of available cash." : "Owner ledger mapping unavailable.",
  "",
  "## Reconciliation",
  "|Measure|Result|\n|---|---:|\n" +
    Object.entries({
      Sales: x.revenue,
      Receivables: x.receivables,
      Payables: x.payables,
      "Invoices over 60 days": x.over60,
      "Invoices over 90 days": x.over90,
      "Bank at close": x.closing,
      "Existing principal": x.debt,
      "Existing debt service": x.service,
      "Operating earnings proxy": x.earnings,
    })
      .map(([k, v]) => "|" + k + "|" + inr(v.value) + "|")
      .join("\n"),
  "Lowest reconstructed bank balance was " +
    inr(x.lowest.balance) +
    " on " +
    x.lowest.day +
    ". Reconcile with statements and any overdraft. Opening customer and supplier balances are zero.",
  "Top three buyers accounted for " +
    x.top3.value.toFixed(2) +
    "% of net sales. The earnings proxy divided by recorded debt service plus twelve new EMIs is " +
    x.cover.value.toFixed(2) +
    "×. This ignores stock changes, depreciation, tax and cash conversion. It does not establish sustainable repayment capacity.",
  "## Call order",
  "|Buyer|Open incl. GST|Older than 60 days|Last receipt|\n|---|---:|---:|---|\n" +
    x.calls
      .map((c) =>
        [c.name, inr(c.total.value), inr(c.old.value), c.last].join("|"),
      )
      .join("\n"),
  "## Sunrise historical replay",
  "|As of|Outstanding|Over 60 days|Result|Failing invoices|\n|---|---:|---:|---|---|\n" +
    replay
      .map((r) =>
        [
          r.day,
          inr(r.outstanding!),
          inr(r.over60!),
          r.status,
          r.proof?.map((b) => b.ref).join(", ") || "—",
        ].join("|"),
      )
      .join("\n"),
  "## Cash movement by month",
  "Loan of ₹45 lakh at 12% for 60 months. Illustrative EMI of " +
    inr(emi()) +
    ". Each stress starts from the after-EMI column independently. Negative movements mean outflows exceeded inflows that month.",
  "|Month|Sales ex GST|Bank movement|After EMI|No Sunrise receipts|15% lower receipts|\n|---|---:|---:|---:|---:|---:|\n" +
    x.monthly
      .map((m) =>
        [
          m.month,
          ...[
            m.sales.value,
            m.net.value,
            m.after,
            m.zeroSunrise,
            m.lowerSales,
          ].map(inr),
        ].join("|"),
      )
      .join("\n"),
  "The full-year replay removes actual Sunrise receipts once. The sales stress assumes 15% lower sales cause 15% lower receipts in the same months. Both keep supplier payments, costs, GST and existing debt service unchanged. Fresh owner funds and loan proceeds together offset the purchase at inception. No new machine earnings assumed.",
  "## Exceptions",
  x.exceptions.length +
    " vouchers differ by one paisa. The signed net difference is " +
    sum(x.exceptions.map((e) => Number(e.delta))) +
    " paise. Original amounts are retained. Bill balances use party postings matched by reference.",
  x.exceptions.map((e) => "- " + e.id + " · " + e.delta + " paisa").join("\n"),
].join("\n\n");
writeFileSync("DATA_AUDIT.md", summary + "\n");
writeFileSync(
  "data/evidence.json",
  JSON.stringify(
    { unit: "paise except ratios and percentages", ...x, replay },
    null,
    2,
  ),
);
console.log(summary);
db.close();
