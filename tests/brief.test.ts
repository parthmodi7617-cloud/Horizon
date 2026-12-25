import { test, expect } from "vitest";
import { load } from "../src/import.ts";
import { view, change } from "../src/case.ts";
import { ask } from "../src/assistant.ts";

const db = load();
const owner = view(db, true);
const lender = view(db, false, { summary: true, collections: true });
const cases: [boolean, string, string[]][] = [
  [true, "Who owes me money, and who should I call first?", ["105.77", "Ashoka", "Call Sunrise"]],
  [true, "Can I afford a ₹45 lakh machine loan? What would the monthly payment do to my cash?", ["1,00,100", "42.41", "30.39", "conditions"]],
  [true, "The bank is asking why sales dropped in June and July. What do I tell them?", ["46.77", "47.51", "2,01,937", "do not show why"]],
  [true, "What should I share with the lender, and what does it say about me?", ["655.78", "14.80", "47.92", "confirm"]],
  [false, "Is revenue stable?", ["Not fully stable", "46.77", "54.14"]],
  [false, "How much does it already owe, and can it carry ₹45 lakh more?", ["14.80", "1,00,100", "4.47", "before tax"]],
  [false, "How dependent is it on its top 3 customers? Are any of them paying late?", ["47.92", "Ashoka", "Sunrise", "10.27", "unknown"]],
  [false, "What should I ask the owner for before I make an offer?", ["bank statements", "GST", "quotation", "contribution", "Sunrise"]],
];
for (const [isOwner, q, values] of cases)
  test(q, () => {
    const a = ask(isOwner ? owner : lender, q);
    expect(a.status).toBe("verified");
    for (const value of values) expect(a.text).toContain(value);
  });

test("restricted lender answers reveal nothing hidden", () => {
  const d = load();
  change(d, true, { action: "share", summary: true, collections: true, limited: true, version: 0 });
  const v = view(d, false);
  for (const [, q] of cases)
    expect(ask(v, q).text).not.toMatch(/sunrise|21\.07|10\.27|105\.77|4\.47/i);
});

test("Marathi is declined instead of answered in Hindi", () => {
  expect(ask(owner, "मला कोणाला आधी फोन करावा?").text).toContain("not supported");
});

test.each([
  [true, "Can I afford this machine?", "cash falling"],
  [true, "Why were June and July so weak?", "do not show why"],
  [true, "What will the bank learn about me?", "confirm"],
  [false, "Are sales consistent?", "Not fully stable"],
  [false, "Can they handle another loan?", "cover"],
  [false, "Any late payments from the biggest customers?", "unknown"],
  [false, "What documents do you need before an offer?", "quotation"],
] as const)("paraphrase for owner=%s: %s", (isOwner, q, value) => {
  expect(ask(isOwner ? owner : lender, q).text).toContain(value);
});
