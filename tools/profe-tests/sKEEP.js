// v450: what you save is still there after the app is killed (real Chromium profile, processes killed with -9), and AI keys stay.
const { chromium } = require("playwright"), fs = require("fs"), { execSync } = require("child_process");
const PORT = process.env.PORT || 8766, URL = "http://127.0.0.1:" + PORT + "/index.html", dir = "/tmp/keepprof"; let ok = 0, bad = 0;
const T = (n, v, x) => { v ? ok++ : bad++; console.log((v ? "PASS " : "FAIL ") + n + (v ? "" : " — " + JSON.stringify(x))); };
(async () => {
  fs.rmSync(dir, { recursive: true, force: true });
  const open = async () => { const c = await chromium.launchPersistentContext(dir, { headless: true, args: ["--disable-background-timer-throttling"] }); await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); await c.addInitScript(() => { window.__noWin = 1; }); const p = c.pages()[0] || (await c.newPage()); p.on("pageerror", (e) => console.log("  page error", e.message)); return [c, p]; };
  const kill = async () => { try { execSync("pkill -9 -f keepprof"); } catch (e) {} await new Promise((r) => setTimeout(r, 1500)); ["SingletonLock", "SingletonCookie", "SingletonSocket"].forEach((f) => { try { fs.unlinkSync(dir + "/" + f); } catch (e) {} }); };
  const tk = "ruta-dele-tutor-v1", key = "gsk_" + "t".repeat(20);
  let [c, p] = await open(); await p.goto(URL); await p.waitForFunction(() => window.__keep && window.__keep.state === "on", null, { timeout: 60000 }); await p.waitForTimeout(1500);
  // a busy session: Profe's history (~1 MB) saved again and again uses up the engine's writing allowance
  for (let i = 0; i < 12; i++) { await p.evaluate((i) => localStorage.setItem("ruta-notebook-x", i + "x".repeat(1100000)), i); await p.waitForTimeout(5500); }
  await p.evaluate(() => localStorage.removeItem("ruta-notebook-x"));
  await p.evaluate(([tk, key]) => { window.__tsSet ? window.__tsSet("groqKey", key) : 0; const o = JSON.parse(localStorage.getItem(tk) || "{}"); o.groqKey = key; o.gemKey = "AIzaTEST"; localStorage.setItem(tk, JSON.stringify(o)); localStorage.setItem("ruta-probe", "last"); localStorage.setItem("delf:x", "1"); }, [tk, key]);
  await p.waitForTimeout(2500); await kill();
  [c, p] = await open(); await p.goto(URL); await p.waitForTimeout(6000); await p.waitForFunction(() => window.__keep && window.__keep.state === "on", null, { timeout: 60000 }); await p.waitForTimeout(3000);
  let r = await p.evaluate((tk) => ({ ts: JSON.parse(localStorage.getItem(tk) || "{}"), probe: localStorage.getItem("ruta-probe"), wh: window.__whKey && window.__whKey(), gem: window.__gemHas && window.__gemHas(), log: (window.__vitals() || []).filter((x) => /brought back/.test(x)).length }), tk);
  T("killed 2.5 s after saving: the Groq key is still there and in use", r.ts.groqKey === key && r.wh === key, { g: r.ts.groqKey, wh: r.wh }); T("the Gemini key too", r.ts.gemKey === "AIzaTEST" && r.gem, r.gem);
  T("the last thing saved is there", r.probe === "last", r.probe); T("it was the second copy that saved it (logged)", r.log === 1, r.log);
  // forgetting stays forgotten; a normal reload changes nothing
  await p.evaluate(() => { localStorage.removeItem("ruta-probe"); }); await p.waitForTimeout(1500); await kill();
  [c, p] = await open(); await p.goto(URL); await p.waitForTimeout(7000); r = await p.evaluate(() => ({ probe: localStorage.getItem("ruta-probe"), wh: window.__whKey() })); T("something deleted stays deleted, the key stays", r.probe === null && r.wh === key, r);
  await p.evaluate(() => localStorage.setItem("ruta-probe", "b")); await p.reload(); await p.waitForTimeout(5000); r = await p.evaluate(() => ({ p: localStorage.getItem("ruta-probe"), n: sessionStorage.getItem("keep-n") })); T("saved, then reloaded at once: kept, no extra reload", r.p === "b" && !(+r.n > 1), r);
  // a refused key stays saved and can be used again
  r = await p.evaluate(() => { window.__keyBad("groq", "401"); const a = window.__keyIsBad("groq"), k = window.__whKey(); window.__keyRetry && window.__keyRetry("groq"); return { a, k, b: window.__keyIsBad("groq") }; }); T("a refused key stays saved and one tap uses it again", r.a && r.k === key && !r.b, r);
  r = await p.evaluate(() => { window.__keyBad("groq", "401"); const n0 = Date.now; Date.now = () => n0() + 3 * 3600e3; const b = window.__keyIsBad("groq"); Date.now = n0; return b; }); T("a refused key is tried again by itself after two hours", r === false, r);
  const inv = await p.evaluate(async () => { const d = await new Promise((r) => { const q = indexedDB.open("ruta-keep", 1); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").getAllKeys(); g.onsuccess = () => r(g.result); }; }); return d; }); T("caches, the log and other apps' data are not copied", inv.length > 1 && !inv.some((k) => /^(vcap|vaud|lrc|ruta-vitals|rd-boot|rd-live|delf)/.test(k)), inv);
  await kill(); console.log(bad ? bad + " FAILED" : "ALL " + ok + " PASS"); process.exit(bad ? 1 : 0);
})();
