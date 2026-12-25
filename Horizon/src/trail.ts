import type { View } from "./case.ts";

type Evidence = NonNullable<View["evidence"]>;

// The supplied view is the only data source. An absent bill may be settled
// or outside the export, so never describe an absent observation as paid.
export function traceBill(e: Evidence | null, ref: string) {
  return (e?.replay ?? []).map(row => {
    const bill = row.open.find(b => b.ref === ref);
    return { day: row.day!, bill, flagged: !!bill && bill.age > 60 };
  });
}

export function firstFailure(e: Evidence | null) {
  return e?.replay.findIndex(r => (r.over60 ?? 0) > 0) ?? -1;
}
