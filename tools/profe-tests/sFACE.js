// v446: the face shown for Profe always fits the voice heard (man's voice → man's face, woman's voice → woman's face):
// button, panel, coach and call; whichever of the two the learner chooses, the other follows.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:" + (process.env.PORT || 8766) + "/";
const INIT = ([names, ts]) => {
  const V = (n) => ({ name: n, lang: /^en-au/.test(n) ? "en-AU" : /^en/.test(n) ? "en-US" : /^es-es/.test(n) ? "es-ES" : "es-US", voiceURI: n, localService: false, default: false });
  window.__setV = (a) => { window.__voices = a.map(V); ss.onvoiceschanged && ss.onvoiceschanged(); }; window.__voices = names.map(V); window.__said = [];
  const ss = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => window.__voices.slice(), cancel() {}, pause() {}, resume() {},
    speak(u) { window.__said.push({ t: u.text, v: u.voice && u.voice.name }); setTimeout(() => u.onstart && u.onstart({}), 5); setTimeout(() => u.onend && u.onend({}), 60); } };
  Object.defineProperty(window, "speechSynthesis", { value: ss }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.voice = null; } };
  if (ts && !localStorage.getItem("ruta-dele-tutor-v1")) localStorage.setItem("ruta-dele-tutor-v1", JSON.stringify(ts));
};
const ALL = ["es-us-x-esc-network", "es-us-x-esd-network", "en-us-x-sfg-network", "en-us-x-iom-network"], F = ["es-us-x-esc-network", "en-us-x-sfg-network", "en-us-x-iom-network"], M = ["es-us-x-esd-network", "en-us-x-sfg-network", "en-us-x-iom-network"];
(async () => {
  const b = await chromium.launch(), R = [], er = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + JSON.stringify(i))); };
  const open = async (names, ts) => { const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT, [names, ts]); const p = await c.newPage(); p.on("pageerror", (e) => er.push(e.message)); await p.goto(URL + "#inicio"); await p.waitForTimeout(1300); return p; };
  // what is shown and what is really said, by Profe's own speaking functions
  const st = (p) => p.evaluate(async () => { window.__said = []; window.__pvSayOK = 1; window.__speakMixed([["Hola, ¿qué tal?", true], ["How are you today?", false]]); await new Promise((r) => setTimeout(r, 900)); window.__pvSayOK = 0;
    const g = window.__said.map((x) => window.__vGender({ name: x.v })), m = window.__pvVoiceMatch(), im = document.querySelector("#tutor-fab image"), th = im && Object.keys(window.PV_PHOTO).length ? im.getAttribute("href") : null; return { g, face: m.face, fg: m.faceG, n: window.__said.length, names: window.__said.map((x) => x.v), fab: !!th }; });
  const good = (r, g) => r.n >= 2 && r.fg === g && r.g.every((x) => x === g);
  for (const [k, g] of [["p:ana", "f"], ["p:luis", "m"], ["p:sofia", "f"], ["p:diego", "m"], ["p:carmen", "f"], ["p:mateo", "m"]]) { const p = await open(ALL, { pav: k }); const r = await st(p); rec(k + " right after opening the app: that face, and both languages in a " + (g === "f" ? "woman's" : "man's") + " voice", good(r, g) && r.face === k, r); await p.context().close(); }
  { const p = await open(ALL, { pav: "p:luis", pvEs: "es-us-x-esc-network" }); const r = await st(p); rec("An old woman's-voice pick with Luis's picture no longer speaks for Luis", good(r, "m"), r);
    await p.evaluate(() => window.__pvPick("es", "es-us-x-esc-network")); let q = await st(p); rec("Picking a woman's Spanish voice changes the face to a woman's, English too", good(q, "f") && q.face === "p:ana", q);
    await p.evaluate(() => window.__pvPick("en", "en-us-x-iom-network")); q = await st(p); rec("Picking a man's English voice changes the face and the Spanish voice", good(q, "m") && q.face === "p:luis", q);
    await p.evaluate(() => window.__pvPickLook("p:carmen")); q = await st(p); rec("Picking Carmen's picture changes both voices to a woman's", good(q, "f") && q.face === "p:carmen", q);
    await p.reload(); await p.waitForTimeout(1300); q = await st(p); rec("Still matched after a restart", good(q, "f") && q.face === "p:carmen", q); await p.context().close(); }
  { const p = await open(F, { pav: "p:luis" }); let r = await st(p); rec("Phone with only women's Spanish voices, Luis chosen: a woman's face, one person in both languages", good(r, "f") && r.face === "p:ana", r);
    await p.evaluate((a) => window.__setV(a), ALL); r = await st(p); rec("A man's voice is installed later: Luis comes back", good(r, "m") && r.face === "p:luis", r); await p.context().close(); }
  { const p = await open(M, { pav: "p:sofia" }); const r = await st(p); rec("Phone with only men's Spanish voices, Sofía chosen: a man's face", good(r, "m") && r.face === "p:diego", r); await p.context().close(); }
  { const p = await open(["es-us-x-esd-network", "en-us-x-sfg-network", "en-au-x-aub-network"], { pav: "p:luis" }); const r = await st(p); rec("English: Profe's gender comes before the country", good(r, "m"), r); await p.context().close(); }
  { const p = await open(F, {}); const r = await p.evaluate(() => window.__pvFaceKey()); rec("No picture chosen, woman's voice: the call and the coach show a woman", r === "p:ana", r); await p.context().close(); }
  { const p = await open(["voz-rara", "en-us-x-sfg-network"], { pav: "p:luis" }); await p.evaluate(() => window.__pvTell("voz-rara", "f")); const r = await st(p); rec("A voice the phone doesn't describe: the learner says it's a woman's → a woman's face", r.face === "p:ana" && r.fg === "f", r); await p.context().close(); }
  { const p = await open(ALL, { pav: "p:luis" }); await p.evaluate(() => { window.__vcOpen ? window.__vcOpen() : document.querySelector('[data-act="t-open"]').click(); }); await p.waitForTimeout(700);
    if (!(await p.evaluate(() => !!window.__vcOn))) { await p.evaluate(() => { const x = document.querySelector('[data-act="vc-open"]'); x && x.click(); }); await p.waitForTimeout(1500); }
    const look = () => p.evaluate(() => ({ on: !!window.__vcOn, st: (document.getElementById("vc-st") || {}).textContent, spk: (document.getElementById("vcall") || {}).textContent.match(/ANA|LUIS/g), ph: window.__vcPhoto.st().key, svg: !!document.querySelector("#vcall .vc-face-shape") }));
    const a = await look(); await p.evaluate((x) => window.__setV(x), F); await p.waitForTimeout(1200); const c = await look();
    rec("In a call the man's voice disappears from the phone: the face on screen becomes a woman's", a.on && a.ph === "p:luis" && c.on && c.ph === "p:ana" && c.svg, { a, c }); await p.context().close(); }
  { const p = await open(ALL, { pav: "p:luis" }); await p.evaluate(() => document.querySelector('[data-act="t-open"]').click()); await p.waitForTimeout(500); await p.evaluate(() => { const x = document.querySelector('#tutor [data-act="t-tab"][data-v="settings"], #tutor [data-act="t-set"], #tutor [aria-label*="ettings"]'); x && x.click(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(async () => { const s = document.getElementById("pv-es"); if (!s) return "no select"; s.value = "es-us-x-esc-network"; s.dispatchEvent(new Event("change", { bubbles: true })); await new Promise((r) => setTimeout(r, 300)); const on = document.querySelector('#tutor [data-act="pv-av"][aria-pressed="true"]'); return on && on.dataset.v; });
    rec("In Settings, choosing a woman's voice selects Ana's picture on screen", r === "p:ana", r); await p.context().close(); }
  rec("No page errors", !er.length, er); await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
