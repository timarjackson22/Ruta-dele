// v328: Android speech recognition through the REAL bridge (android/app/src/main/assets/bridge.js) against a simulated native
// SttBridge. (1) The S24 failure of 5 Dec 09:57: after a self-update reload the native session numbers keep counting while the
// page's bridge restarts at 0, so every event was dropped («busy», answer lost). (2) A 1,000-turn stress run with faults the
// phones really produce (ignored first start, busy, early audio-capture, stale late events, reloads, Profe's voice tail);
// a turn fails when the learner's full answer never reaches the page. Target: ≤ 0.1 %.
// BRIDGE=/tmp/bridge_old.js runs it with an older bridge; OLDPAGE=1 skips the page fix check.
const fs = require("fs"), path = require("path");
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const BRIDGE = fs.readFileSync(process.env.BRIDGE || path.join(__dirname, "../../android/app/src/main/assets/bridge.js"), "utf8");
const N = +(process.env.N || 1000), SEED = +(process.env.SEED || 7);
const NATIVE = (cfg) => {
  // a seeded random so a failing run can be replayed
  let x = cfg.seed >>> 0; window.__rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const N = (window.__nat = { sid: cfg.offset, cur: null, faults: {}, log: [] });
  const js = (type, a, s) => setTimeout(() => { try { window.__astt && window.__astt.ev(type, a == null ? null : a, s); } catch (e) {} }, 1);
  const endS = (S) => { if (!S || S.ended) return; S.ended = true; js("end", null, S.sid); if (N.cur === S) N.cur = null; };
  window.AndroidSTT = {
    multiLang: () => true, available: () => true, setBias: () => {},
    start(lang, interim, cont) {
      if (N.cur && !N.cur.ended) { const o = N.cur; o.ended = true; } // like rec.cancel() on the same connection (its end may come late)
      const S = (N.cur = { sid: ++N.sid, ready: false, ended: false, cont, interim, t0: Date.now() }); const F = N.faults; N.faults = {};
      if (F.stale) setTimeout(() => js("end", null, S.sid - 1), 380); // the replaced session's late end arrives after the new start
      if (F.ignore) return; // the phone never answers this start
      if (F.busy) { setTimeout(() => { if (N.cur === S) { js("error", "aborted", S.sid); endS(S); } }, 120); return; }
      setTimeout(() => { if (N.cur !== S || S.ended) return; S.ready = true; S.readyAt = Date.now(); js("start", null, S.sid);
        if (F.drop) setTimeout(() => { if (N.cur === S && !S.heard) { js("error", "audio-capture", S.sid); endS(S); } }, F.drop); }, F.slow || 150);
    },
    stop() { const S = N.cur; if (S) setTimeout(() => endS(S), 60); },
    cancel() { const S = N.cur; if (S) endS(S); },
  };
  // the learner says the phrase; the phone hears it only if the session is open and stays open for it
  window.__hear = (phrase) => { const S = N.cur; if (!S || !S.ready || S.ended) return false; S.heard = true;
    setTimeout(() => { if (N.cur === S && !S.ended && S.interim) js("partial", phrase.split(" ").slice(0, 2).join(" "), S.sid); }, 250);
    setTimeout(() => { if (N.cur === S && !S.ended) { js("final", phrase, S.sid); if (!S.cont) endS(S); } }, 700); return true; };
};
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || !i ? "" : "  " + i)); };
  const page = async (offset) => { const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
    await c.addInitScript(NATIVE, { offset, seed: SEED }); await c.addInitScript({ content: BRIDGE }); await c.addInitScript(() => { window.__noWin = 1; });
    const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message)); await p.goto(URL + "#practicar"); await p.waitForTimeout(1500); return { p, c, er }; };
  // one turn like Profe's panel: a guarded recogniser, «speak now» on start, the learner talks 400 ms after it, says it again
  // after any «one moment» (reopen), and the turn is good when the whole phrase arrives as a final within 15 s
  const TURN = (o) => new Promise((res) => {
    const phrase = o.phrase || "no pueden venir hoy"; const r = new window.__SRG(); r.lang = "es-US"; r.interimResults = true; r.continuous = true;
    let got = "", done = false, said = 0, t0 = Date.now(); const fin = (ok, why) => { if (done) return; done = true; try { r.abort(); } catch (e) {} res({ ok, why, got, said, ms: Date.now() - t0 }); };
    const talk = () => setTimeout(() => { if (!done && window.__hear(phrase)) said++; }, 400);
    r.onstart = talk; r.onreopen = () => {};
    r.onresult = (e) => { for (let i = 0; i < e.results.length; i++) if (e.results[i].isFinal) got = e.results[i][0].transcript; if (got === phrase) fin(true); };
    r.onerror = () => {}; r.onend = () => { if (!done) fin(false, "ended"); };
    setTimeout(() => fin(false, "timeout"), 15000); r.start(); });
  // (1) the S24 case: the app had used the mic 41 times before the self-update reload
  { const { p, c, er } = await page(41);
    const t = await p.evaluate(TURN, {}); rec("After a reload (native session 42, page count from 0): the answer reaches the page", t.ok, JSON.stringify(t));
    const t2 = await p.evaluate(TURN, {}); rec("…and the next turn too", t2.ok, JSON.stringify(t2));
    await p.evaluate(() => { window.__nat.faults = { stale: 1 }; }); const t3 = await p.evaluate(TURN, {});
    rec("A late «end» from the replaced session does not end the new one", t3.ok, JSON.stringify(t3));
    rec("No page errors", !er.length, er.join(" | ")); await c.close(); }
  // (2) stress: N turns, faults drawn per turn, a reload (new page, native numbers carry on) every ~100 turns
  { let fails = [], turns = 0, offset = 0, ctx = null, msAll = 0, faultsN = 0;
    while (turns < N) {
      if (!ctx || turns % 100 === 0) { if (ctx) { offset = await ctx.p.evaluate(() => window.__nat.sid); await ctx.c.close(); } ctx = await page(offset); }
      const f = await ctx.p.evaluate(() => { const r = window.__rnd, F = {}; if (r() < 0.06) F.ignore = 1; if (r() < 0.06) F.busy = 1; if (r() < 0.05) F.drop = 200 + Math.floor(r() * 300); if (r() < 0.1) F.stale = 1; if (r() < 0.08) F.slow = 600 + Math.floor(r() * 1400); window.__nat.faults = F; return F; });
      if (Object.keys(f).length) faultsN++;
      const t = await ctx.p.evaluate(TURN, {}); turns++; msAll += t.ms; if (!t.ok) fails.push({ turn: turns, f, t });
    }
    const rate = fails.length / turns;
    console.log("stress: " + turns + " turns, " + faultsN + " with a fault, " + fails.length + " lost (" + (100 * rate).toFixed(2) + " %), mean " + Math.round(msAll / turns) + " ms per turn");
    fails.slice(0, 5).forEach((x) => console.log("  lost turn " + x.turn + " " + JSON.stringify(x.f) + " " + JSON.stringify(x.t)));
    rec("Stress: ≤ 0.1 % of turns lose the answer (" + fails.length + " of " + turns + ")", rate <= 0.001);
    await ctx.c.close(); }
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
