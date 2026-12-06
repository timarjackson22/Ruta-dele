// v344 (S24: «a better display with a bit more detail about what is covered under each level; the water effect is too
// aggressive on this tab and the sub-tab — tone it down»).
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const go = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(1200); };
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1200); await go("#curso");
  const c = await p.evaluate(() => [...document.querySelectorAll(".lvc")].map((a) => ({ href: a.getAttribute("href"), can: (a.querySelector(".lvc-can") || {}).textContent || "", tops: a.querySelectorAll(".lvc-tops li").length,
    gr: !!a.querySelector(".lvc-gr"), meta: a.querySelector(".lvc-t small").textContent, pct: a.querySelector(".lvc-p").textContent })));
  const units = await p.evaluate(() => COURSE.map((l) => l.units.length));
  rec("six level cards, each linking to its level", c.length === 6 && c.map((x) => x.href).join() === "#a1,#a2,#b1,#b2,#c1,#c2", JSON.stringify(c.map((x) => x.href)));
  rec("each card says what you will be able to do (in English) and lists one topic per unit", c.every((x, i) => x.can.length > 60 && /\b(you|and)\b/i.test(x.can) && x.tops === units[i]), JSON.stringify(c.map((x) => [x.tops, x.can.slice(0, 30)])));
  rec("each card shows its grammar, units · hours · DELE exam and progress", c.every((x) => x.gr && /units · .* h · DELE/.test(x.meta) && /%/.test(x.pct)), JSON.stringify(c.map((x) => x.meta)));
  const fit = await p.evaluate(() => [...document.querySelectorAll(".lvc")].every((a) => a.scrollWidth <= a.clientWidth + 1) && document.documentElement.scrollWidth <= innerWidth + 1);
  rec("nothing runs off the side on a phone", fit, "");
  const bg = async () => p.evaluate(() => { const i = document.querySelector("#liquid-bg i"); const cs = i ? getComputedStyle(i) : null; return { calm: document.body.classList.contains("calm-hub"), op: cs ? +cs.opacity : null, dur: cs ? cs.animationDuration : "" }; });
  const h1 = await bg(); await go("#a1"); const h2 = await bg(); await go("#a1-vocab"); const h3 = await bg(); await go("#inicio"); const h4 = await bg();
  rec("Lessons and its level pages use a calmer water effect (fainter, slower); Home keeps its own", h1.calm && h2.calm && h3.calm && !h4.calm && h1.op < 0.5 && h4.op > h1.op && parseFloat(h1.dur) >= 60, JSON.stringify([h1, h2, h3, h4]));
  await go("#a1"); const rip = await p.evaluate(async () => { const a = document.querySelector(".ulist > li > a"); a.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 50, clientY: 50 })); await new Promise((r) => setTimeout(r, 60)); return { rip: !!a.querySelector(".lq-rip"), jelly: !!document.querySelector(".lq-jelly") }; });
  rec("tapping a unit on a level page: no ripple rings or jelly icons", !rip.rip && !rip.jelly, JSON.stringify(rip));
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
