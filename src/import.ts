import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { XMLParser, XMLValidator } from "fast-xml-parser";

export function paise(value: string) {
  if (!/^-?\d+(\.\d{1,2})?$/.test(value)) throw Error("Invalid money " + value);
  const [whole, part = ""] = value.replace("-", "").split(".");
  const n = Number(whole + part.padEnd(2, "0"));
  if (!Number.isSafeInteger(n)) throw Error("Amount too large");
  return value.startsWith("-") ? -n : n;
}
export const source = () =>
  readFileSync("data/shree_ganesh_polymers_tally.xml", "utf8");
export function load(xml = source(), path = ":memory:") {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || XMLValidator.validate(xml) !== true)
    throw Error("Unsupported XML");
  const root = new XMLParser({
    ignoreAttributes: false,
    parseTagValue: false,
    isArray: (key) => key.endsWith(".LIST") || key === "TALLYMESSAGE",
  }).parse(xml);
  const messages = root.ENVELOPE.BODY.IMPORTDATA.REQUESTDATA.TALLYMESSAGE;
  const db = new DatabaseSync(path);
  db.exec(`
 BEGIN;
 DROP TABLE IF EXISTS bill_allocations; DROP TABLE IF EXISTS stock_lines;
 DROP TABLE IF EXISTS voucher_lines; DROP TABLE IF EXISTS vouchers; DROP TABLE IF EXISTS ledgers;
 CREATE TABLE ledgers(name TEXT PRIMARY KEY, category TEXT NOT NULL, opening INTEGER NOT NULL) STRICT;
 CREATE TABLE vouchers(id TEXT PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL, party TEXT, note TEXT) STRICT;
 CREATE TABLE voucher_lines(id TEXT REFERENCES vouchers, ledger TEXT REFERENCES ledgers, amount INTEGER NOT NULL) STRICT;
 CREATE TABLE stock_lines(id TEXT REFERENCES vouchers, item TEXT, qty REAL, rate INTEGER, amount INTEGER) STRICT;
 CREATE TABLE bill_allocations(id TEXT REFERENCES vouchers, ledger TEXT REFERENCES ledgers, ref TEXT NOT NULL, kind TEXT CHECK(kind IN ('New Ref','Agst Ref')), amount INTEGER NOT NULL) STRICT;
 CREATE INDEX refs ON bill_allocations(ledger,ref);
 CREATE INDEX lines ON voucher_lines(id);
 `);
  try {
    const account = db.prepare("INSERT INTO ledgers VALUES(?,?,?)");
    const voucher = db.prepare("INSERT INTO vouchers VALUES(?,?,?,?,?)");
    const line = db.prepare("INSERT INTO voucher_lines VALUES(?,?,?)");
    const stock = db.prepare("INSERT INTO stock_lines VALUES(?,?,?,?,?)");
    const bill = db.prepare("INSERT INTO bill_allocations VALUES(?,?,?,?,?)");
    for (const { LEDGER: a } of messages)
      if (a) account.run(a["@_NAME"], a.PARENT, paise(a.OPENINGBALANCE));
    for (const { VOUCHER: v } of messages) {
      if (!v) continue;
      const id = v.VOUCHERNUMBER,
        day = v.DATE.replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3");
      if (new Date(day).toISOString().slice(0, 10) !== day)
        throw Error("Invalid date " + id);
      voucher.run(
        id,
        day,
        v.VOUCHERTYPENAME,
        v.PARTYLEDGERNAME ?? null,
        v.NARRATION ?? null,
      );
      for (const entry of [
        ...(v["LEDGERENTRIES.LIST"] ?? []),
        ...(v["ALLLEDGERENTRIES.LIST"] ?? []),
      ]) {
        line.run(id, entry.LEDGERNAME, paise(entry.AMOUNT));
        for (const b of entry["BILLALLOCATIONS.LIST"] ?? [])
          bill.run(id, entry.LEDGERNAME, b.NAME, b.BILLTYPE, paise(b.AMOUNT));
      }
      // Purchases already post directly. Sales post through stock accounting allocations.
      for (const item of v["ALLINVENTORYENTRIES.LIST"] ?? []) {
        stock.run(
          id,
          item.STOCKITEMNAME,
          parseFloat(item.ACTUALQTY),
          paise(item.RATE.split("/")[0]),
          paise(item.AMOUNT),
        );
        for (const a of item["ACCOUNTINGALLOCATIONS.LIST"] ?? [])
          line.run(id, a.LEDGERNAME, paise(a.AMOUNT));
      }
    }
    const errors = db
      .prepare(
        "SELECT id,sum(amount) delta FROM voucher_lines GROUP BY id HAVING abs(sum(amount))>1",
      )
      .all();
    if (errors.length) throw Error("Unbalanced " + JSON.stringify(errors));
    if (!db.prepare("SELECT 1 FROM vouchers").get()) throw Error("No vouchers");
    db.exec("COMMIT");
    return db;
  } catch (e) {
    db.exec("ROLLBACK");
    db.close();
    throw e;
  }
}
