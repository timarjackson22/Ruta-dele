// v354 — Quick drill variety and today's tracker on an unfinished step (S24: «canción» in every drill; «Next ›» skipped
// the half-done Quick drill). Pools keep every distinct question (the old key merged all «Which spelling is right?»),
// recently asked questions go last, the tracker says «Continue ›» back to the step you are on and the drill resumes there.
const { chromium, devices } = require("playwright"); const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "sVC.js"), "utf8"); const INIT = eval(src.match(/const INIT = (\(\) => \{[\s\S]*?\n\};)/)[1]);
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage(); await p.addInitScript(() => { window.__noWin = 1; });
  await p.goto(URL + "#hoy"); await p.waitForTimeout(1800);
  const pool = await p.evaluate(() => { const o = {}; ["a1", "a2", "b1"].forEach((lv) => { const P = __sk.pool(lv, "mix"), c = {}; P.forEach((d) => (c[d.type] = (c[d.type] || 0) + 1)); o[lv] = c; }); return o; });
  rec("Pools keep every distinct question (accent / misspell / spotfix / conj not merged into one)", (pool.a1.gap || 0) >= 2 && pool.a1.misspell > 1 && pool.a1.spotfix > 1 && pool.a1.conj > 1 && pool.b1.spotfix > 1, JSON.stringify(pool));
  // six mixed drills in a row at A1
  const runs = []; for (let k = 0; k < 6; k++) { await p.evaluate(() => { location.hash = "#inicio"; }); await p.waitForTimeout(150); await p.evaluate(() => { const s = __store(); s.qdLv = "a1"; s.qdF = "mix"; location.hash = "#drill"; }); await p.waitForTimeout(500);
    runs.push(await p.evaluate(() => window.__qd().ex.filter((e) => e.t === "sk").map((e) => __sk.key(e.d)))); await p.evaluate(() => { const q = window.__qd(); q.fin = 1; q.i = q.ex.length; }); }
  const all = runs.flat(), canc = all.filter((k) => /cancion/.test(k)).length, uniq = new Set(all).size;
  rec("Six A1 drills: «canción» at most once, lesson questions almost never repeat", canc <= 1 && uniq >= all.length - 2, "canción " + canc + " · " + uniq + "/" + all.length);
  // today's tracker
  await p.evaluate(() => { location.hash = "#hoy"; }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.qmap a[data-hoy="drill"]').click()); await p.waitForTimeout(700);
  await p.evaluate(() => { const q = window.__qd(); q.i = 5; window.__hoyProg && window.__hoyProg("drill", 5, q.ex.length); }); await p.waitForTimeout(100);
  await p.evaluate(() => { location.hash = "#inicio"; }); await p.waitForTimeout(700);
  const trk = await p.evaluate(() => { const a = document.querySelector("#hoytrk .ht-next"); return a ? { t: a.textContent.trim(), hoy: a.dataset.hoy, href: a.getAttribute("href"), aria: a.getAttribute("aria-label"), lbl: (document.querySelector("#hoytrk .ht-l") || {}).textContent, fits: a.getBoundingClientRect().right <= innerWidth } : null; });
  rec("Tracker on Home: «Continue ›» back to the unfinished Quick drill (never the next step)", trk && /^Continue/.test(trk.t) && trk.hoy === "drill" && /Quick drill/.test(trk.lbl) && trk.fits, JSON.stringify(trk));
  await p.evaluate(() => document.querySelector("#hoytrk .ht-next").click()); await p.waitForTimeout(700);
  const back = await p.evaluate(() => ({ h: location.hash, i: window.__qd() && window.__qd().i }));
  rec("Continue opens the drill where you left it (exercise 6), not a new drill", back.h === "#drill" && back.i === 5, JSON.stringify(back));
  // a step not opened yet says Start
  await p.evaluate(() => { const s = __store(); s.hoy.visit = ""; window.__hoyProg && window.__hoyProg(null); location.hash = "#practicar"; }); await p.waitForTimeout(700);
  const st = await p.evaluate(() => { const a = document.querySelector("#hoytrk .ht-next"); return a ? { t: a.textContent.trim(), hoy: a.dataset.hoy, first: window.__hoyPlan().find((x) => !x.done).id } : null; });
  rec("A step not started yet: «Start ›» on the first step left", st && /^Start/.test(st.t) && st.hoy === st.first, JSON.stringify(st));
  await b.close(); const n = R.filter(Boolean).length; console.log(n + "/" + R.length + " passed"); process.exit(n === R.length ? 0 : 1);
})();
