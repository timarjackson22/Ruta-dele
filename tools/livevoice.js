  /* ==LIVEVOICE (v451)== learner 28 Dec: «you have a natural sounding voice aura… I would love for Profe to benefit from that… use the
     latest tech based on research». Two things on Google's Gemini 4 Live (free tier, the learner's own Gemini key, straight from the phone):
     1. NATURAL VOICE (NV): everything Profe says — calls and practice — is performed by one expressive voice for Spanish AND English,
        instead of the phone's two text-to-speech voices. It sits under speechSynthesis.speak: an utterance made by profeUtter()
        (`u.__pv`) is performed by the Live session word for word and gets the same start / word / end events, its loudness and
        resonances every 20 ms (`u.__env`, `u.__spec`, `u.__onset`) for exact lips, and the same cancel. Anything wrong — no sound in
        2.2 s, other words than the line, no connection, a limit — and the phone's voice says that line instead.
     2. LIVE CONVERSATION (LVT, opt-in: the learner's voice goes to Google): in the free part of a call Gemini hears the learner and
        answers directly, with natural turn-taking and interrupting. Exercises, goodbyes and the conduct policy stay the app's.
     Spec, protocol notes and limits: tools/NATURAL_VOICE.md. */
  const NV_VOICES = { m: { Achird: "friendly", Puck: "upbeat", Charon: "calm", Iapetus: "clear", Algieba: "smooth", Sadaltager: "wise" }, f: { Sulafat: "warm", Leda: "youthful", Gacrux: "mature", Aoede: "breezy", Kore: "firm", Vindemiatrix: "gentle" } };
  const NV_LOOK = { "p:luis": "Achird", "p:diego": "Puck", "p:mateo": "Charon", "p:ana": "Sulafat", "p:sofia": "Leda", "p:carmen": "Gacrux" };
  const NV_MODEL = "gemini-4-live";
  const NV = { ws: null, ready: false, turns: 0, sec: 0, q: [], gen: null, play: [], ac: null, nextT: 0, downAt: 0, fails: 0, form: 0, min: 0, st: { n: 0, ok: 0, fb: 0, bad: 0, first: [] }, msg: "", mpu: 78, mpuN: 0 };
  const nvLog = (m) => { try { window.__vlog("voice", m); } catch (e) {} };
  const nvLook = () => { const a = pvLook(); return PV_PORTRAITS[a] ? a : "p:luis"; };
  const nvG = () => PV_PORTRAITS[nvLook()].g;
  /* v466: a book has its own narrator: his voice, his brief and his example lines come with the utterance (`u.__bk`, tools/books.js) */
  const nvVoice = () => { if (NV.bk) return NV.bk.v; const g = nvG(), c = TS.nvVoice && TS.nvVoice[g]; return c && NV_VOICES[g][c] ? c : NV_LOOK[nvLook()] || (g === "f" ? "Sulafat" : "Achird"); };
  // v467: the voice of one of Profe's six faces (his own, or another one picked to read a book)
  window.__nvFor = (k) => { if (!PV_PORTRAITS[k]) k = nvLook(); const g = PV_PORTRAITS[k].g, c = k === nvLook() && TS.nvVoice && TS.nvVoice[g]; return c && NV_VOICES[g][c] ? c : NV_LOOK[k] || (g === "f" ? "Sulafat" : "Achird"); };
  const nvCan = () => !!(window.WebSocket && (window.AudioContext || window.webkitAudioContext) && window.__gemHas && window.__gemHas()) && !(navigator.webdriver && !window.__nvTest);
  /* v453 (Tab 28 Dec 17:20: the old key was refused, the natural voice paused for 2 h; the learner put in a good key at 17:22 and the whole call still had the
     phone's two voices): a pause belongs to the key it was about — another key, or one that has just worked, starts afresh */
  const nvOn = () => nvCan() && TS.nv !== "off" && (Date.now() >= NV.downAt || (NV.downKey && NV.downKey !== TS.gemKey)) && navigator.onLine !== false;
  window.__nvKey = () => { if (!NV.downKey && !LVT.downKey) return; const was = Date.now() < NV.downAt; NV.downAt = 0; NV.downKey = ""; NV.fails = 0; NV.bad = 0; NV.msg = ""; LVT.downAt = 0; LVT.downKey = ""; LVT.fails = 0; LVT.msg = ""; NV.told = 0; if (was) nvLog("new or working key: the natural voice is on again"); try { pvFaceSync(); } catch (e) {} if (nvOn()) nvOpen(); };
  // said once in a call: why Profe has the phone's voices instead of his own
  window.__nvWhy = () => { if (NV.told || TS.nv === "off" || !TS.gemKey || nvOn() || !(NV.msg || (window.__keyIsBad && window.__keyIsBad("gemini"))) || (navigator.webdriver && !window.__nvTest)) return ""; NV.told = 1; const key = window.__keyIsBad && window.__keyIsBad("gemini"); return "Profe is using your phone’s two voices for now: " + (key ? "Google refused the saved Gemini key. Paste a new one in Profe › Settings › Profe’s AI › Gemini and his natural voice comes back at once." : NV.msg + "."); };
  function nvDown(ms, why, key) { NV.downKey = key ? TS.gemKey : ""; NV.downAt = Date.now() + ms; NV.msg = why; nvLog("natural voice paused for " + Math.round(ms / 60000) + " min: " + why); nvClose(); try { pvFaceSync(); } catch (e) {} }
  const NV_ACC = { "es-ES": "Spain (Madrid)", "es-MX": "Mexico", "es-CO": "Colombia (Medellín)", "es-PA": "Panama" };
  const nvAcc = () => { let a = ""; try { a = accOf()[0]; } catch (e) {} return NV_ACC[a] || (S.region === "es" ? NV_ACC["es-ES"] : "Latin America (neutral)"); };
  function nvBrief() { if (NV.bk) return NV.bk.brief(nvAcc()); const g = nvG() === "f"; let lv = "A2"; try { lv = String(learnerLevel(pageCtx())).toUpperCase(); } catch (e) {}
    return "You are the VOICE of " + pName() + ", a warm, lively " + (g ? "woman" : "man") + " who teaches Spanish, talking face to face with a learner " + (g ? "she" : "he") + " likes. You are a voice actor with a script, not a chatbot.\n" +
      "Each message is one line of your script, between <line> and </line>. Perform it aloud: exactly those words, in that order, each word in the language it is written in. A line often mixes English and Spanish on purpose (an English explanation of a Spanish word): keep the mix, never translate. Never answer the line, never react to it, never add, drop or announce anything, never say the tags. If the line is a question, you are the one asking it. The first word out of your mouth is the first word of the line.\n" +
      "Take the mood from the words: praise is delighted, a correction is kind, calm and clear, a question is curious.\n" +
      "Sound like real conversation, never like reading: natural rhythm and melody, the important word a little stronger, a smile you can hear when you praise, real curiosity in questions, small breaths at commas.\n" +
      "Spanish: native accent of " + nvAcc() + ". English words and sentences: fluent, relaxed English, the same person and the same voice.\nThe learner's level is " + lv + ": " + (/A1|A2/.test(lv) ? "speak clearly and unhurriedly, every syllable easy to hear." : /B1|B2/.test(lv) ? "natural pace, clear." : "fully natural native pace."); }
  /* v452 (S24 28 Dec 13:38, 13:43: a FRESH session read «TONE: warm, relaxed SAY: …» aloud, or made up its own TONE / SAY pair, five times in 28
     lines, always right after it was opened; old sessions, with lines behind them, never did): no stage directions are sent any more, and a
     new session starts with four lines already performed (Google's «initial history»), so it is never without an example */
  const NV_EX = ["¡Muy bien, Timar! ¿Y qué hiciste después?", "One thing to fix. “Fui” is the preterite of “ser”; here we need the imperfect: “era”.", "Try this one: The keys are on the table.", "Traduce al español: The water is cold.", "¿Quieres contarme algo de tu familia?"];
  const nvWrap = (t) => (NV.fmt ? "Read this line aloud, word for word: <line>" + t + "</line>" : "<line>" + t + "</line>");
  const nvTone = (t, u) => u && u.__filler ? "thinking aloud, unhurried" : /^\W*(?:muy bien|excelente|perfecto|genial|fenomenal|estupendo|fant[aá]stico|bravo|eso es|bien hecho|correcto|enhorabuena|that's it|great|well done|nice|perfect|excellent)/i.test(t) ? "delighted, smiling praise" : /one thing to fix|things to fix|^\W*(?:first|second|casi|repite|se dice|dijiste)/i.test(t) ? "kind, calm and clear, like showing someone something" : /perdona|lo siento|no pasa nada|sorry|don't worry/i.test(t) ? "gentle, reassuring" : /[?¿]/.test(t) ? "curious, interested" : /[!¡]/.test(t) ? "bright, warm" : "warm, relaxed";

  /* ---------- the connection (shared by both) ---------- */
  function gemSock(setup, h) {
    const url = (window.__nvUrl || "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent") + "?key=" + encodeURIComponent(TS.gemKey);
    let ws; try { ws = new WebSocket(url); } catch (e) { setTimeout(() => h.close({ code: 0, reason: String(e && e.message || e) }), 0); return null; }
    let closed = false, chain = Promise.resolve();
    const to = setTimeout(() => { if (!ws.__ok) { closed = true; try { ws.close(); } catch (e) {} h.close({ code: 0, reason: "no answer in 6 s" }); } }, 6000);
    ws.onopen = () => { try { ws.send(JSON.stringify({ setup })); } catch (e) {} };
    ws.onmessage = (ev) => { chain = chain.then(async () => { let j; try { j = JSON.parse(typeof ev.data === "string" ? ev.data : await ev.data.text()); } catch (e) { return; }
      if (closed) return; if (j.setupComplete) { ws.__ok = 1; clearTimeout(to); h.open(); } try { h.msg(j); } catch (e) { nvLog("message: " + (e && e.message)); } }); };
    ws.onclose = (e) => { clearTimeout(to); if (closed) return; closed = true; h.close({ code: e.code, reason: e.reason || "", was: ws.__ok }); };
    ws.__end = () => { closed = true; clearTimeout(to); try { ws.close(); } catch (e) {} };
    ws.__tx = (o) => { try { if (ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } } catch (e) {} return false; };
    return ws; }
  // why a connection ended → what to do about it
  function gemWhy(e) { const r = String(e.reason || "").toLowerCase(); return /api key|api_key|unauthenticated|permission/.test(r) ? "key" : /session not found|not found or expired|expired/.test(r) ? "old" : /quota|exhaust|\brate\b|rate.?limit|limit|429/.test(r) ? "limit" : /not found|not supported|unsupported|is not available/.test(r) ? "model" : e.code === 1007 || /invalid|unknown name|argument/.test(r) ? "setup" : "net"; }
  const nvSpeech = () => ({ voiceConfig: { prebuiltVoiceConfig: { voiceName: nvVoice() } } });

  /* ---------- the player: PCM in, sound + loudness + resonances + word events out ---------- */
  const NV_R = 24000, NV_F = NV_R / 50; // 20 ms frames
  function nvAC() { if (!NV.ac) { const C = window.AudioContext || window.webkitAudioContext; try { NV.ac = new C({ sampleRate: NV_R, latencyHint: "interactive" }); } catch (e) { NV.ac = new C(); } NV.nextT = 0; } clearTimeout(NV.acT); if (NV.ac.state === "suspended") NV.ac.resume().catch(() => {}); return NV.ac; }
  function nvACoff() { clearTimeout(NV.acT); const a = NV.ac; NV.ac = null; NV.nextT = 0; if (a) try { if (a.state !== "closed") a.close().catch(() => {}); } catch (e) {} }
  const nvLat = () => { const a = NV.ac; return a ? Math.min(0.4, (a.outputLatency || a.baseLatency || 0)) : 0; };
  /* the page's port of SpecFrame.java: F1, F2 and hiss of one 20 ms frame (LPC order 12 at ~12 kHz) */
  const SPEC = (() => { const O = 12, NB = 80, FM = 4000, fs = NV_R / 2, C = [], Q = []; for (let b = 0; b < NB; b++) { const w = 2 * Math.PI * (b * FM / (NB - 1)) / fs; C.push(Array.from({ length: O + 1 }, (_, k) => Math.cos(w * k))); Q.push(Array.from({ length: O + 1 }, (_, k) => Math.sin(w * k))); }
    return (x, db) => { let zc = 0; for (let i = 1; i < x.length; i++) if ((x[i] >= 0) !== (x[i - 1] >= 0)) zc++; const z = Math.round(100 * zc / (x.length - 1)); if (db < -38 || z > 30) return [0, 0, z];
      const m = x.length >> 1, y = new Float64Array(m); for (let i = 0; i < m; i++) y[i] = (x[2 * i] + x[2 * i + 1]) / 2; for (let i = m - 1; i > 0; i--) y[i] -= 0.95 * y[i - 1]; for (let i = 0; i < m; i++) y[i] *= 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (m - 1));
      const r = []; for (let k = 0; k <= O; k++) { let a = 0; for (let i = 0; i + k < m; i++) a += y[i] * y[i + k]; r.push(a); } if (!(r[0] > 0)) return [0, 0, z]; r[0] *= 1.0001;
      const a = new Float64Array(O + 1); a[0] = 1; let e = r[0]; for (let i = 1; i <= O; i++) { let c = r[i]; for (let j = 1; j < i; j++) c += a[j] * r[i - j]; const k = -c / e, t = a.slice(); for (let j = 1; j < i; j++) a[j] = t[j] + k * t[i - j]; a[i] = k; e *= 1 - k * k; if (e <= 0) return [0, 0, z]; }
      const H = []; for (let b = 0; b < NB; b++) { let re = 0, im = 0; for (let k = 0; k <= O; k++) { re += a[k] * C[b][k]; im -= a[k] * Q[b][k]; } H.push(-10 * Math.log10(re * re + im * im + 1e-18)); }
      let f1 = 0, f2 = 0; for (let b = 1; b < NB - 1; b++) { if (!(H[b] > H[b - 1] && H[b] >= H[b + 1])) continue; const f = b * FM / (NB - 1); if (f < 200) continue; if (!f1) { if (f < 1100) f1 = f; continue; } if (f > f1 + 200 && f < 3200) { f2 = f; break; } }
      return [Math.round(f1), Math.round(f2), z]; }; })();
  /* a speed other than natural keeps the pitch: WSOLA, 30 ms windows, best match within ±5 ms */
  function nvStretch(rate) { const W = 720, H = W / 2, S0 = 120, han = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W)); let buf = new Float32Array(0), pos = 0, tail = null, want = null;
    return (x, end) => { const nb = new Float32Array(buf.length + x.length); nb.set(buf); nb.set(x, buf.length); buf = nb; const out = [];
      for (;;) { const c = Math.round(pos); if (c + W + S0 + H > buf.length) break; let best = c;
        if (want) { let bs = -1e9; for (let d = -S0; d <= S0; d += 4) { const s = c + d; if (s < 0) continue; let q = 0, n = 1e-9; for (let i = 0; i < H; i += 3) { q += buf[s + i] * want[i]; n += buf[s + i] * buf[s + i]; } q /= Math.sqrt(n); if (q > bs) { bs = q; best = s; } } }
        const o = new Float32Array(H); for (let i = 0; i < H; i++) o[i] = (tail ? tail[i] : 0) + buf[best + i] * han[i] + (tail ? 0 : buf[best + i] * (1 - han[i])); out.push(o);
        tail = new Float32Array(H); for (let i = 0; i < H; i++) tail[i] = buf[best + H + i] * han[H + i]; want = buf.slice(best + H, best + W); pos += H * rate; const cut = Math.max(0, Math.floor(pos) - S0 - 8); if (cut > 24000) { buf = buf.slice(cut); pos -= cut; } }
      if (end) { const c = Math.max(0, Math.round(pos)); if (tail) { const o = new Float32Array(H); for (let i = 0; i < H; i++) o[i] = tail[i] + (buf[c + i] || 0) * han[i]; out.push(o); } if (c + H < buf.length) out.push(buf.slice(c + H)); buf = new Float32Array(0); }
      const n = out.reduce((a, b) => a + b.length, 0), r = new Float32Array(n); let k = 0; out.forEach((o) => { r.set(o, k); k += o.length; }); return r; }; }
  const nvPcm = (b64, big) => { const s = atob(b64), n = s.length >> 1, f = new Float32Array(n); for (let i = 0; i < n; i++) { let v = s.charCodeAt(2 * i) | (s.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; } return f; };
  function nvItem(u, txt) { const e = u.__es !== false; const r0 = (u.rate || 1) / (e && !u.__lv ? 0.92 : 1), r = Math.abs(r0 - 1) < 0.07 ? 1 : Math.max(0.55, Math.min(1.6, r0)); u.__env = []; u.__spec = []; u.__envEnd = false; u.__nv = 1;
    return { u, txt: txt || "", at: performance.now(), rate: r, st: r === 1 ? null : nvStretch(r), hold: new Float32Array(0), quiet: [], buf: [], bufN: 0, tr: "", done: false, began: false, over: false, t0: 0, srcs: [], ms: 0, wi: -1, voiced: null }; }
  // audio of one item, frame by frame: silence at the start and end is trimmed (it is what made the mic open late), the rest is kept
  function nvFeed(it, x) { if (it.over) return; if (it.st) x = it.st(x, false); nvFrames(it, x); nvPump(); }
  function nvFrames(it, x) { const a = new Float32Array(it.hold.length + x.length); a.set(it.hold); a.set(x, it.hold.length); let i = 0;
    for (; i + NV_F <= a.length; i += NV_F) { const f = a.slice(i, i + NV_F); let s = 0; for (let k = 0; k < NV_F; k++) s += f[k] * f[k]; const db = 10 * Math.log10(s / NV_F + 1e-12), lv = Math.max(0, Math.min(99, Math.round((db + 60) / 60 * 99))), fr = { f, lv, db };
      if (lv < 12) { if (!it.bufN && !it.u.__env.length) { it.quiet = [fr]; continue; } it.quiet.push(fr); continue; }
      it.quiet.concat([fr]).forEach((q) => nvPut(it, q)); it.quiet = []; }
    it.hold = a.slice(i); }
  function nvPut(it, fr) { const u = it.u; if (u.__onset == null && fr.lv >= 25) u.__onset = u.__env.length * 20; u.__env.push(fr.lv); u.__spec.push(SPEC(fr.f, fr.db)); it.buf.push(fr.f); it.bufN++; }
  function nvDone(it) { if (it.done) return; if (it.st) { const x = it.st(new Float32Array(0), true); nvFrames(it, x); } it.quiet.slice(0, 5).forEach((q) => nvPut(it, q)); it.quiet = []; it.done = true; it.u.__envEnd = true;
    const v = it.u.__env.filter((x) => x >= 25).length * 20, n = nvUnits(it.u.text).tot; if (n > 12 && v > 400) { const m = v / n; NV.mpu = NV.mpuN++ ? NV.mpu * 0.7 + m * 0.3 : m; } nvPump(); }
  function nvUnits(t) { const w = []; const re = /[\p{L}\d'’]+/gu; let m, k = 0; while ((m = re.exec(t))) { w.push({ i: m.index, a: k }); k += m[0].length + 0.6; } return { w, tot: k }; }
  // the head of the line plays; the next one follows it with no gap
  function nvPump() { const it = NV.play[0]; if (!it) return;
    if (!it.began) { if (it.bufN < (it.done ? 1 : 9)) { if (it.done && !it.bufN) nvFail(it, "no sound"); return; }
      if (!it.u.__lv && !it.sure && !it.done && NV.min < 2) { const n0 = performance.now(); if (!it.heldAt) { it.heldAt = n0; setTimeout(() => nvPump(), 360); } if (n0 - it.heldAt < 350) return; } }
    if (!it.bufN) return; const ac = nvAC(), fr = it.buf; it.buf = []; it.bufN = 0; const n = fr.length * NV_F, b = ac.createBuffer(1, n, NV_R), d = b.getChannelData(0); fr.forEach((f, k) => d.set(f, k * NV_F));
    const now = ac.currentTime, at = Math.max(now + (it.began ? 0.005 : 0.03), NV.nextT + (it.began ? 0 : (it.u.__gapMs || 0) / 1000)); /* v466: the pause before a new paragraph of a book */ if (it.began && NV.nextT && at - NV.nextT > 0.02) { it.gap = (it.gap || 0) + (at - NV.nextT); it.t0 += at - NV.nextT; }
    const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(at); it.srcs.push(s); NV.nextT = at + n / NV_R; it.ms += n / NV_R * 1000;
    if (!it.began && it.from != null) { it.began = true; const z = Math.max(0, Math.round((at - it.from) * 50)), Z = new Array(z).fill(0); it.u.__env.unshift(...Z); it.u.__spec.unshift(...Z.map(() => [0, 0, 0])); it.t0 = it.from; it.vk = null; it.vt = null; clearInterval(it.tick); it.tick = setInterval(() => nvTick(it), 40); return; } // the clock of the line goes on: the time already spent is silence
    if (!it.began) { it.began = true; it.t0 = at; setTimeout(() => nvStart(it), Math.max(0, (at + nvLat() - ac.currentTime) * 1000)); } }
  function nvStart(it) { if (it.over || it.started) return; it.started = performance.now(); NV.sounding = true; if (!it.u.__lv) { const f = Math.round(it.started - it.at); if (!it.queued) { NV.st.first.push(f); if (NV.st.first.length > 40) NV.st.first.shift(); } }
    try { if (it.u.onstart) it.u.onstart.call(it.u, {}); } catch (e) {}
    if (!TS.nvSeen) { TS.nvSeen = 1; try { tsave(); coachToast("Profe has a new, natural voice from Google (your Gemini key). Change it in Profe › Settings › Look and voice."); } catch (e) {} } clearInterval(it.tick); it.tick = setInterval(() => nvTick(it), 40); }
  function nvTick(it) { if (it.over || !NV.ac) return clearInterval(it.tick); const ac = NV.ac, pos = (ac.currentTime - nvLat() - it.t0) * 1000, E = it.u.__env;
    // where in the text: the share of voiced sound already played (exact once the whole line is in; the learned pace before that)
    const fi = Math.min(E.length, Math.max(0, Math.round(pos / 20))); let vp = 0; if (it.vk == null) { it.vk = 0; it.vv = 0; } while (it.vk < fi) { if (E[it.vk] >= 25) it.vv += 20; it.vk++; } vp = it.vv;
    const U = nvUnits(it.u.text); let k; if (it.done) { if (it.vt == null || it.vtn !== E.length) { it.vt = E.filter((x) => x >= 25).length * 20; it.vtn = E.length; } k = vp / Math.max(1, it.vt) * U.tot; } else k = vp / NV.mpu;
    let w = -1; while (w + 1 < U.w.length && U.w[w + 1].a <= k + 0.8) w++; if (w > it.wi) { it.wi = w; try { if (it.u.onboundary) it.u.onboundary.call(it.u, { name: "word", charIndex: U.w[w].i }); } catch (e) {} }
    if (it.done && !it.bufN && ac.currentTime - nvLat() >= NV.nextT - 0.01) nvOver(it); }
  function nvOver(it, quiet) { if (it.over) return; it.over = true; clearInterval(it.tick); clearTimeout(it.to); NV.play = NV.play.filter((x) => x !== it); NV.sounding = !!(NV.play[0] && NV.play[0].started); NV.headAt = performance.now();
    if (!quiet) { try { if (it.u.onend) it.u.onend.call(it.u, {}); } catch (e) {} } nvPump(); clearTimeout(NV.acT); if (!NV.play.length && !(typeof LVT !== "undefined" && LVT.on)) NV.acT = setTimeout(() => { if (!NV.play.length) nvACoff(); }, 1500); }
  function nvHush(it) { it.srcs.forEach((s) => { try { s.stop(); } catch (e) {} }); it.srcs = []; NV.nextT = 0; }
  function nvCancel() { const L = NV.play.slice(); NV.play = []; NV.q = []; NV.fbq = []; L.forEach((it) => { it.over = true; clearInterval(it.tick); clearTimeout(it.to); nvHush(it); }); NV.sounding = false; if (NV.gen) { NV.gen.dead = 1; if (!NV.gen.done) { nvClose(); if (window.__vcOn) setTimeout(() => { if (!NV.ws && window.__vcOn && !LVT.on) nvOpen(); }, 60); } } /* v454 (21:35:40: after a tap the service was still making the old line, and the next one got «no sound in 2.2 s»): a new connection, ready by the time he has answered */ clearTimeout(NV.acT); if (L.length) NV.acT = setTimeout(() => { if (!NV.play.length) nvACoff(); }, 300); }
  const nvBusy = () => NV.play.length > 0;
  window.__nvSounding = () => !!NV.sounding; window.__nvOn = () => nvOn();

  /* ---------- 1. the natural voice ---------- */
  function nvSetup() { const o = { model: "models/" + NV_MODEL, generationConfig: { responseModalities: ["AUDIO"], speechConfig: nvSpeech() }, systemInstruction: { parts: [{ text: nvBrief() }] } };
    if (NV.min < 2) o.outputAudioTranscription = {}; if (!NV.min) { o.contextWindowCompression = { slidingWindow: {} }; o.historyConfig = { initialHistoryInClientContent: true }; } return o; }
  const nvSig = () => (NV.bk ? NV.bk.id + "|" : "") + nvVoice() + "|" + nvAcc() + "|" + pName();
  function nvOpen() { if (NV.ws || !nvOn()) return; NV.ready = false; NV.owed = 0; NV.turns = 0; NV.sec = 0; NV.sig = nvSig(); const t0 = Date.now();
    const ws = NV.ws = gemSock(nvSetup(), {
      open: () => { if (!NV.min) ws.__tx({ clientContent: { turns: (NV.bk ? NV.bk.ex : NV_EX).reduce((a, t) => a.concat([{ role: "user", parts: [{ text: nvWrap(t) }] }, { role: "model", parts: [{ text: t }] }]), []), turnComplete: true } }); NV.ready = true; NV.fails = 0; NV.msg = ""; nvLog("natural voice ready (" + nvVoice() + ", " + (Date.now() - t0) + " ms)"); nvSend(); },
      msg: (j) => { if (NV.ws === ws) nvMsg(j); },
      close: (e) => { if (NV.ws !== ws) return; NV.ws = null; NV.ready = false; const why = gemWhy(e), g = NV.gen; NV.gen = null; nvLog("connection closed (" + e.code + (e.reason ? ", " + String(e.reason).slice(0, 90) : "") + ") → " + why);
        if (why === "key") { try { window.__keyBad("gemini", e.reason); } catch (x) {} nvDown(2 * 3600e3, "Google refused the saved key", 1); }
        else if (why === "limit") nvDown(15 * 60e3, "today's or this minute's free limit was reached", 1);
        else if (why === "model") nvDown(6 * 3600e3, "this key can't use " + NV_MODEL, 1);
        else if (why === "setup" && NV.min < 2) { NV.min++; nvLog("the service refused an option: simpler request (" + NV.min + ")"); } // an option this service version doesn't know: ask for less, then for the basics only
        else if (++NV.fails >= 3) nvDown(5 * 60e3, "no connection to Google's voice");
        if (g && !g.done && !g.over && !g.dead) { if (g.ms + g.bufN * 20 > 1500) nvDone(g); else nvFail(g, "connection lost"); }
        if (NV.q.length) { if (nvOn()) nvOpen(); else NV.q.slice().forEach((it) => nvFail(it, "voice off")); } } }); }
  function nvClose() { const w = NV.ws; NV.ws = null; NV.ready = false; NV.gen = null; if (w) w.__end(); }
  function nvIdle() { clearTimeout(NV.idT); NV.idT = setTimeout(() => { if (!nvBusy() && !NV.gen) { nvClose(); } }, window.__vcOn ? 540e3 : 100e3); }
  /* v462 (S24 log 29 Dec 10:25:30: Ana was picked, the open connection still had Mateo's voice; it said the first line and only then changed):
     a line is never sent to a connection that speaks with another voice, and picking a face changes the connection at once */
  function nvSync() { try { if (NV.ws && !NV.gen && NV.sig !== nvSig()) { nvLog("another voice (" + nvVoice() + "): new connection"); nvClose(); if (nvOn()) { nvOpen(); nvIdle(); } } if (LVT.on && LVT.ws && LVT.sig !== nvSig()) { LVT.bye = 1; LVT.fresh = 1; lvBye(); } } catch (e) { nvLog("sync: " + (e && e.message)); } }
  window.__nvSync = nvSync;
  function nvSend() { if (!NV.gen && NV.q.length) NV.bk = NV.q[0].u.__bk || null; if (NV.ws && !NV.gen && NV.q.length && NV.sig !== nvSig()) { nvSync(); return; } if (!NV.ready || NV.gen || !NV.q.length) return; const it = NV.q.shift(); if (it.over) return nvSend(); NV.gen = it; NV.turns++; it.sent = performance.now();
    const tx = nvWrap(it.txt); NV.ws.__tx(NV.form ? { clientContent: { turns: [{ role: "user", parts: [{ text: tx }] }], turnComplete: true } } : { realtimeInput: { text: tx } }); }
  function nvMsg(j) { const sc = j.serverContent, it = NV.gen; if (j.goAway) { NV.stale = 1; } if (!sc) { nvFresh(); return; }
    if (it) {
      if (sc.outputTranscription && sc.outputTranscription.text) { it.tr += sc.outputTranscription.text; if (!it.dead && !it.over && nvExtra(it)) { nvLog("went on after the line («" + it.tr.slice(-40) + "»): stopped"); const ms = nvUnits(it.txt).tot * NV.mpu; it.dead = 1; if (it.ms > ms + 400) { nvHush(it); nvOver(it); } else nvDone(it); } else if (!it.dead && !it.over && nvWrong(it)) { NV.st.bad++; nvLog("said other words («" + it.tr.slice(0, 60) + "» for «" + it.txt.slice(0, 60) + "»)"); it.dead = 1; nvHush(it); if (!nvRetry(it)) nvFail(it, "other words"); } else if (!it.sure && !it.dead && nvW(it.tr).length >= 2) { it.sure = 1; nvPump(); } }
      if (it.dead && NV.gen !== it) return;
      ((sc.modelTurn && sc.modelTurn.parts) || []).forEach((p) => { const d = p.inlineData; if (d && d.data && /audio/.test(d.mimeType || "audio") && !it.dead) { it.got = 1; const x = nvPcm(d.data), r = +((/rate=(\d+)/.exec(d.mimeType || "") || [])[1]) || NV_R; NV.sec += x.length / r; nvFeed(it, r === NV_R ? x : nvResample(x, r, NV_R)); } });
      /* «turn complete» comes well after «generation complete» (the service waits as if it heard the line play), often when the next line is already being made: it closes the line it belongs to, not that one */
      const tc = sc.turnComplete && !(NV.owed && !sc.generationComplete); if (sc.turnComplete && NV.owed && !sc.generationComplete) NV.owed = 0;
      if (sc.generationComplete || tc) { if (it.got || it.dead || tc) { NV.owed = sc.turnComplete ? 0 : 1; NV.gen = null; if (!it.dead) { nvDone(it); if (it.got) { NV.st.ok++; NV.bad = 0; } } } } }
    else if (sc.turnComplete) NV.owed = 0;
    nvFresh(); nvSend(); if (!NV.gen) nvIdle(); }
  // a session bills everything said so far again at each line: start a fresh one after 30 lines or two minutes of speech, between lines
  function nvFresh() { if (!NV.gen && NV.ws && NV.ready && (NV.stale || NV.turns >= 30 || NV.sec > 120 || NV.sig !== nvSig())) { NV.stale = 0; nvClose(); nvOpen(); } }
  function nvResample(x, a, b) { const n = Math.round(x.length * b / a), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * a / b, k = Math.floor(p), f = p - k; o[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; } return o; }
  const nvW = (t) => (String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || []);
  /* other words than the line: once more on a fresh session, asked the other way, before the phone's voice takes it. The line is held back until
     its first words are known to be right (≤ 0.35 s), so the learner doesn't hear the false start */
  function nvRetry(it) { if ((it.again || 0) >= 2 || it.over || !nvOn()) return false; if (it.started) { clearInterval(it.tick); it.from = it.from == null ? it.t0 : it.from; NV.nextT = 0; } /* v454: also when its first words were already heard — the same voice says the line again, not the phone's two */ it.again = (it.again || 0) + 1; NV.st.re = (NV.st.re || 0) + 1; NV.fmt = NV.fmt ? 0 : 1; nvLog("once more on a fresh connection"); const u = it.u; u.__env = []; u.__spec = []; u.__envEnd = false; delete u.__onset;
    Object.assign(it, { dead: 0, sure: 0, got: 0, tr: "", buf: [], bufN: 0, hold: new Float32Array(0), quiet: [], began: false, done: false, srcs: [], ms: 0, t0: 0, heldAt: 0, st: it.rate === 1 ? null : nvStretch(it.rate), sent: performance.now() });
    NV.q = NV.q.filter((x) => x !== it); NV.q.unshift(it); nvClose(); nvOpen(); return true; }
  // v454 (21:21:09: «Ajá. ¿Y qué más haces ahí?» for «Ajá»): the whole line, and then something of its own
  function nvExtra(it) { const H = nvW(it.tr), E = nvW(it.txt); return E.length > 0 && H.length >= E.length + 2 && E.every((w, i) => H[i] === w); }
  function nvWrong(it) { const H = nvW(it.tr), E = nvW(it.txt); if (H.length && /^(tone|say|line|read)$/.test(H[0]) && !E.slice(0, 2).includes(H[0])) return true;
    if (H.length >= 3 && E.length >= 3 && !H.slice(0, 3).some((w) => E.includes(w)) && !/\d/.test(H.slice(0, 3).join(" "))) return true; if (H.length < 5) return false; const m = new Map(); E.forEach((w) => m.set(w, (m.get(w) || 0) + 1)); let ok = 0; H.forEach((w) => { const c = m.get(w); if (c) { ok++; m.set(w, c - 1); } }); return ok / H.length < 0.5 || H.length > E.length * 1.6 + 6; }
  function nvSpeak(u) { const it = nvItem(u, String(u.__nvtx || u.text || "").trim()); it.queued = NV.play.length > 0; if (!NV.gen && !NV.q.length) NV.bk = u.__bk || null; u.__nvP = 1; NV.st.n++; NV.play.push(it); NV.q.push(it); nvAC(); nvOpen(); nvSend();
    const lim = window.__nvWait || 2200, chk = () => { if (it.began || it.over) return; if (NV.play[0] !== it) { it.to = setTimeout(chk, 300); return; } // it waits its turn
      const w = performance.now() - Math.max(it.at, NV.headAt || 0, it.sent || 0); if (w < lim) { it.to = setTimeout(chk, lim - w + 10); return; } if (it === NV.gen) NV.form = NV.form ? 0 : 1; if (!it.again && nvRetry(it)) { it.again = 2; it.to = setTimeout(chk, lim); return; } /* v454: also when the line was waiting behind one that had been cut off */ /* v452 (learner 28 Dec 13:48: «voices getting mixed up; I really like when it was one voice that manages both»): the one voice gets a second chance before the phone's two take the line */ nvFail(it, "no sound in " + (w / 1000).toFixed(1) + " s"); };
    if (!it.queued) NV.headAt = performance.now(); it.to = setTimeout(chk, lim); }
  // the phone's voice takes this line (and, if the voice went off, the ones behind it) — in order, one at a time
  function nvFail(it, why) { if (it.over) return; it.over = true; clearInterval(it.tick); clearTimeout(it.to); nvHush(it); if (NV.gen === it) it.dead = 1; NV.play = NV.play.filter((x) => x !== it); NV.q = NV.q.filter((x) => x !== it); NV.sounding = false; NV.st.fb++; NV.bad = (NV.bad || 0) + 1;
    nvLog("the phone's voice says «" + it.txt.slice(0, 40) + "»: " + why); if (NV.bad >= 3 && why !== "other words" && nvOn()) { NV.bad = 0; nvDown(60e3, "it didn’t answer three times in a row"); } /* v452: a stumble over one line never switches the voice off (it was off for 3 min after two) */
    const u = it.u; delete u.__env; delete u.__spec; delete u.__onset; u.__nv = 0; u.__nvP = 0; if (it.dead && NV.gen === it) setTimeout(() => { if (NV.gen === it) { NV.gen = null; nvSend(); } }, 1500);
    if (it.u.__lv) { try { it.u.onend && it.u.onend.call(it.u, {}); } catch (e) {} return; }
    (NV.fbq = NV.fbq || []).push(...nvSplit(u)); if (!NV.fbOn) nvFbNext(); }
  function nvFbNext() { const u = (NV.fbq || []).shift(); if (!u) { NV.fbOn = 0; NV.headAt = performance.now(); nvPump(); return; } NV.fbOn = 1; const e0 = u.onend, r0 = u.onerror; let d = 0; const go = () => { if (d) return; d = 1; nvFbNext(); };
    u.onend = function (e) { try { if (e0) e0.call(this, e); } finally { go(); } }; u.onerror = function (e) { try { if (r0) r0.call(this, e); } finally { go(); } }; u.__q = 0; try { NV.sp(u); } catch (e) { go(); } }
  (function nvHook() { const ss = window.speechSynthesis; if (!ss || ss.__nvh) return; ss.__nvh = 1; NV.sp = ss.speak.bind(ss); const ca = ss.cancel.bind(ss);
    try { ss.speak = function (u) { if (u && u.__pv && nvOn()) return nvSpeak(u); return NV.sp(u); }; ss.cancel = function () { NV.fbOn = 0; if (nvBusy() || NV.q.length || (NV.fbq && NV.fbq.length)) nvCancel(); return ca(); };
      // «speaking» is true while the natural voice has something to say (the mic guard and the call wait for it)
      const own = Object.getOwnPropertyDescriptor(ss, "speaking"), pro = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ss), "speaking"); let v = own && "value" in own ? own.value : null;
      Object.defineProperty(ss, "speaking", { configurable: true, enumerable: true, get: () => nvBusy() || (pro && pro.get && !own ? pro.get.call(ss) : !!v), set: (x) => { v = x; } }); } catch (e) { nvLog("not hooked: " + (e && e.message)); } })();
  { const s0 = window.__sfxStop; window.__sfxStop = () => { try { s0 && s0(); } catch (e) {} if (!(typeof LVT !== "undefined" && LVT.on)) { if (nvBusy()) nvCancel(); nvACoff(); } }; const b0 = window.__ttsBusy; if (b0) window.__ttsBusy = () => b0() || nvBusy(); }
  /* one voice for both languages: neighbouring pieces are said as one line («The verb «comprar» means to buy»), as a person would, instead
     of stopping at every change of language; the pieces are kept in case the phone's two voices must take over */
  /* v454 (S24 28 Dec 21:28:20 and 21:34:01: «Traduce al español: I have a fever…» in one line was obeyed — it said «Tengo fiebre» — and the phone's
     voices took over): the instruction and the sentence are two lines, so there is nothing to obey */
  const NV_ORD = /(?:traduce|traducir|trad[uú]celo|translate|en espa[nñ]ol|in spanish)[^.!?]*[:.!?…]*\s*$/i;
  window.__nvJoin = (L, t, es) => { if (!nvOn() || (L.es !== es || (L.sg && L.sg[L.sg.length - 1][1] !== es)) && NV_ORD.test(L.t) || L.t.length + t.length > 320) return false; (L.sg = L.sg || [[L.t, L.es]]).push([t, es]); L.t += " " + t; return true; };
  window.__nvSegs = (u, sg) => { u.__segs = sg; const out = [], q = [], mix = sg.some((x) => !x[1]); sg.forEach(([t, es]) => { const x = String(ttsNorm(t, es ? "es" : "en") || "").trim(); if (x) { out.push(x); q.push(es && mix && x.split(/\s+/).length <= 6 && !/^[“"¡¿]/.test(x) ? x.replace(/^(.*?)([.,;:!?…]*)$/, "“$1”$2") : x); } }); u.__nvtx = q.join(" "); /* a Spanish word inside an English line is quoted for the voice, so the line isn't taken for a Spanish one (13:35:04: it translated «pasaron is the preterite of pasar») */ try { u.text = out.join(" "); } catch (e) {} };
  // the phone's version of a joined line: one utterance per language piece, reported to the app as the one it asked for
  function nvSplit(u) { const S0 = []; (u.__segs || []).forEach(([t, es]) => { const L = S0[S0.length - 1]; if (L && L[1] === es) L[0] += " " + t; else S0.push([t, es]); }); if (S0.length < 2) return [u];
    const s0 = u.onstart, e0 = u.onend, r0 = u.onerror; return S0.map(([t, es], k) => { const v = utter(t, es ? "es" : "en", (es ? 0.92 : 1) * (TS.prate || 1), undefined, TS.ppitch || 1); if (k === 0) v.onstart = (e) => s0 && s0.call(u, e); if (k === S0.length - 1) v.onend = (e) => e0 && e0.call(u, e); v.onerror = (e) => { if (k === S0.length - 1 && r0) r0.call(u, e); }; return v; }); }
  // the connection is opened when the learner goes to Profe or answers him, so the first line doesn't wait for it
  document.addEventListener("pointerdown", (e) => { try { if (e.target.closest && e.target.closest('#tutor, #vcall, [data-act="t-open"], [data-act="vc-open"], [data-hpr]') && nvOn()) { nvOpen(); nvIdle(); } } catch (x) {} }, { passive: true, capture: true });
  const nvMed = () => { const a = NV.st.first.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
  const nvLine = () => NV.st.n + " lines, " + NV.st.ok + " natural, " + NV.st.fb + " by the phone's voice" + (NV.st.bad ? " (" + NV.st.bad + " said other words, " + (NV.st.re || 0) + " tried again)" : "") + (nvMed() ? ", first sound " + (nvMed() / 1000).toFixed(1) + " s" : "");
  window.__nv = { on: nvOn, open: nvOpen, close: nvClose, st: NV, line: nvLine, voice: nvVoice, brief: nvBrief, wrong: (a, b) => nvWrong({ tr: a, txt: b }), stretch: nvStretch, spec: SPEC, reset: () => { NV.downAt = 0; NV.fails = 0; NV.bad = 0; NV.msg = ""; },
    // the greeting waits up to 2.5 s for the voice, so a call never changes voice after its first line
    warm: () => new Promise((res) => { if (!nvOn()) return res(false); nvOpen(); const t = Date.now(), k = setInterval(() => { if (NV.ready || Date.now() - t > 2500 || !NV.ws) { clearInterval(k); res(NV.ready); } }, 60); }) };
  /* Settings › Look and voice */
  function nvHTML() { const has = window.__gemHas && window.__gemHas(), on = nvOn(), g = nvG(); const W = NV_VOICES[g];
    return '<div class="prbox nvbox"><div class="nvh"><b>Natural voice</b>' + (on ? '<span class="pvchip on">On</span>' : has ? (TS.nv === "off" ? '<span class="pvchip ok">Off</span>' : '<span class="pvchip bad">Paused</span>') : '<span class="pvchip">Needs a Gemini key</span>') + "</div>" +
      '<p class="small muted" style="margin:4px 0 8px">Profe speaks like a real person, with one voice for Spanish and English, in calls and in every practice. It uses Google’s Gemini 4 Live with your own free Gemini key. The words Profe says go to Google, which may use free-tier content to improve its products. If it can’t answer, your phone’s voice takes over.</p>' +
      (has ? '<label class="row small"><input type="checkbox" id="pv-nv"' + (TS.nv !== "off" ? " checked" : "") + "> <span>Use the natural voice</span></label>" +
        '<div class="row" style="margin-top:8px"><label class="small" for="pv-nvv">Voice</label><select id="pv-nvv">' + Object.keys(W).map((k) => '<option value="' + k + '"' + (k === nvVoice() ? " selected" : "") + ">" + k + " · " + W[k] + "</option>").join("") + '</select><button class="btn small" data-act="pv-try">Listen</button></div>' +
        (NV.msg && !on && TS.nv !== "off" ? '<p class="small bad" style="margin:6px 0 0">Paused: ' + esc(NV.msg) + '. <button class="btn small" data-act="pv-nvretry">Try again now</button></p>' : "") + (NV.st.n ? '<p class="small muted" style="margin:6px 0 0">This session: ' + nvLine() + ".</p>" : "")
        : '<p class="small" style="margin:0">Get a free key at aistudio.google.com (no card), then paste it in Profe’s AI › Google Gemini.</p>') + "</div>"; }
  document.addEventListener("change", (e) => { const id = e.target && e.target.id; if (id === "pv-nv") { TS.nv = e.target.checked ? "on" : "off"; window.__nv.reset(); if (TS.nv === "off") nvClose(); tsave(); try { pvFaceSync(); } catch (x) {} tRender(); } else if (id === "pv-nvv") { TS.nvVoice = TS.nvVoice || {}; TS.nvVoice[nvG()] = e.target.value; tsave(); nvSync(); } });
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest('[data-act="pv-nvretry"]'); if (b) { window.__nv.reset(); try { pvFaceSync(); } catch (x) {} tRender(); } });

  /* ---------- 2. live conversation ---------- */
  const LVT = { on: false, ws: null, ready: false, st: null, ac: null, inT: "", outT: "", it: null, skip: false, downAt: 0, handle: "", msg: "", n: 0, gap: [], seen: 0 };
  const lvLog = (m) => { try { window.__vlog("live", m); } catch (e) {} };
  const lvCall = () => window.__vcInt;
  const lvMic = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  // only the free conversation: an exercise, an open correction, a check or a name step stays the app's
  const lvWant = () => { if (!nvCan() || !lvMic() || TS.vc_live !== "on" || (Date.now() < LVT.downAt && !(LVT.downKey && LVT.downKey !== TS.gemKey)) || navigator.onLine === false) return false; const I = lvCall(); if (!I || !I.VC.on) return false; if ((window.__drillOn && window.__drillOn()) || (window.__cx && window.__cx.on()) || I.VC.hc) return false; return true; };
  const LV_TOOLS = [{ functionDeclarations: [
    { name: "start_practice", description: "Never call this for a question («¿cómo se dice…?», «what does … mean?», «can you repeat?»): answer those yourself. Call it at once, instead of answering, only when the learner asks for an exercise the app runs: translating sentences (also «give me sentences», «more sentences», «another round»), a verb or tense drill, conjugation, a quiz, or to open a lesson, song or screen. The app takes over from there.", parameters: { type: "OBJECT", properties: { request: { type: "STRING", description: "What they asked for, as a short request in Spanish, e.g. «quiero practicar el imperfecto traduciendo oraciones»" } }, required: ["request"] } },
    { name: "note_correction", description: "Call this whenever you correct a mistake in the learner's Spanish, already at the hint, so it is saved for their review.", parameters: { type: "OBJECT", properties: { said: { type: "STRING", description: "Only the wrong words" }, correct: { type: "STRING", description: "Only the right words" }, right_part: { type: "STRING", description: "Words of theirs that were right" }, hint: { type: "STRING", description: "Your hint in simple Spanish, without the right words" }, why: { type: "STRING", description: "One very short reason in simple English" } }, required: ["said", "correct"] } },
    { name: "end_call", description: "Call this when the learner says goodbye or asks to finish the call.", parameters: { type: "OBJECT", properties: {} } }] }];
  function lvBrief() { const I = lvCall(); let nb = ""; try { nb = String(TS.memory || "").slice(0, 900); } catch (e) {} const corr = TS.vc_corr || "every";
    return callCore(pageCtx()) + "\n\nTHIS IS A LIVE SPOKEN CONVERSATION. You hear the learner's real voice.\n" +
      "- You are " + pName() + ". Accent: " + nvAcc() + ". Sound like a person who enjoys this: natural rhythm, warmth, humour, real reactions («¡No me digas!», «Ay, qué rico»). One or two short sentences, then one question; the learner should talk more than you.\n" +
      "- They are learning: they pause to think, restart and search for words. Never finish their sentence or rush them. If you didn't understand, say what you heard and ask.\n" +
      "- Speak Spanish, and keep each sentence in one language: never slide into English halfway through a Spanish sentence. Use a short English sentence only if they ask for English, say they don't understand twice, or keep making the same mistake.\n" +
      lvHow() +
      "- Corrections: " + (corr === "flow" ? "mostly recast; correct only a mistake that keeps coming back." : corr === "end" ? "don't interrupt with corrections; only recast and note them." : "correct each clear grammar or word mistake at once, kindly, in two steps. Step 1: say what they got right, quoting a few of their words («Esto está bien: «…»»), then a hint or a question that lets them find the mistake themselves («¿«mensaje» es masculino o femenino?»). Do NOT say the right form in step 1. End with «Dilo otra vez» and stop there, with no other question. Step 2: if they say it right, praise it in two words and carry on with what they were telling you; if they miss it again or don't know, «Se dice: …» with a short reason, they say it once, and you carry on whatever happens.") + " Always call note_correction. Only correct what you clearly heard; never correct their name, their accent or a valid regional word.\n" +
      "- Only correct what is really wrong: compare your corrected sentence with what they said; if it is the same, they were right, so say so. Give only true reasons.\n" +
      "- You are a " + (nvG() === "f" ? "woman: «estoy lista», «encantada»" : "man: «estoy listo», «encantado»") + ".\n" +
      "- The app runs every exercise, not you: never give sentences to translate or fill in, never ask them for a sentence to translate. If they ask for sentences, translation, another round, more practice, or say yes to one, call start_practice at once and say nothing.\n" +
      "- True facts about you, when they ask: you are an AI teacher inside the app Ruta DELE; your voice and conversation come from Google's Gemini, through the learner's own free Google key. The app is free, with no subscription or plan. If you don't know something about the app, say so; never invent prices, plans or features.\n" +
      "- If they ask how their Spanish is, name one thing they really said well and one real mistake from this call; never general praise.\n" +
      "- Pronunciation: if a sound makes a word hard to understand, model it once, slowly. Never give a score.\n" +
      "- When they say something right that they used to get wrong, say so.\n" +
      (LVT.fresh || !LVT.handle ? lvPast() : "") + (I && I.VC.lastPro ? "- You have just said to them: «" + String(I.VC.lastPro).slice(0, 240) + "». Don't greet again; answer what they say next.\n" : "") + (!TS.lname ? "- You don't know their name yet; if they say it, use it.\n" : "") +
      (I && I.VC.instr && I.VC.instr.length ? "- For this call they asked: " + I.VC.instr.slice(-4).join("; ") + "\n" : "") + (nb ? "- What you know about them: " + nb + "\n" : "") + SAFETY_FULL; }
  function lvSetup() { NV.bk = null; const o = { model: "models/" + NV_MODEL, generationConfig: { responseModalities: ["AUDIO"], speechConfig: nvSpeech() }, systemInstruction: { parts: [{ text: lvBrief() }] }, tools: LV_TOOLS, inputAudioTranscription: {}, outputAudioTranscription: {} };
    if (!LVT.min) { const ms = Math.max(600, Math.min(2500, (TS.waitMs || 3000) - 1200)); /* learners pause: longer than the service's default, shorter than the app's own wait because the model also hears when a sentence is unfinished */
      o.realtimeInputConfig = { automaticActivityDetection: { silenceDurationMs: ms, prefixPaddingMs: 300 } }; o.contextWindowCompression = { slidingWindow: {} }; o.sessionResumption = LVT.handle ? { handle: LVT.handle } : {}; } return o; }
  function lvOpen() { if (LVT.ws) return; LVT.ready = false; LVT.sig = nvSig(); const t0 = Date.now(); const ws = LVT.ws = gemSock(lvSetup(), {
    open: () => { LVT.ready = true; LVT.fails = 0; try { window.__nvKey(); } catch (e) {} /* v453: the same key works: his own voice for the exercises too */ lvLog("connected in " + (Date.now() - t0) + " ms (" + nvVoice() + ")"); if (LVT.on) lvState("listening"); },
    msg: (j) => { if (LVT.ws === ws) lvMsg(j); },
    close: (e) => { if (LVT.ws !== ws) return; LVT.ws = null; LVT.ready = false; const why = gemWhy(e); lvLog("connection closed (" + e.code + (e.reason ? ", " + String(e.reason).slice(0, 90) : "") + ") → " + why);
      if (why === "setup" && !LVT.min && !e.was) { LVT.min = 1; if (LVT.on) return lvOpen(); }
      /* v463 (S24 29 Dec 11:35: after the exercise the old session had expired on Google's side; «free limit reached» was said, and live conversation was off for
         15 min — «Bidi*Generate*Content» holds the letters «rate»): start a new session with what was said so far */
      if (why === "old") { LVT.handle = ""; LVT.old = (LVT.old || 0) + 1; if (LVT.on && LVT.old < 3) return lvOpen(); }
      if (LVT.handle && !e.was) LVT.handle = "";
      if (why === "key") { try { window.__keyBad("gemini", e.reason); } catch (x) {} return lvGiveUp("Google refused the saved key", 2 * 3600e3, 1); }
      if (why === "limit") return lvGiveUp("the free limit was reached", 15 * 60e3, 1); if (why === "model") return lvGiveUp("this key can’t use " + NV_MODEL, 6 * 3600e3, 1);
      if (LVT.on) { LVT.fails = (LVT.fails || 0) + 1; if (LVT.fails >= 3) return lvGiveUp("the connection was lost", 5 * 60e3); lvState("reconnecting"); setTimeout(() => { if (LVT.on) lvOpen(); }, 250 * LVT.fails); } } }); }
  function lvGiveUp(why, ms, key) { LVT.downKey = key ? TS.gemKey : ""; LVT.downAt = Date.now() + ms; LVT.msg = why; const was = LVT.on; lvLog("live conversation off for now: " + why + "; the call goes on the usual way"); lvStop(); const I = lvCall(); if (I && I.VC.on && was) { I.toast("Live conversation isn’t available now (" + why + "). Profe carries on the usual way."); I.listen(); } }
  function lvState(st, hint) { const I = lvCall(); if (I && I.VC.on && I.VC.st !== st) I.set(st, hint); }
  async function lvGo() { const I = lvCall(); if (LVT.on) { lvState(LVT.ready ? "listening" : "connecting"); return; }
    LVT.on = true; LVT.inT = LVT.outT = ""; LVT.skip = false; const g = LVT.g = (LVT.g || 0) + 1; lvState("connecting", "Un momento…");
    try { if (window.MICG && MICG.cur) MICG.cur.abort(); } catch (e) {}
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { if (g === LVT.g) { LVT.on = false; lvGiveUp("the microphone didn’t open", 10 * 60e3); I && I.VC.on && I.listen(); } return; }
    if (g !== LVT.g || !LVT.on) { st.getTracks().forEach((t) => t.stop()); return; } LVT.st = st; lvOpen();
    const C = window.AudioContext || window.webkitAudioContext, ac = LVT.ac = new C(), src = ac.createMediaStreamSource(st), pr = ac.createScriptProcessor(2048, 1, 1), z = ac.createGain(); z.gain.value = 0; try { if (ac.state === "suspended") ac.resume(); } catch (e) {}
    const R = ac.sampleRate, D = R / 16000; let car = 0, out = [], floor = 0.012, hot = 0, pre = [];
    pr.onaudioprocess = (ev) => { if (LVT.ac !== ac) return; const x = ev.inputBuffer.getChannelData(0); let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; const rms = Math.sqrt(s / x.length);
      const y = []; let p = car; while (p < x.length) { const a = Math.floor(p), b = Math.min(x.length, Math.max(a + 1, Math.floor(p + D))); let q = 0; for (let i = a; i < b; i++) q += x[i]; y.push(q / (b - a)); p += D; } car = p - x.length; let pcm = Int16Array.from(y, (v) => Math.max(-32768, Math.min(32767, v * 32767)));
      /* while Profe talks, what is left of his own voice after the phone's echo cancelling must not count as the learner: silence is sent
         until something clearly louder than that echo goes on for ~0.15 s; then the learner's words go through, from their start */
      if (NV.sounding) { const loud = rms > Math.max(0.03, floor * 3); if (!loud) { floor = floor * 0.95 + rms * 0.05; hot = Math.max(0, hot - 1); } else hot++; pre.push(pcm); if (pre.length > 8) pre.shift(); if (hot < Math.ceil(0.15 * R / x.length)) pcm = new Int16Array(pcm.length); else if (pre) { pre.slice(0, -1).forEach((c) => out.push(c)); pre = []; } } else { hot = 0; pre = []; }
      LVT.lvl = rms; out.push(pcm); let n = out.reduce((a, c) => a + c.length, 0); if (n < 1280) return; if (LVT.ready && LVT.ws) { const all = new Int16Array(n); let k = 0; out.forEach((c) => { all.set(c, k); k += c.length; }); const u8 = new Uint8Array(all.buffer); let b = ""; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); LVT.ws.__tx({ realtimeInput: { audio: { data: btoa(b), mimeType: "audio/pcm;rate=16000" } } }); out = []; } else if (n > 16000 * 8) out.shift(); }; // words said while connecting are kept
    src.connect(pr); pr.connect(z); z.connect(ac.destination); lvLog("microphone open (" + R + " Hz)"); try { window.__vlog("call", "live conversation on"); } catch (e) {} if (LVT.ready) lvState("listening"); }
  // the microphone and the sound stop; the session stays for when the conversation goes on (or ends with the call)
  function lvPause() { if (!LVT.on) return; LVT.on = false; LVT.g = (LVT.g || 0) + 1; try { LVT.st && LVT.st.getTracks().forEach((t) => t.stop()); } catch (e) {} LVT.st = null; const a = LVT.ac; LVT.ac = null; try { a && a.state !== "closed" && a.close().catch(() => {}); } catch (e) {} if (LVT.it) { lvCut(); LVT.skip = true; } LVT.inT = ""; nvACoff(); }
  function lvStop() { lvPause(); const w = LVT.ws; LVT.ws = null; LVT.ready = false; LVT.handle = ""; LVT.ease = 0; LVT.tr = []; LVT.noted = LVT.asked = LVT.fresh = 0; if (w) w.__end(); }
  function lvCut() { const it = LVT.it; LVT.it = null; if (it) { nvHush(it); if (it.started) nvOver(it); else nvOver(it, true); } }
  function lvUser() { const t = LVT.inT.trim(); LVT.inT = ""; if (!t) return true; LVT.said = ""; LVT.noted = LVT.noted === 2 ? 1 : 0; LVT.asked = 0; const I = lvCall(), VC = I.VC; LVT.n++; LVT.seen = Date.now(); VC.turnN = (VC.turnN || 0) + 1; lvLog("heard: «" + t.slice(0, 160) + "»"); I.you(t);
    try { VC.tm.lw += (t.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []).length; } catch (e) {}
    /* the app decides first: conduct, goodbye, and exercises it runs itself */
    let off = null; try { off = window.__safeIn && window.__safeIn(t, { peek: 1 }); } catch (e) {} let hand = !!off || I.leave(t); if (!hand) try { hand = !!(window.__drReq && window.__drReq(t)) || !!(window.__exWants && window.__exWants(t)) || /(?:practicar|practice|hacer|do)\b.{0,40}\b(?:traduc|translat)/i.test(t) || !!(window.__ssMenu && window.__ssMenu(t)) || (window.__aiIntent && (window.__aiIntent(t) || {}).k === "review"); } catch (e) {}
    if (hand) { lvHand(t); return false; }
    try { if (tCur.trd) tCur.trd.offAt = 0; } catch (e) {} // the round's «¿Otra ronda?» was answered with something else
    try { window.__lrn && window.__lrn.scan(t); } catch (e) {} lvEase(t); try { I.hear(t); } catch (e) {} lvPush("u", t); LVT.last = t; return true; }
  /* v452 (S24 28 Dec 13:39–13:43): two things Gemini said that the app must catch, from the words as they come:
     · it ran a translation exercise of its own («Traduce: "The water is very cold"»), without the app's marking, level or review;
     · it «corrected» a right answer («Casi. Se dice: "El agua está limpia"» to «El agua está limpia») */
  /* v454 (S24 21:22–21:28: «¿puedes repetir?» five times, «no comprendo» twice, «hay palabras, no comprendo», «tú hablas mucho, mucho, rápido» — and Profe went on
     with «un buen chapuzón», «recargar energías», «senderismo»): the learner's trouble is counted here; two of the last six turns, or saying it outright, make
     Profe simpler and slower, with a new brief between two turns (the service can't change a brief that is running) */
  const LV_TR = /(?:puedes|podr[ií]as|me)\s+(?:lo\s+)?repet|repite|rep[ií]te|otra vez|no (?:te |lo |la |le )?(?:comprend|entiend|entend)|qu[eé] significa|no s[eé] qu[eé]|(?:don'?t|do not|didn'?t) (?:understand|get)|can you repeat|say (?:that|it) again|in english|en ingl[eé]s/i, LV_FAST = /habla?s?.{0,24}r[aá]pid|muy r[aá]pid|m[aá]s (?:despacio|lento|simple|f[aá]cil|sencill)|despacio|too fast|slow(?:er|ly)|simpler|easier|palabras? (?:muy )?dif[ií]cil|hablas? (?:muy )?much|muchas palabras/i;
  function lvEase(t) { const s = String(t || ""), H = (LVT.tr = (LVT.tr || []).concat(LV_TR.test(s) ? 1 : 0).slice(-6)), pro = (() => { try { return String(lvCall().VC.lastPro || ""); } catch (e) { return ""; } })(),
    /* v463 (S24 29 Dec 11:27: «¿Qué música prefieres para descansar?» — «Más lento. Y más suave.» made Profe simpler and slower): «más lento» as the answer
       to his question about something else is an answer; about his speech it names him, the words or a favour */
    about = /^(?:(?:es|un poco|algo|m[aá]s|y|muy|lento|lenta|suave|despacio|f[aá]cil|sencill[oa]|simple|r[aá]pid[oa]|tranquil[oa])[ .,]*)+$/i.test(s.trim()) && /\?/.test(pro) && !/habl|despacio|r[aá]pid|entiend|entend|comprend|repet/i.test(pro), out = (LV_FAST.test(s) && !about) || /palabras?.{0,12}no (?:comprend|entiend)/i.test(s), n = H.reduce((a, b) => a + b, 0); if (!out && n < 2) return; if ((LVT.ease || 0) >= 2 && !out) return;
    LVT.ease = Math.min(3, (LVT.ease || 0) + 1); LVT.tr = []; LVT.bye = 1; LVT.fresh = 1; lvLog("simpler and slower from here (step " + LVT.ease + (out ? ", he asked" : ", " + n + " of the last turns were trouble") + ")"); }
  window.__lvEase = (t) => { lvEase(t); return LVT.ease || 0; };
  // how he speaks at this level: hard limits, because «level A1» alone was not enough
  function lvHow() { let lv = "A2"; try { lv = String(learnerLevel(pageCtx())).toUpperCase(); } catch (e) {} const e = LVT.ease || 0, k = Math.max(0, ["A1", "A2", "B1", "B2", "C1", "C2"].indexOf(lv) - e), low = Math.max(0, e - ["A1", "A2", "B1", "B2", "C1", "C2"].indexOf(lv));
    const w = [8, 10, 14, 0, 0, 0][k], L = ["A1", "A2", "B1", "B2", "C1", "C2"][k]; if (!w) return "";
    return "- HOW YOU SPEAK (level " + L + ", strict): " + (k < 2 ? "one short comment, then one short question. " : "two short sentences, then one question. ") + "No sentence over " + (low ? 6 : w) + " words. Only very common words" + (k < 2 ? " a beginner knows; no idioms or fancy words: «nadar», not «un chapuzón»; «descansar», not «recargar energías»; «caminar», not «senderismo». Present tense when you can. One thing per question, never «¿A o B?» with long options." : "; explain a less common word at once in a few easy words.") + "\n" +
      "- «¿Puedes repetir?» or «no comprendo»: say the same question again with fewer and easier words, slowly, and nothing else. The second time, give the key word in English inside the Spanish question.\n" + (e ? "- The learner has had trouble following you in this call: keep it this simple until the end.\n" : ""); }
  function lvPast() { try { const M = (tCur && tCur.msgs || []).filter((m) => m.live && m.c).slice(-8); return M.length ? "- The conversation so far:\n" + M.map((m) => (m.r === "u" ? "Learner: " : "You: ") + String(m.c).slice(0, 160)).join("\n") + "\n" : ""; } catch (e) { return ""; } }
  const lvN = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  function lvBadTurn(out, said) { const o = String(out || "").replace(/se\s+traduce/gi, " ");
    if (/(?:^|[^a-záéíóúñ])(?:traduce(?:me|lo|la)?|trad[uú]ce(?:me|lo|la)|para traducir|que traduzcas|translate this)(?![a-záéíóúñ])/i.test(o)) return "exercise";
    const m = /(?:se dice|lo correcto es|ser[ií]a|deber[ií]a ser)\s*:?\s*[«"“]([^»"”]{4,120})[»"”]/i.exec(o), s = lvN(said); if (m && s) { const c = lvN(m[1]); if (c.split(" ").length >= 3 && (" " + s + " ").includes(" " + c + " ")) return "right"; } return ""; }
  window.__lvBadTurn = lvBadTurn;
  function lvHand(t) { const I = lvCall(); if (I.leave(t)) I.VC.leaveNow = 1; lvLog("the app takes this one: «" + t.slice(0, 80) + "»"); lvPause(); LVT.skip = true; I.turn(t); }
  function lvPush(r, c) { try { ensureSession("Video call", "Video call with " + pName()); tCur.msgs.push({ r, c, t: Date.now(), live: 1 }); tCur.updated = Date.now(); clearTimeout(LVT.svT); LVT.svT = setTimeout(() => { try { tsave(); } catch (e) {} }, 1500); } catch (e) {} }
  function lvMsg(j) { const I = lvCall(); if (!I) return;
    /* v453 (Tab 28 Dec 17:45:08 and 17:45:23: the whole reply about «cortarme el cabello» said twice): after its note_correction is acknowledged the model
       sometimes gives the same reply again. What comes after the note is held until its first words are known: the same reply is dropped, anything else is said */
    /* v454 (S24 21:25:26, one turn: «Se dice… ¿Puedes repetirlo?Se dice… ¿Puedes repetirlo?»): the note came BEFORE the reply, so the reply was given, finished, and
       given again. In a turn with a note, once a finished reply holds a question it is the learner's turn, whatever else comes */
    if (LVT.on && j.serverContent) { const s = j.serverContent; if (s.interrupted || (s.inputTranscription && s.inputTranscription.text)) LVT.asked = 0; else if (LVT.asked && (s.modelTurn || s.outputTranscription || s.generationComplete)) { if (LVT.asked === 1) { LVT.asked = 2; lvLog("a second reply in the same turn, after his question: not said"); } if (!s.turnComplete) return; j = Object.assign({}, j, { serverContent: { turnComplete: true } }); } }
    if (LVT.dup && LVT.on && j.serverContent) { const s = j.serverContent; if (s.inputTranscription && s.inputTranscription.text || s.interrupted) { const b = LVT.dup.buf; LVT.dup = null; void b; }
      else { const D = LVT.dup; if (s.modelTurn || s.outputTranscription || s.generationComplete || s.turnComplete) { D.buf.push(j); D.t += (s.outputTranscription && s.outputTranscription.text) || ""; const a = lvN(D.t).split(" ").filter(Boolean), p = lvN(D.prev).split(" "), end = s.generationComplete || s.turnComplete; if (!D.t && s.turnComplete && !D.buf.some((x) => x.serverContent.modelTurn)) { LVT.dup = null; D.buf.forEach((x) => lvMsg(x)); return; } if (a.length < 5 && !end) return; LVT.dup = null; const n = Math.min(5, a.length);
          if (n >= 2 && a.slice(0, n).every((w, k) => w === p[k] || (k === n - 1 && String(p[k]).startsWith(w)))) { lvLog("the same reply again after its note: not said twice"); LVT.skip = !s.turnComplete; return; }
          /* 18:02:42, 18:04:13, 18:06:31: after the note it went on alone («¡Muy temprano!» to an answer nobody gave), five times in that call. Once Profe has asked his question, it is the learner's turn */
          if (/[?¿]/.test(D.prev)) { lvLog("he had already asked his question: the reply after the note is not said («" + D.t.slice(0, 50) + "»)"); LVT.skip = !s.turnComplete; return; } D.buf.forEach((x) => lvMsg(x)); return; } } }
    if (j.sessionResumptionUpdate && j.sessionResumptionUpdate.newHandle && j.sessionResumptionUpdate.resumable !== false) LVT.handle = j.sessionResumptionUpdate.newHandle;
    if (j.goAway) { lvLog("the service asks to reconnect"); LVT.bye = 1; }
    if (j.toolCall) { const R = []; (j.toolCall.functionCalls || []).forEach((f) => { const a = f.args || {}; R.push({ id: f.id, name: f.name, response: { result: "ok" } });
        if (!LVT.on) return; if (f.name === "note_correction") { LVT.noted = LVT.inT ? 2 : 1; try { if (lvN(a.said) === lvN(a.correct) || (" " + lvN(LVT.last || LVT.inT) + " ").includes(" " + lvN(a.correct) + " ")) return; /* v452: what they said was right */ const L = I.filter(LVT.last || LVT.inT || "", [{ wrong: String(a.said || ""), right: String(a.correct || ""), es: "", en: String(a.why || "") }]) || []; if (L.length) { I.hold(L); VCfb(L[0], a); LVT.fixed = Date.now(); I.VC.tm.corr++; } } catch (e) {} }
        else if (f.name === "start_practice") { const rq = String(a.request || LVT.last || LVT.inT || "quiero practicar"), k = (() => { try { return (window.__aiIntent && window.__aiIntent(rq) || {}).k || ""; } catch (e) { return ""; } })();
          if (/^(say|mean|that|rep|expEn|disagree)$/.test(k)) { R[R.length - 1].response = { result: "Not an exercise. Answer the learner's question yourself now, in one short sentence." }; lvLog("a question, not an exercise: Profe answers it («" + rq.slice(0, 60) + "»)"); } /* v454 (21:24:57: «¿cómo se dice I'm not worried?» left the live conversation for 14 s) */ else LVT.act = rq; } else if (f.name === "end_call") LVT.act = "terminar la llamada"; });
      if (LVT.on && !LVT.act && LVT.said && R.length && R.every((x) => x.name === "note_correction")) LVT.dup = { prev: LVT.said, t: "", buf: [] };
      if (LVT.ws) LVT.ws.__tx({ toolResponse: { functionResponses: R } }); if (LVT.act && LVT.on) { const t = LVT.act; LVT.act = ""; if (LVT.inT) { LVT.inT = ""; } lvHand(t); return; } }
    const sc = j.serverContent; if (!sc) { lvBye(); return; }
    if (!LVT.on) { if (sc.turnComplete || sc.interrupted) LVT.skip = false; return; }
    if (sc.inputTranscription && sc.inputTranscription.text) { LVT.inT += sc.inputTranscription.text; I.you("", LVT.inT.trim()); if (!LVT.it) lvState("listening"); }
    if (sc.interrupted) { if (LVT.it) { lvLog("the learner spoke over Profe: he stopped"); lvEndTurn(true); } LVT.skip = false; lvState("listening"); }
    const audio = ((sc.modelTurn && sc.modelTurn.parts) || []).filter((p) => p.inlineData && p.inlineData.data), out = sc.outputTranscription && sc.outputTranscription.text;
    if ((audio.length || out) && !LVT.skip) {
      if (!LVT.it) { if (LVT.inT && !lvUser()) return; lvNew(); }
      if (out) { LVT.said = (LVT.said || "") + out; LVT.it.u.text += out; LVT.it.txt = LVT.it.u.text; let bad = false; try { bad = window.__safeOutBad && window.__safeOutBad(LVT.it.u.text); } catch (e) {} if (bad) { lvLog("reply stopped: off-policy"); lvPause(); I.say(safeOutMsg(), () => I.listen()); return; } const wr = lvBadTurn(LVT.it.u.text, LVT.last);
        if (wr === "exercise") { lvLog("Profe started an exercise of his own («" + LVT.it.u.text.slice(-60) + "»): the app runs it"); LVT.last = ""; lvEndTurn(true); lvHand("quiero practicar traduciendo oraciones"); return; }
        if (wr === "right") { const ok = String(LVT.last).trim().replace(/[.!?]+$/, ""); lvLog("a right answer was being corrected: stopped («" + ok.slice(0, 60) + "»)"); LVT.last = ""; lvEndTurn(true); LVT.skip = true; I.say("Perdona, lo dijiste bien: " + ok + ". ¡Sigamos!", () => I.listen()); return; }
        if (LVT.it.started) I.grow(LVT.it.u); }
      audio.forEach((p) => { const d = p.inlineData, r = +((/rate=(\d+)/.exec(d.mimeType || "") || [])[1]) || NV_R, x = nvPcm(d.data); nvFeed(LVT.it, r === NV_R ? x : nvResample(x, r, NV_R)); }); }
    if (sc.generationComplete && LVT.noted && !LVT.skip && /[?¿]|(?:^|[\s,.])(?:rep[ií]te(?:lo)?|otra vez|d[ií]lo|int[eé]ntalo|te toca|ahora t[uú])(?![a-záéíóúñ])/i.test(LVT.said || "") /* v459 (S24 01:02:12: «Se dice: Tengo sueño… Repite, por favor.» said twice) */) LVT.asked = LVT.asked || 1;
    if (sc.generationComplete || sc.turnComplete) { if (LVT.it && !LVT.it.done) nvDone(LVT.it); if (sc.turnComplete) { LVT.skip = false; if (!LVT.it && LVT.inT) lvUser(); } }
    lvBye(); }
  /* v460: the first time a hint beside the caption; the same mistake noted again (step 2) shows the answer */
  function VCfb(f, a) { try { const said = LVT.last || LVT.inT || f.wrong, k = lvN(f.right), H = LVT.hinted || (LVT.hinted = {}), first = !window.__hintOff && !(H[k] && Date.now() - H[k] < 180e3); H[k] = Date.now();
      if (!first) return window.__vcFb({ now: 1, right: "", fixes: ["«" + f.wrong + "» → «" + f.right + "»" + (f.en && psOn() ? " · " + f.en : "")] });
      const own = hintFor({ from: f.wrong, to: f.right, why: f.en || "" }, said), h = a && a.hint && String(a.hint).length <= 120 && !hLeak(a.hint, f.right, said) && !(" " + lvN(a.hint) + " ").includes(" " + k + " ") ? String(a.hint) : own.es, rp = a && a.right_part && (" " + lvN(said) + " ").includes(" " + lvN(a.right_part) + " ") && lvN(a.right_part).split(" ").length >= 2 && !(" " + lvN(a.right_part) + " ").includes(" " + lvN(f.wrong) + " ") ? "«" + String(a.right_part).replace(/[«»]/g, "") + "»" : "";
      window.__vcFb({ now: 1, right: rp, fixes: [h + (psOn() ? "\u0001" + own.en : "")] }); } catch (e) {} }
  function lvBye() { if (LVT.bye && !LVT.it && !LVT.inT) { LVT.bye = 0; if (LVT.fresh) LVT.handle = ""; const w = LVT.ws; LVT.ws = null; LVT.ready = false; if (w) w.__end(); if (LVT.on) lvOpen(); LVT.fresh = 0; } }
  // the call's own speed (Call settings › Speed) also counts here; easier steps are a little slower
  const lvRate = () => { let r = 1; try { r = +TS.vc_rate || 1; } catch (e) {} r *= [1, 0.9, 0.85, 0.8][LVT.ease || 0]; return Math.abs(r - 1) < 0.04 ? 1 : Math.max(0.7, Math.min(1.2, r)); };
  function lvNew() { const I = lvCall(), u = { text: "", lang: ttsLangSafe(), rate: lvRate(), pitch: 1, __lv: 1, __es: true }; const it = LVT.it = nvItem(u, ""); const lat = LVT.seen ? Date.now() - LVT.seen : 0; NV.play.push(it); I.AV.q++; I.diag(u);
    u.onstart = () => { try { u.__vd.start = performance.now(); I.begin(u); I.grow(u); } catch (e) {} };
    u.onboundary = (ev) => { try { I.word(u, ev.charIndex); } catch (e) {} };
    u.onend = () => { try { u.__vd.end = performance.now(); I.done(u); } catch (e) {} if (LVT.it === it) lvEndTurn(false); }; it.lat = lat; }
  const ttsLangSafe = () => { try { return ttsLang(); } catch (e) { return "es-US"; } };
  function lvEndTurn(cut) { const I = lvCall(), it = LVT.it; LVT.it = null; if (!it) return; if (cut) { nvHush(it); I.done(it.u); nvOver(it, true); } const t = String(it.u.text || "").trim(); if (t) { I.VC.lastPro = t; lvPush("a", t); lvLog("Profe: «" + t.slice(0, 160) + "»" + (cut ? " (cut)" : "")); }
    // what the checker heard and Profe let pass is kept for the review at the end
    try { if (LVT.last && !(LVT.fixed && Date.now() - LVT.fixed < 20000)) { const L = window.__cx ? window.__cx.items(LVT.last) : []; const F = I.filter(LVT.last, L || []); if (F && F.length) I.hold(F); } } catch (e) {} LVT.last = ""; LVT.fixed = 0; if (LVT.on) lvState("listening"); lvBye(); }
  window.__lv = { can: () => nvCan() && lvMic(), want: lvWant, go: lvGo, pause: lvPause, stop: lvStop, on: () => LVT.on, st: LVT, tap: () => { if (!LVT.on) return false; if (LVT.it) { lvEndTurn(true); LVT.skip = true; } return true; }, brief: lvBrief, setup: lvSetup, reset: () => { LVT.downAt = 0; LVT.min = 0; LVT.fails = 0; } };
  /* ==/LIVEVOICE== */
