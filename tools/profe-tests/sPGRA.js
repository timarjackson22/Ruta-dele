// v361 (S24: «text partially covered» — page view with read-aloud on; «ensure that does not happen for other pages»).
// Page view keeps every page above the bottom controls — the pager, or the taller read-aloud player while reading — on
// several phone sizes, whether the pages were cut before reading started or re-cut while it plays.
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const ROUTES = (process.argv[2] || "a1-u3,a2-u1,b1-u3,guia-conjugacion").split(",");
const SIZES = [[412, 915], [384, 854]];
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + m); };
(async () => { const b = await chromium.launch();
  for (const [w, h] of SIZES) for (const r of ROUTES) for (const rebuild of [false, true]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, serviceWorkers: "block" })).newPage();
    await p.goto(URL + "#" + r); await p.waitForTimeout(2200);
    await p.evaluate(() => { if (!window.__lf.state().on) window.__lf.toggle(); }); await p.waitForTimeout(1200);
    await p.click("#nb-ra"); await p.waitForTimeout(1600);
    if (rebuild) { await p.evaluate(() => window.__lf.build()); await p.waitForTimeout(1200); }
    const bad = await p.evaluate(async () => { const out = []; const n = window.__lf.state().n;
      for (let i = 0; i < n; i++) { window.__lf.go(i); await new Promise((r) => setTimeout(r, 200)); const pl = document.getElementById("ra-player"); if (!pl) { out.push("no player"); break; }
        const pt = pl.getBoundingClientRect().top; const els = [...document.querySelectorAll("main tr, main p, main li, main h2, main h3, main .dlgcard, main .rule")].filter((e) => e.offsetHeight && !e.closest(".pg-off"));
        const over = els.filter((e) => { const q = e.getBoundingClientRect(); return q.bottom > pt + 2 && q.top < innerHeight; });
        if (over.length) out.push("page " + (i + 1) + ": «" + over[0].textContent.trim().slice(0, 40) + "»"); }
      return { n, out }; });
    ok(!bad.out.length, w + "×" + h + " #" + r + (rebuild ? " (re-cut while reading)" : "") + ": " + bad.n + " pages, nothing under the player" + (bad.out.length ? " — " + bad.out.slice(0, 3).join("; ") : ""));
    await p.close(); }
  console.log((fail ? "FAILED " + fail + " of " : "ALL ") + (pass + fail) + (fail ? "" : " PASS")); await b.close(); process.exit(fail ? 1 : 0); })();
