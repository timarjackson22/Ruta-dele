// v338 — verbatim meanings in Read & Listen start ON TIME for the title and the first sentences (S24: «a delay … especially for the
// article title and first few sentences»). Root cause: on the first word the app built the phrase table and the 5 MB dictionary's
// 342,000-form table in one go (≈1.8 s frozen at phone speed). Now the table is built in slices, loading starts when a reading
// opens, and each sentence's meanings are worked out before the voice reaches it. Runs at ~phone speed (CPU ×5).
// OLD=1 skips the warm-up wait (play at once), to see the cold start.
const { chromium, devices } = require("playwright");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await c.addInitScript(() => { window.__noWin = 1;
    // a voice that plays at a normal pace and sends start/end but no word events (like the S24's online voice for the highlight)
    const S = window.speechSynthesis; window.__U = [];
    S.speak = (u) => { const rec = { t: u.text, at: performance.now() }; window.__U.push(rec); setTimeout(() => { rec.started = performance.now(); u.onstart && u.onstart({}); setTimeout(() => { u.onend && u.onend({}); }, Math.max(600, u.text.length * 62)); }, 30); };
    S.cancel = () => {}; Object.defineProperty(S, "speaking", { get: () => false }); });
  const p = await c.newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  const cdp = await c.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 5 });
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(2500);
  await p.evaluate(() => { location.hash = "#historia-a1-1"; });
  // the longest freeze while the page opens and the dictionary loads
  const fz = await p.evaluate(async (old) => { let maxGap = 0, last = performance.now(); const t0 = last; await new Promise((res) => { (function f() { const n = performance.now(); maxGap = Math.max(maxGap, n - last); last = n; if (n - t0 < (old ? 300 : 5000)) requestAnimationFrame(f); else res(); })(); }); return Math.round(maxGap); }, !!process.env.OLD);
  if (!process.env.OLD) {
    const rd = await p.evaluate(async () => { const t0 = performance.now(), ok = () => __cueReady("t") && __cueReady(0) && __cueReady(1) && __cueReady(2); while (!ok() && performance.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 100)); return { t: __cueReady("t"), s0: __cueReady(0), s1: __cueReady(1), s2: __cueReady(2), afterMs: Math.round(performance.now() - t0), err: __cueWarmErr() }; }); console.log("ready: " + JSON.stringify(rd));
    rec("Before Play, the title and the first three sentences already have their meanings (worked out in idle time)", rd.t && rd.s0 && rd.s1 && rd.s2, JSON.stringify(rd));
    rec("Opening a reading and loading the dictionary never freezes the screen for more than 0.5 s at phone speed (was 1.8 s)", fz < 500, fz + " ms");
  }
  // play, and time each line's first meaning against the moment its voice starts
  await p.evaluate(() => { window.__cueSeen = []; const box = document.getElementById("ltext"); new MutationObserver(() => { const c = document.getElementById("cue"); if (c && !c.hidden && c.textContent.trim()) window.__cueSeen.push({ at: performance.now(), t: c.textContent.trim() }); }).observe(box, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden", "class"] }); });
  await p.evaluate(() => { const b = document.querySelector('[data-act="l-play"]') || document.querySelector('[data-act="pl-play"]') || document.querySelector(".player .main"); b && b.click(); });
  const fzPlay = await p.evaluate(async () => { let maxGap = 0, last = performance.now(); const t0 = last; await new Promise((res) => { (function f() { const n = performance.now(); maxGap = Math.max(maxGap, n - last); last = n; if (n - t0 < 15000) requestAnimationFrame(f); else res(); })(); }); return Math.round(maxGap); });
  console.log("longest freeze while the first lines are read: " + fzPlay + " ms");
  if (!process.env.OLD) rec("While the title and first sentences are read, the screen (and the meaning pointer) never stalls for more than 0.5 s", fzPlay < 500, fzPlay + " ms");
  const tl = await p.evaluate(() => { const U = window.__U.filter((u) => u.started), S = window.__cueSeen; return U.slice(0, 4).map((u, i) => { const nxt = U[i + 1] ? U[i + 1].started : u.started + 8000; const f = S.find((x) => x.at >= u.started && x.at < nxt); return { line: u.t.slice(0, 32), firstMeaningMs: f ? Math.round(f.at - u.started) : null }; }); });
  console.log(JSON.stringify(tl));
  const lag = tl.map((x) => x.firstMeaningMs == null ? 9999 : x.firstMeaningMs);
  if (!process.env.OLD) rec("Title and first three sentences: the first meaning appears within 0.7 s of the voice starting (phone speed)", tl.length >= 4 && lag.every((x) => x < 700), JSON.stringify(tl));
  console.log(er.length ? "page errors: " + er.join(" | ") : "no page errors");
  if (!process.env.OLD) { const n = R.filter(Boolean).length; console.log(n === R.length ? "ALL " + n + " PASS" : n + "/" + R.length + " passed"); }
  await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
