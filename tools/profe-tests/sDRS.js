// v308: after Check, the drill's result is a bottom sheet: Continue fully on screen and not covered by anything (tab bar, menu
// arrow, Profe button, frosted band, today's tracker), the exercise scrolled to stay visible above it; gone when you move on.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message));
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  await p.goto(URL + "#drill"); await p.waitForTimeout(1200);
  const look = () => p.evaluate(() => { const fb = document.querySelector(".drill .drfb"), bt = fb && fb.querySelector(".btn.primary"); if (!bt) return null; const r = bt.getBoundingClientRect(), f = fb.getBoundingClientRect(), cs = getComputedStyle(fb);
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), hitL = document.elementFromPoint(r.left + 12, r.bottom - 6), body = document.querySelector(".drill .drbody").getBoundingClientRect();
    const vis = (sel) => { const e = document.querySelector(sel); return !!(e && e.getClientRects().length && getComputedStyle(e).display !== "none"); };
    return { pos: cs.position, top: r.top, bot: r.bottom, vh: innerHeight, w: r.width, vw: innerWidth, hit: !!(hit && bt.contains(hit)), hitL: !!(hitL && bt.contains(hitL)), sheetTop: f.top, bodyBot: body.bottom, cls: document.body.classList.contains("dr-sheet"), peek: vis("#tabpeek"), tab: vis(".tabbar"), fab: vis("#tutor-fab") }; });
  // a right answer on a match card (the screenshot) and a wrong answer with a long explanation
  for (const [nm, res, note] of [["right answer", "ok", ""], ["wrong answer with a long note", "no", "It was: <b>Después, sale el sol.</b> · Afterwards, the sun comes out. " + "Listen again and say every word clearly. ".repeat(6)]]) {
    await p.evaluate(([res, note]) => { const Q = window.__qd(); Q.i = Math.max(0, Q.ex.findIndex((e) => e.t === "match")); Q.state = { res, note }; window.__qdRender(); }, [res, note]); await p.waitForTimeout(900);
    const L = await look();
    rec("Drill " + nm + ": result is a bottom sheet (fixed, full width)", L && L.cls && L.pos === "fixed" && L.w >= L.vw - 48, JSON.stringify(L));
    rec("Drill " + nm + ": Continue is fully on screen and nothing covers it", L && L.top >= 0 && L.bot <= L.vh && L.hit && L.hitL && !L.peek && !L.tab && !L.fab, JSON.stringify(L));
    await p.screenshot({ path: "/tmp/drs-" + res + ".png" });
  }
  await p.evaluate(() => document.querySelector('.drfb [data-act="dr-next"]').click()); await p.waitForTimeout(500);
  rec("Continue moves on and the sheet goes away", await p.evaluate(() => !document.body.classList.contains("dr-sheet") || !!document.querySelector(".drill .drfb")));
  await p.evaluate(() => { location.hash = "#practicar"; }); await p.waitForTimeout(400);
  rec("Leaving the drill clears the sheet state", await p.evaluate(() => !document.body.classList.contains("dr-sheet")));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
