// v340: dumps every unit and guide as rendered (text, sections, tables, practice items) to /tmp/aud/units.json for tools/curric/taught_audit.py
const { chromium, devices } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = "#guias"; }); await p.waitForTimeout(800);
  const guides = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='#guia-']")].map((a) => a.getAttribute("href").slice(1)))]);
  const routes = []; ["a1","a2","b1","b2","c1","c2"].forEach((l) => { for (let i = 1; i <= 12; i++) routes.push(l + "-u" + i); }); routes.push(...guides);
  const out = {};
  for (const r of routes) { await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(800);
    const g = await p.evaluate(async (r) => { const app = document.getElementById("app"); const text = app ? app.innerText : ""; if (!text || /not found|no such/i.test(text.slice(0, 200)) && text.length < 400) return null;
      let T = null; try { T = window.__sk.topic(r); } catch (e) {}
      const secs = T ? T.secs.map((s) => ({ name: s.name, text: String(s.text || "").slice(0, 4000), tables: (s.tables || []).map((t) => ({ h: t.h || t.head, rows: t.rows })), words: s.words, items: (s.items || []).map((it) => ({ t: it.t, q: String(it.q), a: it.a, ins: it.ins })) })) : [];
      let px = null; if (!document.getElementById("runner")) { window.__lf && window.__lf.mOpen && window.__lf.mOpen(); await new Promise((z) => setTimeout(z, 250)); }
      const R = document.getElementById("runner"); if (R) { const go = R.querySelector('[data-act="px-start"], [data-act="px-go"], .btn.primary'); go && go.click(); await new Promise((z) => setTimeout(z, 150)); const PX = window.__pv.px(); if (PX) px = { instr: PX.instr, items: PX.items.map((it) => ({ t: it.t, q: String(it.q), a: it.a, opts: it.opts, c: it.c, ins: it.ins })) }; }
      return { title: T ? T.title : document.title, lvl: T ? T.lvl : "", text, secs, px }; }, r);
    if (g) out[r] = g; }
  fs.writeFileSync("/tmp/aud/units.json", JSON.stringify(out)); console.log(Object.keys(out).length, "routes"); await b.close(); })();
