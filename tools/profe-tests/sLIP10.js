// v396: the photo face's jaw stays calm on a slow phone. S24 recordings 9 Dec: while the phone's AI wrote the answer (frames every
// 100–300 ms) the mouth flashed wide open and shut several times a second, and sometimes stayed wide open until Profe spoke: the
// jaw spring was stepped with a plain Euler step, unstable for frames longer than ~38 ms. Frames here are forced to 125–250 ms.
const { chromium, devices } = require("playwright"); const fs = require("fs");
const URL = process.env.URL || "http://localhost:8766/";
const src = fs.readFileSync(__dirname + "/sVC.js", "utf8"); const INIT = eval(src.match(/const INIT = (\(\) => \{[\s\S]*?\n\};)/)[1]);
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (i || ""))); };
  const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  await p.goto(URL + "#a1-u1"); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__tsSet("pav", "p:mateo"));
  await p.evaluate(() => window.__vc.open()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 15000 });
  await p.waitForFunction(() => window.__vcPhoto && window.__vcPhoto.on(), null, { timeout: 5000 }).catch(() => {});
  // the spring itself: any frame length, no overshoot, no oscillation
  const sp = await p.evaluate(() => { const out = {}; for (const dt of [0.016, 0.05, 0.125, 0.25]) { const P = { o: 0, v: 0 }; let mx = 0, flips = 0, prev = 0; for (let i = 0; i < 40; i++) { window.__phSpring(P, i < 20 ? 1 : 0, 26, dt); mx = Math.max(mx, P.o); if (i && Math.sign(P.o - prev) !== Math.sign(P.v || 1e-9) && Math.abs(P.o - prev) > 0.01) flips++; prev = P.o; } out[dt] = { mx: +mx.toFixed(3), end: +P.o.toFixed(3) }; } return out; });
  rec("The jaw spring never overshoots and settles at any frame length (16–250 ms)", Object.values(sp).every((x) => x.mx <= 1.001 && x.end < 0.02), JSON.stringify(sp));
  // slow frames, like the S24 while its AI writes
  for (const ms of [125, 250]) {
    const r = await p.evaluate(async (ms) => { const sleep = (t) => new Promise((r) => setTimeout(r, t)); const raf0 = window.requestAnimationFrame; window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), ms);
      await sleep(600); const u = new SpeechSynthesisUtterance("Hola, ¿qué tal? Vamos a practicar un poco de español hoy, poco a poco."); u.lang = "es-ES"; let ended = 0; u.onend = () => { ended = performance.now(); }; speechSynthesis.speak(u);
      const sp = []; const t0 = performance.now(); while (!ended && performance.now() - t0 < 9000) { sp.push(window.__vcPhoto.st().open || 0); await sleep(ms); }
      const root = document.getElementById("vcall"); window.__vc.pose("thinking", 1); root.dataset.state = "thinking"; const th = []; const t1 = performance.now(); while (performance.now() - t1 < 3000) { th.push(window.__vcPhoto.st().open || 0); await sleep(ms / 2); }
      window.__vc.pose(null); root.dataset.state = "listening"; window.requestAnimationFrame = raf0; await sleep(300);
      let jumps = 0; for (let i = 2; i < sp.length; i++) { const a = sp[i - 1] - sp[i - 2], b2 = sp[i] - sp[i - 1]; if (Math.abs(a) > 0.45 && Math.abs(b2) > 0.45 && Math.sign(a) !== Math.sign(b2)) jumps++; }
      const late = th.slice(Math.floor(th.length / 3)); return { spMax: +Math.max(...sp).toFixed(2), jumps, n: sp.length, thMax: +Math.max(...late).toFixed(2) }; }, ms);
    rec("Frames every " + ms + " ms: the mouth moves while he speaks, with no open-shut-open flashes (≤ 2 big reversals; v395: 12–26)", r.spMax > 0.3 && r.jumps <= 2 /* v395 had 12–26 */, JSON.stringify(r));
    rec("Frames every " + ms + " ms, thinking: the mouth stays closed (no flashing)", r.thMax < 0.15, JSON.stringify(r));
  }
  // captions: the label names whoever's words are on screen
  const cap = await p.evaluate(async () => { const sleep = (t) => new Promise((r) => setTimeout(r, t)); const y = document.getElementById("vc-you"), k = document.getElementById("vc-spk"), pr = document.getElementById("vc-pro"), box = document.getElementById("vc-cap");
    y.textContent = "Hola mi nombre es Tima"; pr.innerHTML = '<span data-w="0" class="fut">¡Mucho </span><span data-w="1" class="fut">gusto!</span>'; const root = document.getElementById("vcall"); root.dataset.state = "speaking";
    window.__vc.st.st = "speaking"; window.__vc.spk(); await sleep(50); const before = { lab: k.textContent, youShown: getComputedStyle(y).display !== "none" };
    pr.querySelector("span").classList.remove("fut"); pr.querySelector("span").classList.add("said"); window.__vc.spk(); await sleep(50);
    const after = { lab: k.textContent, youShown: getComputedStyle(y).display !== "none" }; return { before, after }; });
  rec("Captions: «TÚ» stays over the learner's words until Profe's first word shows, then «PROFE» and the learner's line steps aside", /T[ÚU]/.test(cap.before.lab) && cap.before.youShown && /PROFE/.test(cap.after.lab) && !cap.after.youShown, JSON.stringify(cap));
  const nm = await p.evaluate(() => ["estoy yo soy yo soy timer", "Hola profe estimar soy timer", "yo soy de Panamá", "estoy cansado"].map((t) => window.__vcNameFrom(t)));
  rec("Names: «estoy yo soy yo soy timer» (an answer started again) still gives the name; «yo soy de Panamá», «estoy cansado» don't", nm[0] && nm[1] && !nm[2] && !nm[3], JSON.stringify(nm));
  rec("No page errors", er.length === 0, er.join(" | "));
  await b.close(); const ok = R.filter(Boolean).length; console.log(ok + "/" + R.length); process.exit(ok === R.length ? 0 : 1);
})();
