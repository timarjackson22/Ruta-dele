// v433 — Profe Video aware turn pipeline (tools/VCALL_TURN_SPEC.md), replaying the 15 Dec 2026 call (Tab S9 FE, 18:16–18:30)
// Part A: each turn of that call gets the right act; doubtful words and meaning-guesses are never corrected; «repite» repeats the key part.
// Part B: in a call (mock phone + stub AI): the gustar request starts the drill with no corrections; «no no no… comprender el imperfecto»
//         says sorry and drills gustar in the imperfect; «no podemos seguir» closes an open correction; corrections are short and one per
//         turn; long replies stop with «¿Sigo?»; the English item after «¿Cómo dirías…:» is spoken; a minute on mute gets a line;
//         mic trouble in silence gets «Te escucho».
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p; await H.wait(6500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  // ---------- Part A: acts ----------
  const acts = [
    ["yo quiero practicar a kangación de gustar en perfectas", "request"],
    ["puedes enseñarme antes", "request"],
    ["no no no yo quiero comprender imperfecto antes practicar", "request"],
    ["yo prefiero practicar ese usuario siguiendo pasiones English a español", "request"],
    ["ah puedes repetir", "repair"],
    ["no comprendo como dirías", "repair"],
    ["no podemos seguir", "move"],
    ["para profe yo quiero seguir", "move"],
    ["Kerry MUBA podemos llegar podemos seguir", "move"],
    ["no no no", "protest"],
    ["eso no es lo que dije", "protest"],
    ["¿por qué es femenino?", "question"],
    ["me gusta mucho el fútbol y juego los sábados", "say"],
    ["ayer fui al cine con mi hermana", "say"],
    ["mi madre son muy simpática", "say"]];
  for (const [t, k] of acts) { const a = await p.evaluate((t) => window.__vcAct(t), t); rec("act «" + t + "» → " + k, a && a.k === k, JSON.stringify(a)); }
  const r1 = await p.evaluate(() => window.__vcAct("no no no yo quiero comprender imperfecto antes practicar"));
  rec("«no no no, yo quiero…» is a request with a protest (Profe says sorry first)", r1.prot === true, JSON.stringify(r1));
  // doubt
  let r = await p.evaluate(() => { window.__sttLast = { heard: "Kerry MUBA podemos llegar podemos seguir", segs: [["Kerry MUBA", "Kerry mubal", "Kerry muba"]], alts: [], unsure: [], at: Date.now() }; return window.__vcDoubt("Kerry MUBA podemos llegar podemos seguir"); });
  rec("«MUBA» (missing from the phone's other hearings) is doubtful", r.includes("muba"), JSON.stringify(r));
  r = await p.evaluate(() => { window.__sttLast = { heard: "yo quiero practicar a kangación de gustar", segs: [], alts: [], unsure: [], at: Date.now() }; return window.__vcCxFilter("yo quiero practicar a kangación de gustar", [{ wrong: "a kangación de gustar", right: "la conjugación del verbo gustar", from: "a kangación", to: "la conjugación", ai: 1 }]); });
  rec("a correction of an unknown word («kangación») is not made", Array.isArray(r) && r.length === 0, JSON.stringify(r));
  r = await p.evaluate(() => { window.__sttLast = { heard: "yo prefiero practicar ese usuario siguiendo pasiones", segs: [], alts: [], unsure: [], at: Date.now() }; return window.__vcCxFilter("yo prefiero practicar ese usuario siguiendo pasiones", [{ wrong: "ese usuario siguiendo", right: "ese deporte siguiendo", from: "usuario", to: "deporte", ai: 1 }]); });
  rec("an AI «correction» that guesses the meaning («usuario» → «deporte») is not made", Array.isArray(r) && r.length === 0, JSON.stringify(r));
  r = await p.evaluate(() => { window.__sttLast = { heard: "comprender el imperfecto antes practicar", segs: [], alts: [], unsure: [], at: Date.now() }; return window.__vcCxFilter("comprender el imperfecto antes practicar", [{ wrong: "antes practicar", right: "antes de practicar", from: "antes", to: "antes de", ai: 1 }]); });
  rec("a real form correction («antes de practicar») is kept", Array.isArray(r) && r.length === 1, JSON.stringify(r));
  const long = "Claro. ¡Ah, entiendo perfectamente! En el pretérito perfecto, usamos me ha gustado o me han gustado, para algo que pasó hace poco. En el imperfecto, usamos me gustaba o me gustaban, para hábitos del pasado. Por ejemplo, de niño me gustaba el fútbol. ¿Quieres practicar con el imperfecto o con el perfecto?";
  r = await p.evaluate((t) => window.__vcShortRepeat(t), long);
  rec("«repite» after a 21-s explanation repeats only the question", r === "¿Quieres practicar con el imperfecto o con el perfecto?", r);
  // ---------- Part B: a call ----------
  await p.evaluate(() => { window.__setName("Timar", true); window.__vcRingOff = 1; });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  const listen = (ms = 25000) => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: ms }).catch(() => {});
  const ttsN = async () => (await H.tts()).length;
  // 1. the gustar request (as the phone heard it)
  let n0 = await ttsN(); let v0 = (await vit()).length;
  await H.say("yo quiero practicar a kangación de gustar en perfectas"); await H.wait(3500); await listen();
  let said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); let lg = (await vit()).slice(v0);
  let D = await p.evaluate(() => { const d = window.__drill(); return d ? { v: d.v, ts: d.ts, done: d.done } : null; });
  rec("the gustar request is not corrected", !/correction 1\/|Dijiste|Se dice/.test(lg + said), lg.split("\n").filter((x) => /correct|aware/.test(x)).join(" / ") + " || " + said.slice(0, 200));
  rec("the gustar request starts a gustar drill at once", D && D.v === "gustar" && !D.done, JSON.stringify(D) + " || " + said.slice(0, 200));
  // 2. «no no no, yo quiero comprender el imperfecto antes (de) practicar»
  n0 = await ttsN(); v0 = (await vit()).length;
  await H.say("no no no yo quiero comprender imperfecto antes practicar"); await H.wait(3500); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); lg = (await vit()).slice(v0);
  D = await p.evaluate(() => { const d = window.__drill(); return d ? { v: d.v, ts: d.ts } : null; });
  rec("Profe says sorry first", /^Perdona/.test(said), said.slice(0, 200));
  rec("…and teaches gustar in the imperfect (not a drill of «comprender»)", D && D.v === "gustar" && JSON.stringify(D.ts) === '["impf"]' && /gustaba/.test(said) && !/comprend[ií]a/.test(said), JSON.stringify(D) + " || " + said.slice(0, 300));
  rec("…and does not correct «antes practicar» inside the request", !/Dijiste|Se dice/.test(said), said.slice(0, 200));
  // 2b. inside the drill (15 Dec replay): an OK, a «go on», «no entiendo», «para profe… quiero seguir», «enséñame» are not graded as answers
  const drillTurn = async (t) => { const n = await ttsN(); await H.say(t); await H.wait(2500); await listen(); return (await H.tts()).slice(n).map((e) => e.text).join(" | "); };
  said = await drillTurn("sí yo comprendo"); rec("drill: «sí yo comprendo» → the question again, not graded", /^¡Bien! Entonces/.test(said) && !/Casi/.test(said), said);
  said = await drillTurn("yo quiero practicar ahora"); rec("drill: «yo quiero practicar ahora» → «Vale, seguimos» + the question", /^Vale, seguimos/.test(said), said);
  said = await drillTurn("no comprendo como dirías"); rec("drill: «no comprendo» → the answer plainly, then «Ahora dilo tú»", /la respuesta es/.test(said) && /dilo tú/.test(said) && !/Casi/.test(said), said);
  said = await drillTurn("para profe yo quiero seguir"); rec("drill: «para profe, yo quiero seguir» goes on (not «stop»)", /seguimos/.test(said) && !/Paramos/.test(said), said);
  said = await drillTurn("puedes enseñarme antes"); rec("drill: «puedes enseñarme antes» → the forms of this drill, then only the question (≤ 65 words)", /Primero las formas/.test(said) && /Ahora tú/.test(said) && !/Vamos a practicar/.test(said) && said.split(/\s+/).length <= 65, said.split(/\s+/).length + " words: " + said);
  // leave the drill
  await p.evaluate(() => { const T = window.__tc(); if (T && T.drill) T.drill.done = 1; if (T && T.trd) T.trd.done = 1; });
  // 3. a real mistake → one short correction; «no podemos seguir» closes it
  n0 = await ttsN(); v0 = (await vit()).length;
  await H.say("mi madre son muy simpática y mi padre son alto"); await H.wait(3500); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); lg = (await vit()).slice(v0);
  const cxOn = await p.evaluate(() => window.__cx.on());
  rec("a statement with a real mistake gets a correction", /Dijiste/.test(said) && cxOn, said);
  rec("…one correction only (the rest kept for the summary)", /corrections: 1 in/.test(lg) && !/Tengo dos/.test(said), lg.split("\n").filter((x) => /correction|one correction/.test(x)).join(" / "));
  const words = said.split(/\s+/).length;
  rec("…and it is short (≤ 22 words: «Dijiste… Se dice… Repítelo.»)", words <= 22 && /Repítelo/.test(said), words + " words: " + said);
  n0 = await ttsN(); v0 = (await vit()).length;
  await H.say("no podemos seguir"); await H.wait(3000); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); lg = (await vit()).slice(v0);
  rec("«no podemos seguir» closes the open correction (not graded as a try)", !/Casi|Otra vez/.test(said) && /moves on/.test(lg) && !(await p.evaluate(() => window.__cx.on())), said + " || " + lg.split("\n").filter((x) => /aware|correction/.test(x)).join(" / "));
  // 4. a long reply stops with «¿Sigo?»; «sí» gives the rest
  await H.replies([{ text: long, delay: 150, wordMs: 15 }]);
  n0 = await ttsN();
  await p.evaluate(() => { const T = window.__tc(); if (T && T.drill) T.drill.done = 1; if (T && T.trd) T.trd.done = 1; });
  await H.say("cuéntame algo de tu ciudad por favor"); await H.wait(4000); await listen(40000);
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  const more = await p.evaluate(() => (window.__vcMore || []).length);
  rec("a 50-word reply stops at a sentence end with «¿Sigo?»", /¿Sigo\?/.test(said) && more > 0 && !/¿Quieres practicar con el imperfecto/.test(said), said + " || more " + more);
  n0 = await ttsN();
  await H.say("sí"); await H.wait(2500); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("«sí» → the rest of the reply", /¿Quieres practicar con el imperfecto o con el perfecto\?/.test(said), said);
  // 5. «repite» → the question only
  n0 = await ttsN();
  await H.say("puedes repetir"); await H.wait(2500); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" ");
  rec("«puedes repetir» → the question, not the whole explanation", /¿Quieres practicar/.test(said) && said.split(/\s+/).length <= 14, said);
  // 6. the English item after «¿Cómo dirías en español:» is spoken, in English
  await H.replies([{ text: "¡Buenísimo, manos a la obra! ¿Cómo dirías en español: When I was a kid, I used to like soccer?", delay: 150, wordMs: 15 }]);
  n0 = await ttsN();
  await p.evaluate(() => { const T = window.__tc(); if (T && T.drill) T.drill.done = 1; if (T && T.trd) T.trd.done = 1; });
  await H.say("me gusta mucho hablar contigo profe"); await H.wait(4000); await listen(30000);
  const tt = (await H.tts()).slice(n0); said = tt.map((e) => "[" + e.vl + "] " + e.text).join(" | ");
  rec("the English sentence to translate is spoken, in the English voice", tt.some((e) => /When I was a kid/.test(e.text) && /^en/.test(e.vl)), said);
  // 7. doubtful words in a statement: no correction built on them
  n0 = await ttsN(); v0 = (await vit()).length;
  await H.say("adondela está no hay mimba como dirías"); await H.wait(3500); await listen();
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("a garbled turn («adondela… mimba») gets no correction", !/Dijiste|Se dice/.test(said), said);
  // 8. mic trouble in silence → «Te escucho»
  await p.evaluate(() => { window.__vcPresMs = 600; }); await H.wait(900); n0 = await ttsN();
  await p.evaluate(() => { window.__astt.ev("note", "reopen after error 7", window.__R.sid); });
  await H.wait(2500);
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("mic restarting in silence → Profe says «Te escucho. Cuando quieras.»", /Te escucho/.test(said), said);
  await listen();
  // 9. a minute on mute → one gentle question
  await p.evaluate(() => { window.__vcMuteMs = 1500; }); n0 = await ttsN();
  await p.evaluate(() => document.querySelector('[data-act="vc-mute"]').click()); await H.wait(3500);
  said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); const st = await p.evaluate(() => window.__vc.state());
  rec("on mute for a while → «¿Seguimos? Toca el micrófono cuando quieras.», still muted", /¿Seguimos\?/.test(said) && st === "muted", said + " · " + st);
  await p.evaluate(() => document.querySelector('[data-act="vc-mute"]').click()); await listen();
  // 10. with the flag off, v432 behaviour
  r = await p.evaluate(() => { window.__vcAwareOff = 1; const a = window.__vcCxFilter("x", [{ wrong: "x", right: "y" }]); window.__vcAwareOff = 0; return a.length; });
  rec("VC_AWARE off → nothing filtered (rollback works)", r === 1, r);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
