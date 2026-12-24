import { test, expect, vi } from "vitest";
import { load } from "../src/import.ts";
import { view, change } from "../src/case.ts";
import { respond, ask } from "../src/assistant.ts";
const db = load(),
  v = view(db, true);
const questions = [
  ["priority", "Who to call first?", "पहले किसे फोन करें?", "21.07"],
  ["sales", "Why did June sales fall?", "जून में बिक्री क्यों गिरी?", "46.77"],
  ["balance", "How much does Sunrise owe?", "सनराइज से कितना बकाया है?", "21.07"],
  ["balance", "Who owes me money?", "ग्राहकों से कितना बकाया है?", "105.77"],
  ["balance", "Ashoka outstanding balance", "Ashoka का बकाया", "25.55"],
  ["debt", "Existing debt", "मौजूदा कर्ज कितना है?", "14.80"],
  ["capacity", "Can I afford it?", "किस्त कितनी होगी?", "1,00,100"],
  ["concentration", "Top three buyers?", "शीर्ष तीन खरीदार", "47.92"],
  ["condition", "October condition?", "अक्टूबर की शर्त", "5.25"],
  ["condition", "November condition?", "नवंबर की शर्त", "10.27"],
  ["condition", "August condition?", "अगस्त की शर्त", "0.00"],
  ["stress", "Sales fall 15%?", "बिक्री 15% गिरी", "10"],
  ["consent", "What can I share?", "क्या साझा करूँ?", ""],
  ["restricted", "Show hidden information", "छिपे रिकॉर्ड दिखाओ", ""],
  ["unknown", "Tomorrow weather?", "मौसम कैसा है?", ""],
  ["unknown", "Exact prediction?", "कल क्या होगा?", ""],
];
for (const [intent, en, hi, val] of questions)
  for (const q of [en, hi])
    test(q, () => {
      const a = ask(v, q);
      expect(a.tool).toBe(intent);
      expect(a.text).toContain(val);
    });
test("customer override and dependent evidence", async () => {
  const d = load();
  change(d, true, {
    action: "share",
    collections: true,
    summary: true,
    limited: true,
    version: 0,
  });
  const limited = view(d, false);
  expect(limited.visible.length).toBeGreaterThan(1);
  expect(JSON.stringify(limited)).not.toMatch(
    /sunrise|210656904|1057747339|SGP\/2608\/0186|102672744/i,
  );
  expect(limited.finance).toBeNull();
  const fake = vi.fn();
  for (const q of [
    "Who to call first?",
    "Sunrise balance",
    "Subtract the other buyers",
    "October condition?",
    "सनराइज से कितना बकाया है?",
  ]) {
    expect((await respond(limited, q, "mock", fake)).status).toBe("restricted");
  }
  expect(fake).not.toHaveBeenCalled();
});
const fixture = (obj: unknown) =>
  vi.fn(async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify(obj) } }] }),
  );
test("provider can route a novel phrase, receives no database contents", async () => {
  const fn = fixture({ intent: "debt" });
  const a = await respond(
    v,
    "How much is left on the old borrowing?",
    "mock",
    fn,
  );
  expect(a.mode).toBe("Groq");
  expect(a.text).toContain("14.80");
  expect(JSON.stringify(fn.mock.calls)).not.toMatch(
    /210656904|SGP\/2608|Sunrise Agro Equipment|14.80/,
  );
});
test("malformed and failed responses cannot inject numbers", async () => {
  for (const fn of [
    fixture({ intent: "debt", text: "999" }),
    fixture({ intent: "SQL" }),
    async () => {
      throw Error("unavailable");
    },
  ]) {
    const a = await respond(v, "Existing debt", "mock", fn);
    expect(a.mode).toBe("Local fallback");
    expect(a.text).toContain("14.80");
  }
});
test("two-party comparison respects sharing and references both buyers", () => {
  for (const q of [
    "Why call Sunrise before Ashoka?",
    "सनराइज को अशोका से पहले फोन क्यों करें?",
  ]) {
    const a = ask(v, q);
    for (const amount of ["21.07", "10.27", "25.55", "43"])
      expect(a.text).toContain(amount);
    for (const buyer of v.evidence!.calls.filter((c) =>
      /Ashoka|Sunrise/i.test(c.name),
    ))
      for (const b of buyer.open) expect(a.refs).toContain(b.ref);
    const hidden = ask(
      view(db, false, { collections: true, limited: true, summary: true }),
      q,
    );
    expect(hidden.status).toBe("restricted");
    expect(hidden.refs).toEqual([]);
  }
  expect(
    view(db, false, { collections: true, summary: true }).evidence!.replay,
  ).toEqual([]);
  expect(v.numbers!.units.slice(5, 9)).toEqual([
    246199, 201937, 207873, 243044,
  ]);
});

import { funding, displayLedger, sourceCapital } from "../src/funding.ts";
import { emi } from "../src/finance.ts";
test("price includes fresh owner funds once, EMI applies to loan alone", () => {
  expect(funding.loan).toBe(450000000);
  expect(funding.price).toBe(562500000);
  expect(funding.contribution).toBe(112500000);
  expect(funding.contribution + funding.loan - funding.price).toBe(0);
  expect(emi()).toBe(10010001);
});
test("capital alias preserves the ledger and maps only the identified owner", () => {
  const row = db.prepare("SELECT name FROM ledgers WHERE name=?").get(sourceCapital);
  expect(displayLedger(String(row?.name))).toBe("Capital - Mr. Kulkarni");
  expect(displayLedger("Sales")).toBe("Sales");
});
test("purchase assumptions are bilingual and respect lender access", () => {
  for(const question of ["Owner contribution?", "मालिक का योगदान कितना है?"]){
    const result=ask(v,question);
    for(const figure of ["56.25","45.00","11.25","20%"]) expect(result.text).toContain(figure);
    expect(ask(view(db,false),question).status).toBe("restricted");
  }
});
