// v445 — Tab S9 FE call log 22 Dec 19:08–19:24 (build v444, both saved keys refused, Gemma, translation practice)
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(6000);
  const K = { src: "The keys? Give them to me. (tú)", ans: ["¿Las llaves? Dámelas."] }, Y = { src: "If I were you, I'd talk to the director.", ans: ["Yo en tu lugar hablaría con el director"] }, S = { src: "It isn't a local problem, but a global one.", ans: ["No es un problema local, sino global"] }, Q = { src: "He asked me where I lived and what I did for a living.", ans: ["Me preguntó dónde vivía y a qué me dedicaba"] }, M = { src: "My boss is asking me to send him the report.", ans: ["Mi jefe me pide que le mande el informe"] };
  const ta = (s, I, prev, ex) => p.evaluate(([s, I, prev, ex]) => { window.__sttLast = { alts: [s], segs: [[s]], at: Date.now(), heard: s }; const T = window.__tc(); I = Object.assign({ dir: "en-es", id: "x" + I.src }, I); T.trd = Object.assign({ n: 2, ok: 0, total: 6, seen: [], tries: 0, it: I }, ex || {}); if (prev) T.trd.prevIt = Object.assign({ dir: "en-es" }, prev); let a; try { a = window.__trdAnswer(s); } catch (e) { a = "ERR " + e.stack; } return String(a == null ? "(AI)" : a).replace(/[\uE010-\uE013]/g, ""); }, [s, I, prev, ex]);
  let t;
  // 1 a capital after «?» is not a name; the pronoun on the end of a verb is graded
  t = await ta("las llaves dámelos", K); rec("«las llaves dámelos» is not right: dámelas", /«dámelas» here, not «dámelos»/i.test(t) && !/All correct|I understood you/.test(t), t);
  t = await ta("las llaves dámelas", K); rec("«las llaves dámelas» is right", /All correct/.test(t), t);
  // 2 sino / pero
  for (const s of ["no es un problema local pero un problema global", "no es un problema local pero global"]) { t = await ta(s, S); rec("«…pero…» after no → sino", /«sino», not «pero»/.test(t) && !/All correct|works too/.test(t), t); }
  for (const s of ["no es un problema local sino global", "no es un problema local sino un problema global", "no es un problema local sino uno global", "Noé es un problema local sino global"]) { t = await ta(s, S); rec("«" + s + "» is right", /All correct/.test(t), t); }
  // 3 the other ways to say «if I were you»; hablar con
  for (const s of ["si yo fuera tú hablaría con el director", "si fuera tú hablaría con el director", "yo que tú hablaría con el director", "si estuviera en tu lugar hablaría con el director"]) { t = await ta(s, Y); rec("«" + s + "» is right", /All correct/.test(t), t); }
  t = await ta("yo en tu lugar hablaría al director", Y); rec("«hablaría al director» → hablar con", /«hablar con», not «hablar a»/.test(t), t);
  t = await ta("él me preguntó dónde vivía y en qué trabajaba", Q); rec("«en qué trabajaba» = «a qué me dedicaba»", /All correct/.test(t), t);
  t = await ta("me preguntó dónde vivo y a qué me dedico", Q); rec("the present is still wrong there", !/All correct/.test(t), t);
  // 4 a missing «que»
  t = await ta("mi jefe me pide le mande el informe", M); rec("«me pide le mande» → add «que»", /'that'|«que»/.test(t) && !/may work/.test(t), t);
  t = await p.evaluate((M) => { const T = window.__tc(); const I = Object.assign({ dir: "en-es" }, M); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 2, it: I, chunk: { p: ["Mi jefe me pide", "que le mande el informe"], k: 2, miss: 0 } }; const f = (s) => String(window.__trdAnswer(s)).replace(/[\uE010-\uE013]/g, ""); return [f("mi jefe me pide le mande el informe"), f("mi jefe me pide que le mande el informe")]; }, M);
  rec("piece by piece: «que» left out is said, then right", /Almost/.test(t[0]) && !/Almost/.test(t[1]), JSON.stringify(t));
  // 5 the sentence before
  for (const s of ["aunque so what ti Spanish translation for the sentence what is that Spanish chance lesssion for the previo sentence", "Kanye give a fo Spanish translation of the sentence that was given't Alier", "no yo quiero el chaluz y en Do para el oración antes", "aunque como se dice give me the kiss en español", "cuál es la traducción de la frase anterior"]) { t = await ta(s, Y, K); rec("previous sentence: «" + s.slice(0, 45) + "»", /«¿Las llaves\? Dámelas»/.test(t) && /If I were you/.test(t), t); }
  t = await ta("give me the keys the keys give me give them to me", Y, K, { askWord: Date.now(), askN: 1 }); rec("answer to «say the English word» = the previous sentence", /Dámelas/.test(t), t);
  t = await ta("cómo se dice director en español", Y, K); rec("a word of THIS sentence is still answered from this one", /director/.test(t) && !/sentence before/.test(t), t);
  t = await ta("yo en tu lugar hablaría con el director", Y, K); rec("a right answer is never taken as a request", /All correct/.test(t), t);
  // 6 «…puedes repetir la oración» ends any turn
  t = await ta("él me pide a que me dedica y puedes repetir la oración", Q); rec("a turn ending in «puedes repetir la oración» → the sentence again", /^Sure, again: He asked me/.test(t), t);
  // 7 tenses named after a round; «similar» sentences
  const after = (s, miss) => p.evaluate(([s, miss]) => { const T = window.__tc(); T.drill = null; T.trd = { n: 6, ok: 3, total: 6, seen: [], done: 1, miss, lv: "b1" }; const a = window.__trdAnswer(s), D = T.trd; const foc = []; for (let k = 0; k < 2 && D && D.it; k++) { foc.push(D.focus); window.__trdAnswer("siguiente"); } return [String(a).replace(/[\uE010-\uE013]/g, ""), D && D.foci, foc]; }, [s, miss]);
  t = await after("yo quiero y quiero a más el pastels imperfecto y pastels perfecto"); rec("«más, el imperfecto y el perfecto» → a round on both, in turn", t[1] && t[1].join() === "impf,perf" && new Set(t[2]).size === 2, JSON.stringify(t));
  t = await after("sí yo quiero practicar oraciones similar", { impf: 2, subj: 1 }); rec("«oraciones similares» → the points missed before", t[1] && t[1][0] === "impf", JSON.stringify(t));
  t = await after("a mí me gusta más el cine"); rec("ordinary talk after a round starts nothing", t[0] === "null", JSON.stringify(t));
  // 8 side answers are trimmed while they are spoken; English with a name in one voice
  t = await p.evaluate((Y) => { const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 1, side: 1, it: Object.assign({ dir: "en-es" }, Y) }; const f = window.__sideTrim; return [f("Es una buena forma. ¿Qué tipo de temas te interesan más para practicar hoy?", true), f("Muy bien. ¿Qué otra frase te gustaría traducir ahora?", true), f("Lo que dijiste no tiene sentido. «Lugar» es 'place'.", true), f("«Hablaría» es el condicional.", true)]; }, Y);
  rec("streamed side answer: other-topic questions and «no tiene sentido» never spoken", !/interesan|otra frase|sentido/.test(t.slice(0, 3).join(" ")) && /condicional/.test(t[3]) && /place/.test(t[2]), JSON.stringify(t));
  t = await p.evaluate(() => window.__vcVoiceTag(window.__tagSpeech("Timar, I understand you are looking for translations."))); rec("«Timar, I understand…» in one English voice", t.length === 1 && t[0][1] === false, JSON.stringify(t));
  // 9 refused keys: once, said, shown, forgotten with a new key
  t = await p.evaluate(async () => { const A = window.AndroidSTT = window.AndroidSTT || {}; A.clip = A.clip || (() => ""); window.__tsSet("groqKey", "gsk_bad"); window.__tsSet("gemKey", "AIzaBad"); let n = 0; window.__whFetch = async () => { n++; return { ok: false, status: 401, statusText: "", json: async () => ({ error: { message: "Invalid API Key" } }) }; };
    const b = btoa("RIFF" + "x".repeat(20000)), ok0 = window.__whOk(); await window.__whisperHear(b, { lang: "es" }); const ok1 = window.__whOk(), ban = (document.querySelector("#vcall .vc-banner") || {}).textContent || "";
    const f0 = window.fetch; let g = 0; window.fetch = async () => { g++; return { ok: false, status: 400, json: async () => ({ error: { message: "API key not valid. Please pass a valid API key." } }) }; }; try { await window.__gemAudio("x", "audio/wav", "p"); } catch (e) {} window.fetch = f0; const gem1 = window.__gemHas(), ban2 = (document.querySelector("#vcall .vc-banner") || {}).textContent || "";
    window.__tsSet("groqKey", "gsk_new"); return { ok0, ok1, ban, ban2, gem1, sec: window.__vcSecondOk(), okNew: window.__whOk(), n, kinds: ["gsk_a", "AIzaX", "sk-ant-1", "zzz"].map(window.__keyKind) }; });
  rec("a refused Groq key: not asked again, said on the call screen; a new key works at once", t.ok0 && !t.ok1 && /Groq/.test(t.ban) && /Clear listening/.test(t.ban) && t.okNew, JSON.stringify(t));
  rec("a refused Gemini key: no more second listens; both named in one notice", !t.gem1 && /Gemini/.test(t.ban2) && /Groq/.test(t.ban2), JSON.stringify(t));
  rec("keys are recognised by how they start", t.kinds.join() === "groq,gemini,claude,", t.kinds.join());
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); await (H.close ? H.close() : 0); process.exit(bad ? 1 : 0);
})();
