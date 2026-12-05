// v320 (S24 screenshot): read aloud on A1 unit 1 «Punctuation and written signs» — the row being read never goes under the player.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  await p.addInitScript(() => { const Q = []; let cur = null, tm = null;
    const fire = (u, t) => { try { u.dispatchEvent(new Event(t)); } catch (x) {} const h = u["on" + t]; if (h) h.call(u, { utterance: u, charIndex: 0 }); };
    const run = () => { if (cur || !Q.length) return; cur = Q.shift(); const u = cur; fire(u, "start"); tm = setTimeout(() => { cur = null; fire(u, "end"); run(); }, 300 + u.text.length * 45); };
    Object.defineProperty(speechSynthesis, "speaking", { get: () => !!cur || Q.length > 0 });
    speechSynthesis.speak = (u) => { Q.push(u); setTimeout(run, 0); }; speechSynthesis.cancel = () => { const c = cur; Q.length = 0; cur = null; clearTimeout(tm); if (c) fire(c, "end"); }; });
  await p.goto("http://localhost:8766/#a1-u1"); await p.waitForTimeout(2500);
  await p.evaluate(() => { document.body.classList.remove("paged"); const h = [...document.querySelectorAll("h3, h4, .gb-t, .ghead, b, strong")].find((x) => /Punctuation and written signs/.test(x.textContent)); h.scrollIntoView({ block: "start" }); scrollBy(0, -80); });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-act="ra-start"]').click());
  let worst = -999, n = 0, bad = [];
  for (let i = 0; i < 70; i++) { await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const el = document.querySelector(".ra-now"), pl = document.getElementById("ra-player"); if (!el || !pl) return null; const a = el.getBoundingClientRect(), q = pl.getBoundingClientRect(); return { b: Math.round(a.bottom), t: Math.round(a.top), h: Math.round(a.height), pt: Math.round(q.top), txt: el.innerText.slice(0, 30) }; });
    if (!r) continue; n++; const over = Math.min(r.b, r.t + 60) - r.pt; if (over > worst) worst = over; if (over > 0) bad.push(r); }
  const ok = n > 20 && worst <= 0; console.log((ok ? "PASS" : "FAIL") + " read aloud keeps the part being read above the player (" + n + " samples, worst " + worst + " px)" + (ok ? "" : " " + JSON.stringify(bad.slice(0, 3)))); console.log(ok ? "ALL 1 PASS" : "1 FAILED of 1");
  await b.close(); process.exit(ok ? 0 : 1); })();
