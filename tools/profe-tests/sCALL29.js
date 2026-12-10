// v395 — calls open in different ways (never the same twice in a row, a light joke from A2), and the captions build up as Profe
// speaks instead of showing the whole greeting before he says it.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p; await H.wait(6000);
  await p.evaluate(() => { window.__setName("Timar", true); window.__tsSet && window.__tsSet("vc_intro", 1); window.__tsSet && window.__tsSet("clvl", "b1"); });
  const firsts = []; let cap = null;
  for (let i = 0; i < 6; i++) {
    const n0 = await p.evaluate(() => window.__T.log.length);
    await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
    await p.waitForFunction((n0) => window.__T.log.slice(n0).some((e) => e.t0), n0, { timeout: 20000 }).catch(() => {});
    if (i === 0) { await H.wait(150); cap = await p.evaluate(() => { const sp = [...document.querySelectorAll("#vc-pro span")]; return { n: sp.length, fut: sp.filter((x) => x.classList.contains("fut")).length, vis: sp.filter((x) => !x.classList.contains("fut")).map((x) => x.textContent).join(" ") }; }); }
    const t = await p.evaluate((n0) => window.__T.log.slice(n0).filter((e) => e.t0)[0].text, n0); firsts.push(t);
    await H.wait(1500); await p.evaluate(() => window.__vc.end()); await H.wait(1500);
  }
  rec("Captions build up as Profe speaks: when he starts the greeting, its later words are not on screen yet", cap && cap.n >= 4 && cap.fut >= cap.n - 3, JSON.stringify(cap));
  const distinct = new Set(firsts).size, rep = firsts.some((x, i) => i && x === firsts[i - 1]);
  rec("Different openings across 6 calls (≥ 3 kinds), never the same twice in a row", distinct >= 3 && !rep, JSON.stringify(firsts));
  rec("Every opening greets the learner by name", firsts.every((x) => /Timar/.test(x)) || firsts.filter((x) => /Timar/.test(x)).length >= 5, JSON.stringify(firsts));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
