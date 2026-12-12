/* Ruta DELE Android bridge: gives the web app speechSynthesis and SpeechRecognition backed by Android. */
(function () {
  if (window.__rutaBridge) return;
  window.__rutaBridge = true;

  /* ---------- text to speech ---------- */
  if (window.AndroidTTS) {
    var A = window.AndroidTTS, cbs = {}, seq = 0, voices = [];
    var S = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices: function () { return voices.slice(); },
      speak: function (u) {
        var id = String(++seq); cbs[id] = u; S.speaking = true;
        var lang = u.lang || (u.voice && u.voice.lang) || "es-US";
        // v392: a sentence the page queues behind the one playing (u.__q) goes in behind it instead of replacing it
        var nx = !!(u.__q && A.speakNext && Object.keys(cbs).length > 1);
        try { (nx ? A.speakNext : A.speak).call(A, id, String(u.text || ""), lang, +u.rate || 1, +u.pitch || 1, u.voice && u.voice.name ? u.voice.name : ""); } catch (e) { fin(id, "error"); }
      },
      cancel: function () {
        var ids = Object.keys(cbs);
        for (var k = 0; k < ids.length; k++) { var u = cbs[ids[k]]; delete cbs[ids[k]]; try { if (u.onerror) u.onerror({ error: "interrupted", utterance: u }); } catch (e) {} }
        S.speaking = false;
        try { A.stop(); } catch (e) {}
      },
      pause: function () {}, resume: function () {},
      addEventListener: function (t, f) { if (t === "voiceschanged") S.onvoiceschanged = f; },
      removeEventListener: function () {}
    };
    function fin(id, type) {
      var u = cbs[id]; if (!u) return; delete cbs[id];
      if (!Object.keys(cbs).length) S.speaking = false;
      try { if (type === "end") { if (u.onend) u.onend({ utterance: u }); } else if (u.onerror) u.onerror({ error: type === "stop" ? "interrupted" : "synthesis-failed", utterance: u }); } catch (e) {} /* v410: «stop» = replaced by another sentence */
    }
    function load() {
      try {
        var v = JSON.parse(A.voices() || "[]");
        if (!v.length) return false;
        v.sort(function (a, b) { return ((b.quality || 300) - (a.quality || 300)) || ((a.network ? 1 : 0) - (b.network ? 1 : 0)); });
        voices = v.map(function (o) { return { name: o.name, lang: o.lang, voiceURI: o.name, localService: !o.network, quality: o.quality || 300, network: !!o.network, "default": false }; });
        if (typeof S.onvoiceschanged === "function") try { S.onvoiceschanged(); } catch (e) {}
        return true;
      } catch (e) { return false; }
    }
    function U(text) { this.text = text || ""; this.lang = ""; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; this.onstart = this.onend = this.onerror = this.onboundary = this.onpause = this.onresume = this.onmark = null; }
    U.prototype.addEventListener = function (t, f) { this["on" + t] = f; };
    window.__atts = {
      ev: function (type, id, ci) { var u = cbs[id]; if (!u) return; if (type === "word") { try { if (u.onboundary) u.onboundary({ name: "word", charIndex: ci, utterance: u }); } catch (e) {} return; } if (type === "start") { try { if (u.onstart) u.onstart({ utterance: u }); } catch (e) {} return; } fin(id, type); },
      voices: function () { load(); },
      // v392: the voice's loudness every 20 ms (0–99), streamed while the engine prepares the sentence; the page's lip-sync reads u.__env
      onset: function (id, ms) { var u = cbs[id]; if (u) u.__onset = +ms; }, // v395: when the sound of this sentence really began (ms after «start»)
      env: function (id, vals, end, spec) { var u = cbs[id]; if (!u) return; var a = u.__env || (u.__env = []); if (vals) { var p = String(vals).split(","); for (var k = 0; k < p.length; k++) a.push(+p[k] || 0); }
        /* v397: F1 / F2 / hiss per 20 ms frame, beside the loudness */ if (spec) { var s = u.__spec || (u.__spec = []), q = String(spec).split(","); for (var j = 0; j < q.length; j++) { var f = q[j].split("."); s.push([+f[0] || 0, +f[1] || 0, +f[2] || 0]); } }
        if (end) u.__envEnd = 1; }
    };
    try { Object.defineProperty(window, "speechSynthesis", { value: S, configurable: true, writable: true }); } catch (e) { window.speechSynthesis = S; }
    window.SpeechSynthesisUtterance = U;
    if (!load()) { var n = 0, t = setInterval(function () { if (load() || ++n > 60) clearInterval(t); }, 250); }
  }

  /* ---------- speech recognition ---------- */
  if (window.AndroidSTT) {
    var R = window.AndroidSTT, active = null, jsSid = 0, seen = -1, floor = -1; // v328: native session numbers live as long as the app, this page's start at 0: accept a session newer than the last one before our start
    function alt(t, f) { var a = [{ transcript: t, confidence: 0.9 }]; a.isFinal = f; a.item = function (i) { return a[i]; }; return a; }
    // v348: a final with the recogniser's evidence: every alternative with its real confidence (-1 = unknown), and the words
    // with their confidence level (1 low … 5 high) and time — the page reads result.__ev / alternatives like the Web Speech API
    function altEv(t, ev) { if (!ev || !ev.alts || !ev.alts.length) return alt(t, true);
      var a = [], c = ev.conf || []; for (var k = 0; k < ev.alts.length; k++) a.push({ transcript: k === 0 ? t : ev.alts[k], confidence: typeof c[k] === "number" && c[k] >= 0 ? c[k] : -1 });
      a.isFinal = true; a.item = function (i) { return a[i]; }; a.__ev = ev; return a; }
    function fire(r, list, idx) { list.item = function (i) { return list[i]; }; try { if (r.onresult) r.onresult({ results: list, resultIndex: idx }); } catch (e) {} }
    function SR() { this.lang = "es-US"; this.interimResults = false; this.continuous = false; this.maxAlternatives = 1; this.onresult = this.onerror = this.onend = this.onstart = this.onspeechstart = this.onspeechend = this.onaudiostart = this.onsoundstart = null; this._final = []; this._fev = []; this._ev = null; }
    // v226: one owner at a time. A new start ends the previous owner cleanly (it used to wait for ever), and stop/abort
    // from a recogniser that no longer owns the mic do nothing (they used to kill whoever was listening).
    SR.prototype.start = function () {
      var prev = active;
      if (prev && prev !== this) { try { R.cancel(); } catch (e) {} active = null; try { if (prev.onerror) prev.onerror({ error: "aborted" }); } catch (e) {} try { if (prev.onend) prev.onend({}); } catch (e) {} }
      active = this; this._final = []; this._fev = []; this._ev = null; jsSid++; floor = seen; R.start(this.lang || "es-US", !!this.interimResults, !!this.continuous);
    };
    SR.prototype.stop = function () { if (active === this) R.stop(); };
    SR.prototype.abort = function () { if (active === this) R.cancel(); };
    SR.prototype.addEventListener = function (t, f) { this["on" + t] = f; };
    window.__astt = {
      ev: function (type, a, sid) {
        var r = active; if (!r) return;
        if (typeof sid === "number") { if (sid <= floor) return; if (sid > seen) seen = sid; } // a late event from a session that was already replaced
        if (type === "start") { try { if (r.onstart) r.onstart({}); if (r.onaudiostart) r.onaudiostart({}); } catch (e) {} }
        else if (type === "partial") { var l = r._final.map(function (t, k) { return altEv(t, r._fev[k]); }); l.push(alt(a, false)); fire(r, l, r._final.length); }
        else if (type === "final") { r._final.push(a); r._fev.push(r._ev && r._ev.alts && r._ev.alts[0] === a ? r._ev : null); r._ev = null; fire(r, r._final.map(function (t, k) { return altEv(t, r._fev[k]); }), r._final.length - 1); }
        else if (type === "evidence") { try { r._ev = JSON.parse(a); } catch (e) { r._ev = null; } }
        else if (type === "speech") { try { if (a === "start") { if (r.onspeechstart) r.onspeechstart({}); } else if (r.onspeechend) r.onspeechend({}); } catch (e) {} }
        else if (type === "error") { try { if (r.onerror) r.onerror({ error: a }); } catch (e) {} }
        else if (type === "note") { try { if (window.__pvLog) window.__pvLog("stt " + a); } catch (e) {} }
        else if (type === "end") { active = null; try { if (r.onend) r.onend({}); } catch (e) {} }
      }
    };
    window.SpeechRecognition = SR;
    window.webkitSpeechRecognition = SR;
  }
})();
