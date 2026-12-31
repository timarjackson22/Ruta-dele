// v349, v473 — Profe › DELE oral: ≥ 20 tasks per level shaped like each level's Prueba de Expresión e interacción orales (A1/A2 2020: 3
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
  const vis = (sel) => p.evaluate((sel) => { const e = document.querySelector("#tutor " + sel); if (!e) return "none"; const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 12)); return r.height > 8 && r.top >= 0 && r.bottom <= innerHeight + 1 && !!x && (e.contains(x) || x.contains(e)); }, sel);
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + "-" + n + ".png" }); };
  const click = (a) => p.evaluate((a) => { const b = document.querySelector('#tutor [data-act="' + a + '"]'); if (!b) throw new Error("no " + a); b.click(); }, a);
  const txt = () => p.evaluate(() => document.querySelector("#tutor").innerText);
  await p.evaluate(() => { window.__spAI = null; });
  const s1 = await p.evaluate(() => ({ ph: __spState().phase, photo: !!document.querySelector("#tutor .sp-pin .sp-photo"), clock: (document.getElementById("sp-clock") || {}).textContent, ready: !!document.querySelector('#tutor [data-act="sp-ready"]'), exam: (document.querySelector("#tutor .sp-exam") || {}).textContent }));
  rec("Thinking: the exam task is pinned on the screen (prompt, photo), preparation clock and «I'm ready»", s1.ph === "prep" && s1.photo && /Preparation · \d+:\d\d left/.test(s1.clock) && s1.ready && /DELE B1.*Tarea 3/.test(s1.exam) && (await vis(".sp-pin .prsay")) === true, JSON.stringify(s1)); await shot("1prep");
  await click("sp-ready"); await H.wait(3500);
  await H.say("Pues en esta foto veo a una familia"); await H.wait(600); await p.evaluate(() => { const s = document.querySelector("#tutor .sp-sc"); s.scrollTop = 9999; }); await H.wait(200);
  rec("Speaking: the exam task is still on the screen while the mic listens", (await p.evaluate(() => __listening())) && (await vis(".sp-pin .prsay")) === true); await shot("2speak");
  const model = await p.evaluate(() => __spState().sp.model);
  await p.evaluate((m) => __prAnswer(m), model); await H.wait(200);
  await p.evaluate(() => { const s = document.querySelector("#tutor .sp-sc"); s.scrollTop = 9999; }); await H.wait(150);
  const s2 = await p.evaluate(() => ({ ph: __spState().phase, words: document.querySelector("#tutor").innerText.match(/your answer · (\d+) words/i), clock: document.getElementById("sp-clock").textContent }));
  rec("…and after a long answer; what is said is collected, the clock shows the time and the aim", s2.ph === "mono" && s2.words && +s2.words[1] > 50 && /Speaking · \d+:\d\d · aim 2:00–3:00/.test(s2.clock) && (await vis(".sp-pin .prsay")) === true, JSON.stringify(s2));
  await H.tts(); await click("sp-mono"); await H.wait(6500);
  const q1 = await p.evaluate(() => ({ ph: __spState().phase, qi: __spState().qi, q: (document.querySelector("#tutor .psturn .sp-q b") || {}).textContent, prev: !!document.querySelector("#tutor .sp-prev"), text: __spState().text }));
  const said = (await H.tts()).map((e) => e.text).join(" | ");
  rec("Then the examiner's questions: said aloud, the question in the strip above the answer box, the task still pinned, the monologue folded and nothing of it lost", q1.ph === "conv" && q1.qi === 0 && q1.q && said.includes(q1.q.slice(0, 20)) && q1.prev && /foto veo a una familia/.test(q1.text) && (await vis(".sp-pin .prsay")) === true && (await vis(".psturn .sp-q")) === true, JSON.stringify(q1) + " / " + said); await shot("3question");
  // tapping Next while the words are still on their way: they belong to this question
  const asks = await p.evaluate(() => __spState().sp.asks.length);
  const A = ["Mi familia se reúne todos los domingos en casa de mis abuelos.", "La última fue el cumpleaños de mi madre en un restaurante del centro.", "Prefiero celebrar en casa porque es más tranquilo y más barato.", "No puede faltar el arroz con pollo que hace mi abuela."];
  for (let i = 0; i < asks; i++) { for (let k = 0; k < 40 && !(await p.evaluate(() => __listening())); k++) await H.wait(200); await H.say(A[i % 4], { final: false }); await p.evaluate((x) => { window.__R.pend = x; }, A[i % 4]); await click("sp-nextq"); await H.wait(i + 1 < asks ? 1500 : 2500); }
  const an = await p.evaluate(() => __spState().ans);
  rec("Next tapped with the mic open: every answer lands on its own question, the last one too", an.length === asks && an.every((x, i) => x && x.toLowerCase().includes(A[i % 4].split(" ").slice(-1)[0].replace(".", "").toLowerCase())), JSON.stringify(an));
  const rp = await p.evaluate(() => ({ ph: __spState().phase, rev: __spState().rev, tot: (document.querySelector("#tutor .sp-total b") || {}).textContent, crit: document.querySelectorAll("#tutor .sp-crit div").length, pts: document.querySelectorAll("#tutor .sp-pts .mk-pt").length, form: !!document.getElementById("pr-form"), best: window.__spBest(__spState().sp.id), next: !!document.querySelector('#tutor [data-act="sp-next"]') }));
  rec("Then Profe's review by itself: /25, four DELE criteria, the task's points; no answer box; best kept; no Next cue while he is still talking", rp.ph === "done" && rp.rev === "say" && +rp.tot >= 15 && rp.crit === 4 && rp.pts === 5 && !rp.form && rp.best === +rp.tot && !rp.next, JSON.stringify(rp)); await shot("4review");
  await click("sp-all"); await H.wait(300);

  // the whole review with an AI, English on, then off
  const wrong = "Hola. Yo es de Jamaica y trabajo en un banco. Mi casa es muy bonito y tengo dos hermanos. Me gusta mucho la playas y también leer.";
  const AI = { good: { en: "You told me clearly about your job and your family.", es: "Has hablado con claridad de tu trabajo y de tu familia." }, work: { en: "Join your sentences with «porque» and «además».", es: "Une tus frases con «porque» y «además»." }, sentences: [{ said: "Yo es de Jamaica", better: "Yo soy de Jamaica", error: true, why: { en: "With «yo», the verb is «soy».", es: "Con «yo» decimos «soy»." } }, { said: "trabajo en un banco", better: "trabajo en un banco desde hace años", error: true, why: { en: "A little more detail.", es: "Un poco más de detalle." } }, { said: "nunca dije esto", better: "nunca he dicho esto", error: true, why: { en: "x", es: "x" } }], improved: ["Hola. Soy de Jamaica y trabajo en un banco. Mi casa es muy bonita. Además, tengo dos hermanos y me gusta mucho la playa."] };
  const run = async (on, ai, text) => { await p.evaluate(({ on, ai }) => { window.__tsSet("noEnLine", !on); window.__spAI = ai ? async (s, u) => { window.__spU = u; await new Promise((r) => setTimeout(r, 700)); return ai === "bad" ? "sorry" : JSON.stringify(ai); } : null; const sp = window.__spAll().find((x) => x.lvl === "a1" && x.tarea === "Tarea 1"); window.__spStart(sp.id); }, { on, ai }); await H.wait(500);
    await p.evaluate(() => __spGo("ready")); await H.wait(300); await p.evaluate((t) => __prAnswer(t), text); await H.wait(200); const t0 = (await H.tts()).length; await p.evaluate(() => __spGo("mono")); await H.wait(400);
    const wait = await p.evaluate(() => ({ rev: __spState().rev, t: document.querySelector("#tutor").innerText })); let lit = 0, seen = 0, inPin = 1; for (let k = 0; k < 400; k++) { const x = await p.evaluate(() => { const e = [...document.querySelectorAll("#tutor .sp-sc .ps-now")].pop(), s = document.querySelector("#tutor .sp-sc"); if (!e || !s) return { rev: __spState().rev }; const r = e.getBoundingClientRect(), a = s.getBoundingClientRect(); return { rev: __spState().rev, on: 1, in: r.top < a.bottom && r.bottom > a.top }; }); if (x.on) { lit++; if (x.in) seen++; } if (x.rev === "end") break; await H.wait(150); }
    return { wait, lit, seen, rev: await p.evaluate(() => __spState().rev), tts: (await H.tts()).slice(t0).map((e) => [e.lang || "", e.text]), t: await txt(), next: await vis('[data-act="sp-next"]'), marks: await p.evaluate(() => [...document.querySelectorAll("#tutor .sp-s")].map((e) => [e.classList.contains("err"), e.innerText.replace(/\n+/g, " | ")])) }; };
  const E = await run(true, AI, wrong), et = E.tts.map((x) => x[1]).join(" "); await shot("5done-en");
  const order = (h, L) => { let i = -1; return L.every((x) => { const k = h.indexOf(x, i + 1); const ok = k > i; i = k; return ok; }); };
  rec("With an AI: Profe says he is reading it, then assessment → sentences → improved answer → cue, in that order, all in English (Spanish pieces in Spanish)", (E.wait.rev === "wait" && /going over your answer/.test(E.wait.t)) && order(et, ["out of 25", "clearly about your job", "look at your sentences", "Yo es de Jamaica", "Yo soy de Jamaica", "in the present is", "your answer, improved", "tengo dos hermanos", "tap Next"]), JSON.stringify(E.tts));
  rec("The line he is saying is lit and on the screen (" + E.seen + "/" + E.lit + ")", E.lit > 8 && E.seen / E.lit > 0.85, E.seen + "/" + E.lit);
  rec("A mistake is «To fix»; an AI «error» without evidence is only «Sounds better»; words never said are dropped", E.marks.some((m) => m[0] && /Yo es de Jamaica/.test(m[1])) && E.marks.some((m) => !m[0] && /desde hace/.test(m[1])) && !/nunca dije/.test(E.t), JSON.stringify(E.marks));
  rec("When he has gone through everything: a Next cue for the next tarea, in view", E.rev === "end" && E.next === true && /Next: Tarea 2/.test(E.t), E.rev + E.next + E.t.slice(-300));
  await p.evaluate(() => { document.querySelector("#tutor .sp-sc").scrollTop = 0; }); await shot("6top-en");
  const F = await run(false, AI, wrong), ft = F.tts.map((x) => x[1]).join(" "); const EN = /\b(?:the|your|you|with|sentences|assessment|answer|next|score|words|pass|task|to fix)\b/i;
  rec("English off: the same review all in Spanish, on the screen and in his voice", order(ft, ["de veinticinco", "con claridad", "tus frases", "Con «yo»".replace(/[«»]/g, "").slice(0, 3), "mejorada", "Siguiente"]) && !EN.test(ft) && !EN.test(F.t.replace(/‹ All practice|English/g, "")), JSON.stringify(ft.match(EN)) + JSON.stringify((F.t.replace(/‹ All practice|English/g, "")).match(EN)) + ft + " ## " + (F.t.match(EN) || []) + " ## " + F.t.slice(0, 900)); await shot("7done-es");
  await p.evaluate(() => { document.querySelector("#tutor .t-enbtn").click(); }); await H.wait(300); const tg = await txt();
  rec("Turning the switch on afterwards puts the review in English", /Overall assessment/.test(tg) && /clearly about your job/.test(tg) && !/con claridad/.test(tg), tg.slice(0, 500));
  const N = await run(true, null, wrong);
  rec("No AI: the app's own review still names the mistakes, says why, and gives the corrected answer and a cue", /out of 25/.test(N.t) && N.marks.filter((m) => m[0]).length >= 1 && /soy de Jamaica/.test(N.t) && /answer, corrected/.test(N.t) && N.next === true, N.t.slice(0, 1500));
  const Bd = await run(true, "bad", "Me llamo Ana. Soy de Jamaica y vivo en Kingston. Soy profesora. Me gusta leer y tengo dos hijos."); rec("An AI answer that can't be read changes nothing: the app's own review and a model answer", /out of 25/.test(Bd.t) && /strong answer to this task/.test(Bd.t) && Bd.next === true, Bd.t.slice(0, 800));
  await click("sp-next"); await H.wait(600); const nx = await p.evaluate(() => ({ t: __spState().sp.tarea, l: __spState().sp.lvl, ph: __spState().phase, ans: __spState().ans.length })); rec("Next opens the next tarea of the level, fresh", nx.t === "Tarea 2" && nx.l === "a1" && nx.ph !== "done" && !nx.ans, JSON.stringify(nx));
  const ch = await p.evaluate(() => { const bad = []; window.__spAll().forEach((s) => { const n = window.__spNext(s.id), x = window.__spAll().find((r) => r.id === n), T = [...new Set(window.__spAll().filter((r) => r.lvl === s.lvl).map((r) => r.tarea))].sort(); if (!x || x.id === s.id || x.lvl !== s.lvl || x.tarea !== T[(T.indexOf(s.tarea) + 1) % T.length]) bad.push(s.id + ">" + n); }); return bad; }); rec("…for every task", !ch.length, ch.join(" "));
  await p.evaluate(() => { window.__spAI = null; });
  // every task: the prompt in view with the answer box, on small and large phones, also with the keyboard open
  const bad = []; for (const [w, hh, sizes] of [[412, 860, "phone"], [360, 640, "small"], [360, 400, "keyboard"]]) { await p.setViewportSize({ width: w, height: hh });
    const r = await p.evaluate(async (sz) => { const out = []; for (const sp of window.__spAll()) { window.__spStart(sp.id); if (__spState().phase === "prep") __spGo("ready"); const S = __spState(); for (const ph of ["mono", "conv"]) { if (ph === "mono" && S.phase !== "mono") continue; if (ph === "conv") { if (!(sp.asks || []).length || sp.mode === "mono") continue; S.phase = "conv"; S.qi = 0; } window.__prRender ? window.__prRender() : __prAnswer("Bueno, pues"); if (sz === "keyboard") document.getElementById("pr-input").focus(); const q = (s) => document.querySelector("#tutor " + s), V = (e) => { if (!e) return 0; const r = e.getBoundingClientRect(); return r.height > 8 && r.top >= -1 && r.bottom <= innerHeight + 1; }; const pin = q(".sp-pin"), pr = q(".sp-pin .prsay"), a = pin.getBoundingClientRect(), b = pr.getBoundingClientRect(); if (!V(pin) || !V(q("#pr-form")) || !V(q(".psturn")) || b.top < a.top - 1 || Math.min(b.bottom, a.bottom) - b.top < Math.min(b.height - 2, 38)) out.push(sz + " " + sp.id + " " + ph + " pin" + Math.round(a.height)); } } return out; }, sizes); bad.push(...r); }
  rec("All tasks, 412×860, 360×640 and with the keyboard open: task, question and answer box all on the screen", !bad.length, bad.length + " " + bad.slice(0, 8).join(" | "));
  await p.setViewportSize({ width: 412, height: 860 });
  // A1 conversation that asks the learner to ask questions
  const a1c = await p.evaluate(() => { const sp = window.__spAll().find((x) => x.lvl === "a1" && x.must); window.__spStart(sp.id); return sp.id; }); await H.wait(800);
  await p.evaluate(() => { if (__spState().phase === "prep") __spGo("ready"); }); await H.wait(300);
  const n1 = await p.evaluate(() => __spState().sp.asks.length);
  for (let i = 0; i < n1; i++) { await p.evaluate(() => __prAnswer("Sí. Me gusta mucho. Vivo en Panamá con mi familia y trabajo en un banco.")); await p.evaluate(() => { try { speechSynthesis.cancel(); } catch (e) {} __spGo("next"); }); await H.wait(900); }
  const a1r = await p.evaluate(() => ({ ph: __spState().phase, w: (__spState().report || {}).work, txt: document.querySelector("#tutor").innerText }));
  rec("A1 conversation: answers without questions to the examiner get the tip to ask at least 2 (" + a1c + ")", a1r.ph === "done" && /ask at least 2/.test(a1r.txt), JSON.stringify(a1r.w) + a1r.txt.slice(0, 600));
  // a C1 negotiation: situation + options on the card
  await p.evaluate(() => { const sp = window.__spAll().find((x) => x.lvl === "c1" && x.mode === "role"); window.__spStart(sp.id); }); await H.wait(800);
  const c1 = await p.evaluate(() => ({ role: !!document.querySelector("#tutor .sp-pin .sp-role"), data: /Las propuestas/.test((document.querySelector("#tutor .sp-pin .sp-data") || {}).textContent || "") }));
  await p.evaluate(() => { if (__spState().phase === "prep") __spGo("ready"); }); await H.wait(300); const c1p = await p.evaluate(() => __spState().phase); await p.evaluate(() => { __prAnswer("Vale."); __spReport(); }); await H.wait(300);
  const c1r = await txt();
  rec("C1 negotiation: the situation and the proposals are on the card; a one-word answer is told to say more", c1.role && c1.data && c1p === "conv" && /Say more|fuller answer|every point/.test(c1r) && /\/25/.test(c1r), JSON.stringify(c1) + " " + c1r.slice(0, 300));
  rec("Numbers in the prompts are said as numbers («1 o 2 minutos», never «primero dos»)", await p.evaluate(() => { const f = (x) => window.__ttsNorm(x, "es"); return /uno o dos minutos/.test(f("durante 1 o 2 minutos")) && /dos a tres minutos/.test(f("durante 2–3 minutos")) && /primero de mayo/.test(f("el 1.º de mayo")) && /tercer piso/.test(f("el 3.er piso")) && !window.__spAll().some((s) => /primero (?:dos|tres)|segundo tres/.test(f(s.prompt[0]))); }));
  // C2 headlines + chart labels
  const c2 = await p.evaluate(() => { const r = []; ["Tarea 2", "Tarea 3"].forEach((t) => { const sp = window.__spAll().find((x) => x.lvl === "c2" && x.tarea === t); window.__spStart(sp.id); r.push((document.querySelector("#tutor .sp-data b") || {}).textContent); }); return r; }); await H.wait(300);
  rec("C2: the chart task shows «Los datos», the debate shows «Titulares»", /datos/.test(c2[0]) && /Titulares/.test(c2[1]), JSON.stringify(c2));
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-exit"]').click()); await H.wait(1300);
  rec("Leaving stops the clock", await p.evaluate(() => !window.__spClockOn()));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
