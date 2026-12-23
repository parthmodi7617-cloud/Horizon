import { test, expect } from "vitest";
import { load, source, paise } from "../src/import.ts";
import {
  analyse,
  bills,
  condition,
  emi,
  sunrise,
  sum,
} from "../src/finance.ts";
const db = load(),
  x = analyse(db);
test("counts", () =>
  expect(
    Object.fromEntries(
      db
        .prepare("select kind,count(*) n from vouchers group by kind")
        .all()
        .map((r) => [r.kind, r.n]),
    ),
  ).toEqual({ Sales: 264, Receipt: 230, Payment: 171, Purchase: 96 }));
for (const [key, value] of Object.entries({
  revenue: 6557806250,
  receivables: 1057747339,
  over60: 123626712,
  over90: 73475532,
  payables: 351202928,
  debt: 148000000,
  service: 157242600,
  closing: 669069435,
  earnings: 1239241650,
})) {
  test(key, () => {
    const metric = x[key as "revenue"];
    expect(metric.value).toBe(value);
    expect(metric.ids.length).toBeGreaterThan(0);
  });
}
test("June and July", () =>
  expect(x.monthly.slice(6, 8).map((m) => m.sales.value)).toEqual([
    467665250, 475120000,
  ]));
test("concentration", () => expect(x.top3.value).toBeCloseTo(47.923899, 5));
test("coverage", () => expect(x.cover.value).toBeCloseTo(4.468, 3));
test("loan", () => {
  expect(emi()).toBe(10010001);
  expect(emi(60000, 0, 60)).toBe(1000);
  expect(() => emi(1, 12, 0)).toThrow();
});
test("daily bank", () =>
  expect(x.lowest).toMatchObject({ day: "2026-01-20", balance: -140343316 }));
test("rounding", () => {
  expect(x.exceptions).toHaveLength(16);
  expect(x.exceptions.every((r) => Math.abs(Number(r.delta)) === 1)).toBe(true);
});
test("money", () => {
  expect(paise("-0.01")).toBe(-1);
  expect(() => paise("1.231")).toThrow();
});
test("reject damaged books", () =>
  expect(() => load(source().replace("703015.68", "703015.72"))).toThrow(
    /Unbalanced/,
  ));
test("all party balances", () => {
  const accounts = db
    .prepare(
      `select name,opening+sum(amount) balance from ledgers join voucher_lines on name=ledger where category like 'Sundry %' group by name`,
    )
    .all();
  expect(accounts.length).toBe(16);
  const all = bills(db, x.asOf);
  for (const a of accounts)
    expect(
      sum(
        all
          .filter((b) => b.party === a.name)
          .map((b) => b.open * (b.customer ? -1 : 1)),
      ),
    ).toBe(a.balance);
});
test("priority and evidence", () => {
  expect(x.calls[0]).toMatchObject({
    name: sunrise,
    last: "2026-09-01",
    total: { value: 210656904 },
  });
  expect(x.calls[0].open).toHaveLength(8);
  expect(x.calls[1].old.value).toBe(20953968);
});
test.each([
  ["2026-08-31", 75508436, 0],
  ["2026-09-30", 102672744, 0],
  ["2026-10-31", 158164604, 52521564],
  ["2026-11-29", 210656904, 102672744],
] as const)("replay %s", (day, outstanding, over60) => {
  const c = condition(db, day, true);
  expect(c).toMatchObject({
    outstanding,
    over60,
    status: over60 ? "Not met" : "Met",
  });
  for (const id of c.ids!)
    expect(
      String(db.prepare("SELECT day FROM vouchers WHERE id=?").get(id)!.day) <=
        day,
    ).toBe(true);
});
test("no permission, no evidence", () =>
  expect(condition(db, x.asOf, false)).toEqual({ status: "Cannot assess" }));
test("60 days excluded, 61 days included", () => {
  expect(condition(db, "2026-10-06", true).over60).toBe(0);
  expect(condition(db, "2026-10-07", true).over60).toBe(26059592);
});
test("stress and baseline", () => {
  expect(sum(x.monthly.map((m) => m.net.value)) + x.initial).toBe(
    x.closing.value,
  );
  expect(sum(x.monthly.map((m) => m.after - m.zeroSunrise))).toBe(
    Number(
      db
        .prepare(
          "SELECT sum(amount) n FROM voucher_lines JOIN vouchers USING(id) WHERE kind='Receipt' AND ledger=?",
        )
        .get(sunrise)!.n,
    ),
  );
  for (const m of x.monthly)
    expect(m.lowerSales).toBe(
      m.net.value - emi() - Math.round(m.inflow.value * 0.15),
    );
});
