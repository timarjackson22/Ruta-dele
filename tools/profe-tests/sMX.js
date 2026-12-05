// v314: every saved mistake must stand on its own in the review (text only), and a review session is 10 questions.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message));
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  await p.goto(URL + "#inicio"); await p.waitForTimeout(1200);
  const F = await p.evaluate(() => { const f = window.__mxFix; return {
    dict: f({ t: "x", k: 1, q: "Dictation: Where is the metro station?", a: ["¿Dónde está la estación de metro?"] }),
    hear: f({ t: "mc", k: 2, q: "🔊 la mesa", opts: ["table", "chair"], c: 0 }),
    pick: f({ t: "mc", k: 3, q: "casa", opts: ["casa", "cosa", "caza"], c: 0 }),
    empty: f({ t: "mc", k: 4, q: "", opts: ["a", "b"], c: 0 }),
    lect: f({ t: "mc", k: 5, q: "¿Qué texto habla del precio?", opts: ["A", "B", "C"], c: 1, why: "DELE A2 · Examen 1 · Comprensión de lectura · Tarea 2" }),
    cut: f({ t: "mc", k: 6, q: "¿Dónde vive?\n\n" + "x".repeat(600), opts: ["a", "b"], c: 0 }),
    good: f({ t: "x", k: 7, q: "Yo ___ español. (hablar)", a: ["hablo"] }),
    bare: f({ t: "x", k: 9, q: "hablo", a: ["habló"] }),
    withIns: f({ t: "x", k: 10, q: "hablo", a: ["habló"], ins: "Add a tilde if needed" }),
    conj: f({ t: "x", k: 8, q: "levantarse · nosotros/as (La rutina diaria · Reflexive verbs)", a: ["nos levantamos"] }) }; });
  rec("A missed dictation comes back as «Translate into Spanish» with the English as the prompt", F.dict && F.dict.t === "tr" && F.dict.q === "Where is the metro station?" && F.dict.a[0] === "¿Dónde está la estación de metro?", JSON.stringify(F.dict));
  rec("«🔊 word» becomes «What does «word» mean?»", F.hear && F.hear.q === "What does «la mesa» mean?", JSON.stringify(F.hear));
  rec("A question whose prompt is one of the options (it needed a sound) is not kept", F.pick === null);
  rec("An empty prompt is not kept", F.empty === null);
  rec("An exam reading question without its text is not kept", F.lect === null);
  rec("A question whose text was cut off is not kept", F.cut === null);
  rec("An ordinary complete-the-sentence item is kept unchanged", F.good && F.good.t === "x" && F.good.q.startsWith("Yo ___"));
  rec("An old conjugation save gets «Conjugate the verb» and a clear prompt", F.conj && F.conj.ins === "Conjugate the verb" && F.conj.q === "Write the «nosotros/as» form of «levantarse» (La rutina diaria · Reflexive verbs)", JSON.stringify(F.conj));
  rec("A bare word that lost its instruction («hablo») is not kept; with its instruction it is", F.bare === null && F.withIns && F.withIns.ins === "Add a tilde if needed", JSON.stringify([F.bare, F.withIns]));
  // the review: 15 saved (with two bad ones) → old bad ones gone, 10 questions in the session
  await p.evaluate(() => { const S = window.__S ? window.__S() : null; });
  const r = await p.evaluate(async () => { const mk = (i) => ({ id: "a1-u1:x:" + i, key: "a1-u1", it: { t: "x", k: i, q: "Yo ___ en casa " + i + ". (estar)", a: ["estoy"] }, n: 1, ts: Date.now() - i });
    const L = []; for (let i = 0; i < 13; i++) L.push(mk(i)); L.push({ id: "a1-u2:x:99", key: "a1-u2", it: { t: "x", k: 99, q: "Dictation: Where is the metro station?", a: ["¿Dónde está la estación de metro?"] }, n: 9, ts: Date.now() }); L.push({ id: "a1-u3:mc:98", key: "a1-u3", it: { t: "mc", k: 98, q: "casa", opts: ["casa", "cosa"], c: 0 }, n: 9, ts: Date.now() });
    window.__setMist(L); location.hash = "#errores"; await new Promise((res) => setTimeout(res, 800));
    const txt = document.querySelector("#app").textContent; return { left: window.__getMist().length, qs: document.querySelectorAll("#s-pra .pxq, #s-pra [data-pq], #s-pra .exq, #s-pra li.pq").length, hasDict: /Dictation:/.test(txt), hasTr: window.__getMist().some((m) => m.it.t === "tr" && m.it.q === "Where is the metro station?"), lead: (txt.match(/this session has the \d+/) || [""])[0] }; });
  rec("Opening Mistakes drops what can't stand alone and converts old dictations", r.left === 14 && !r.hasDict && r.hasTr, JSON.stringify(r));
  rec("A review session is 10 questions", /has the 10\b/.test(r.lead), JSON.stringify(r));
  const hd = await p.evaluate(async () => { window.__setMist([{ id: "a1-u5:x:8", key: "a1-u5", it: { t: "x", k: 8, q: "levantarse · nosotros/as (La rutina diaria · Reflexive verbs)", a: ["nos levantamos"] }, n: 5, ts: Date.now() }]); location.hash = "#inicio"; await new Promise((r) => setTimeout(r, 300)); location.hash = "#errores"; await new Promise((r) => setTimeout(r, 800));
    const st = document.querySelector('#s-pra [data-act="px-start"], #s-pra .pxstart, #s-pra button.primary'); if (st) st.click(); await new Promise((r) => setTimeout(r, 500)); const ty = document.querySelector(".pxtype"); return { type: ty ? ty.textContent.trim() : "", q: (document.querySelector("#runner") || {}).textContent || "" }; });
  rec("In the review it reads «Conjugate the verb», not «Complete the sentence · Fill in the blank»", /Conjugate the verb/.test(hd.type) && !/Fill in the blank/.test(hd.type) && /Write the .?nosotros\/as.? form of .?levantarse/.test(hd.q), JSON.stringify(hd).slice(0, 300));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
