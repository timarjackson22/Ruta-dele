// v309: the app must never leave the phone dimmed. Android keeps the brightness the app set (a window attribute) across page
// reloads; a reloaded page used to think it was at full brightness and never restored it (S24: the app looked darker than the
// rest of the phone after the update reloads). Mock bridge records setBrightness calls.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await c.addInitScript(() => { const log = (window.__br = []); window.AndroidTTS = { keepScreenOn() {}, setBrightness(v) { log.push(v); } }; });
  const p = await c.newPage(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  await p.goto(URL + "#practicar"); await p.waitForTimeout(2200);
  rec("On start the app resets the phone's brightness (setBrightness(-1))", await p.evaluate(() => window.__br.includes(-1)), await p.evaluate(() => JSON.stringify(window.__br)));
  await p.evaluate(() => { window.__br.length = 0; Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  rec("Coming back to the app resets it too", await p.evaluate(() => window.__br.includes(-1)), await p.evaluate(() => JSON.stringify(window.__br)));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
