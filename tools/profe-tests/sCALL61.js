// v450 — S24 call of 24 Dec 2026: what a word means, truer fixes, Whisper gets the audio, no interrupting while the learner thinks
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const H = await open(); const p = H.p; await H.wait(7500); await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {}); await p.evaluate(() => window.__verbForms && window.__verbForms().has("hago"));
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; window.__store().mr = {}; });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(6000);
  const JOB = { src: "If I get the job, I will earn more.", ans: ["Si consigo el puesto, ganaré más"] }, START = { src: "When do you start the new job?", ans: ["¿Cuándo empiezas el nuevo trabajo?"] };
  const flow = (it, turns, prev) => p.evaluate(async ([it, turns, prev]) => { const T = window.__tc(), mk = (x) => ({ dir: "en-es", id: "f" + x.src, src: x.src, ans: x.ans, tags: [] }); T.lsMine = 0; T.drill = null; window.__store().mr = {}; T.trd = { n: 2, ok: 0, total: 9, seen: [], tries: 0, it: mk(it), prevIt: prev ? mk(prev) : null }; const out = [];
    for (const t of turns) { const s = Array.isArray(t) ? t[0] : t; window.__sttLast = { alts: [s], segs: Array.isArray(t) ? t[1] : [[s]], at: Date.now(), heard: s }; let h = await window.__aiHandle(s); if (h && h.steer && (window.__aiTurn() || {}).k === "q") h = null; const a = h ? h.reply || "(AI) " + h.steer : window.__trdAnswer(s); out.push(String(a == null ? "(AI)" : a).replace(/[\uE010-\uE013]/g, "")); } return out; }, [it, turns, prev || null]);
  let t; const good = (x) => /«consigo» means 'I get'/.test(x) && /«conseguir»/.test(x) && /When do you start the new job/.test(x);
  const ASK = ["¿Cómo se dice consigo en inglés?", ["como se dice contigo in English", [["como se dice contigo in English", "como se dice consigo in English"]]], ["que significa configure gas significant configo", [["que significa", "guess significa"], ["configure", "configo"], ["gas significant"], ["configo", "Conseco", "configure"]]], "qué significa cansigo", ["qué significa consejo consigo", [["qué significa"], ["consejo", "consigo", "consijo"], ["consigo", "consejo"]]], ["no ah yo quiero comprender la Laza significa que consigo", [["no ah yo quiero comprender"], ["la Laza significa"], ["que consigo", "consigo"]]]];
  for (const a of ASK) { t = await flow(START, [a], JOB); rec("«" + (Array.isArray(a) ? a[0] : a) + "» → what «consigo» means", good(t[0]), t[0]); }
  t = await flow(START, ["qué significa puesto"], JOB); rec("another word of the last sentence", /«puesto» means '[^']*(job|position|post)/.test(t[0]), t[0]);
  t = await flow(START, ["qué significa brolpudo"], JOB); rec("a word nobody knows is never explained", /not sure which word/.test(t[0]) && !/\(AI\)/.test(t[0]), t[0]);
  t = await flow(START, ["cómo se dice start en español"], JOB); rec("«how do you say start» still gives the Spanish", /empiez/.test(t[0]), t[0]);
  t = await flow(START, ["cuándo empiezas el nuevo trabajo"], JOB); rec("an answer is still an answer", /All correct/.test(t[0]), t[0]);
  t = await flow(START, ["exactamente"], JOB); rec("«exactamente» is not graded as an answer", !/to fix/.test(t[0]) && /start the new job/.test(t[0]), t[0]);
  t = await flow(JOB, ["si gano el trabajo"]); rec("«si gano el trabajo»: conseguir, not a false «here we need the future»", /to get a job is «conseguir»/.test(t[0]) && !/we need the future|achieve|I will gain/.test(t[0]), t[0]);
  t = await flow(JOB, ["si alcanzo el puesto ganaré más"]); rec("«si alcanzo el puesto»", /«alcanzar» is to reach/.test(t[0]), t[0]);
  t = await flow(JOB, ["si obtengo el trabajo ganaré más", ]); rec("«si obtengo el trabajo» is right", /All correct/.test(t[0]), t[0]);
  t = await flow(JOB, ["si me dan el trabajo ganaré más"]); rec("«si me dan el trabajo» is right", /All correct/.test(t[0]), t[0]);
  const CO = { src: "In five years I'll have my own company.", ans: ["Dentro de cinco años tendré mi propia empresa", "En cinco años tendré mi propia empresa"] };
  t = await flow(CO, ["dentro cinco años voy a tener una empresa mío"]); rec("«dentro cinco años»: one fix for the «de»; «voy a tener» praised whole", /needs «de»/.test(t[0]) && !/dentro» means/.test(t[0]) && /«voy a tener», the 'going to' future/.test(t[0]) && !/«voy», I go/.test(t[0]) && /m[ií]o/.test(t[0]), t[0]);
  t = await flow(CO, ["dentro de cinco años voy a tener empresa mío"]); rec("«empresa mío»: one fix, not two", !/Two things/.test(t[0]) && /mi propia/.test(t[0]), t[0]);
  t = await flow(CO, ["dentro de cinco años voy a tener mi propia empresa"]); rec("the right version", /All correct|That's it/.test(t[0]), t[0]);
  // outside an exercise
  t = await p.evaluate(async () => { const T = window.__tc(); T.trd = null; T.drill = null; T.msgs.push({ r: "a", c: "Si consigo el puesto, te invito a comer.", t: Date.now() }); window.__sttLast = null; const h = await window.__aiHandle("qué significa cansigo"); const h2 = await window.__aiHandle("qué significa brolpudo"); return [h && (h.reply || h.steer), h2 && (h2.reply || "AI")]; }); rec("in conversation: the misheard word put right; an unknown one not explained", /consigo/.test(t[0]) && !/cansigo/.test(t[0]) && /No conozco/.test(t[1]), JSON.stringify(t));
  // hearing
  t = await p.evaluate(() => ["pero yo Peter", "pero es de Peter", "pero yo como"].map((x) => window.__vcFixKw(x))); rec("«pero yo Peter» = «puedes repetir»", t[0] === "puedes repetir" && t[1] === "puedes repetir" && t[2] === "pero yo como", JSON.stringify(t));
  t = await p.evaluate(async () => { let n = 0; const A = window.AndroidSTT, o = {}; ["clip", "clipBegin"].forEach((k) => (o[k] = A[k])); delete A.clipBegin; const t0 = Date.now(); A.clip = () => (Date.now() - t0 < 60 ? (n++, "") : "x".repeat(9000)); const b = await window.__micClipWait(4000); Object.assign(A, o); return { n, len: b.length, ms: Date.now() - t0 }; }); rec("the audio is asked for again while the app is putting it aside", t.n >= 1 && t.len === 9000 && t.ms < 400, JSON.stringify(t));
  t = await p.evaluate(() => { window.__vcEnOnce = Date.now(); const a = window.__whLang("que significa configure"), b = window.__whLang("suggest"); window.__vcEnOnce = 0; return [a, b]; }); rec("a Spanish question at the English mic isn't translated", t[0] === "" && t[1] === "en", JSON.stringify(t));
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); await (H.close ? H.close() : 0); process.exit(bad ? 1 : 0);
})();
