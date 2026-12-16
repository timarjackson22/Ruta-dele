// v433 — corpus: learner turns from real call logs (quoted in CLAUDE.md, v375–v432) and the act each must get
// (tools/VCALL_TURN_SPEC.md §2). Only «say» turns may ever be corrected, so every request, repair, protest, move-on or
// leave must be recognised as such; ordinary statements and answers must stay «say».
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const H = await open({ noOpen: true }); const p = H.p; await H.wait(6000);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const C = [
    // requests (activity, explanation, language, style, topic)
    ["quiero practicar los verbos irregulares", "request"], ["quiero practicar traduciendo oraciones", "request"], ["dame otra oración", "request"],
    ["puedes corregirme", "request"], ["no me corrijas", "request"], ["you keep correcting me it's annoying", "request"], ["solo quiero hablar", "request"],
    ["qué significa madrugar", "request"], ["cómo se dice I want to leave this call en español", "request"], ["how do you say suggest", "request"],
    ["can you explain the preterite in English please", "request"], ["hablemos de música", "request"], ["can we speak English", "request"],
    ["quisiera practicar traduciendo a conjugar conjugaciones de gustar en el pretérito y perfect y imperfecto", "request"],
    ["puedes explicarme el subjuntivo", "request"], ["enséñame las formas de tener", "request"],
    // repairs
    ["puedes repetir", "repair"], ["otra vez por favor", "repair"], ["no entiendo", "repair"], ["no te entiendo profe", "repair"], ["i don't understand", "repair"], ["qué", "repair"],
    // move on, protest, leave
    ["sigamos", "move"], ["siguiente", "move"], ["no, podemos seguir", "move"], ["let's move on", "move"],
    ["no no no", "protest"], ["eso no es lo que dije", "protest"], ["no me entiendes", "protest"],
    ["adiós profe", "leave"], ["I want to leave this call", "leave"], ["tengo que irme", "leave"],
    // questions
    ["¿de dónde eres?", "question"], ["por qué es femenino", "question"], ["cuál es la diferencia entre ser y estar", "question"],
    // statements and answers: these must stay «say»
    ["me gusta mucho el fútbol", "say"], ["ayer fui al cine con mi hermana", "say"], ["vivo en Kingston con mi familia", "say"],
    ["mi madre son muy simpática", "say"], ["yo tengo veinte años", "say"], ["sí", "say"], ["me llamo Timar", "say"],
    ["estoy muy cansado hoy", "say"], ["trabajo en una oficina en el centro", "say"], ["mañana voy a la playa", "say"],
    ["quiero comer en un restaurante mexicano", "say"], ["mis padres viven en Jamaica", "say"], ["tengo que trabajar el sábado", "say"]];
  for (const [t, k] of C) { const a = await p.evaluate((t) => window.__vcAct(t), t); rec("«" + t + "» → " + k, a && a.k === k, JSON.stringify(a)); }
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
