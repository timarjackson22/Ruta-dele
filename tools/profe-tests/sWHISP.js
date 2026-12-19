// v441 — Clear listening (Whisper): the learner's own recording is written down by Groq's Whisper (their free key)
//  1. language choice: Spanish, auto for English / «cómo se dice», English after the English-mic request
//  2. request: the clip as WAV, model, Spanish, Profe's last line as the only context; silence phrases / no-speech segments refused
//  3. a call turn uses Whisper's words (the phone's are the fallback) and no «¿Dijiste…?»
//  4. Whisper failing → the phone's words go on as before
//  5. the practice mic (panel) uses Whisper's words too; with no words from the phone, Whisper is the second listen
//  6. no key / setting off → nothing sent
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.evaluate(() => { window.__setName("Timar", true); window.__tsSet("groqKey", "gsk_test"); window.__W = []; window.__WR = { text: " Yo quiero practicar oraciones en español.", segments: [{ text: " Yo quiero practicar oraciones en español.", no_speech_prob: 0.01, avg_logprob: -0.15, compression_ratio: 1.1 }] };
    AndroidSTT.clip = (ms) => { window.__W.push(["clip", ms]); return window.__noClip ? "" : btoa("RIFF" + "x".repeat(20000)); };
    window.__whFetch = async (url, o) => { const f = o.body, rec = { url, lang: f.get("language"), prompt: f.get("prompt"), model: f.get("model"), file: f.get("file") && f.get("file").size, auth: o.headers.authorization };
      window.__W.push(["wh", rec]); if (window.__WR === "fail") return { ok: false, status: 500, statusText: "x", json: async () => ({ error: { message: "server" } }) };
      return { ok: true, json: async () => window.__WR }; }; });
  // 1
  let r = await p.evaluate(() => [window.__whLang("yo quiero practicar"), window.__whLang("how do you say tired"), window.__whLang("cómo se dice tired"), window.__whLang("I want to leave this call please")]);
  rec("language: Spanish; auto for English / «cómo se dice»", r[0] === "es" && r[1] === "" && r[2] === "" && r[3] === "", JSON.stringify(r));
  // 2
  r = await p.evaluate(async () => { window.__W = []; const a = await window.__whisperHear(btoa("RIFF" + "x".repeat(20000)), { ctx: "¿De qué quieres hablar hoy?", lang: "es" });
    window.__WR2 = window.__WR; window.__WR = { text: " Subtítulos realizados por la comunidad de Amara.org", segments: [{ text: " Subtítulos realizados por la comunidad de Amara.org", no_speech_prob: 0.9, avg_logprob: -1.2 }] };
    const b = await window.__whisperHear(btoa("RIFF" + "x".repeat(20000)), { lang: "es" }); window.__WR = window.__WR2; return { a, b, req: window.__W[0][1] }; });
  rec("request: WAV, turbo model, Spanish, Profe's line as the only context, the learner's key", r.req && /groq\.com\/openai\/v1\/audio\/transcriptions/.test(r.req.url) && r.req.lang === "es" && r.req.model === "whisper-large-v3-turbo" && r.req.prompt === "¿De qué quieres hablar hoy?" && r.req.file > 10000 && r.req.auth === "Bearer gsk_test", JSON.stringify(r.req));
  rec("words come back; Whisper's silence phrase is refused", r.a && r.a.text === "Yo quiero practicar oraciones en español." && r.b === null, JSON.stringify([r.a, r.b]));
  // 3
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await listening(); await H.wait(1700);
  const said = async (t, ms) => { const n0 = await p.evaluate(() => window.__L.reqs.length); await p.evaluate(() => { window.__W = []; }); await H.say(t); await H.wait(ms || 7000);
    return p.evaluate((n0) => ({ ai: window.__L.reqs.slice(n0).map((r) => r.user).join(" | "), v: window.__vitals().slice(-40).join("\n"), W: window.__W.slice(), T: window.__tc() && window.__tc().trd }), n0); };
  await p.evaluate(() => { window.__WR = { text: " Ayer comí pescado frito en la playa.", segments: [{ text: " Ayer comí pescado frito en la playa.", no_speech_prob: 0.02, avg_logprob: -0.2 }] }; });
  r = await said("ayer comí plifrandos fritos en la playa", 8000);
  rec("call turn: Whisper's words are the turn, no «¿Dijiste…?»", r.W.some((x) => x[0] === "wh") && /pescado frito/.test(r.ai) && !/not sure what was said/.test(r.v) && /heard by Whisper/.test(r.v), r.ai + "\n" + r.v.split("\n").filter((l) => /call|Whisper/.test(l)).slice(-10).join("\n"));
  rec("only one Whisper request per turn", r.W.filter((x) => x[0] === "wh").length === 1, JSON.stringify(r.W.map((x) => x[0])));
  // 4
  await listening(); await H.wait(1700); await p.evaluate(() => { window.__WR = "fail"; });
  r = await said("me gusta mucho la música de Jamaica", 8000);
  rec("Whisper failing → the phone's words go on", /música de Jamaica/.test(r.ai) && /Whisper failed/.test(r.v), r.ai + "\n" + r.v.slice(-500));
  await p.evaluate(() => { try { document.querySelector('[data-act="vc-end"]').click(); } catch (e) {} }); await H.wait(2500);
  // 5
  await p.evaluate(() => { window.__WR = { text: " Quiero un café con leche, por favor.", segments: [{ text: " Quiero un café con leche, por favor.", no_speech_prob: 0.01, avg_logprob: -0.1 }] }; });
  r = await p.evaluate(async () => { window.__got = null; window.__W = []; const W = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__listen((t) => { window.__got = t; }); await W(1200); window.__astt.ev("speech", "start", window.__R.sid); await W(800);
    window.__astt.ev("final", "quiero un café con lecha", window.__R.sid); await W(300); window.__astt.ev("speech", "end", window.__R.sid); await W(100); window.__sttEnd(); await W(4000);
    return { got: window.__got, W: window.__W.map((x) => x[0]) }; });
  rec("practice mic: Whisper's words are the answer", r.got === "Quiero un café con leche, por favor." && r.W.includes("wh"), JSON.stringify(r));
  r = await p.evaluate(async () => { window.__got = null; window.__W = []; window.__whTried = 0; const W = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__listen((t) => { window.__got = t; });
    for (let k = 0; k < 3 && !window.__got; k++) { await W(1200); window.__astt.ev("speech", "start", window.__R.sid); await W(1300); window.__astt.ev("speech", "end", window.__R.sid); await W(200); window.__sttEnd(); }
    await W(3000); return { got: window.__got, W: window.__W.map((x) => x[0]) }; });
  rec("practice mic: speech but no words → Whisper is the second listen (no Gemini key needed)", r.got === "Quiero un café con leche, por favor." && r.W.includes("wh"), JSON.stringify(r));
  // 6
  r = await p.evaluate(() => { window.__tsSet("whisper", false); const a = window.__whOk(); window.__tsSet("whisper", true); window.__tsSet("groqKey", ""); const b = window.__whOk(); return [a, b]; });
  rec("setting off or no key → Whisper off", r[0] === false && r[1] === false, JSON.stringify(r));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
