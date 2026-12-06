// v339 (S24: «the audio sounds the same normal and slowed down»): utter() floored every rate at 0.75, so the 🐢 button's 0.6 became 0.75
// against a normal 0.85. Now drill audio is natural speed (DR_NORM 1) and the 🐢 is clearly slower (DR_SLOW 0.55), in Check yourself and Quick drill.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript(() => { window.__rates = []; const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__rates.push([u.text, u.rate]); try { sp(u); } catch (e) {} }; });
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const R = []; const near = (a, b) => Math.abs(a - b) < 0.01; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const u = await p.evaluate(() => ({ slow: window.DR_SLOW, norm: window.DR_NORM }));
  rec("drill speeds: normal 1.0, slow 0.55", u.slow === 0.55 && u.norm === 1, JSON.stringify(u));
  const ck = await p.evaluate(async () => { location.hash = "#drill"; await new Promise((z) => setTimeout(z, 300)); window.__rates = [];
    window.__sk.embed({ type: "dict", s: ["Tu libro está aquí.", "Your book is here."], lvl: "a1", src: "a1-u2" }, { done: () => {}, head: () => "" }); await new Promise((z) => setTimeout(z, 600));
    const auto = window.__rates.slice(); window.__rates = [];
    const btn = (s) => [...document.querySelectorAll("[data-act='sk-play']")].find((x) => !!x.dataset.slow === s);
    btn(false).click(); btn(true).click(); return { auto, clicks: window.__rates.slice() }; });
  rec("Check yourself: plays at 1.0, auto-play too", ck.clicks[0] && ck.clicks[0][1] === 1 && ck.auto.every((x) => x[1] === 1), JSON.stringify(ck));
  rec("Check yourself: 🐢 plays at 0.55", ck.clicks[1] && near(ck.clicks[1][1], 0.55), JSON.stringify(ck));
  const qd = await p.evaluate(async () => { window.__rates = []; const h = document.createElement("div"); h.innerHTML = '<button data-act="dr-play" data-t="Hola, ¿qué tal?"></button><button data-act="dr-play" data-slow="1" data-t="Hola, ¿qué tal?"></button>';
    const app = document.getElementById("app"); location.hash = "#drill"; await new Promise((z) => setTimeout(z, 500)); app.appendChild(h); h.children[0].click(); h.children[1].click(); return window.__rates.filter((x) => /qué tal/.test(x[0])); });
  rec("Quick drill: normal 1.0, 🐢 0.55", qd.length === 2 && near(qd[0][1], 1) && near(qd[1][1], 0.55), JSON.stringify(qd));
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
