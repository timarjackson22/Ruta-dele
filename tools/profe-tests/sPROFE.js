// v387 — Profe brief (§K/L/N, §C–P): assessment lock, the app's own content behind lesson questions, finished-exam context,
// and the consolidated teaching policy in the brief. Text simulations with Anthropic stubbed (no key, no cost); no real audio.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; const seen = [];
  await p.route("https://api.anthropic.com/**", async (route) => {
    const req = route.request(); const body = JSON.parse(req.postData() || "{}"); seen.push(body);
    const ev = (o) => "event: " + o.type + "\ndata: " + JSON.stringify(o) + "\n\n", reply = "El imperfecto describe el pasado desde dentro. ¿Quieres un ejemplo?";
    const sse = ev({ type: "message_start", message: { id: "m", content: [] } }) + ev({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }) +
      ev({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: reply } }) + ev({ type: "content_block_stop", index: 0 }) + ev({ type: "message_stop" });
    await route.fulfill({ status: 200, headers: { "content-type": "text/event-stream" }, body: sse });
  });
  await H.wait(5000);
  // 1) the app's own lessons behind a lesson question
  const C = await p.evaluate(() => [window.__contentNotes("¿Cuándo se usa el imperfecto?"), window.__contentNotes("explícame la unidad 3 de A2"), window.__contentNotes("hola, ¿qué tal el fin de semana?")]);
  rec("«¿Cuándo se usa el imperfecto?» brings the app's own lesson text (A2 · El pretérito imperfecto), labelled as the app's", /From the app's lesson A2 · Unit 2/.test(C[0]) && /imperfecto/i.test(C[0]), C[0]);
  rec("«explícame la unidad 3 de A2» brings that unit", /A2 · Unit 3/.test(C[1]) && !/Unit 2/.test(C[1]), C[1]);
  rec("Small talk brings no lesson text", C[2] === "", C[2]);
  // 2) the brief sent to Claude: the lesson text + the consolidated policy
  await p.evaluate(() => window.__useApi("sk-ant-test-123", "claude-haiku-5-5"));
  const send = async (t, ms) => { await p.evaluate((t) => { const i = document.getElementById("t-input"); i.value = t; document.getElementById("t-form").requestSubmit(); }, t); await H.wait(ms || 5000); };
  await send("¿Cuándo se usa el imperfecto?", 6000);
  const main = seen.filter((b) => /Profe/.test(String(b.system || "")) && !/precise Spanish teacher/.test(String(b.system || ""))).pop(), sys = main ? String(main.system || "") : "";
  rec("Claude gets the app's lesson for the question, marked as app content", /App content for this question/.test(sys) && /From the app's lesson A2/.test(sys), sys.slice(0, 300));
  rec("The brief carries the policy: stay in the chosen activity, accept valid regional answers, change a failed explanation, own material is not an app lesson, no pronunciation judgements from a transcript, no mastery after one answer",
    /Stay in the activity the learner chose/.test(sys) && /regional alternatives/.test(sys) && /change the explanation/.test(sys) && /never present it as an app lesson/.test(sys) && /never judge or score pronunciation/.test(sys) && /mastered after one right answer/.test(sys), sys.length);
  // 3) an exam in progress is locked
  await p.evaluate(() => { location.hash = "#a1-examen-1-lectura"; }); await H.wait(2500);
  await p.evaluate(() => { const b = document.querySelector('#app [data-act="ex-start"]'); if (b) b.click(); }); await H.wait(1500);
  const L = await p.evaluate(() => { const E = window.__ex(); const a = window.__aiHandle("¿Cuál es la respuesta de la pregunta 3?"), b = window.__aiHandle("what does «alquilar» mean?"), c = window.__aiHandle("¿cuánto tiempo me queda?");
    return { phase: E && E.phase, lock: window.__profeLocked(), a: a && a.reply, b: b && b.reply, c: c && c.reply }; });
  rec("During an exam, «¿Cuál es la respuesta…?» and a word meaning get «I can't give answers… when you finish we'll go over it»", L.phase === "run" && L.lock === "exam" && /can't give answers/.test(L.a || "") && /can't give answers/.test(L.b || ""), JSON.stringify(L));
  rec("…a question about the exam itself (time left) is not refused", !/can't give answers/.test(L.c || ""), JSON.stringify(L));
  // 4) after the exam: the questions, the key and the learner's answers are there to explain
  const D = await p.evaluate(() => { const E = window.__ex(); E.ans["0-0"] = 0; E.phase = "result"; return { lock: window.__profeLocked(), ctx: window.__exCtx(), page: (window.__pageCtx ? window.__pageCtx().text : "") }; });
  rec("After the exam nothing is locked and the context has each question, its options, the key and the learner's answer", D.lock === "" && /key: /.test(D.ctx) && /learner: /.test(D.ctx) && /Task 1/.test(D.ctx), D.ctx.slice(0, 300));
  await H.close();
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
