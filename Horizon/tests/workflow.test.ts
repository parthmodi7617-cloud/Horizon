import { test, expect } from "vitest";
import { load } from "../src/import.ts";
import { view, change, state, ask } from "../src/case.ts";
const db = load();
function update(owner: boolean, action: string, props = {}) {
  change(db, owner, { version: state(db).version, action, ...props });
}
test("permission changes, two-way request, and revocation", () => {
  expect(view(db, false).numbers).toBeNull();
  expect(() =>
    update(false, "share", { summary: true, collections: true }),
  ).toThrow();
  expect(() => update(false, "preview")).toThrow();
  expect(
    view(db, false, { summary: true, collections: true }).finance,
  ).toBeTruthy();
  expect(view(db, false).evidence).toBeNull();
  update(true, "share", { summary: true, collections: false });
  const v = view(db, false);
  expect(v.numbers?.revenue).toBe(6557806250);
  expect(v.evidence).toBeNull();
  expect(v.finance).toBeNull();
  for (const q of [
    "Show Sunrise",
    "Use subtraction",
    "Who owes me?",
    "What if sales fall 15%?",
  ]) {
    expect(ask(v, q).refs).toEqual([]);
  }
  expect(JSON.stringify(v)).not.toMatch(
    /Sunrise|210656904|1057747339|102672744|SGP\/2608\/0186/,
  );
  update(false, "request", { note: "Please share" });
  expect(() => update(true, "reply", { note: "private" })).toThrow();
  update(true, "share", { summary: true, collections: true });
  update(true, "reply", { note: "Payment plan submitted" });
  expect(view(db, false).s.reply).toBe("Payment plan submitted");
  update(false, "propose");
  expect(() => update(false, "answer", { note: "Accepted" })).toThrow();
  update(true, "answer", { note: "Accepted" });
  expect(view(db, false).evidence!.replay[2].over60).toBe(52521564);
  expect(ask(view(db, false), "Who to call first?").refs).toHaveLength(8);
  update(true, "share", { summary: true, collections: false });
  expect(view(db, false).s.answer).toBe("");
  expect(view(db, false).s.reply).toBe("");
  expect(view(db, false).s.request).toBe("");
  expect(view(db, false).evidence).toBeNull();
  expect(view(db, true).evidence).toBeTruthy();
  expect(() =>
    change(db, true, {
      version: 0,
      action: "share",
      summary: true,
      collections: true,
    }),
  ).toThrow(/Record changed/);
});
