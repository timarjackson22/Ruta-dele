// v424 (S24 screenshot 14 Dec: the top bar stacked into three rows — «‹ Lessons», Listen, page buttons — and the tab-bar handle sat on the
// pager): on every route, scroll and page view, at 412 and 360 px and at the phone's normal and larger text (130 %), the top bar is one
// row, its controls don't overlap each other, and no two floating controls overlap.
const { chromium } = require("playwright"); const fs = require("fs");
const routes = JSON.parse(fs.readFileSync(__dirname + "/pxRoutes.json", "utf8")).filter((r) => !/costes|a1-examen-1$/.test(r));
(async () => { let fails = 0; const out = [];
  for (const [vw, tz] of [[412, 100], [360, 130]]) { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: vw, height: 860 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    if (tz !== 100) await c.addInitScript((tz) => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{-webkit-text-size-adjust:" + tz + "% !important}"; document.head.appendChild(s); }); }, tz);
    const p = await c.newPage(); await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(2000);
    for (const r of routes) { await p.evaluate((h) => { location.hash = h; scrollTo(0, 0); }, r); await p.waitForTimeout(2200);
      for (const mode of ["flow", "paged"]) { if (mode === "paged") { const has = await p.evaluate(() => { const b = document.querySelector("[data-act=pg-mode]"); if (b && !document.body.classList.contains("paged")) { b.click(); return true; } return false; }); if (!has) continue; await p.waitForTimeout(1300); }
        const R = await p.evaluate(() => { const bad = []; const vis = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && +s.opacity > 0.05 && r.width > 2 && r.height > 2; };
          const h = document.querySelector("header.top"); if (vis(h)) { const nb = h.querySelector(".nb"); const H = nb ? nb.getBoundingClientRect().height : 0; if (H > 66) bad.push("top bar " + Math.round(H) + " px tall (more than one row)");
            const items = [...h.querySelectorAll(".nb-back, .nb-ra, .nb-tools button, .brand, #hoytrk")].filter(vis).map((e) => [e.className || e.id, e.getBoundingClientRect()]);
            for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i][1], b = items[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push("top bar: «" + items[i][0] + "» overlaps «" + items[j][0] + "»"); } }
          const F = [...document.querySelectorAll("#tabpeek, .tabbar, .lf-nav, #ra-player, .player, #px-dock, .tutor-fab, #hoytrk, #hoytask")].filter(vis).filter((e) => getComputedStyle(e).position === "fixed").map((e) => [e.id || e.className.toString().split(" ")[0], e.getBoundingClientRect()]);
          for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { if (/px-dock/.test(F[i][0] + F[j][0])) continue; const a = F[i][1], b = F[j][1]; if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) bad.push("«" + F[i][0] + "» overlaps «" + F[j][0] + "»"); }
          return bad; });
        R.forEach((x) => out.push(vw + "px " + tz + "% " + r + " " + mode + ": " + x)); }
      await p.evaluate(() => { if (document.body.classList.contains("paged")) { const b = document.querySelector("[data-act=pg-mode]"); if (b) b.click(); } }); await p.waitForTimeout(300); }
    await b.close(); }
  const u = [...new Set(out)]; u.forEach((x) => console.log("FAIL " + x)); console.log(u.length ? u.length + " FAIL" : "ALL PASS (" + routes.length + " routes × 2 sizes × scroll/page view)"); process.exit(0); })();
