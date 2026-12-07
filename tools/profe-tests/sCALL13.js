// v370 — from the S24 log of 7 Dec 2026 (build 202612071528): a long statement about «aprender vocabulario» started a
// vocabulary quiz in a call (English instructions, «spanishenglish false friends»); the quiz's feedback was half English;
// «Cancela todo lo que he dicho» and «más tarde, gracias» got a new activity offer; «y yo lo cance» was sent cut off.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const H = await open(); const p = H.p;
  const last = async () => (await H.msgs()).filter((x) => /^P:/.test(x)).pop() || "";
  const send = async (t) => { await H.type(t); await H.wait(900); await H.idle(6000); return await last(); };

  // 1. stop / later intents
  const I = (t) => p.evaluate((t) => window.__aiIntent(t), t);
  const stops = ["por favor Cancela todo lo que he dicho", "cancela todo", "olvídalo", "déjalo", "never mind", "stop"];
  const later = ["más tarde Gracias", "No ahora no", "ahora no", "luego", "maybe later", "hablamos mañana"];
  const bs = [], bl = [];
  for (const t of stops) { const r = await I(t); if (!r || r.k !== "stop" || r.bye) bs.push(t); }
  for (const t of later) { const r = await I(t); if (!r || r.k !== "stop" || !r.bye) bl.push(t); }
  rec("Stop requests are a «stop» intent", !bs.length, bs.join(" | "));
  rec("«Later» requests are a goodbye", !bl.length, bl.join(" | "));
  const nots = ["cancelé mi contrato ayer", "luego fui al cine", "para mí es difícil"];
  const bn = []; for (const t of nots) { const r = await I(t); if (r && r.k === "stop") bn.push(t); }
  rec("Statements that only contain those words are not stops", !bn.length, bn.join(" | "));

  // 2. replies: no new activity offered
  let r = await send("más tarde, gracias");
  rec("«más tarde, gracias» → a goodbye, no new offer", /Hablamos más tarde/.test(r) && !/practicar|verbo|comida/i.test(r), r);
  r = await send("Cancela todo lo que he dicho");
  rec("«Cancela todo» → acknowledged, nothing new pushed", /lo dejamos aquí/.test(r) && !/practicar un verbo|comida/i.test(r), r);

  // 3. vocabulary quiz only on a direct request
  r = await send("Quiero una aplicación donde pueda aprender más vocabulario en el idioma inglés y poder conversar con fluidez");
  rec("A long statement about learning vocabulary starts no quiz", !/Vamos a aprender/.test(r), r);

  // 4. cut-off last word keeps listening
  const cut = await p.evaluate(() => [window.__micCutWord("y yo lo cance", [{ alts: ["y yo lo can"] }]), window.__micCutWord("y yo lo cance", []), window.__micCutWord("quiero cancelar", []), window.__micCutWord("me gusta la casa", []), window.__micCutWord("hola Timar", [])]);
  rec("«y yo lo cance» is a cut-off word (with and without the phone's alternatives)", cut[0] && cut[1], JSON.stringify(cut));
  rec("Whole words and names are not cut-off", !cut[2] && !cut[3] && !cut[4], JSON.stringify(cut));
  await H.close();

  // 5. in a call: the teacher's lines are Spanish only
  const H3 = await open(); const p3 = H3.p;
  await p3.evaluate(() => window.__setName("Timar", true));
  await p3.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H3.wait(7000);
  await p3.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const n0 = (await H3.tts()).length;
  await H3.say("una aplicación donde pueda aprender más vocabulario en el idioma inglés y poder conversar con fluidez"); await H3.wait(8000);
  const said = (await H3.tts()).slice(n0).map((e) => e.text).join(" ");
  rec("In a call, the vocabulary statement starts no quiz and no English instructions", !/Vamos a aprender|spanishenglish|false friends|I.ll give you/i.test(said), said);
  await H3.close();

  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  process.exit(ok === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH", e.message); process.exit(1); });
