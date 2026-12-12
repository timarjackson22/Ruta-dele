// v398 — mouth shapes from the letters' SOUNDS (Spanish and English letter-to-sound rules, Cohen–Massaro dominance blending) and a
// research-based thinking look (gaze aversion: Doherty-Sneddon & Phelps 2005; Andrist, Mutlu & Gleicher 2013).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p; await H.wait(6000);
  const r = await p.evaluate(() => { const g = window.__g2v, P = window.__avPh;
    const at = (text, en, ch) => { const ph = P.phones(text, en); const N = Math.max(...ph.map((x) => x.n)) + 1; const pk = Array.from({ length: N }, (_, k) => 10 + k * 12); const T = P.time(ph, pk, N); return { T, ph }; };
    // «su»: rounding of «u» reaches back over «s»
    const su = at("su", false), sC = su.T.find((x) => x.v === "SS").c, uC = su.T.find((x) => x.v === "u").c;
    const si = at("si", false), sC2 = si.T.find((x) => x.v === "SS").c;
    const rndSu = P.blend(su.T, sC)[1], rndSi = P.blend(si.T, sC2)[1];
    // «papá»: the lips close on p
    const pa = at("papá", false), pc = pa.T.find((x) => x.v === "PP").c, cls = P.blend(pa.T, pc)[3];
    // «café»: lower lip to the teeth on f
    const cf = at("café", false), fc = cf.T.find((x) => x.v === "FF").c, lt = P.blend(cf.T, fc)[4], ltA = P.blend(cf.T, cf.T.find((x) => x.v === "a").c)[4];
    return { chico: g("chico"), queso: g("queso"), beso: g("beso"), cieloL: g("cielo", false, false), cieloS: g("cielo", false, true), hola: g("hola"), guerra: g("guerra"), think: g("think", true), phone: g("phone", true), knife: g("knife", true), ship: g("ship", true), rndSu, rndSi, cls, lt, ltA, uC };
  });
  const j = (a) => (a || []).join(" ");
  rec("Spanish: «ch» = CH, «qu» = KK, «b» = lips closed (PP/BB), «h» silent", j(r.chico).startsWith("CH") && j(r.queso).startsWith("KK") && /^(PP|BB)/.test(j(r.beso)) && !/KK|HH/.test(j(r.hola).split(" ")[0]), JSON.stringify([r.chico, r.queso, r.beso, r.hola]));
  rec("Spanish: «c» before e/i is «s» in Latin America and «th» in Spain; «gu» + e is a hard g", j(r.cieloL).startsWith("SS") && j(r.cieloS).startsWith("TH") && j(r.guerra).startsWith("KK"), JSON.stringify([r.cieloL, r.cieloS, r.guerra]));
  rec("English: think → TH, phone → FF, knife → silent k, ship → CH", j(r.think).startsWith("TH") && j(r.phone).startsWith("FF") && j(r.knife).startsWith("NN") && j(r.ship).startsWith("CH"), JSON.stringify([r.think, r.phone, r.knife, r.ship]));
  rec("Coarticulation: the lips round already on «s» before «u» (su) and not before «i» (si)", r.rndSu > r.rndSi + 0.15, JSON.stringify({ su: r.rndSu, si: r.rndSi }));
  rec("Bilabial closure on «p» ≥ 0.85; lower lip to the teeth on «f», not on «a»", r.cls >= 0.85 && r.lt > r.ltA + 0.3, JSON.stringify({ cls: r.cls, lt: r.lt, ltA: r.ltA }));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(6500);
  const g = await p.evaluate(async () => { const st = window.__vc.st; st.st = "thinking"; const t0 = performance.now(); st.thinkT = t0; st.thinkSide = 1;
    const at = (ms) => window.__thinkPlan(t0 + ms);
    return [at(100), at(1000), at(2500), at(1700 + 4500)]; });
  rec("Thinking: a short «mm» first (eyes on you), then a look up and aside with knit brows and pressed lips", Math.abs(g[0].gx) < 0.5 && g[1].gx > 1.5 && g[1].gx < 3 && g[1].gy < -0.4 && g[1].kn > 0.3 && g[1].kn < 0.6 && g[1].press > 0.1, JSON.stringify(g.slice(0, 2)));
  rec("…then back to eye contact, with a short second glance down to the other side later", Math.abs(g[2].gx) < 0.5 && g[3].gx < -1 && g[3].gy > 0, JSON.stringify(g.slice(2)));
  await p.evaluate(() => window.__vc.end());
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length);
  await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
