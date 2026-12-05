// v308: an open AudioContext keeps Android's recogniser from starting (v259). The right/wrong sound used to keep one open for
// good, so the quick drill's «Say this sentence» answered «Didn't catch that» after the first sound. This mock recogniser
// refuses to open while any AudioContext is open, like the phone.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const INIT = () => {
  const AC0 = window.AudioContext; window.__acOpenN = 0;
  window.AudioContext = function () { const c = new AC0(); window.__acOpenN++; const cl = c.close.bind(c); let shut = false; c.close = () => { if (!shut) { shut = true; window.__acOpenN--; } return cl(); }; return c; };
  window.webkitAudioContext = window.AudioContext;
  function SR() { this.lang = "es-US"; this.continuous = false; this.interimResults = false; }
  SR.prototype.start = function () { const me = this; if (window.__silentN > 0) { window.__silentN--; window.__srStarts = (window.__srStarts || 0) + 1; return; } if (window.__busyN > 0) { window.__busyN--; window.__srStarts = (window.__srStarts || 0) + 1; setTimeout(() => { me.onerror && me.onerror({ error: "busy" }); me.onend && me.onend({}); }, 60); return; } const blocked = window.__acOpenN > 0; window.__srStarts = (window.__srStarts || 0) + 1; if (blocked) window.__srBlocked = (window.__srBlocked || 0) + 1;
    setTimeout(() => { if (blocked) { me.onerror && me.onerror({ error: "audio-capture" }); me.onend && me.onend({}); return; }
      me.onstart && me.onstart({}); me.onaudiostart && me.onaudiostart({});
      setTimeout(() => { const a = [{ transcript: window.__say || "", confidence: 0.9 }]; a.isFinal = true; me.onresult && me.onresult({ results: [a], resultIndex: 0 }); setTimeout(() => me.onend && me.onend({}), 50); }, 300); }, 120); };
  SR.prototype.stop = function () { setTimeout(() => this.onend && this.onend({}), 50); };
  // like Android: abort() reports error «aborted» and end SYNCHRONOUSLY
  SR.prototype.abort = function () { this.onerror && this.onerror({ error: "aborted" }); this.onend && this.onend({}); };
  window.SpeechRecognition = SR; window.webkitSpeechRecognition = SR;
};
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT);
  const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message));
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  await p.goto(URL + "#drill"); await p.waitForTimeout(1200);
  const ok = await p.evaluate(() => { const Q = window.__qd(); const k = Q.ex.findIndex((e) => e.t === "say"); if (k < 0) return false; Q.i = k; Q.state = {}; window.__say = Q.ex[k].s[0]; return true; });
  rec("The drill has a «Say this sentence» exercise", ok);
  // a right/wrong sound has just played (its AudioContext is open), then the learner taps the mic
  await p.evaluate(() => { window.__sfxOk(true); });
  const open1 = await p.evaluate(() => window.__acOpenN);
  await p.evaluate(() => { location.hash = "#drill"; }); await p.waitForTimeout(200);
  await p.evaluate(() => { const Q = window.__qd(); const k = Q.ex.findIndex((e) => e.t === "say"); Q.i = k; Q.state = {}; window.__say = Q.ex[k].s[0]; window.__qdRender(); });
  await p.evaluate(() => { window.__sfxOk(true); document.querySelector('[data-act="dr-mic"]').click(); });
  await p.waitForTimeout(1500);
  const st = await p.evaluate(() => ({ res: window.__qd().state.res, starts: window.__srStarts || 0, blocked: window.__srBlocked || 0, txt: (document.querySelector("#app") || {}).textContent.slice(0, 2000), open: window.__acOpenN }));
  rec("A sound's AudioContext is open right after it plays", open1 >= 1, open1);
  rec("Tapping the mic right after a sound: the mic still opens (sound contexts closed first)", st.starts >= 1 && !st.blocked, JSON.stringify({ starts: st.starts, blocked: st.blocked }));
  rec("…and the sentence is heard and scored (no «Didn't catch that»)", st.res === "ok" && !/Didn.t catch that/.test(st.txt), st.txt.slice(0, 300));
  // Android says «busy» twice (the last session is still being released): the guard waits and tries again, and hears the answer
  await p.evaluate(() => { const Q = window.__qd(); const k = Q.ex.findIndex((e) => e.t === "say"); Q.i = k; Q.state = {}; window.__say = Q.ex[k].s[0]; window.__busyN = 2; window.__qdRender(); document.querySelector('[data-act="dr-mic"]').click(); });
  await p.waitForTimeout(3500);
  rec("Mic «busy» twice: retried after a pause and the sentence is still heard", await p.evaluate(() => window.__qd().state.res === "ok"), await p.evaluate(() => JSON.stringify(window.__qd().state)));
  // v311 (S24 log): the phone ignores the first start (no answer at all) — the guard restarts it after 2.5 s, not 8 s
  await p.evaluate(() => { const Q = window.__qd(); const k = Q.ex.findIndex((e) => e.t === "say"); Q.i = k; Q.state = {}; window.__say = Q.ex[k].s[0]; window.__silentN = 1; window.__t0 = Date.now(); window.__qdRender(); document.querySelector('[data-act="dr-mic"]').click(); });
  await p.waitForTimeout(4200);
  rec("Phone ignores the first mic start: restarted after 2.5 s and the answer is heard within ~4 s", await p.evaluate(() => window.__qd().state.res === "ok"), await p.evaluate(() => JSON.stringify(window.__qd().state)));
  // contexts never stay open
  await p.evaluate(() => { window.__sfxOk(false); window.__sfx("flip"); window.__sfx("pop"); }); await p.waitForTimeout(1600);
  rec("Sound contexts close by themselves within ~1.3 s", await p.evaluate(() => window.__acOpenN === 0 && window.__sfxOpen() === 0), await p.evaluate(() => window.__acOpenN));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
