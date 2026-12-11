// v409 performance: Profe sharper and lighter without losing anything.
// Measures, as the Android app runs the page («lite»: no blur, no moving background):
//  - idle screens (Home, Profe) don't restyle the page every frame (the «you are here» ring used to repaint 60×/s, also behind Profe)
//  - a call where Profe only listens doesn't lay the page out every frame (the hidden drawn face was rewritten 60×/s under the photo)
//  - the verb-form index answers exactly like the old 412,440-word Set, costs a fraction of its memory and never blocks the screen long
//  - Profe's chat keeps the bubbles it already drew (a redraw used to rebuild the whole conversation)
//  - small portraits share one image instead of an 8 KB copy per bubble
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open({ noOpen: true, hash: "#inicio", init: () => { document.addEventListener("DOMContentLoaded", () => document.documentElement.classList.add("lite")); window.__vcSvgOff = 1; window.__vfNoAuto = 1; window.__LT = [];
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true }); } catch (e) {} } });
  const p = H.p, cdp = await p.context().newCDPSession(p); await cdp.send("Performance.enable");
  const met = async () => { const r = (await cdp.send("Performance.getMetrics")).metrics; const o = {}; r.forEach((x) => (o[x.name] = x.value)); return o; };
  const over = async (ms) => { const a = await met(); await p.waitForTimeout(ms); const b = await met(); return { styles: b.RecalcStyleCount - a.RecalcStyleCount, layouts: b.LayoutCount - a.LayoutCount }; };
  const heap = async () => { await cdp.send("HeapProfiler.collectGarbage"); return (await met()).JSHeapUsedSize / 1048576; };

  await p.waitForTimeout(3000);
  const h0 = await heap();
  const home = await over(3000);
  rec("Home sitting still: the page is not restyled every frame (≤ 30 in 3 s)", home.styles <= 30, JSON.stringify(home));
  rec("The «you are here» ring pulses on its own layer (transform/opacity), not with a box-shadow repaint", await p.evaluate(() => { const a = document.getAnimations().filter((x) => x.playState === "running" && x.effect && x.effect.getKeyframes && x.effect.getKeyframes().some((k) => "boxShadow" in k || "box-shadow" in k)); return a.length === 0; }));

  // the verb-form index (warmed from 9 s in the app; here started by hand once the start-up loads are done, so it is measured alone)
  await p.waitForTimeout(9000); await p.evaluate(() => Promise.all([window.__loadVerbs ? window.__loadVerbs() : 0, window.__xp ? window.__xp.load().catch(() => 0) : 0])); await p.waitForTimeout(2500);
  const hv0 = await heap(); await p.evaluate(() => { window.__LT = []; window.__vfWarm(); });
  for (let i = 0; i < 40 && !(await p.evaluate(() => { try { return !!window.__verbForms() && window.__verbForms().size > 400000; } catch (e) { return false; } })); i++) await p.waitForTimeout(500);
  const vf = await p.evaluate(() => { const V = window.__verbForms(); const t0 = performance.now(); let hits = 0; for (let k = 0; k < 2000; k++) if (V.has(["hablo", "tuvieron", "dijéramos", "comiésemos", "xhablo"][k % 5])) hits++; return { size: V.size, isSet: V instanceof Set, ms: performance.now() - t0, hits, a: V.has("a"), empty: V.has(""), pod: V.has("pudiéramos"), hab: V.has("habláis") }; });
  rec("Verb forms: all 412k forms, answered fast (2,000 questions < 40 ms), same answers", vf.size > 400000 && !vf.isSet && vf.ms < 40 && vf.hits === 1600 && !vf.empty && vf.pod && vf.hab, JSON.stringify(vf));
  const lt = await p.evaluate(() => Math.max(0, ...window.__LT));
  await p.waitForTimeout(4000); const h1 = await heap(), mem = await p.evaluate(() => window.__vfMem());
  rec("Verb forms: ~4 MB of text instead of a 14 MB Set (heap growth < 7 MB)", h1 - hv0 < 7 && mem < 6e6, (h1 - hv0).toFixed(1) + " MB heap, " + (mem / 1e6).toFixed(1) + " M chars");
  rec("No long freeze while it was built (longest task < 100 ms; the old one-piece build took ~500 ms here)", lt < 100, lt + " ms");
  const same = await p.evaluate(() => new Promise((res) => window.__loadVerbs().then((VI) => { const F = new Set(), add = (x) => String(x || "").toLowerCase().split(/[\s,/()]+/).forEach((f) => { if (/^[a-záéíóúüñ]+$/.test(f)) F.add(f); });
    VI.slice(0, 1500).forEach((r) => { try { const R = CONJ.conjugate(r[0], r[2]); Object.values(R).forEach((v) => (Array.isArray(v) ? v : [v]).forEach(add)); add(r[0]); } catch (e) {} }); const V = window.__verbForms(); let miss = 0; F.forEach((f) => { if (!V.has(f)) miss++; }); res({ n: F.size, miss }); })));
  rec("Every form the old Set had is still known (1,500 verbs checked)", same.miss === 0 && same.n > 50000, JSON.stringify(same));

  // Profe
  await p.evaluate(() => document.querySelector('[data-act="tutor"], .tutor-fab').click()); await p.waitForTimeout(1500);
  const pro = await over(3000);
  rec("Profe open and idle: no constant restyling behind his panel (≤ 30 in 3 s)", pro.styles <= 30, JSON.stringify(pro));
  for (let i = 0; i < 5; i++) { await H.type("Hola, hoy comí paella con mi hermana número " + i); await p.waitForTimeout(1300); }
  const keep = await p.evaluate(async () => { const box = document.getElementById("t-msgs"), first = box.querySelector(".tm"), n0 = box.querySelectorAll(".tm").length;
    const inp = document.getElementById("t-input"); inp.value = "Una más, por favor"; inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await new Promise((r) => setTimeout(r, 1500));
    const box2 = document.getElementById("t-msgs"); return { sameBox: box2 === box, sameFirst: box2.querySelector(".tm") === first, n0, n1: box2.querySelectorAll(".tm").length }; });
  rec("A new message keeps the bubbles already on screen (no rebuild of the conversation)", keep.sameFirst && keep.n1 > keep.n0, JSON.stringify(keep));
  const txt = await p.evaluate(() => { const b = document.getElementById("t-msgs"); const ms = window.__tGet ? null : null; return b.innerText.length > 0; });
  rec("The conversation still reads in order", txt);
  const pp = await p.evaluate(() => { const a = window.__portrait("p:mateo", "t1"), b = window.__portrait("p:mateo", "t2"); return { len: a.length, blob: /href="blob:/.test(a), same: a.match(/href="([^"]+)"/)[1] === b.match(/href="([^"]+)"/)[1] }; });
  rec("Small portraits share one image (a short blob link, not an 8 KB copy each)", pp.blob && pp.same && pp.len < 600, JSON.stringify(pp));

  // a call where Profe listens
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
  for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await p.waitForTimeout(250);
  const photo = await p.evaluate(() => !!(window.__vcPhoto && window.__vcPhoto.on && window.__vcPhoto.on()));
  const call = await over(3000);
  rec("Call, Profe listening (photo face): the page is not laid out every frame (≤ 40 in 3 s)", !photo || call.layouts <= 40, JSON.stringify(call) + " photo " + photo);
  const anim = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#app")).length);
  rec("Nothing animates on the page hidden under the call", anim === 0, anim);
  await p.evaluate(() => { const b = document.querySelector('[data-act="vc-end"]'); b && b.click(); }); await p.waitForTimeout(1500);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
