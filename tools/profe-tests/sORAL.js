// v349 — Profe › DELE oral: ≥ 20 tasks per level shaped like each level's Prueba de Expresión e interacción orales (A1/A2 2020: 3
// tareas, B1: 4, B2: 3, C1/C2 2024: 3), the lámina (cues, photo, texts, data, situation), preparation, monologue and/or the examiner's
// questions one at a time, and ONE grade (deleGrade, speech mode, /25) with the task's points. Every model answer must pass.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ hash: "#inicio", home: true }); const p = H.p;
  await p.evaluate(() => { window.__noWin = 1; }); await p.evaluate(() => window.__gradeReady && window.__gradeReady()); await H.wait(1500);
  const data = await p.evaluate(() => { const out = {}; const all = window.__spAll(); ["a1", "a2", "b1", "b2", "c1", "c2"].forEach((l) => { const g = all.filter((x) => x.lvl === l); out[l] = { n: g.length, tar: [...new Set(g.map((x) => x.tarea))].sort().join(","), modes: [...new Set(g.map((x) => x.mode))].sort().join(",") }; }); return out; });
  const want = { a1: "Tarea 1,Tarea 2,Tarea 3", a2: "Tarea 1,Tarea 2,Tarea 3", b1: "Tarea 1,Tarea 2,Tarea 3,Tarea 4", b2: "Tarea 1,Tarea 2,Tarea 3", c1: "Tarea 1,Tarea 2,Tarea 3", c2: "Tarea 1,Tarea 2,Tarea 3" };
  rec("At least 20 oral tasks per level, covering every tarea of that level's oral exam", Object.keys(want).every((l) => data[l].n >= 20 && data[l].tar === want[l]), JSON.stringify(data));
  const M = await p.evaluate(() => { const bad = [], sc = []; window.__spAll().forEach((sp) => { const g = window.__spGrade(sp, sp.model); sc.push(g.total);
    if (!g.pass || g.A.pts.some((x) => !x)) bad.push(sp.id + " " + g.total + " miss " + sp.points.filter((_, k) => !g.A.pts[k]).map((x) => x[0]).join("/")); }); return { bad, min: Math.min(...sc), avg: sc.reduce((a, b) => a + b, 0) / sc.length }; });
  rec("Every model answer passes the DELE grade (≥ 15/25) and covers all of its task's points (min " + M.min + ", avg " + M.avg.toFixed(1) + ")", !M.bad.length, M.bad.join(" | "));
  const W = await p.evaluate(() => { const sp = window.__spAll().find((x) => x.id === "sp-b1-01"); return window.__spGrade(sp, "Me gusta el campo. Es bonito.").total; });
  rec("A two-sentence answer to a B1 presentation fails (" + W + "/25)", W < 10, W);
  // list
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-lvl"][data-v="b1"]').click()); await H.wait(200);
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-type"][data-v="sp"]').click()); await H.wait(300);
  const L = await p.evaluate(() => ({ cats: [...document.querySelectorAll("#tutor .prcat")].map((x) => x.textContent), n: document.querySelectorAll('#tutor [data-act="pr-sp"]').length, intro: (document.querySelector("#tutor .prhome h3 + p") || {}).textContent || "" }));
  rec("B1 list: grouped by the four tareas with their names, ≥ 20 tasks, the prueba described", L.cats.length === 4 && /Tarea 1 · Presentación/.test(L.cats[0]) && /Tarea 4 · Situación simulada/.test(L.cats[3]) && L.n >= 20 && /4 tareas/.test(L.intro), JSON.stringify(L));
  // a B1 photo task: prep → monologue → questions → grade
  await H.tts(); const photo = await p.evaluate(() => window.__spAll().find((x) => x.lvl === "b1" && x.tarea === "Tarea 3").id);
  await p.evaluate((id) => document.querySelector('#tutor [data-act="pr-sp"][data-id="' + id + '"]').click(), photo); await H.wait(1500);
  const s1 = await p.evaluate(() => ({ ph: __spState().phase, photo: !!document.querySelector("#tutor .sp-photo"), clock: (document.getElementById("sp-clock") || {}).textContent, chips: (document.querySelector("#tutor .sp-chips") || {}).textContent, ready: !!document.querySelector('#tutor [data-act="sp-ready"]'), exam: (document.querySelector("#tutor .sp-exam") || {}).textContent }));
  rec("Task screen: exam + tarea, mode and times, the photo described on the card, preparation clock and «I'm ready»", s1.ph === "prep" && s1.photo && /Preparation · \d+:\d\d left/.test(s1.clock) && /Prep 15 min/.test(s1.chips) && s1.ready && /DELE B1 · Expresión e interacción orales · Tarea 3/.test(s1.exam), JSON.stringify(s1));
  await p.evaluate(() => document.querySelector('#tutor [data-act="sp-ready"]').click()); await H.wait(400);
  const model = await p.evaluate(() => __spState().sp.model);
  await p.evaluate((m) => __prAnswer(m), model); await H.wait(200);
  const s2 = await p.evaluate(() => ({ ph: __spState().phase, words: document.querySelector("#tutor .prbox:nth-of-type(2)") && document.querySelector("#tutor").innerText.match(/monologue \((\d+) words/i), clock: document.getElementById("sp-clock").textContent }));
  rec("Monologue phase: what is said is collected, the clock shows speaking time and the aim", s2.ph === "mono" && s2.words && +s2.words[1] > 50 && /Speaking · \d+:\d\d · aim 2:00–3:00/.test(s2.clock), JSON.stringify(s2));
  await H.tts(); await p.evaluate(() => document.querySelector('#tutor [data-act="sp-mono"]').click()); await H.wait(5000);
  const q1 = await p.evaluate(() => ({ ph: __spState().phase, qi: __spState().qi, q: (document.querySelector("#tutor .sp-q .prsay b") || {}).textContent, prev: !!document.querySelector("#tutor .sp-prev") }));
  const said = (await H.tts()).map((e) => e.text).join(" | ");
  rec("Then the examiner's questions: Profe says the first one aloud (in Spanish), the monologue folds away", q1.ph === "conv" && q1.qi === 0 && q1.q && said.includes(q1.q.slice(0, 20)) && q1.prev, JSON.stringify(q1) + " / " + said);
  const asks = await p.evaluate(() => __spState().sp.asks.length);
  for (let i = 0; i < asks; i++) { await p.evaluate((i) => __prAnswer(["Sí, mi familia se reúne todos los domingos en casa de mis abuelos y comemos juntos.", "La última fue el cumpleaños de mi madre, en un restaurante del centro.", "Prefiero celebrar en casa porque es más tranquilo y más barato.", "No puede faltar el arroz con pollo que hace mi abuela."][i % 4]), i); await H.wait(150);
    await p.evaluate(() => document.querySelector('#tutor [data-act="sp-nextq"]').click()); await H.wait(i + 1 < asks ? 4000 : 1200); }
  const rp = await p.evaluate(() => ({ ph: __spState().phase, tot: (document.querySelector("#tutor .sp-total b") || {}).textContent, crit: document.querySelectorAll("#tutor .sp-crit div").length, pts: document.querySelectorAll("#tutor .sp-pts .mk-pt").length, model: !!document.querySelector("#tutor details summary") && /Model answer/.test(document.querySelector("#tutor").innerText), form: !!document.getElementById("pr-form"), best: window.__spBest(__spState().sp.id), ans: __spState().ans.filter(Boolean).length }));
  rec("After the last question: a grade out of 25 on the four DELE criteria, the task's points, the model answer; no answer box; best score kept", rp.ph === "done" && +rp.tot >= 15 && rp.crit === 4 && rp.pts === 5 && rp.model && !rp.form && rp.best === +rp.tot && rp.ans === asks, JSON.stringify(rp));
  // A1 conversation that asks the learner to ask questions
  const a1c = await p.evaluate(() => { const sp = window.__spAll().find((x) => x.lvl === "a1" && x.must); window.__spStart(sp.id); return sp.id; }); await H.wait(800);
  await p.evaluate(() => __spGo("ready")); await H.wait(300);
  const n1 = await p.evaluate(() => __spState().sp.asks.length);
  for (let i = 0; i < n1; i++) { await p.evaluate(() => __prAnswer("Sí. Me gusta mucho. Vivo en Panamá con mi familia.")); await p.evaluate(() => __spGo("next")); await H.wait(250); }
  const a1r = await p.evaluate(() => ({ ph: __spState().phase, txt: document.querySelector("#tutor").innerText }));
  rec("A1 conversation: answers without questions to the examiner get the tip to ask at least 2 (" + a1c + ")", a1r.ph === "done" && /ask the examiner questions: ask at least 2/.test(a1r.txt), a1r.txt.slice(0, 600));
  // a C1 negotiation: situation + options on the card; short answers flagged
  await p.evaluate(() => { const sp = window.__spAll().find((x) => x.lvl === "c1" && x.mode === "role"); window.__spStart(sp.id); }); await H.wait(800);
  const c1 = await p.evaluate(() => ({ role: !!document.querySelector("#tutor .sp-role"), data: /Las propuestas/.test((document.querySelector("#tutor .sp-data") || {}).textContent || ""), ph: __spState().phase }));
  await p.evaluate(() => __spGo("ready")); await H.wait(300); await p.evaluate(() => { __prAnswer("Vale."); __spGo("next"); }); await H.wait(200); await p.evaluate(() => __spReport()); await H.wait(300);
  const c1r = await p.evaluate(() => document.querySelector("#tutor").innerText);
  rec("C1 negotiation (no preparation, as in the exam): the situation and the proposals are on the card; one-word answers get «Answer every question in full sentences»", c1.role && c1.data && c1.ph === "conv" && /full sentences/.test(c1r) && /\/25/.test(c1r), JSON.stringify(c1) + " " + c1r.slice(0, 300));
  // C2 headlines + chart labels
  const c2 = await p.evaluate(() => { const r = []; ["Tarea 2", "Tarea 3"].forEach((t) => { const sp = window.__spAll().find((x) => x.lvl === "c2" && x.tarea === t); window.__spStart(sp.id); r.push((document.querySelector("#tutor .sp-data b") || {}).textContent); }); return r; }); await H.wait(300);
  rec("C2: the chart task shows «Los datos», the debate shows «Titulares»", /datos/.test(c2[0]) && /Titulares/.test(c2[1]), JSON.stringify(c2));
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-exit"]').click()); await H.wait(1300);
  rec("Leaving stops the clock", await p.evaluate(() => !window.__spClockOn()));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
