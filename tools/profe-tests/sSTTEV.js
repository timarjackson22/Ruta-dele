// v348 (speech-recognition assessment, stage 1): the phone's recogniser knows how sure it is. Through the REAL bridge.js and a
// simulated native SttBridge that sends evidence (alternatives, confidence, word confidence levels) and speech start/end:
// the turn record keeps what was heard with its uncertain words; nothing is corrected from an uncertain word; the AI is told
// which words those were; the learner's bubble dots them; end-of-turn waits while the phone still hears speech; recognition
// is never biased toward the expected answer; the recogniser's own full stop is not «finished» in calls; old APKs unchanged.
const fs = require("fs"), path = require("path");
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const BRIDGE = fs.readFileSync(path.join(__dirname, "../../android/app/src/main/assets/bridge.js"), "utf8");
const NATIVE = (cfg) => {
  const N = (window.__nat = { sid: 0, cur: null, ev: false, bias: [], starts: 0 });
  const js = (type, a, s) => setTimeout(() => { try { window.__astt && window.__astt.ev(type, a == null ? null : a, s); } catch (e) {} }, 1);
  window.AndroidSTT = {
    multiLang: () => true, available: () => true, offline: () => true, setBias: (j) => { N.bias = JSON.parse(j); },
    start(lang, interim, cont) { if (N.cur) N.cur.ended = true; const S = (N.cur = { sid: ++N.sid, ended: false, cont }); N.starts++;
      setTimeout(() => { if (N.cur === S && !S.ended) js("start", null, S.sid); }, 120); },
    stop() { const S = N.cur; if (S && !S.ended) { S.ended = true; setTimeout(() => js("end", null, S.sid), 40); } },
    cancel() { const S = N.cur; if (S && !S.ended) { S.ended = true; js("end", null, S.sid); } },
  };
  if (cfg.evidence) { window.AndroidSTT.evidence = () => true; window.AndroidSTT.setEvidence = (on) => { N.ev = !!on; }; }
  // the phone hears a final; with evidence on it first sends the evidence, like SttBridge.sendEvidence
  window.__final = (text, ev) => { const S = N.cur; if (!S || S.ended) return false; if (N.ev && ev) js("evidence", JSON.stringify(Object.assign({ alts: [text] }, ev)), S.sid); js("final", text, S.sid); return true; };
  window.__speech = (what) => { const S = N.cur; if (S && !S.ended && N.ev) js("speech", what, S.sid); };
};
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  const page = async (evidence) => { const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
    await c.addInitScript(NATIVE, { evidence }); await c.addInitScript({ content: BRIDGE }); await c.addInitScript(() => { window.__noWin = 1; });
    const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message)); await p.goto(URL + "#practicar"); await p.waitForTimeout(1500); return { p, c, er }; };
  const W = (ms) => new Promise((r) => setTimeout(r, ms));
  const { p, c, er } = await page(true);
  // 1) a panel turn with evidence: alternatives + confidence reach the page, the turn record keeps the uncertain word
  const t1 = await p.evaluate(async () => { window.__tsSet("waitMs", 1500); let got = null, raw = null; window.__listen((t) => { got = t; }, {});
    await new Promise((r) => setTimeout(r, 400)); window.__final("yo tiene un perro", { alts: ["yo tiene un perro", "yo tengo un perro", "yo tiene un pero"], conf: [0.62, 0.3, 0.1], parts: [["yo", 5, 0], ["tiene", 2, 300], ["un", 5, 600], ["perro", 4, 800]] });
    await new Promise((r) => setTimeout(r, 2600)); const L = window.__sttLast; return { got, heard: L && L.heard, conf: L && L.conf, alts: L && L.alts.length, unsure: L && L.unsure, ev: window.__nat.ev }; });
  rec("Evidence on: the turn keeps what was heard, its confidence, 3 alternatives and the uncertain word", t1.ev && t1.got === "yo tiene un perro" && t1.heard === t1.got && Math.abs(t1.conf - 0.62) < 1e-6 && t1.alts === 3 && t1.unsure.join() === "tiene", JSON.stringify(t1));
  // 2) no correction of an uncertain word; a sure word is still corrected
  const t2 = await p.evaluate(() => { const fx = window.__qfRaw ? window.__qfRaw("yo tiene un perro") : null; const q = window.__sttSure([{ from: "tiene", to: "tengo", at: 1 }], "yo tiene un perro");
    const L = window.__sttLast; L.unsure = ["perro"]; const q2 = window.__sttSure([{ from: "tiene", to: "tengo", at: 1 }], "yo tiene un perro"); L.unsure = ["tiene"]; return { q: q.length, q2: q2.length }; });
  rec("«tiene» heard with low confidence is never «corrected»; when «tiene» was sure, the correction stands", t2.q === 0 && t2.q2 === 1, JSON.stringify(t2));
  // 3) the AI is told which words were uncertain, and the learner's bubble dots them
  const t3 = await p.evaluate(async () => { document.body.classList.add("tabs-peek"); const o = document.querySelector('[data-act="t-open"]'); if (o) o.click(); await new Promise((r) => setTimeout(r, 700));
    const cb = document.querySelector(".pchat-in"); if (cb) cb.click(); await new Promise((r) => setTimeout(r, 500)); window.__tPush("u", "yo tiene un perro"); await new Promise((r) => setTimeout(r, 100)); const note = window.__aiNote ? window.__aiNote() : "";
    return { note, dotted: [...document.querySelectorAll(".stt-uns")].map((x) => x.textContent) }; });
  rec("The AI's note names «tiene» as uncertain (never correct it, ask if it matters)", /unsure of: «tiene»/.test(t3.note) && /Never correct/.test(t3.note), t3.note.slice(0, 200));
  rec("The learner's bubble marks «tiene» with a dotted underline", t3.dotted.includes("tiene"), JSON.stringify(t3.dotted));
  // 4) end of turn waits while the phone still hears speech (a thinking pause mid-sentence)
  const t4 = await p.evaluate(async () => { window.__tsSet("waitMs", 1500); let got = null; window.__listen((t) => { got = t; }, {}); await new Promise((r) => setTimeout(r, 400));
    window.__final("ayer fui", { conf: [0.9] }); await new Promise((r) => setTimeout(r, 300)); window.__speech("start");
    await new Promise((r) => setTimeout(r, 2900)); const early = got; window.__final("al mercado con mi madre", { conf: [0.9] }); window.__speech("end");
    await new Promise((r) => setTimeout(r, 3500)); return { early, got }; });
  rec("While the phone still hears speech the turn stays open: «ayer fui» … «al mercado con mi madre» arrives whole", t4.early === null && /ayer fui al mercado con mi madre/.test(t4.got || ""), JSON.stringify(t4));
  // 5) recognition is never biased toward the expected answer (role-play model / accepted words)
  const t5 = await p.evaluate(async () => { window.__startRp("rp-a1-01"); await new Promise((r) => setTimeout(r, 1200)); const model = String(window.__rpModel() || "");
    const bias = window.__biasWords(); const mw = model.toLowerCase().match(/[a-záéíóúüñ]{3,}/g) || []; const say = ""; return { model, bias: bias.slice(0, 40), leak: mw.filter((w) => bias.includes(w)) }; });
  rec("Role-play: the model answer is not in the recogniser's bias words (only conversation words)", t5.model && t5.bias.length > 0 && !t5.leak.filter((w) => !/^(buenos|días|bienvenido|que|qué|sirvo|por|favor)$/.test(w)).length, JSON.stringify(t5).slice(0, 300));
  // 6) calls: the recogniser's own full stop is no longer «finished» after 800 ms; ? and ! still end sooner
  const t6 = await p.evaluate(() => { const e = window.__vcEot; return e ? { dot: e("Ayer fui al cine con mis amigos.", true), q: e("¿Y tú qué hiciste ayer?", true), open: e("Ayer fui al cine con.", true) } : null; });
  rec("Call end-of-turn: a trailing «.» is not a clear end («…?» ends no later), «… con.» counts as unfinished (v377: waits follow the role-play rule)", t6 && t6.dot >= t6.q && t6.open >= t6.dot + 1500, JSON.stringify(t6));
  rec("No page errors (evidence APK)", !er.length, er.join(" | ")); await c.close();
  // 7) an older APK (no evidence) or the setting off: nothing changes — no confidence, no uncertain words, corrections kept
  { const { p, c, er } = await page(false);
    const o = await p.evaluate(async () => { window.__tsSet("waitMs", 1500); let got = null; window.__listen((t) => { got = t; }, {}); await new Promise((r) => setTimeout(r, 400));
      window.__final("yo tiene un perro", { parts: [["tiene", 1, 0]] }); await new Promise((r) => setTimeout(r, 2600)); const L = window.__sttLast;
      return { got, conf: L ? L.conf : "none", unsure: L ? L.unsure.length : 0, kept: window.__sttSure([{ from: "tiene", to: "tengo" }], "yo tiene un perro").length }; });
    rec("Older APK: the answer arrives as before, confidence unknown, no uncertain words, the correction is kept", o.got === "yo tiene un perro" && o.conf === null && o.unsure === 0 && o.kept === 1, JSON.stringify(o));
    rec("No page errors (older APK)", !er.length, er.join(" | ")); await c.close(); }
  { const { p, c, er } = await page(true);
    const o = await p.evaluate(async () => { window.__tsSet("sttEv", false); window.__tsSet("waitMs", 1500); let got = null; window.__listen((t) => { got = t; }, {}); await new Promise((r) => setTimeout(r, 400));
      const asked = window.__nat.ev; window.__final("yo tiene un perro", { parts: [["tiene", 1, 0]] }); await new Promise((r) => setTimeout(r, 2600));
      return { got, asked, kept: window.__sttSure([{ from: "tiene", to: "tengo" }], "yo tiene un perro").length }; });
    rec("Setting off («Careful listening»): the APK isn't asked for evidence and corrections work as before", o.got === "yo tiene un perro" && o.asked === false && o.kept === 1, JSON.stringify(o));
    await c.close(); }
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
