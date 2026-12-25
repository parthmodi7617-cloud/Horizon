import { funding } from "./funding.ts";
import type { DatabaseSync } from "node:sqlite";
import { analyse, bills, condition, emi, sunrise } from "./finance.ts";
export const dates = ["2026-08-31", "2026-09-30", "2026-10-31", "2026-11-29"];
export const initial = {
  summary: false,
  limited: false,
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
  return { ...initial, ...(row ? JSON.parse(String(row.body)) : {}) };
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
    const hadAccess = s.collections && !s.limited;
    s.summary = input.summary;
    s.collections = input.collections;
    s.limited = input.collections && input.limited === true;
    if (!s.collections || s.limited) {
      s.proposed = false;
      s.answer = "";
      s.reply = "";
      if (hadAccess) s.request = "";
    }
  } else if (input.action === "request" && !owner && note) {
    s.request = note;
    s.reply = "";
  } else if (
    input.action === "reply" &&
    owner &&
    s.request &&
    s.collections &&
    !s.limited &&
    note
  )
    s.reply = note;
  else if (
    input.action === "propose" &&
    !owner &&
    s.collections &&
    !s.limited &&
    s.reply
  ) {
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
  preview?: { summary: boolean; collections: boolean; limited?: boolean },
) {
  const s = state(db),
    allow = preview ? { ...initial, ...preview } : s;
  const full = owner || (allow.collections && !allow.limited),
    summary = owner || allow.summary;
  const x = analyse(db);
  const monthly = x.monthly.map((m) => ({
    month: m.month,
    net: m.net.value,
    after: m.after,
    lowerSales: m.lowerSales,
    zeroSunrise: m.zeroSunrise,
    lost: m.lost.value,
    receipts: m.inflow.value,
  }));
  const numbers = summary
    ? {
        revenue: x.revenue.value,
        units: db
          .prepare(
            "SELECT substr(day,1,7) m,sum(qty) qty FROM stock_lines JOIN vouchers USING(id) WHERE kind='Sales' GROUP BY m ORDER BY m",
          )
          .all()
          .map((row) => Number(row.qty)),
        top: x.top3.value,
        topNames: full ? x.buyers.slice(0, 3).map((b) => b.name) : [],
        debt: x.debt.value,
        months: x.monthly.map((m) => m.sales.value),
        salesRefs: full ? x.monthly.map((m) => m.sales.ids[0]) : [],
        loanRefs: x.debt.ids,
      }
    : null;
  const evidence = full
    ? {
        calls: x.calls,
        ar: x.receivables.value,
        replay:
          !owner && (preview || s.answer !== "Accepted")
            ? []
            : dates.map((day) => ({
                ...condition(db, day, true),
                open: bills(db, day).filter(
                  (b) => b.open && b.party === sunrise,
                ),
              })),
      }
    : null;
  const finance =
    summary && full
      ? {
          funding,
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
    visible:
      !full && allow.collections
        ? x.calls.filter((c) => c.name !== sunrise)
        : [],
    asOf: x.asOf,
    emi: emi(),
    numbers,
    evidence,
    finance,
    s: preview ? { ...initial, ...allow } : s,
  };
}
export type View = ReturnType<typeof view>;
export { ask } from "./assistant.ts";
