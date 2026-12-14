// v332 (S24: «Profe icon is hiding off the screen too much»): on every route of the display audit, at 360 and 412 px, Profe's
// floating button is fully on screen after it moves out of the way (it no longer tucks into the right edge).
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const RT = JSON.parse(fs.readFileSync(path.join(__dirname, "pxRoutes.json"), "utf8")); const routes = (Array.isArray(RT) ? RT : RT.routes || Object.keys(RT)).map((x) => (typeof x === "string" ? x : x.h || x.route || x.hash)).filter(Boolean);
(async () => { const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || i == null ? "" : "  " + i)); };
  for (const W of [360, 412]) { const c = await b.newContext({ viewport: { width: W, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" }); await c.addInitScript(() => { window.__noWin = 1; });
    const p = await c.newPage(); await p.goto(URL + "#inicio"); await p.waitForTimeout(1500); const bad = []; let seen = 0;
    for (const h of routes) { await p.evaluate((h) => { location.hash = h.replace(/^#?/, "#"); scrollTo(0, 0); }, h); await p.waitForTimeout(900);
      for (const y of [0, 600]) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(250); await p.evaluate(() => window.__fabDodge && window.__fabDodge()); await p.waitForTimeout(450);
        const s = await p.evaluate(() => { const f = document.getElementById("tutor-fab"); if (!f || getComputedStyle(f).display === "none" || !f.getBoundingClientRect().width) { /* v424: Profe is a tab, or in the top bar */ const alt = [...document.querySelectorAll(".tabbar .tb-profe, .nb-profe")].find((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== "none" && r.width > 10 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }); if (!alt) return null; const r = alt.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), tuck: false, tr: "" }; } const r = f.getBoundingClientRect();
          return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), tuck: f.classList.contains("fab-tuck"), tr: f.style.transform }; });
        if (!s) continue; seen++; if (s.tuck || s.l < 0 || s.r > W || s.t < 0 || s.b > 800) bad.push(h + "@" + y + " " + JSON.stringify(s)); } }
    rec(W + " px: Profe's button fully on screen on every route (" + seen + " checks)", seen > 10 && !bad.length, bad.slice(0, 5).join(" | ")); await c.close(); }
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
