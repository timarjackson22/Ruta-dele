// Profe pipeline harness: the real web app + the real Android bridge.js, with the Android Java side simulated
// (TTS with QUEUE_FLUSH semantics and per-voice languages, the speech recogniser, the on-device LLM streaming tokens).
const { chromium, devices } = require("playwright");
const fs = require("fs");
const BRIDGE = fs.readFileSync("/home/claude/ruta-dele/android/app/src/main/assets/bridge.js", "utf8");
const PORT = process.env.PORT || 8766;

const MOCKS = () => {
  const now = () => performance.now();
  const VO = [{ name: "es-us-x-sfb-local", lang: "es-US", quality: 400 }, { name: "es-es-x-eea-local", lang: "es-ES", quality: 400 }, { name: "en-us-x-tpf-local", lang: "en-US", quality: 400 }];
  // ---- TTS (TtsBridge.java): speak = stop queue + set voice + QUEUE_FLUSH; onStop is not reported ----
  const T = (window.__T = { log: [], cur: null, lat: 120, wps: 5, missingEs: false, failEs: false });
  const vlangOf = (voice, lang) => { const v = VO.find((x) => x.name === voice); let l = v ? v.lang : lang || "es-US"; return l; };
  const halt = (e) => { if (!e) return; clearTimeout(e.tm); if (e.t0 && !e.t1) { e.t1 = now(); e.stopped = 1; } if (!e.t0) e.dropped = 1; };
  window.AndroidTTS = {
    voices: () => JSON.stringify(VO), refreshVoices() {}, keepScreenOn() {}, setBrightness() {}, openSettings() {},
    speak(id, text, lang, rate, pitch, voice) {
      setTimeout(() => {
        T.log.filter((e) => !e.t1 && !e.dropped).forEach(halt); T.cur = null;
        const vl = vlangOf(voice, lang);
        const e = { id, text, lang, voice, vl, tq: now(), rate, pitch }; T.log.push(e);
        if ((T.failEs || T.missingEs) && /^es/.test(lang)) { e.failed = 1; e.dropped = 1; setTimeout(() => window.__atts && __atts.ev("error", id), 30); return; }
        e.tm = setTimeout(() => {
          e.t0 = now(); T.cur = e; window.__atts && __atts.ev("start", id);
          const words = String(text).split(/\s+/).filter(Boolean).length, dur = Math.max(250, (words / T.wps) * 1000 / (rate || 1));
          e.tm = setTimeout(() => { e.t1 = now(); T.cur = null; window.__atts && __atts.ev("end", id); }, dur);
        }, T.lat);
      }, 0);
    },
    stop() { setTimeout(() => { T.log.filter((e) => !e.t1 && !e.dropped).forEach(halt); T.cur = null; }, 0); },
  };
  // ---- speech recogniser (SttBridge.java) ----
  window.__varyOff = 1; // v414: Profe varies his wording; older suites expect the first phrase of each list
  window.__hintOff = 1; // v460: older suites expect «Dijiste… Se dice…» at once; sCALL66 checks the hints
  window.__explEs = 1; // v397: older suites expect the Spanish feedback lines; sCALL30 turns English explanations on
  window.__eotFast = 1; // v377: calls wait as long as role-plays (3 s+); tests keep the old short waits unless a test turns this off
  const R = (window.__R = { log: [], on: false, wins: [], sid: 0 });
  const ev = (t, a, sid) => window.__astt && __astt.ev(t, a == null ? null : a, sid == null ? R.sid : sid);
  const closeWin = () => { const w = R.wins[R.wins.length - 1]; if (w && !w[1]) w[1] = now(); };
  window.AndroidSTT = {
    setBias() {},
    prime() { R.log.push(["prime", now()]); }, // v431
    start(lang, interim, cont) { setTimeout(() => { R.sid++; const my = R.sid; R.lang = lang; R.log.push(["start", now(), lang]); closeWin(); R.on = true; R.wins.push([now(), null]); if (R.capture) ev("note", "capturing", my); /* v431 */ setTimeout(() => ev("start", null, my), R.readyDelay || 40); }, 0); },
    stop() { setTimeout(() => { R.log.push(["stop", now()]); const my = R.sid; setTimeout(() => { if (R.sid !== my) return; if (R.pend) { ev("final", R.pend, my); R.pend = null; } R.on = false; closeWin(); ev("end", null, my); }, 80); }, 0); },
    cancel() { setTimeout(() => { R.log.push(["cancel", now()]); const my = R.sid; R.on = false; closeWin(); setTimeout(() => ev("end", null, my), 30); }, 0); },
  };
  window.__say = async (text, o = {}) => { const ws = text.split(" "); for (let i = 1; i <= ws.length; i++) { ev("partial", ws.slice(0, i).join(" ")); await new Promise((r) => setTimeout(r, o.wordMs || 60)); } if (o.final !== false) ev("final", text); };
  window.__sttEnd = (err) => { if (err) ev("error", err); R.on = false; closeWin(); ev("end"); };
  // ---- on-device LLM (LlmBridge.java): streams parts; cancel → "done" ----
  const L = (window.__L = { reqs: [], replies: [], cur: null, def: { text: "Vale. ¿Y después? [[·]]", delay: 150, wordMs: 40 } });
  const run = (id, user) => {
    const r = L.replies.length ? L.replies.shift() : L.def; const job = { id, user, text: r.text, t: now(), cancelled: 0 }; L.reqs.push(job); L.cur = job;
    const ws = r.text.split(/(\s+)/); let i = 0;
    const step = () => { if (job.cancelled) return; if (i >= ws.length) { job.done = now(); L.cur = null; __allm.ev("done", id, ""); return; } __allm.ev("part", id, ws[i++]); job.tm = setTimeout(step, /\s/.test(ws[i - 1]) ? 0 : r.wordMs || 40); };
    job.tm = setTimeout(step, r.delay || 150);
  };
  window.AndroidLLM = {
    status: () => JSON.stringify({ state: "loaded" }), hasChat: () => true, canLm: () => true, preload() {}, resetChat() {}, tokens: (t) => Math.ceil(String(t).length / 4),
    chat(id, key, sys, user) { L.sys = sys; (L.keys = L.keys || []).push(key); run(id, user); }, generate(id, prompt) { run(id, prompt); },
    cancel() { const j = L.cur; if (j) { j.cancelled = 1; clearTimeout(j.tm); L.cur = null; setTimeout(() => __allm.ev("done", j.id, ""), 30); } },
  };
};

