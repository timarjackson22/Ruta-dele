// A stand-in for Google's Gemini 4 Live service (protocol: ai.google.dev/api/live): page-side WebSocket mock, PCM 24 kHz replies.
// It is NOT the real service: it proves the app's side only.
module.exports = () => {
  window.__nvTest = 1;
  const G = (window.__gem = { mode: "ok", socks: [], log: [], audioIn: 0, lat: 180, msPerSyl: 170, tools: [], strict: 0 });
  const pcm = (text, sr = 24000) => { // one burst per vowel group: loudness and pitch like syllables, 120 ms of silence before, 400 ms after
    const syl = (text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[aeiou]+/g) || ["a"]).length, d = G.msPerSyl / 1000, n = Math.round((0.12 + syl * d + 0.4) * sr), a = new Int16Array(n);
    for (let s = 0; s < syl; s++) for (let i = 0; i < d * sr; i++) { const t = i / sr, e = Math.sin(Math.PI * t / d) ** 2; a[Math.round((0.12 + s * d) * sr) + i] = 9000 * e * (Math.sin(2 * Math.PI * 140 * t) + 0.5 * Math.sin(2 * Math.PI * 700 * t) + 0.3 * Math.sin(2 * Math.PI * 1200 * t)) / 1.8; }
    return a; };
  const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const Real = window.WebSocket;
  function WS(url) { if (!/generativelanguage/.test(url)) return new Real(url); this.url = url; this.readyState = 0; G.socks.push(this); setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 30); }
  WS.prototype.tx = function (o) { if (this.readyState === 1) this.onmessage && this.onmessage({ data: new Blob([JSON.stringify(o)]) }); };
  WS.prototype.close = function (c, r) { if (this.readyState === 3) return; this.readyState = 3; clearInterval(this.iv); setTimeout(() => this.onclose && this.onclose({ code: c || 1000, reason: r || "" }), 0); };
  WS.prototype.speak = function (text, opt = {}) { // audio about 4× faster than real time, transcript alongside
    const a = pcm(text), step = 4800, words = text.split(/(?<=\s)/); let i = 0, w = 0; const n = Math.ceil(a.length / step); clearInterval(this.iv);
    this.iv = setInterval(() => { if (i >= n) { clearInterval(this.iv); this.tx({ serverContent: { generationComplete: true } }); setTimeout(() => this.tx({ serverContent: { turnComplete: true } }), opt.tail || 60); return; }
      const upto = Math.ceil((i + 1) / n * words.length), t = words.slice(w, upto).join(""); w = upto; this.tx({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: b64(a.slice(i * step, (i + 1) * step)) } }] } } }); if (t) this.tx({ serverContent: { outputTranscription: { text: t } } }); i++; }, 50); };
  WS.prototype.send = function (raw) { const m = JSON.parse(raw);
    if (m.setup) { this.setup = m.setup; G.log.push({ k: "setup", setup: m.setup }); if (G.mode === "key") return setTimeout(() => this.close(1008, "API key not valid. Please pass a valid API key."), 30); if (G.mode === "limit") return setTimeout(() => this.close(1011, "You exceeded your current quota"), 30);
      if (G.strict && (m.setup.historyConfig || m.setup.contextWindowCompression || m.setup.realtimeInputConfig)) return setTimeout(() => this.close(1007, "Request contains an invalid argument."), 30); if (G.mode === "dead") return; setTimeout(() => this.tx({ setupComplete: {} }), 60); return; }
    if (m.clientContent && m.clientContent.turns.length > 1) { this.seeded = m.clientContent.turns.length; G.seeded = (G.seeded || 0) + 1; return; } // initial history: no answer
    if (m.toolResponse) { G.tools.push(m.toolResponse); return; }
    if (m.realtimeInput && m.realtimeInput.audio) { G.audioIn++; const s = atob(m.realtimeInput.audio.data); let e = 0; for (let i = 0; i + 1 < s.length; i += 64) { let v = s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8); if (v > 32767) v -= 65536; e = Math.max(e, Math.abs(v)); } G.peak = e; return; }
    const tx = (m.realtimeInput && m.realtimeInput.text) || (m.clientContent && m.clientContent.turns[0].parts[0].text) || ""; const say = (/<line>([\s\S]*)<\/line>/.exec(tx) || [])[1] || ""; G.log.push({ k: "say", say, tx, form: m.clientContent ? "client" : "realtime" });
    if (G.mode === "silent") return; if (G.mode === "extra1") { G.mode = "ok"; return setTimeout(() => this.speak(say + " ¿Y qué más haces ahí los domingos?"), G.lat); } if (G.mode === "late1") { G.mode = "ok"; return setTimeout(() => this.speak(say.split(" ")[0] + " cuánto tiempo toma esa cosa tan rara para ellos hoy mismo"), G.lat); } if (G.mode === "leak1") { G.mode = "ok"; return setTimeout(() => this.speak("TONE: warm, relaxed SAY: " + say), G.lat); } if (G.mode === "mute1") { G.mode = "ok"; return; } if (G.mode === "wrong") return setTimeout(() => this.speak("Claro que sí, me encanta esa idea, vamos a hablar mucho de eso ahora"), G.lat); setTimeout(() => this.speak(say), G.lat); };
  window.WebSocket = WS; WS.OPEN = 1;
  // live conversation: the learner speaks (what the service heard), then the service answers
  G.live = () => G.socks.filter((s) => s.setup && s.setup.tools && s.readyState === 1).pop();
  G.user = (heard, reply, o = {}) => { const s = G.live(); if (!s) return false; heard.split(/(?<=\s)/).forEach((w, i) => setTimeout(() => s.tx({ serverContent: { inputTranscription: { text: w } } }), i * 40)); const t = heard.split(" ").length * 40 + 200; if (o.tool) setTimeout(() => s.tx({ toolCall: { functionCalls: o.tool.map((f, k) => Object.assign({ id: "c" + k }, f)) } }), t); if (reply) setTimeout(() => s.speak(reply), t + 80); return true; };
  // a microphone: a quiet stream
  const gum = async () => { G.mics = (G.mics || 0) + 1; const ac = new AudioContext(), d = ac.createMediaStreamDestination(), o = ac.createOscillator(), g = ac.createGain(); g.gain.value = G.micGain || 0.002; G.micG = g; o.connect(g); g.connect(d); o.start(); const st = d.stream; const T = st.getTracks()[0], s0 = T.stop.bind(T); T.stop = () => { G.mics--; s0(); ac.close(); }; return st; };
  try { if (!navigator.mediaDevices) Object.defineProperty(navigator, "mediaDevices", { value: {}, configurable: true }); navigator.mediaDevices.getUserMedia = gum; } catch (e) {}
};
