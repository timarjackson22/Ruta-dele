// v356 (S24 Session vitals 6 Dec 20:17 / 20:21 / 20:28): the phone sometimes ends a recogniser session with no result and
// no error event (its «no match», error 7) 0.2 s after opening, or after hearing speech it could not make out; the page then
// said «nothing». The mic guard now opens it again once, silently, and the answer of the second session gets through.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const INIT = () => {
  window.__mode = "ok"; window.__starts = 0;
  function SR() { this.lang = "es-US"; this.continuous = false; this.interimResults = false; }
  SR.prototype.start = function () { const me = this, n = ++window.__starts, mode = window.__mode;
    setTimeout(() => { me.onstart && me.onstart({}); me.onaudiostart && me.onaudiostart({});
      const empty = (mode === "early" || mode === "speech" || mode === "always") && (n === 1 || mode === "always");
      if (empty && mode === "early") { setTimeout(() => me.onend && me.onend({}), 160); return; }
      if (empty) { setTimeout(() => { me.onspeechstart && me.onspeechstart({}); setTimeout(() => { me.onspeechend && me.onspeechend({}); setTimeout(() => me.onend && me.onend({}), 300); }, 3000); }, 400); return; }
      setTimeout(() => { const a = [{ transcript: window.__say || "", confidence: 0.9 }]; a.isFinal = true; me.onresult && me.onresult({ results: [a], resultIndex: 0 }); setTimeout(() => me.onend && me.onend({}), 50); }, 300); }, 100); };
  SR.prototype.stop = function () { setTimeout(() => this.onend && this.onend({}), 50); };
  SR.prototype.abort = function () { this.onerror && this.onerror({ error: "aborted" }); this.onend && this.onend({}); };
  window.SpeechRecognition = SR; window.webkitSpeechRecognition = SR;
};
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT);
  const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message));
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  await p.goto(URL + "#inicio"); await p.waitForTimeout(1500);
  const run = (mode, say, wait) => p.evaluate(async ([mode, say, wait]) => { window.__mode = mode; window.__starts = 0; window.__say = say;
    const G = new window.__SRG(); const got = []; let ended = 0; G.lang = "es-US";
    G.onresult = (e) => got.push(e.results[0][0].transcript); G.onend = () => ended++; G.start();
    await new Promise((r) => setTimeout(r, wait)); return { got, ended, starts: window.__starts }; }, [mode, say, wait]);
  const a = await run("ok", "voy al casco viejo", 1500);
  rec("Normal turn: one session, the answer, one end", a.got[0] === "voy al casco viejo" && a.starts === 1 && a.ended === 1, JSON.stringify(a));
  const e1 = await run("early", "sí hace mucho calor", 2500);
  rec("Empty end 0.2 s after opening (20:17:01): opened again silently, the answer gets through, one end", e1.got[0] === "sí hace mucho calor" && e1.starts === 2 && e1.ended === 1, JSON.stringify(e1));
  const e2 = await run("speech", "nunca desayunamos en casa", 6500);
  rec("Speech heard but nothing made out (20:28:28): one more session, the answer gets through", e2.got[0] === "nunca desayunamos en casa" && e2.starts === 2 && e2.ended === 1, JSON.stringify(e2));
  const e3 = await run("always", "x", 9000);
  rec("A phone that keeps ending empty: only one retry, then the turn ends (never a loop)", e3.starts === 2 && e3.ended === 1 && !e3.got.length, JSON.stringify(e3));
  const st = await p.evaluate(async () => { window.__mode = "early"; window.__starts = 0; const G = new window.__SRG(); let ended = 0; G.onend = () => ended++; G.start(); await new Promise((r) => setTimeout(r, 120)); G.stop(); await new Promise((r) => setTimeout(r, 1500)); return { ended, starts: window.__starts }; });
  rec("A session the page stops itself is not reopened", st.starts === 1 && st.ended === 1, JSON.stringify(st));
  // v379 (FR-20): lost speech is measured — empty ends, whether speech had started, whether the reopen recovered words
  const L = await p.evaluate(() => Object.assign({}, window.__mgLost, { v: [].concat(window.__vitals ? window.__vitals() : []).join("\n") }));
  rec("Lost speech is counted: empty ends, with speech, recovered, lost", L.empty === 3 && L.spk === 2 && L.rec === 2 && L.lost === 1, JSON.stringify(L).slice(0, 300));
  rec("The vitals say when the empty end came and how it ended", /ms after the mic opened/.test(L.v) && /recovered words/.test(L.v) && /speech was heard but no words came/.test(L.v), L.v.split("\n").filter((l) => /empty|lost/.test(l)).join(" / "));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
