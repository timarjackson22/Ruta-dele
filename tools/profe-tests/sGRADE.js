// v347 (S24: «the grader and feedback seem a bit off and not consistent» — «grading sharp, always accurate, precise, feedback insightful,
// across all formats and levels, including Profe»). One production grader (deleGrade, the four DELE criteria /25) and a precise checker.
const { chromium, devices } = require("playwright"); const fs = require("fs"), path = require("path");
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); const p = await ctx.newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  await p.goto("http://localhost:8766/#a1-mock"); await p.waitForTimeout(2000); await p.evaluate(() => window.__gradeReady());
  // 1. the shared checker never «corrects» correct Spanish (every example, dialogue line, Read & Listen sentence and role-play model)
  const corpus = await p.evaluate(() => { const C = [], push = (t) => { if (typeof t === "string" && t.split(" ").length >= 3 && !/_{2,}|\(|\//.test(t)) C.push(t); };
    COURSE.forEach((l) => l.units.forEach((u) => { (u.e || []).forEach((e) => push(e[0])); (u.dd || []).forEach((d) => (d.l || []).forEach((x) => push(Array.isArray(x) ? x[1] : x))); }));
    try { LISTEN.forEach((it) => it.paras.forEach((pp) => pp.s.forEach((q) => push(q[0])))); } catch (e) {}
    try { VOICE.roleplays.forEach((rp) => (rp.steps || []).forEach((st) => push(st.model))); } catch (e) {}
    const bad = []; C.forEach((t) => { const f = window.__qf(t); if (f) bad.push(t + " => " + f); });
    const X = []; try { window.__wb.data().forEach((L) => L.items.forEach((it) => X.push(String(it.ex && it.ex[0] || it.ex || "")))); } catch (e) {}
    Object.values(window.__mk.data()).flat().forEach((it) => { X.push(it.model || ""); X.push(it.text || ""); (it.audio || []).forEach((a) => X.push(a)); });
    const sp = []; C.concat(X).forEach((t) => { (window.__spellFix(t, "") || []).forEach((x) => sp.push(x.from + ">" + x.to)); });
    return { n: C.length, bad, sp }; });
  rec("the checker leaves all " + corpus.n + " correct sentences of the course alone (no false «Se dice»)", corpus.n > 4000 && !corpus.bad.length, corpus.bad.slice(0, 4).join(" | "));
  rec("the spelling check flags no word in them, nor in the Word Builder examples and mock texts (diminutives, -ísimo, verb forms with clitics, names)", !corpus.sp.length, corpus.sp.slice(0, 8).join(", "));
  // 2. it still catches the classic learner mistakes
  const L = fs.readFileSync(path.join(__dirname, "learner_errors.txt"), "utf8").trim().split("\n");
  const hit = await p.evaluate((L) => L.filter((x) => window.__qf(x)).length, L);
  rec("it catches the classic learner mistakes (" + hit + " of " + L.length + ")", hit >= 31, hit);
  const sp = await p.evaluate(() => ["Hago excercicio cada día.", "Me gusta much la playa.", "Tengo una bisicleta roja.", "Yo tambien vivo aquí."].map((t) => (window.__spellFix(t, "")[0] || {}).to || ""));
  rec("spelling: misspelt and English words get the Spanish word, a missing tilde is named", sp.join("|") === "ejercicio|mucho|bicicleta|también", sp.join("|"));
  // 3. the S24 screenshots: a tried point counts for the task and its form is corrected once; «soy banquero» is a job
  const sh = await p.evaluate(() => { const D = window.__mk.data().a1, w = D.findIndex((x) => x.k === "write"), s = D.findIndex((x) => x.k === "speak");
    const W = window.__mk.check("a1", w, "Hola Ana, me llamo Timar. Vivo en Panamá. Me gusto much a montar bicicleta y nadar. Hago excercicio cada día. Hablamos pronto, tu amigo Timar.");
    const S2 = window.__mk.check("a1", s, "me llamo Timar tengo 40 años soy banquero de inversiones vivo en Panamá hablo inglés y un poquito de español me gusta montar bicicleta");
    return { w: { tot: W.score, sc: W.G.sc, it: W.G.items.map((x) => x.from.toLowerCase() + ">" + x.to), pts: W.pts.map((x) => x[1]) }, s: { sc: S2.G.sc, pts: S2.pts.map((x) => x[0] + x[1]), items: S2.G.items.length } }; });
  rec("A1 message: every point covered («me gusto» tried), corrections «me gusto → me gusta», «much → mucho», «excercicio → ejercicio», task 3/3, accuracy below 3",
    sh.w.pts.every((x) => x > 0) && sh.w.sc.ade === 3 && sh.w.sc.cor < 3 && ["me gusto>me gusta", "much>mucho", "excercicio>ejercicio"].every((x) => sh.w.it.includes(x)), JSON.stringify(sh.w));
  rec("A1 speaking: «soy banquero de inversiones» is a job, «vivo en Panamá» is not a nationality, no spelling marks on speech", sh.s.pts.includes("Job1") && sh.s.pts.includes("Nationality0") && sh.s.items === 0 && sh.s.sc.ade === 2, JSON.stringify(sh.s));
  // 4. one scale everywhere: bands follow the total and the DELE pass mark, the same text gets the same marks wherever it is graded
  const cons = await p.evaluate(() => { const T = { lvl: "b1", type: "texto", reg: "neutral", words: [40, 80], points: [{ en: "Where", kw: ["fui a", "estuve en"] }, { en: "Opinion", kw: ["me gustó", "me encantó"] }], short: true };
    const texts = ["Fui a Boquete.", "El verano pasado fui a Boquete con mi familia. Me gustó mucho porque hace fresco y la gente es amable. Primero visitamos un cafetal y después caminamos por el bosque. Fue un viaje precioso y quiero volver pronto.", "El verano pasado yo fui a Boquete con mi familia y me gustó mucho, pero los niños es cansados y mi madre son enferma."];
    const out = texts.map((t) => { const a = window.__deleGrade(T, t), b2 = window.__deleGrade(T, t); return { tot: a.total, band: a.band, pass: a.pass, same: JSON.stringify(a.sc) === JSON.stringify(b2.sc) }; });
    const bandOk = out.every((o) => (o.tot >= 22 ? "Strong pass" : o.tot >= 15 ? "Pass level" : o.tot >= 10 ? "Below pass" : "Needs work") === o.band && o.pass === (o.tot >= 15));
    return { out, bandOk }; });
  rec("bands follow the total (22+ strong pass, 15+ pass level — the DELE 60 % —, 10+ below pass), every time the same", cons.bandOk && cons.out.every((o) => o.same) && cons.out[0].tot < 10 && cons.out[1].tot >= 22 && cons.out[2].tot < cons.out[1].tot, JSON.stringify(cons.out));
  // 5. translation practice accepts every model answer typed, spoken (no accents or punctuation) and in capitals
  const tr = await p.evaluate(() => { const items = ["a1", "a2", "b1", "b2", "c1", "c2"].flatMap((l) => window.__ad.bank(l).filter((x) => x.dir === "en-es")), NA = (x) => x.normalize("NFD").replace(/[̀-ͯ]/g, ""), bad = [];
    items.forEach((it) => [(a) => a, (a) => NA(a).toLowerCase().replace(/[¿?¡!.,;:]/g, ""), (a) => a.toUpperCase()].forEach((f, k) => { const c = window.__ad.checkEs(f(it.ans[0]), it); if (!c || !c.ok) bad.push(k + ":" + it.ans[0]); })); return { n: items.length, bad }; });
  rec("translation: all " + tr.n + " model answers count, typed, spoken or in capitals («¿Por qué…? — Porque…» too)", tr.n > 500 && !tr.bad.length, tr.bad.slice(0, 4).join(" | "));
  // 6. Check yourself writing uses the same grader and scale
  const sk = await p.evaluate(() => { const G = window.__deleGrade({ lvl: "a2", type: "texto", reg: "neutral", words: [15, 9999], points: [{ en: "Where", kw: ["fui"] }], short: true }, "Ayer fui al cine con mis amigos y después cenamos en un restaurante."); return { tot: G.total, crit: Object.keys(G.sc).join(",") }; });
  rec("Check yourself writing is marked on the same four criteria out of 25", sk.crit === "ade,coh,cor,alc" && sk.tot >= 15, JSON.stringify(sk));
  rec("no page errors", !errs.length, errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
