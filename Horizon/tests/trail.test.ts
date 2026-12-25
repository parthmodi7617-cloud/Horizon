import { test, expect, vi } from "vitest";
import { view } from "../src/case.ts";
import { load } from "../src/import.ts";
import { firstFailure, traceBill } from "../src/trail.ts";
import { respond } from "../src/assistant.ts";

const db = load();
const owner = view(db,true);
const e = owner.evidence!;
test("first failure comes from the historical checks",()=>{
  const i=firstFailure(e);
  expect(e.replay[i].day).toBe("2026-10-31");
  expect(firstFailure({...e,replay:e.replay.slice(0,i)})).toBe(-1);
});
test("the same invoice crosses 60 days in October",()=>{
  const trail=traceBill(e,"SGP/2608/0186");
  expect(trail.map(r=>r.flagged)).toEqual([false,false,true,true]);
  expect(trail[2].bill!.age-trail[1].bill!.age).toBe(31);
});
test("later bills do not appear at earlier checkpoints",()=>{
  expect(traceBill(e,"SGP/2611/0252").map(r=>!!r.bill)).toEqual([false,false,false,true]);
});
test("no replay for restricted views or prior to acceptance",()=>{
  for(const limited of [false,true]){
    const v=view(db,false,{collections:true,summary:true,limited});
    expect(firstFailure(v.evidence)).toBe(-1);
    expect(traceBill(v.evidence,"SGP/2608/0186")).toEqual([]);
  }
});
test.each(["मी हे कर्ज घेऊ शकतो का?", "मी प्रथम कुणाला फोन करू?", "किती पैसे बाकी आहेत?", "कोणाकडे सर्वात जास्त थकबाकी आहे?", "मी काय सांगू?"])("Marathi notice for %s",async q=>{
  const remote=vi.fn();
  const a=await respond(owner,q,"mock",remote);
  expect(a.text).toContain("Marathi is not supported");
  expect(a.refs).toEqual([]);
  expect(remote).not.toHaveBeenCalled();
});
test("bank alone is not an affordability question",async()=>{
  expect((await respond(owner,"Which bank?","")).status).toBe("unknown");
});
test("a comparison still answers both parties",async()=>{
  const a=await respond(owner,"Why call Sunrise before Ashoka?","");
  expect(a.text).toMatch(/Sunrise.*10\.27.*Ashoka.*25\.55/);
});