// ---- on-device wake listener (WakeBridge.java): the test feeds what it "hears" ----
const WAKE = () => {
  const W = (window.__W = { log: [], on: false, status: "ok" });
  window.AndroidWake = { status: () => W.status, start(l) { W.log.push(["start", performance.now()]); setTimeout(() => { if (W.status !== "ok") { window.__awake && __awake.ev("state", W.status); return; } W.on = true; window.__awake && __awake.ev("state", "listening"); }, 10); }, stop() { W.log.push(["stop", performance.now()]); const was = W.on; W.on = false; if (was) setTimeout(() => window.__awake && __awake.ev("state", "stopped"), 5); } };
  window.__hear = (t, final) => { if (!W.on) return false; window.__awake.ev(final ? "final" : "partial", t); return true; };
};
async function open(o = {}) {
  // LIVE_PROXY=1 (live Claude runs only): reach the internet through the workspace proxy; the page itself stays on localhost
  const LP = process.env.LIVE_PROXY && (process.env.HTTPS_PROXY || process.env.https_proxy);
  const b = await chromium.launch(LP ? { proxy: { server: LP, bypass: "localhost,127.0.0.1" } } : {}); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block", ...(LP ? { ignoreHTTPSErrors: true } : {}) });
  await c.addInitScript(MOCKS); await c.addInitScript(BRIDGE);
  if (process.env.AWARE_OFF) await c.addInitScript(() => { window.__vcAwareOff = 1; }); // v433: compare with the pre-aware behaviour
  if (o.wake) await c.addInitScript(WAKE);
  if (o.init) await c.addInitScript(o.init);
  const p = await c.newPage(); const errs = []; p.on("pageerror", (x) => errs.push(x.message + (process.env.STACK ? " @ " + String(x.stack).split("\n").slice(1, 4).join(" < ") : "")));
  await p.goto("http://localhost:" + PORT + "/" + (o.hash || "#curso")); await p.waitForTimeout(1400);
  await p.evaluate(([l, w]) => { window.__T.lat = l; window.__T.wps = w; }, [+(process.env.LAT || 120), +(process.env.WPS || 5)]);
  if (!o.noOpen) { await p.evaluate(() => document.body.classList.add("tabs-peek")); /* lessons hide Profe's button while reading (lf-quiet); it comes back with the bottom menu */ await p.click('[data-act="t-open"]:visible'); /* v424: Profe may be a tab or in the top bar */ await p.waitForTimeout(400);
    // v221: Profe opens on the practice icons; these tests drive the chat, so open it from the chat bar (o.home keeps the icons)
    if (!o.home) { await p.evaluate(() => { const b = document.querySelector("#tutor .pchat-in"); if (b) b.click(); }); await p.waitForTimeout(150); } }
  const H = {
    b, p, errs,
    wait: (ms) => p.waitForTimeout(ms),
    replies: (arr) => p.evaluate((a) => { window.__L.replies.push(...a); }, arr),
    type: async (t) => { if (!(await p.$("#t-input"))) { await p.evaluate(() => { const b = document.querySelector("#tutor .pchat-in"); if (b) b.click(); }); await p.waitForSelector("#t-input", { timeout: 3000 }); } await p.fill("#t-input", t); await p.press("#t-input", "Enter"); }, // v221: Profe opens on the practice icons; the chat is the bar at the bottom
    mic: () => p.evaluate(() => { const b = document.querySelector('[data-act="t-mic"]'); window.__micT = performance.now(); b.click(); }),
    say: (t, o) => p.evaluate(([t, o]) => window.__say(t, o), [t, o || {}]),
    sttEnd: (err) => p.evaluate((e) => window.__sttEnd(e), err || null),
    tts: () => p.evaluate(() => window.__T.log.map((e) => ({ text: e.text, lang: e.lang, vl: e.vl, voice: e.voice, tq: Math.round(e.tq), t0: e.t0 && Math.round(e.t0), t1: e.t1 && Math.round(e.t1), stopped: e.stopped, dropped: e.dropped, failed: e.failed, rate: e.rate, pitch: e.pitch }))),
    stt: () => p.evaluate(() => window.__R.wins.map((w) => [Math.round(w[0]), w[1] && Math.round(w[1])])),
    reqs: () => p.evaluate(() => window.__L.reqs.map((r) => ({ user: r.user, text: r.text, cancelled: r.cancelled, t: Math.round(r.t) }))),
    msgs: () => p.evaluate(() => [...document.querySelectorAll("#t-msgs .tm")].map((x) => (x.classList.contains("u") ? "U: " : "P: ") + x.innerText.replace(/\s+/g, " ").trim())),
    now: () => p.evaluate(() => performance.now()),
    idle: async (ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const busy = await p.evaluate(() => !!(window.__T.cur || window.__T.log.some((e) => !e.t1 && !e.dropped) || window.__L.cur)); if (!busy) { await p.waitForTimeout(400); const b2 = await p.evaluate(() => !!(window.__T.cur || window.__T.log.some((e) => !e.t1 && !e.dropped) || window.__L.cur)); if (!b2) return; } await p.waitForTimeout(100); } },
    close: () => b.close(),
  };
  return H;
}
// checks
function overlapMic(tts, wins, grace = 60) { // speech playing while the mic is open (after a short stop latency)
  const bad = []; tts.forEach((e) => { if (!e.t0) return; wins.forEach(([a, z]) => { const end = e.t1 || 1e12, zz = z || 1e12; if (e.t0 + grace < zz && end > a) bad.push(e.text.slice(0, 40) + " @" + e.t0 + "-" + (e.t1 || "…") + " mic " + a + "-" + (z || "…")); }); }); return bad;
}
const labels = (tts) => tts.filter((e) => /\[\[|\*\*|^\s*(es|en)\s*[:=]|"language"|EN\b/.test(e.text)).map((e) => e.text);
const ES_HINT = /[¿¡ñáéíóú]|\b(el|la|los|las|que|de|es|y|en|un|una|por|para|con|muy|yo|tú|fui|voy|ayer|tengo|hambre|ser|estar|vale|después|supermercado|mercado|hola|bien|gracias|años|treinta|comí|casa|quiero|reservar|habitación)\b/i;
const EN_HINT = /\b(the|and|is|you|to|of|because|instead|means|say|try|again|that|past|yesterday|hungry|correct|phrase|which|for|in|it|use|age|with)\b/i;
function wrongVoice(tts) { return tts.filter((e) => e.t0 || e.failed).filter((e) => { const es = ES_HINT.test(e.text) && !EN_HINT.test(e.text), en = EN_HINT.test(e.text) && !ES_HINT.test(e.text); return (es && !/^es/.test(e.vl)) || (en && !/^en/.test(e.vl)); }).map((e) => "[" + e.vl + "] " + e.text); }
module.exports = { open, overlapMic, labels, wrongVoice };
