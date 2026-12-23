import type { DatabaseSync } from "node:sqlite";
import { analyse, bills, condition, emi, sunrise } from "./finance.ts";
export const dates = ["2026-08-31", "2026-09-30", "2026-10-31", "2026-11-29"];
export const initial = {
  summary: false,
  collections: false,
  request: "",
  reply: "",
  proposed: false,
  answer: "",
  version: 0,
};
type State = typeof initial;
export function state(db: DatabaseSync): State {
  db.exec(
    "CREATE TABLE IF NOT EXISTS workflow(id INTEGER PRIMARY KEY, body TEXT)",
  );
  const row = db.prepare("select body from workflow where id=1").get();
  return row ? JSON.parse(String(row.body)) : { ...initial };
}
export function change(
  db: DatabaseSync,
  owner: boolean,
  input: Record<string, unknown>,
) {
  const s = state(db);
  if (input.version !== s.version)
    throw Error("Record changed. Refresh and try again.");
  const note =
    typeof input.note === "string" ? input.note.trim().slice(0, 450) : "";
  if (
    input.action === "share" &&
    owner &&
    typeof input.summary === "boolean" &&
    typeof input.collections === "boolean"
  ) {
    s.summary = input.summary;
    s.collections = input.collections;
    if (!s.collections) {
      s.proposed = false;
      s.answer = "";
      s.reply = "";
      s.request = "";
    }
  } else if (input.action === "request" && !owner && note) {
    s.request = note;
    s.reply = "";
  } else if (
    input.action === "reply" &&
    owner &&
    s.request &&
    s.collections &&
    note
  )
    s.reply = note;
  else if (input.action === "propose" && !owner && s.collections && s.reply) {
    s.proposed = true;
    s.answer = "";
  } else if (
    input.action === "answer" &&
    owner &&
    s.proposed &&
    ["Accepted", "Declined", "Counter · 90 days"].includes(note)
  )
    s.answer = note;
  else throw Error("Action unavailable for this role or sharing state.");
  s.version++;
  db.prepare("INSERT OR REPLACE INTO workflow VALUES(1,?)").run(
    JSON.stringify(s),
  );
}
export function view(
  db: DatabaseSync,
  owner: boolean,
  preview?: { summary: boolean; collections: boolean },
) {
  const s = state(db),
    allow = preview ?? s;
  const full = owner || allow.collections,
    summary = owner || allow.summary;
  const x = analyse(db);
  const monthly = x.monthly.map((m) => ({
    month: m.month,
    net: m.net.value,
    lost: m.lost.value,
    receipts: m.inflow.value,
  }));
  const numbers = summary
    ? {
        revenue: x.revenue.value,
        top: x.top3.value,
        debt: x.debt.value,
        months: x.monthly.map((m) => m.sales.value),
        salesRef: x.revenue.ids[0],
        loanRef: x.debt.ids[0],
      }
    : null;
  const evidence = full
    ? {
        calls: x.calls,
        ar: x.receivables.value,
        replay: dates.map((day) => ({
          ...condition(db, day, true),
          open: bills(db, day).filter((b) => b.open && b.party === sunrise),
        })),
      }
    : null;
  const finance =
    summary && full
      ? {
          monthly,
          low: x.lowest.balance,
          day: x.lowest.day,
          cover: x.cover.value,
          service: x.service.value,
          earnings: x.earnings.value,
          closing: x.closing.value,
          ref: x.lowest.ids.at(-1),
        }
      : null;
  return {
    owner,
    asOf: x.asOf,
    emi: emi(),
    numbers,
    evidence,
    finance,
    s: preview ? { ...initial, ...allow } : s,
  };
}
export type View = ReturnType<typeof view>;
const lakh = (n: number) => "₹" + (n / 1e7).toFixed(2) + " lakh";
export function ask(v: View, q: string) {
  const { numbers: n, evidence: e, finance: f } = v;
  const unavailable =
    "This question needs records outside the shared view. Request access from the owner.";
  const answer = (text: string, refs: string[] = []) => ({ text, refs });
  if (!e && !/^(annual sales|existing debt|revenue trend)\??$/i.test(q.trim()))
    return answer(unavailable);
  if (/sunrise|first|call|collection|owe|customer balance/i.test(q) && e) {
    const c = e.calls[0];
    return answer(
      c.name +
        " has " +
        lakh(c.total.value) +
        " unpaid. " +
        lakh(c.old.value) +
        " is over 60 days old. Last receipt " +
        c.last +
        ". Rank by older unpaid value first.",
      c.open.map((b) => b.ref),
    );
  }
  if (/sales|revenue|june|july|dip/i.test(q) && n)
    return answer(
      "Net sales total " +
        lakh(n.revenue) +
        ". June " +
        lakh(n.months[6]) +
        ", July " +
        lakh(n.months[7]) +
        ". The books cannot establish a cause. Check order and production logs.",
      [n.salesRef],
    );
  if (/debt|owe|loan outstanding/i.test(q) && n)
    return answer("Remaining term principal " + lakh(n.debt) + ".", [
      n.loanRef,
    ]);
  if (/afford|emi|risk|loan|offer/i.test(q) && f)
    return answer(
      "At 12% over 60 months the EMI is about " +
        lakh(v.emi) +
        ". The bank ledger fell below zero on " +
        f.day +
        ". Request bank statements and an overdraft explanation before an offer.",
      [f.ref!],
    );
  if (/top|concentrat/i.test(q) && n)
    return answer(
      "The three largest customers account for " +
        n.top.toFixed(2) +
        "% of net sales. Payment terms are missing, so invoice age alone cannot confirm lateness.",
      [n.salesRef],
    );
  if (/share/i.test(q) && v.owner)
    return answer(
      "Share the summary for sales and debt. Collection evidence also exposes buyer names and bills. With both selected the lender can review cash stress.",
    );
  return answer(
    v.owner
      ? "I cannot establish that from these records. Try a question below."
      : unavailable,
  );
}
