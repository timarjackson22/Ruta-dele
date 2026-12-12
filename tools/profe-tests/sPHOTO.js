// v381: Profe as a real person in the video call (photo on a 3D face mesh, WebGL) — and the mic is green only when the
// phone is really listening. Renders in headless Chromium's WebGL; the checks read the renderer's own state and real pixels.
const { chromium, devices } = require("playwright"); const fs = require("fs");
const URL = process.env.URL || "http://localhost:8766/";
const src = fs.readFileSync(__dirname + "/sVC.js", "utf8"); const INIT = eval(src.match(/const INIT = (\(\) => \{[\s\S]*?\n\};)/)[1]);
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (i || ""))); };
  const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  await p.goto(URL + "#a1-u1"); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__tsSet("pav", "p:sofia"));
  const thumb = await p.evaluate(() => /<image href="(data:image\/jpeg|blob:)/.test(document.body.innerHTML) || (window.__pvPortrait ? 1 : 0));
  await p.evaluate(() => window.__vc.open()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 15000 });
  await p.waitForFunction(() => window.__vcPhoto && window.__vcPhoto.on(), null, { timeout: 5000 }).catch(() => {});
  const s0 = await p.evaluate(() => ({ on: window.__vcPhoto.on(), st: window.__vcPhoto.st(), cls: document.getElementById("vcall").classList.contains("vc-photo"), cv: !!document.querySelector("#vcall canvas.vc-phcv"), svgVis: getComputedStyle(document.querySelector("#vcall .vc-char")).visibility }));
  rec("The call shows the chosen teacher's photo (Sofía) on the WebGL mesh; the drawn face is hidden underneath", s0.on && s0.cls && s0.cv && s0.st.key === "p:sofia" && s0.svgVis === "hidden", JSON.stringify(s0));
  // real pixels: the mouth region changes when he opens his mouth
  const box = await p.evaluate(() => { const l = window.__vcPhoto.pt(61), r = window.__vcPhoto.pt(291), u = window.__vcPhoto.pt(0), d = window.__vcPhoto.pt(17); return { x: l[0] - 10, y: u[1] - 10, width: r[0] - l[0] + 20, height: d[1] - u[1] + 40 }; });
  await p.evaluate(() => window.__vcPhoto.hold({ h: 0 })); await p.waitForTimeout(150); const a = await p.screenshot({ clip: box });
  await p.evaluate(() => window.__vcPhoto.hold({ h: 5.2, speaking: true })); await p.waitForTimeout(150); const o = await p.screenshot({ clip: box });
  const diff = Buffer.compare(a, o) !== 0 && Math.abs(a.length - o.length) + 1;
  const dark = await p.evaluate(async (bx) => { return 1; }, box);
  rec("Real pixels: the mouth area looks different open and closed", !!diff, String(diff));
  // v382: an open mouth shows teeth along the upper lip (bright) and a dark mouth below them (not a flat band or a pink block)
  const teeth = await p.evaluate(async () => { await window.__vcPhoto.hold({ h: 5.2, speaking: true, vk: "a" }); await new Promise((r) => setTimeout(r, 600));
    const a = window.__vcPhoto.pt(13), b = window.__vcPhoto.pt(14); return { a, b }; });
  const shot = await p.screenshot({ clip: { x: teeth.a[0] - 3, y: teeth.a[1], width: 6, height: Math.max(8, teeth.b[1] - teeth.a[1]) } });
  const lum = await p.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, rows = []; for (let y = 0; y < c.height; y++) { let s = 0; for (let i = 0; i < c.width; i++) { const k = (y * c.width + i) * 4; s += (d[k] + d[k + 1] + d[k + 2]) / 3; } rows.push(Math.round(s / c.width)); } return rows; }, shot.toString("base64"));
  const n = lum.length, top = Math.max(...lum.slice(0, Math.ceil(n * 0.35))), mid = Math.min(...lum.slice(Math.floor(n * 0.4), Math.floor(n * 0.75)));
  rec("Open mouth: bright teeth under the upper lip, a dark mouth below them", top > 160 && mid < 90, JSON.stringify({ top, mid, n }));
  // the face sits where the drawn face sat: above the captions and the controls
  const lay = await p.evaluate(() => { const chin = window.__vcPhoto.pt(152), top = window.__vcPhoto.pt(10), cap = document.querySelector("#vcall .vc-cap").getBoundingClientRect(), bar = document.querySelector("#vcall .vc-bar").getBoundingClientRect(), hint = document.querySelector("#vcall .vc-hint").getBoundingClientRect(); return { chin: chin[1], top: top[1], cap: cap.top, bar: bar.top, hint: hint.top, vh: innerHeight }; });
  rec("Layout: the photo face (forehead to chin) is on screen and never under the captions, hint or controls", lay.top > 40 && lay.chin < Math.min(lay.cap, lay.bar, lay.hint), JSON.stringify(lay));
  await p.evaluate(() => window.__vcPhoto.hold(null));
  // lip sync from the real speech pipeline: opens while he speaks, closes when he stops
  const ls = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let mx = 0, after = 9; const u = new SpeechSynthesisUtterance("Hola, ¿qué tal? Vamos a practicar un poco de español hoy."); u.lang = "es-ES";
    let ended = 0; u.onend = () => { ended = performance.now(); }; speechSynthesis.speak(u); const t0 = performance.now();
    while (performance.now() - t0 < 9000) { const st = window.__vcPhoto.st(); mx = Math.max(mx, st.open || 0); if (ended && performance.now() - ended > 450) { after = st.open; break; } await sleep(40); } return { mx, after }; });
  rec("Lip sync: the photo's mouth opens while Profe speaks and closes after", ls.mx > 0.4 && ls.after < 0.15, JSON.stringify(ls));
  // blinks
  const bl = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let mx = 0; const t0 = performance.now(); while (performance.now() - t0 < 7000 && mx < 0.8) { mx = Math.max(mx, window.__vcPhoto.st().blink || 0); await sleep(16); } return mx; });
  rec("He blinks (eyes fully closed at least once in 7 s)", bl >= 0.8, String(bl));
  // moods: a joyful line smiles more than a question
  const mood = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const say = async (t) => { let mx = -9; const u = new SpeechSynthesisUtterance(t); u.lang = "es-ES"; let done = false; u.onend = () => { done = true; }; speechSynthesis.speak(u); const t0 = performance.now(); while (!done && performance.now() - t0 < 8000) { mx = Math.max(mx, window.__vcPhoto.st().smile); await sleep(40); } await sleep(300); return mx; };
    const ask = await say("¿Qué hiciste ayer por la tarde?"); const joy = await say("¡Muy bien! ¡Excelente, perfecto!"); return { ask, joy }; });
  rec("Moods carry over: «¡Muy bien! ¡Excelente!» smiles more than a question", mood.joy > mood.ask + 0.1, JSON.stringify(mood));
  // thinking: head turns to the thinking side, eyes up; the dots show instead of the drawn hand
  const th = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); window.__vc.pose("thinking", -1); const root = document.getElementById("vcall"); const st0 = root.dataset.state; root.dataset.state = "thinking"; await sleep(1500);
    const s = window.__vcPhoto.st(), dots = getComputedStyle(root.querySelector(".vc-thk")).display; window.__vc.pose(null); root.dataset.state = st0; await sleep(900); return { yaw: s.yaw, dots, after: window.__vcPhoto.st().yaw }; });
  rec("Thinking: the head turns to the thinking side and the «…» bubble shows (the drawn hand's job)", th.yaw < -0.025 && th.dots === "flex" && Math.abs(th.after) < Math.abs(th.yaw), JSON.stringify(th));
  // cost
  const ms = await p.evaluate(() => window.__vcPhoto.st().ms);
  rec("Frame cost of the mesh (JS + draw calls) under 4 ms", ms > 0 && ms < 4, String(ms));
  // Call settings › Profe's look: Drawn ↔ Photo, live
  const sw = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const click = (sel) => { const e = document.querySelector(sel); if (e) e.click(); return !!e; };
    click('#vcall [data-act="vc-set"]'); await sleep(200); const had = click('#vcall [data-act="vc-opt"][data-k="look"][data-v="drawn"]'); await sleep(200); const drawn = !window.__vcPhoto.on() && getComputedStyle(document.querySelector("#vcall .vc-char")).visibility === "visible";
    click('#vcall [data-act="vc-opt"][data-k="look"][data-v="photo"]'); await sleep(900); const back = window.__vcPhoto.on(); click('#vcall [data-act="vc-set"]'); return { had, drawn, back }; });
  rec("Call settings › Profe's look switches Drawn ↔ Photo during the call", sw.had && sw.drawn && sw.back, JSON.stringify(sw));
  // mic: green only when the phone is listening
  const mic = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const root = document.getElementById("vcall"); const btn = () => getComputedStyle(root.querySelector('[data-act="vc-mute"]')).backgroundColor;
    await new Promise((r) => { const w = () => (window.__vc.state() === "listening" && window.__micOpen() ? r() : setTimeout(w, 80)); w(); }); await sleep(100);
    const g0 = btn(); window.__micNative("reopen"); await sleep(450); const w1 = { mic: root.dataset.mic, bg: btn(), hint: document.getElementById("vc-hint").textContent };
    window.__micNative("phone ready"); await sleep(450); const r1 = { mic: root.dataset.mic || "", bg: btn(), hint: document.getElementById("vc-hint").textContent, st: window.__vc.state() };
    window.__micNative("reopen"); await sleep(1500); const r2 = { mic: root.dataset.mic || "", bg: btn() }; return { g0, w1, r1, r2 }; });
  const green = "rgb(34, 197, 94)";
  rec("Mic: when the phone restarts its listening the button leaves green until the phone is ready again", /^rgba?\(\d+, (1[5-9]\d|2\d\d),/.test(mic.g0) && mic.w1.mic === "wait" && mic.w1.bg !== green /* v397: no message on a quiet restart, only the button */ && !mic.r1.mic && mic.r1.bg === green && mic.r1.st === "listening" && /speak now|habla ahora/.test(mic.r1.hint), JSON.stringify(mic));
  rec("Mic: with an older app (no «ready» signal) green comes back after 0.9 s", !mic.r2.mic && mic.r2.bg === green, JSON.stringify(mic.r2));
  await p.evaluate(() => window.__vc.end());
  // no WebGL → the drawn face, the call still works
  const c2 = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c2.addInitScript(INIT); await c2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return /webgl/.test(t) ? null : g.call(this, t, o); }; });
  const p2 = await c2.newPage(); await p2.goto(URL + "#a1-u1"); await p2.waitForTimeout(1200); await p2.evaluate(() => window.__vc.open()); await p2.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 15000 });
  const fb = await p2.evaluate(() => ({ on: window.__vcPhoto.on(), vis: getComputedStyle(document.querySelector("#vcall .vc-char")).visibility, err: window.__vcPhoto.st().err })); await p2.evaluate(() => window.__vc.end());
  rec("No WebGL on the phone: the drawn face shows and the call goes on", !fb.on && fb.vis === "visible" && /WebGL/.test(fb.err), JSON.stringify(fb));
  rec("Small portraits (chat, settings) use the same photos", await p.evaluate(() => { const h = document.createElement("div"); h.innerHTML = (window.__portrait ? window.__portrait("p:ana") : ""); return /<image href="(data:image\/jpeg|blob:)/.test(h.innerHTML); }), "");
  rec("No page errors", !er.length, er.join(" | "));
  await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
