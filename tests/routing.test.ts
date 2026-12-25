import { test, expect, vi } from "vitest";
import { load } from "../src/import.ts";
import { view } from "../src/case.ts";
import { respond } from "../src/assistant.ts";

const db = load();
const owner = view(db, true);
const lender = view(db, false, { summary: true, collections: true });
const limited = view(db, false, {
  summary: true,
  collections: true,
  limited: true,
});
const withheld = view(db, false);
const questions = [
  "Who owes me money, and who should I call first?",
  "Can I afford a ₹45 lakh machine loan? What would the monthly payment do to my cash?",
  "The bank is asking why sales dropped in June and July. What do I tell them?",
  "What should I share with the lender, and what does it say about me?",
  "Is revenue stable?",
  "How much does it already owe, and can it carry ₹45 lakh more?",
  "How dependent is it on its top 3 customers? Are any of them paying late?",
  "What should I ask the owner for before I make an offer?",
];
const expected = [
  [/Sunrise.*first/i, /105\.77/, /10\.27/, /Ashoka.*25\.55/i, /Bharat Rail/],
  [
    /1,00,100/,
    /42\.41/,
    /30\.39/,
    /4 months/,
    /Sunrise.*9\.89/,
    /6 months/,
    /15%.*69\.81/,
    /10 months/,
    /conditional|only if|subject to/i,
  ],
  [
    /May.*53\.28.*2,46,199/,
    /June.*46\.77.*2,01,937/,
    /July.*47\.51.*2,07,873/,
    /August.*54\.14.*2,43,044/,
    /cause.*unknown|books.*(cannot|do not)/i,
    /order/i,
    /production/i,
  ],
  [
    /sales/i,
    /debt/i,
    /47\.92%/,
    /collection/i,
    /10\.27/,
    /withhold|hide/i,
    /cannot assess/i,
  ],
  [
    /stable|uneven|volatile/i,
    /46\.77.*61\.50/,
    /June.*46\.77/,
    /July.*47\.51/,
    /August.*54\.14/,
  ],
  [
    /principal.*14\.80/i,
    /15\.72/,
    /1,00,100/,
    /4\.47/,
    /tax/i,
    /stock/i,
    /cash/i,
    /conditional|only if|subject to/i,
  ],
  [
    /47\.92%/,
    /Ashoka[^;]*25\.55[^;]*43 days/,
    /Deccan[^;]*17\.85[^;]*48 days/,
    /Meridian[^;]*6\.79[^;]*26 days/,
    /separately.*Sunrise.*21\.07.*10\.27/i,
    /contractual lateness is unknown/i,
  ],
  [
    /bank statements/i,
    /GST/i,
    /income.tax returns/i,
    /machine quotation/i,
    /proof.*owner.*contribution/i,
    /Sunrise.*recovery plan/i,
  ],
];
const offline = (v: typeof owner, q: string) => respond(v, q, "");
questions.forEach((q, i) => {
  test(q, async () => {
    const a = await offline(i < 4 ? owner : lender, q);
    expect(a.mode).toBe("Local");
    expect(a.status).toBe("verified");
    for (const part of expected[i]) expect(a.text).toMatch(part);
    if (i === 0)
      for (const c of owner.evidence!.calls) expect(a.text).toContain(c.name);
  });
  test("restricted · " + q, async () => {
    for (const v of [withheld, limited]) {
      const a = await offline(v, q);
      expect(JSON.stringify(a)).not.toMatch(
        /Sunrise|Ashoka|Deccan|Meridian|21\.07|10\.27|105\.77|4\.47|30\.39|9\.89|69\.81|SGP\//i,
      );
      expect(a.refs).toEqual([]);
      if (v === limited && [2, 4].includes(i))
        expect(a.text).toContain("46.77");
      else if (v === limited && i === 6)
        expect(a.text).toMatch(/47\.92%.*cannot assess/i);
      else expect(a.status).toBe("restricted");
    }
  });
});
test("Marathi gets an English language notice without calling the provider", async () => {
  const provider = vi.fn();
  for (const q of [
    "मला आधी कोणाला फोन करावा लागेल?",
    "माझे किती पैसे बाकी आहेत?",
    "मी कोणाला आधी फोन करू?",
    "मी हे कर्ज घेऊ शकतो का?",
  ]) {
    const a = await respond(owner, q, "mock", provider);
    expect(a.text).toMatch(/Marathi is not supported/);
    expect(a.text).not.toMatch(/[\u0900-\u097f]/);
  }
  expect(provider).not.toHaveBeenCalled();
});
test("bank alone does not imply capacity and share of sales means concentration", async () => {
  for (const [q, tool] of [
    ["The bank wants to know about the July revenue dip", "sales"],
    ["What share of sales comes from the top three buyers?", "concentration"],
    ["Which documents should the bank request before approving?", "capacity"],
    ["Bank?", "unknown"],
  ])
    expect((await offline(lender, q)).tool).toBe(tool);
});
test("summary alone never supplies bills or a cash assessment", async () => {
  const summary = view(db, false, { summary: true, collections: false });
  for (const q of questions) {
    const a = await offline(summary, q);
    expect(a.refs).toEqual([]);
    expect(a.text).not.toMatch(
      /Sunrise|Ashoka|Deccan|Meridian|21\.07|10\.27|105\.77|4\.47|30\.39|9\.89|69\.81/i,
    );
  }
});
