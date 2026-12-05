// v321 (S24 screenshot: «Sonidos y alfabeto» under the Listen and page buttons): the top bar title never overlaps a button —
// every route, scroll view and page view, at 360 and 412 px, and when the bar's buttons arrive after the title was fitted.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const bad = []; for (const W of (process.argv[2] ? [+process.argv[2]] : [360, 412])) {
  const ctx = await b.newContext({ ...devices["Pixel 7"], viewport: { width: W, height: 860 }, serviceWorkers: "block" }); const p = await ctx.newPage();
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(2000);
  const routes = await p.evaluate(() => { const r = new Set(["inicio","curso","practicar","biblioteca","plan","progreso","dominio","errores","hoy","drill","leer","palabras","sinonimos","frases","visual","visual/cocina","videos","a1","a1-examenes","a1-examen-1","guia-pronunciacion","ajustes","repaso"]);
    ["a1","a2","b1","b2","c1","c2"].forEach((l) => { for (let i = 1; i <= 3; i++) r.add(l + "-u" + i); }); document.querySelectorAll("a[href^='#guia-']").forEach((a) => r.add(a.getAttribute("href").slice(1))); return [...r]; });
  for (const h of routes) for (const paged of [false, true]) {
    await p.evaluate(([h, paged]) => { try { const S = window.__pv && window.__pv.S(); if (S && S.ui) {} } catch (e) {} location.hash = "#" + h; }, [h, paged]); await p.waitForTimeout(700);
    await p.evaluate((paged) => { window.__pv.S().paged = paged; }, paged);
    await p.evaluate(() => { location.hash = "#inicio"; }); await p.waitForTimeout(250); await p.evaluate((h) => { location.hash = "#" + h; }, h); await p.waitForTimeout(1100);
    if (paged && !(await p.evaluate(() => document.body.classList.contains("paged")))) continue;
    const r = await p.evaluate(() => { const hd = document.querySelector("header.top"); if (!hd) return []; const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== "hidden" && cs.opacity !== "0" && cs.display !== "none" ? r : null; };
      const btns = [...hd.querySelectorAll("button, a, [role=button]")].filter((e) => vis(e) && !e.classList.contains("nb-title") && !e.closest(".nb-title"));
      const texts = [...hd.querySelectorAll(".nb-title, h1, .nb-sub")].filter(vis);
      const out = [];
      texts.forEach((t) => { const range = document.createRange(); range.selectNodeContents(t); const rects = [...range.getClientRects()]; const tr = t.getBoundingClientRect();
        btns.forEach((b) => { if (b.contains(t) || t.contains(b)) return; const br = b.getBoundingClientRect(); rects.forEach((q) => { const ox = Math.min(q.right, br.right, tr.right) - Math.max(q.left, br.left, tr.left), oy = Math.min(q.bottom, br.bottom) - Math.max(q.top, br.top); if (ox > 2 && oy > 2) out.push((t.className || t.tagName) + " «" + t.textContent.trim().slice(0, 24) + "» × " + (b.id || b.dataset.act || b.className || b.tagName) + " (" + Math.round(ox) + "px)"); }); }); });
      return [...new Set(out)]; });
    if (r.length) bad.push(W + "px " + (paged ? "[page] " : "") + "#" + h + ": " + r.join(" | "));
  }
  // late buttons: fit the title without the bar's right-hand buttons, then they arrive
  await p.evaluate(() => { window.__pv.S().paged = true; location.hash = "#inicio"; }); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = "#a1-u1"; }); await p.waitForTimeout(1500);
  const late = await p.evaluate(async () => { const nb = document.querySelector("header.top .nb"), t = nb.querySelector(".nb-title"), back = nb.querySelector(".nb-back");
    const right = [...nb.querySelectorAll("button, a")].filter((x) => x !== back && x.getBoundingClientRect().width > 2); const keep = right.map((x) => [x, x.parentNode, x.nextSibling]);
    right.forEach((x) => x.remove()); dispatchEvent(new Event("resize")); await new Promise((r) => setTimeout(r, 100));
    keep.reverse().forEach(([x, par, nx]) => par.insertBefore(x, nx && nx.parentNode === par ? nx : null)); await new Promise((r) => setTimeout(r, 200));
    const range = document.createRange(); range.selectNodeContents(t); const tr = t.getBoundingClientRect(), txtR = Math.min(tr.right, Math.max(...[...range.getClientRects()].map((q) => q.right)));
    const minL = Math.min(...right.map((x) => x.getBoundingClientRect().left)); return { txtR: Math.round(txtR), minL: Math.round(minL), n: right.length }; });
  if (!(late.n && late.txtR <= late.minL + 1)) bad.push(W + "px late buttons: title ends at " + late.txtR + ", first button at " + late.minL);
  console.log(W + "px · " + routes.length + " routes checked"); await ctx.close(); }
  bad.forEach((x) => console.log("FAIL " + x)); console.log(bad.length ? bad.length + " FAILED" : "ALL PASS (no title over a button)"); await b.close(); process.exit(bad.length ? 1 : 0); })();
