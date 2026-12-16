// v435 boot guard: a launch that never finished starting is reported by the next one, and the v433 call behaviour is turned off
// for that build. Run: node tools/profe-tests/sBOOT.js
const { chromium, devices } = require("playwright");
const PORT = process.env.PORT || 8766; let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log("PASS " + m); } else { fail++; console.log("FAIL " + m + (x ? "  " + x : "")); } };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await c.addInitScript(() => { window.__bootMs = 1500; });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:" + PORT + "/#inicio"); await p.waitForTimeout(500);
  const B = await p.evaluate(() => window.__BUILD);
  let r = await p.evaluate(() => JSON.parse(localStorage.getItem("rd-boot")));
  ok(r && r.b === B && !r.ok, "a fresh launch records itself at once (not yet ok)", JSON.stringify(r));
  await p.waitForTimeout(2500);
  r = await p.evaluate(() => JSON.parse(localStorage.getItem("rd-boot")));
  ok(r && r.ok === 1, "after the wait the launch is marked as started cleanly");
  ok(await p.evaluate(() => window.__vitals().some((x) => /started cleanly/.test(x))), "«started cleanly» is in the vitals");
  // a frozen launch of this build: the record stays without ok
  await p.evaluate((B) => { localStorage.setItem("rd-boot", JSON.stringify({ b: B, t: Date.now() - 20000, s: "route #ajustes", at: Date.now() - 18000, h: "#ajustes", l: ["21:25:01 [app] start"] })); localStorage.removeItem("rd-awareoff"); }, B);
  await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => window.__vcAwareOff === 1), "after a frozen launch of this build, the v433 call behaviour is off");
  const v = await p.evaluate(() => window.__vitals().join("\n"));
  ok(/LAST LAUNCH FROZE/.test(v) && /route #ajustes/.test(v) && /21:25:01 \[app\] start/.test(v), "the frozen launch is reported with its step, page and last lines", v.slice(-400));
  await p.evaluate(() => document.querySelector('a[href="#practicar"]') ? document.querySelector('a[href="#practicar"]').click() : (location.hash = "#practicar")); await p.waitForTimeout(600);
  ok(await p.evaluate(() => /Practice/.test((document.querySelector("h1") || {}).innerText || "")), "the app still navigates with it off");
  // a launch sent to the background is not counted
  await p.waitForTimeout(2500);
  const n0 = await p.evaluate(() => window.__vitals().filter((x) => /LAST LAUNCH FROZE/.test(x)).length);
  await p.evaluate((B) => { localStorage.setItem("rd-boot", JSON.stringify({ b: B, t: Date.now() - 9000, s: "scripts", at: Date.now() - 8000, bg: 1 })); localStorage.removeItem("rd-awareoff"); }, B);
  await p.reload(); await p.waitForTimeout(2000);
  ok(await p.evaluate((n0) => !window.__vcAwareOff && window.__vitals().filter((x) => /LAST LAUNCH FROZE/.test(x)).length === n0, n0), "a launch the learner left in the background is not counted as frozen");
  // another build's freeze is reported but does not switch this build off
  await p.evaluate(() => { localStorage.setItem("rd-boot", JSON.stringify({ b: "1", t: Date.now() - 9000, s: "scripts", at: Date.now() - 8000 })); localStorage.removeItem("rd-awareoff"); });
  await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !window.__vcAwareOff), "a freeze of another build doesn't switch this one off");
  ok(!errs.length, "no page errors", errs.join(" | "));
  console.log(pass + "/" + (pass + fail)); await b.close(); process.exit(fail ? 1 : 0);
})();
