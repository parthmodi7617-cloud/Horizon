import { chromium } from "playwright-core";
import chrome from "@sparticuz/chromium";
import fs from "fs";
const browser = await chromium.launch({
  args: chrome.args,
  executablePath: await chrome.executablePath(),
  headless: true,
});
try {
  const o = await browser.newPage({ viewport: { width: 360, height: 820 } });
  const l = await browser.newPage({ viewport: { width: 1300, height: 880 } });
  for (const p of [o, l]) {
    p.setDefaultTimeout(7500);
    p.on("pageerror", (e) => console.log(e.message));
    p.on("console", (x) => {
      if (x.type() === "error") console.log(x.text().slice(0, 150));
    });
  }
  if (process.env.HORIZON_TEST_COPY !== "yes")
    throw Error(
      "Use a clean, disposable copy only. This test changes the demo loan file.",
    );
  const url = "http://127.0.0.1:3000/";
  const click = (p, n) => p.getByText(n, { exact: true }).first().click();
  const wait = (p, n) => p.getByText(n).first().waitFor();
  await l.goto(url);
  await wait(l, "Cannot assess");
  await o.goto(url + "#owner=" + fs.readFileSync("data/owner.key", "utf8"));
  await wait(o, "Namaste");
  await o.screenshot({ path: "docs/Owner.png" });
  await click(o, "See bills");
  await click(o, "0186");
  await wait(o, "Sales voucher");
  await o.locator(".shade button").click();
  await click(o, "Loan");
  await click(o, "Sales −15%");
  await click(o, "No Sunrise");
  await click(o, "Share");
  await o.locator("input").first().check();
  await click(o, "Preview");
  await wait(o, "Lender preview");
  await click(o, "Confirm sharing");
  await wait(l, "Net sales");
  await click(l, "Ask");
  await click(l, "Who to call first?");
  await wait(l, "outside the shared view");
  await click(l, "Requests");
  await l.locator("textarea").fill("Please share a payment plan");
  await click(l, "Send request");
  await wait(o, "Please share");
  await o.locator("input").last().check();
  await click(o, "Confirm sharing");
  await o.locator("textarea").fill("I will review the August bills.");
  await click(o, "Send reply");
  await click(l, "Propose 60-day condition");
  await click(o, "Accepted");
  await wait(l, "Historical replay");
  await click(l, "Home");
  await click(l, "31 Aug");
  await wait(l, "All open bills");
  await click(l, "31 Oct");
  await wait(l, "₹5.25L across");
  await l.waitForTimeout(400);
  await l.screenshot({ path: "docs/Lender.png" });
  await o.locator("input").last().uncheck();
  await click(o, "Confirm sharing");
  await wait(l, "Cannot assess");
  if ((await l.locator("body").innerText()).includes("Sunrise"))
    throw Error("leak");
  console.log("Full loop OK");
} finally {
  await browser.close();
}
