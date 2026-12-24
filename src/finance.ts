import { funding } from "./funding.ts";
import type { DatabaseSync } from "node:sqlite";
export const sunrise = "Sunrise Agro Equipment";
export const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
type Bill = {
  party: string;
  ref: string;
  date: string;
  age: number;
  open: number;
  ids: string[];
  customer: boolean;
};
export function bills(db: DatabaseSync, asOf: string) {
  const rows = db
    .prepare(
      `SELECT b.id,b.kind,b.ledger,b.ref,b.amount,v.day,l.category
 FROM bill_allocations b JOIN vouchers v ON b.id=v.id JOIN ledgers l ON b.ledger=l.name
 WHERE v.day<=? ORDER BY v.day,b.kind DESC`,
    )
    .all(asOf) as unknown as {
    id: string;
    kind: string;
    ledger: string;
    ref: string;
    amount: number;
    day: string;
    category: string;
  }[];
  const map = new Map<string, Bill>();
  for (const row of rows) {
    const key = JSON.stringify([row.ledger, row.ref]);
    if (row.kind === "New Ref") {
      if (map.has(key)) throw Error("Duplicate bill " + key);
      map.set(key, {
        party: row.ledger,
        ref: row.ref,
        date: row.day,
        age: (Date.parse(asOf) - Date.parse(row.day)) / 86400000,
        open: 0,
        ids: [],
        customer: row.category === "Sundry Debtors",
      });
    }
    const b = map.get(key);
    if (!b) throw Error("Unmatched allocation " + key);
    b.open += row.amount * (b.customer ? -1 : 1);
    if (b.open < 0) throw Error("Overpaid " + key);
    b.ids.push(row.id);
  }
  return [...map.values()];
}
export function condition(
  db: DatabaseSync,
  day: string,
  consent: boolean,
  party = sunrise,
) {
  if (!consent) return { status: "Cannot assess" } as const;
  const all = bills(db, day).filter((b) => b.customer && b.party === party);
  if (!all.length) return { status: "Cannot assess" } as const;
  const proof = all.filter((b) => b.age > 60 && b.open > 0);
  return {
    day,
    status: proof.length ? "Not met" : "Met",
    outstanding: sum(all.map((b) => b.open)),
    over60: sum(proof.map((b) => b.open)),
    proof,
    ids: all.flatMap((b) => b.ids),
  };
}
export function emi(principal = funding.loan, annual = 12, months = 60) {
  if (
    !Number.isInteger(months) ||
    months <= 0 ||
    principal <= 0 ||
    annual < 0 ||
    ![annual, principal].every(Number.isFinite)
  )
    throw Error("Invalid loan");
  const r = annual / 1200;
  return Math.round(
    r
      ? (principal * r) / -Math.expm1(-months * Math.log1p(r))
      : principal / months,
  );
}
type Line = {
  day: string;
  id: string;
  kind: string;
  party: string | null;
  category: string;
  ledger: string;
  amount: number;
};
export function analyse(db: DatabaseSync) {
  const lines = db
    .prepare(
      `SELECT day,v.id,kind,party,category,ledger,amount FROM voucher_lines x
 JOIN ledgers l ON x.ledger=l.name JOIN vouchers v ON x.id=v.id ORDER BY day,v.id`,
    )
    .all() as unknown as Line[];
  const asOf = lines.at(-1)!.day;
  const opening = (cat: string) =>
    Number(
      db
        .prepare("SELECT sum(opening) n FROM ledgers WHERE category=?")
        .get(cat)!.n,
    );
  function metric(rows: Line[], start = 0, sign = 1) {
    return {
      value: start + sign * sum(rows.map((x) => x.amount)),
      ids: [...new Set(rows.map((x) => x.id))],
    };
  }
  const sales = lines.filter((x) => x.category === "Sales Accounts");
  const revenue = metric(sales);
  const buyers = [...new Set(sales.map((x) => x.party!))]
    .map((name) => ({ name, ...metric(sales.filter((x) => x.party === name)) }))
    .sort((a, b) => b.value - a.value);
  const top3 = {
    value: (100 * sum(buyers.slice(0, 3).map((x) => x.value))) / revenue.value,
    ids: revenue.ids,
  };
  const earnings = metric(
    lines.filter(
      (x) =>
        [
          "Sales Accounts",
          "Purchase Accounts",
          "Direct Expenses",
          "Indirect Expenses",
        ].includes(x.category) && x.ledger !== "Interest on Term Loan",
    ),
  );
  const debt = metric(
    lines.filter((x) => x.category === "Secured Loans"),
    opening("Secured Loans"),
  );
  const service = metric(
    lines.filter(
      (x) =>
        x.category === "Secured Loans" || x.ledger === "Interest on Term Loan",
    ),
    0,
    -1,
  );
  const bank = lines.filter((x) => x.category === "Bank Accounts");
  const initial = -opening("Bank Accounts");
  const closing = metric(bank, initial, -1);
  let balance = initial;
  const daily = [...Map.groupBy(bank, (x) => x.day)].map(([day, rows]) => {
    const movement = metric(rows, 0, -1);
    balance += movement.value;
    return { day, balance, ...movement };
  });
  const lowest = daily.reduce((a, b) => (a.balance < b.balance ? a : b));
  const monthly = [...Map.groupBy(sales, (x) => x.day.slice(0, 7))].map(
    ([month, rows]) => {
      const cash = bank.filter((x) => x.day.startsWith(month));
      const receipts = cash.filter((x) => x.kind === "Receipt");
      const net = metric(cash, 0, -1);
      // Cash sensitivity only. Keep all costs, tax and existing loan payments as recorded.
      const after = net.value - emi();
      const lost = metric(
        receipts.filter((x) => x.party === sunrise),
        0,
        -1,
      );
      const inflow = metric(receipts, 0, -1);
      return {
        month,
        sales: metric(rows),
        net,
        after,
        zeroSunrise: after - lost.value,
        lowerSales: after - Math.round(inflow.value * 0.15),
        lost,
        inflow,
      };
    },
  );
  const all = bills(db, asOf);
  function amount(list: Bill[]) {
    return {
      value: sum(list.map((x) => x.open)),
      ids: list.flatMap((x) => x.ids),
    };
  }
  const ar = all.filter((x) => x.customer);
  const ap = all.filter((x) => !x.customer);
  const calls = buyers
    .map(({ name }) => {
      const list = ar.filter((x) => x.party === name);
      const last = bank
        .filter((x) => x.kind === "Receipt" && x.party === name)
        .at(-1);
      return {
        name,
        total: amount(list),
        old: amount(list.filter((x) => x.age > 60)),
        last: last?.day,
        lastId: last?.id,
        open: list.filter((x) => x.open),
      };
    })
    .filter((c) => c.total.value > 0)
    .sort(
      (a, b) =>
        b.old.value - a.old.value ||
        String(a.last).localeCompare(String(b.last)) ||
        b.total.value - a.total.value,
    );
  const exceptions = db
    .prepare(
      "SELECT id,sum(amount) delta FROM voucher_lines GROUP BY id HAVING sum(amount)<>0",
    )
    .all();
  return {
    asOf,
    revenue,
    earnings,
    top3,
    buyers,
    debt,
    service,
    closing,
    initial,
    lowest: {
      ...lowest,
      ids: bank.filter((x) => x.day <= lowest.day).map((x) => x.id),
    },
    daily,
    monthly,
    calls,
    exceptions,
    receivables: amount(ar),
    payables: amount(ap),
    over60: amount(ar.filter((x) => x.age > 60)),
    over90: amount(ar.filter((x) => x.age > 90)),
    cover: {
      value: earnings.value / (service.value + 12 * emi()),
      ids: [...earnings.ids, ...service.ids],
    },
  };
}
