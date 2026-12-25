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
  const checkWidth = async (p) => {
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      throw Error("Page overflow");
  };
  await o.setViewportSize({ width: 1440, height: 960 });
  await o.waitForTimeout(1000);
  await o.screenshot({ path: "docs/Desktop.png" });
  await o.locator(".priorityProof summary").click();
  await o.locator(".barValues").last().getByText(/Ashoka/).waitFor();
  await o.screenshot({ path: "docs/Compare.png" });
  await o.locator(".priorityProof summary").click();
  await o.locator(".months button").nth(6).click();
  await wait(o, "Jun · ₹46.77L");
  await o.setViewportSize({ width: 360, height: 820 });
  await click(o, "हिंदी");
  await wait(o, "नमस्ते");
  await o.waitForTimeout(900);
  await o.screenshot({ path: "docs/Hindi.png" });
  await click(o, "पूछें");
  await click(o, "सनराइज को अशोका से पहले फोन क्यों करें?");
  await wait(o, "43 दिन");
  if (await o.evaluate(() => document.documentElement.scrollWidth > 360))
    throw Error("Hindi overflow");
  await click(o, "English");
  await click(o, "Home");
  await o.waitForTimeout(900);
  await o.screenshot({ path: "docs/Owner.png" });
  await checkWidth(o);
  await click(o, "See bills");
  await checkWidth(o);
  await click(o, "0186");
  await wait(o, "Sales voucher");
  await checkWidth(o);
  await o.locator(".shade button").first().click();
  await click(o, "Loan");
  await o.locator(".chart button").first().click();
  await wait(o, "2025-12");
  await checkWidth(o);
  await click(o, "Sales −15%");
  await o.locator(".compare .active").getByText("69.81L").waitFor();
  await o.setViewportSize({ width: 1400, height: 1020 });
  await o.waitForTimeout(500);
  await o.screenshot({ path: "docs/Loan.png" });
  await o.setViewportSize({ width: 360, height: 820 });
  await checkWidth(o);
  await click(o, "No Sunrise");
  await click(o, "Ask");
  await click(o, "पहले किसे फोन करें?");
  await wait(o, "पहले Sunrise");
  await click(o, "SGP/2608/0186");
  await wait(o, "Sales voucher");
  await o.locator(".shade button").first().click();
  await checkWidth(o);
  await click(o, "Share");
  await o.locator("input").first().check();
  await click(o, "Preview");
  await wait(o, "Lender preview");
  await checkWidth(o);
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
  await click(l, "Play history");
  await wait(l, "All open bills");
  await wait(l, "₹5.25L across");
  await click(l, "Pause");
  await click(l, "31 Aug");
  await wait(l, "All open bills");
  await l.locator(".turning > button").click();
  await wait(l, "₹5.25L across");
  await l.waitForTimeout(400);
  await l.screenshot({ path: "docs/Lender.png" });
  await l.locator(".turning .wrap button").first().click();
  await wait(l,"Follow this invoice");
  await l.locator(".ageTrack button").nth(1).click();
  await wait(l,"Within 60 days");
  await l.locator(".ageTrack button").nth(2).click();
  await wait(l,"Over 60 days at this checkpoint");
  await l.screenshot({path:"docs/Invoice.png"});
  await o.locator("input").nth(2).check();
  await click(o, "Confirm sharing");
  await wait(l, "Cannot assess");
  if (await l.locator(".billTrail").count()) throw Error("Invoice trail remained open");
  if ((await l.locator("body").innerText()).includes("Sunrise"))
    throw Error("leak");
  await l.waitForTimeout(500);
  await l.screenshot({ path: "docs/Privacy.png" });
  await click(l, "Bills");
  await wait(l, "Bharat Rail");
  if ((await l.locator("body").innerText()).includes("Sunrise"))
    throw Error("restricted customer");
  await click(l, "Ask");
  await l.locator("input").fill("What is the Sunrise balance?");
  await l.locator("form button").click();
  await wait(l, "outside the shared view");
  console.log("Full loop OK");
} finally {
  await browser.close();
}
