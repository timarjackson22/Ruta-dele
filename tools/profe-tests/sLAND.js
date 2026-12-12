// v413 — Profe lands on the practice icons when opened or reopened; a half-done exercise is offered as «Continue»; «‹ All practice» stays at the top of every exercise.
const { open } = require("./h.js");
(async () => { const H = await open({ home: true }); const p = H.p; const R = [];
 const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " " + JSON.stringify(i))); };
 await p.click('#tutor [data-act="pr-type"][data-v="trans"]'); await H.wait(1200);
 await p.evaluate(() => document.querySelector('[data-act="t-close"]').click()); await H.wait(500);
 await p.evaluate(() => document.querySelector('[data-act="t-open"]').click()); await H.wait(800);
 const a = await p.evaluate(() => ({ icons: !!document.querySelector("#tutor .prapps"), resume: (document.querySelector("#tutor .prresume") || {}).innerText }));
 rec("reopening lands on the practice icons with «Continue» for the half-done exercise", a.icons && /Translate/.test(a.resume || ""), a);
 
 await p.click("#tutor .prresume"); await H.wait(800);
 const b = await p.evaluate(() => ({ ex: !!document.querySelector('#tutor [data-act="pr-exit"]'), icons: !!document.querySelector("#tutor .prapps") }));
 rec("Continue goes back into the exercise", b.ex && !b.icons, b);
 await p.evaluate(() => { const s = document.querySelector("#tutor .tscroll"); s.scrollTop = 400; }); await H.wait(300);
 const c = await p.evaluate(() => { const e = document.querySelector('#tutor [data-act="pr-exit"]').getBoundingClientRect(), s = document.querySelector("#tutor .tscroll").getBoundingClientRect(); return { top: e.top - s.top, h: e.height }; });
 rec("«‹ All practice» stays at the top while the exercise scrolls", c.top > -2 && c.top < 40 && c.h >= 38, c);
 
 await p.evaluate(() => { window.__hoyNot = 1; window.__tc && 0; document.querySelector('#tutor [data-act="t-tab"][data-v="hist"]').click(); }); await H.wait(400);
 await p.evaluate(() => document.querySelector('[data-act="t-close"]').click()); await H.wait(400);
 await p.evaluate(() => document.querySelector('[data-act="t-open"]').click()); await H.wait(600);
 rec("reopening from Settings lands on the icons too", await p.evaluate(() => !!document.querySelector("#tutor .prapps")), "");
 rec("no page errors", !H.errs.length, H.errs);
 console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
