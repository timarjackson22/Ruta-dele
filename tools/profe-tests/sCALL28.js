// v393 — S24 call log 9 Dec 10:22–10:27 (build 202612091458 = v392): «…me quiero practicar policía en los oraciones» went to the AI;
// «sí» to the AI's «Quieres practicar cómo hacer oraciones…?» started a drill of «hacer»; the last 1.8 s of a try were lost and the
// try graded; the learner talking to someone else («poquito mi amor») was graded and offered a subjunctive review.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 8000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");

  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();

  await listening(); await p.evaluate(() => window.__tPush("a", "¡Entiendo! Quieres practicar cómo hacer oraciones en español, ¿verdad?"));
  let a = await turn("sí", 9000);
  rec("«sí» to «Quieres practicar cómo hacer oraciones…?» starts translation practice, not a drill of «hacer»", /Traduce/i.test(txt(a)) && !/practicar «?hacer|Yo te digo el tiempo/i.test(txt(a)), txt(a));
  await turn("terminamos", 9000);

  a = await turn("no quiero practicar acariciando español me quiero practicar policía en los oraciones", 9000);
  rec("«…me quiero practicar policía en los oraciones» (13 words, «traduciendo» misheard) starts translation practice", /Traduce/i.test(txt(a)) && !/practicar «?hacer/i.test(txt(a)), txt(a));

  // off-task: once per item not taken as an answer; nothing counted
  await p.evaluate(() => window.__coach.set({ src: "Don't worry, it's not your fault.", ans: ["No te preocupes, no es tu culpa."], tags: ["v:psubj"] }));
  a = await turn("poquito mi amor");
  rec("«poquito mi amor» (shares no word with the sentence) → «Creo que eso no era para mí» + the sentence again, not graded", /no era para m[ií]/i.test(txt(a)) && /Don't worry/.test(txt(a)) && !/Casi|Se dice|subjuntivo/i.test(txt(a)), txt(a));
  a = await turn("este look");
  rec("The second off-task reply on the same item is graded as usual", !/no era para m[ií]/i.test(txt(a)), txt(a));

  // the end of the answer lost → asked again
  await p.evaluate(() => window.__coach.set({ src: "Don't worry, it's not your fault.", ans: ["No te preocupes, no es tu culpa."], tags: ["v:psubj"] }));
  await listening(); let n0 = (await H.tts()).length;
  await p.evaluate(() => { const r = window.__vc.st.rec; r.__cut = 1; r.__cutMs = 1800; r.__cutTail = 1; });
  await H.say("no te preocupes no está porque tú"); await H.wait(8000); await listening();
  a = (await H.tts()).slice(n0);
  rec("A try whose end was lost (1.8 s after the last words) is asked for again, not graded", /se me ha cortado|frase entera/i.test(txt(a)) && !/Se dice/.test(txt(a)), txt(a));

  // v394: a word said again in a later turn is meant (a dish, a place), not misheard
  const G = await p.evaluate(async () => { window.__vcOn = window.__vcOn || 1; const a = window.__garbled("me gusta el scovich fish"); await new Promise((r) => setTimeout(r, 1700)); const b = window.__garbled("sí, scovich con snapper"); return { a, b }; });
  rec("A word the learner says again in a later turn («scovich») is not flagged as misheard a second time", JSON.stringify(G.a || []).includes("scovich") && !JSON.stringify(G.b || []).includes("scovich"), JSON.stringify(G));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
