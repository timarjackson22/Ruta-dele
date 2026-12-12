// v415 — Profe's notebook (tools/notebook.js, tools/LEARNER_MODEL_SPEC.md): four A1–C2 bars from measured evidence, takeaways
// (strengths / working on / improving / retest / next), the AI patches only the personal context, dated history, the learner's own
// notes win, retests on a spacing schedule, the brief Profe reads, and the expandable view in Profe › Settings.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await H.wait(6000);
  // speech evidence: short A1 turns vs long B2 turns
  const sp = await p.evaluate(() => { const nb = window.__nb;
    const a1 = nb.speech(["yo soy Timar", "me gusta la playa", "sí, mucho", "tengo dos hijos", "vivo en Jamaica"]);
    const b2 = nb.speech(["Pues mira, aunque trabajo mucho, intento salir los fines de semana porque necesito desconectar del estrés", "Si tuviera más tiempo, viajaría a México para conocer la cultura y practicar mi español con la gente", "Creo que es importante que los niños aprendan idiomas desde pequeños, ya que les abre muchas puertas", "La semana pasada fui a un concierto increíble y luego cenamos en un restaurante cerca del mar"]);
    return { a1: a1 && a1.x, b2: b2 && b2.x }; });
  rec("Fluency: short turns read as A1–A2, long linked turns as B1+", sp.a1 < 2.5 && sp.b2 > 3.2 && sp.b2 - sp.a1 > 1, JSON.stringify(sp));
  // a simulated call: learner turns in the chat, corrections from the learning states, then afterCall
  const r1 = await p.evaluate(() => { const nb = window.__nb, L = window.__lrn;
    window.__nbNoAI = 1; const t0 = Date.now() - 1000;
    window.__tPush("u", "Hola profe, yo soy de Jamaica y trabajo en un hotel cerca de la playa"); window.__tPush("u", "Me gusta mucho cocinar y también leer novelas por la noche");
    window.__tPush("u", "Ayer fui al mercado y compré pescado porque mi familia viene el domingo"); window.__tPush("u", "Quiero aprobar el DELE B1 en junio, entonces practico cada día");
    window.__tPush("u", "Mi hermana es muy simpática pero está cansada porque trabaja mucho");
    L.event({ w: "soy cansado", r: "estoy cansado" }, "told"); L.event({ w: "soy cansado", r: "estoy cansado" }, "told");
    const E = nb.afterCall({ secs: 420, m: { lw: 80, corr: 1, en: 0, lad: 0 }, fixes: [{ w: "soy cansado", r: "estoy cansado", res: "ok" }], learned: [] }, t0);
    const D = nb.data(); return { E, m: Object.keys(D.m), flu: D.m.flu && D.m.flu.x, voc: D.m.voc ? D.m.voc.x : null, j: D.j.length, brief: nb.brief() }; });
  rec("After a call: a dated history entry with the bar changes", r1.E && r1.E.kind === "call" && r1.E.ts && r1.j >= 1 && r1.E.mins === 7, JSON.stringify(r1.E));
  rec("…fluency and accuracy beliefs exist after the call", r1.m.includes("flu") && r1.m.includes("acc"), JSON.stringify(r1));
  // the AI patch: personal context only, deduped; the learner's own notes win; drop list
  const r2 = await p.evaluate(() => { const nb = window.__nb;
    nb.add("goals", "Taking DELE B1 in June", "you");
    const o = nb.json('Here: {"about":["Works in a hotel in Jamaica"],"goals":["Pass DELE B1 in June","Taking DELE B1 in June"],"likes":["cooking","reading novels"],"prefs":[],"drop":["Taking DELE B1 in June"],"obs":"Links ideas with porque and entonces."}');
    const k = nb.patch(o); const D = nb.data(); return { k, about: (D.b.about || []).map((x) => x.t), goals: (D.b.goals || []).map((x) => x.t + "|" + x.src), likes: (D.b.likes || []).length, bad: nb.json("no json") }; });
  rec("AI patch adds about / likes and keeps the learner's own goal (it can't drop it)", r2.about.includes("Works in a hotel in Jamaica") && r2.likes === 2 && r2.goals.some((g) => /Taking DELE B1 in June\|you/.test(g)), JSON.stringify(r2));
  rec("…unreadable AI output changes nothing", r2.bad === null, r2.bad);
  // retest on a spacing schedule: due → asked → said right → next due 2 days later
  const r3 = await p.evaluate(() => { const nb = window.__nb, D = nb.data(), L = window.__lrn; const ld = L.data();
    const k = Object.keys(ld.f || {}).find((x) => /cansado/.test(x)); if (!k) return { none: Object.keys(ld.f || {}) };
    ld.f[k].st = 0; D.rt[k] = { s: 0, due: Date.now() - 1000 }; const it = nb.retestDue(); nb.scan("hoy estoy cansado porque trabajé mucho");
    return { it: it && it.r, s: D.rt[k].s, days: Math.round((D.rt[k].due - Date.now()) / 864e5) }; });
  rec("Retest: a due corrected form is asked, said right → next in 2 days", r3.it === "estoy cansado" && r3.s === 1 && r3.days === 2, JSON.stringify(r3));
  // the brief Profe reads
  const r4 = await p.evaluate(() => { window.__nb.save(); const b = window.__nb.brief(); return { b, mem: (window.__tsGet ? window.__tsGet("memory") : null) }; });
  rec("The brief Profe reads has the level picture, goals and what to work on", /Level picture: fluency/.test(r4.b) && /Your goals: .*DELE B1/.test(r4.b), r4.b);
  // the view
  const r5 = await p.evaluate(() => { const box = document.createElement("div"); box.innerHTML = window.__nb.html(); document.body.appendChild(box);
    const bars = box.querySelectorAll(".nb-bar").length, marks = box.querySelectorAll(".nb-mark").length, det = [...box.querySelectorAll("details > summary")].map((s) => s.textContent);
    const hist = box.querySelectorAll(".nb-hist li").length; box.remove(); return { bars, marks, det, hist }; });
  rec("View: four bars on the A1–C2 scale, with markers where there is evidence", r5.bars === 4 && r5.marks >= 2, JSON.stringify(r5));
  rec("View: expandable takeaways, about you and a dated history", r5.det.some((d) => /Key takeaways/.test(d)) && r5.det.some((d) => /History/.test(d)) && r5.hist >= 1, JSON.stringify(r5));
  // the learner adds and removes a note through the buttons
  const r6 = await p.evaluate(async () => { const box = document.createElement("div"); box.id = "nb-box"; box.innerHTML = window.__nb.html(); document.body.appendChild(box);
    box.querySelector("#nb-cat").value = "likes"; box.querySelector("#nb-txt").value = "Reggae music"; box.querySelector('[data-act="nb-add"]').click();
    const had = (window.__nb.data().b.likes || []).some((x) => x.t === "Reggae music" && x.src === "you");
    const b2 = document.getElementById("nb-box"); const btn = [...b2.querySelectorAll('[data-act="nb-del"][data-c="likes"]')][0]; btn.click();
    const left = (window.__nb.data().b.likes || []).length; document.getElementById("nb-box").remove(); return { had, left }; });
  rec("The learner adds a note (marked «you») and removes one", r6.had && r6.left === 2, JSON.stringify(r6));
  // saved and read back
  const r7 = await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("ruta-notebook") || "{}"); return { j: (o.j || []).length, m: Object.keys(o.m || {}).length }; });
  rec("Saved on the phone (ruta-notebook)", r7.j >= 1 && r7.m >= 2, JSON.stringify(r7));
  rec("No page errors", !errs.length, errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(0);
})();
