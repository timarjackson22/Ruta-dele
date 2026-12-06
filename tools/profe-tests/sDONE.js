// v351 (S24: «exercises / practices done should clearly indicate so — exams, in-lesson practices and exercises, mock exams»):
// ONE «done» mark (a green check pill, .done-tag) on every list of practice: lesson Check yourself cards, the chapter challenge,
// Mastery exercises, full exams (each exam, each paper, the level list), mock tests (level tab, Lessons route chip, overview),
// writing tasks, Profe's role-plays and DELE oral tasks. Not done → no mark.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const go = async (h, ms) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(ms || 1200); };
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(1500);
  // before: nothing done
  await go("#a1-u1"); const b0 = await p.evaluate(() => document.querySelectorAll(".done-tag:not(.part)").length);
  await go("#a1-examenes"); const b1 = await p.evaluate(() => document.querySelectorAll(".done-tag").length);
  rec("Nothing done yet → no done marks (lesson, exams)", b0 === 0 && b1 === 0, JSON.stringify([b0, b1]));
  // seed: a Check yourself card, the chapter challenge, Mastery, an exam's four papers, writing, role-play, oral, the A1 mock
  await p.evaluate(() => { const S = __store(); S.sk = S.sk || {}; S.sk["a1-u1|0"] = { last: 8, n: 10 }; S.sk["a1-u1|review"] = { last: 15, n: 20 };
    S.ex = S.ex || {}; const k = Object.keys(S.ex)[0]; S.ex["a1-1"] = { lectura: { sc: 20 }, auditiva: { sc: 18 }, escritura: { sc: 17 }, oral: { sc: 19 } };
    S.wa = S.wa || {}; S.rpd = { [VOICE.roleplays.find((r) => r.lvl === "a1").id]: Date.now() }; S.spd = { "sp-a1-01": 21 };
    const L = COURSE.find((c) => c.id === "a1"); S.mka = { a1: {} }; L.mock.forEach((q, i) => (S.mka.a1[i] = q[2])); S.mk = { a1: {} }; __mk.data().a1.forEach((it, i) => { S.mk.a1[i] = it.q ? { a: Object.fromEntries(it.q.map((q, j) => [j, q[2]])), k: it.k } : { s: 20, of: 25, k: it.k, txt: it.model }; });
    __saveS(); });
  // mastery: finish via its own data when the unit page is open
  await go("#a1-u1");
  const U = await p.evaluate(() => { const card = document.querySelector(".sk-card.is-done"), chal = document.querySelector(".sk-chal-k .done-tag"); return { card: card ? card.querySelector(".done-tag").textContent : "", chal: chal ? chal.textContent : "", other: document.querySelectorAll(".sk-card:not(.is-done)").length }; });
  rec("Lesson: a done Check yourself card shows «✓ Done · 8/10» (and a green edge); the others stay plain; the chapter challenge shows «Done · 15 / 20»", /Done · 8\/10/.test(U.card) && U.other > 0 && /Done · 15 \/ 20/.test(U.chal), JSON.stringify(U));
  await go("#a1-examenes"); const E = await p.evaluate(() => { const a = document.querySelector('.exlist a[href="#a1-examen-1"]'), b2 = document.querySelector('.exlist a[href="#a1-examen-2"]'); return { tag: (a.querySelector(".done-tag") || {}).textContent, cls: a.className, n: a.querySelector(".exn").textContent, other: !!b2.querySelector(".done-tag") }; });
  rec("Full exams: a finished exam shows ✓, «Done · 74/100 · Apto» and a green edge; an untouched one has no mark", /Done · \d+\/100 · Apto/.test(E.tag || "") && /is-done/.test(E.cls) && E.n === "✓" && !E.other, JSON.stringify(E));
  await go("#a1-examen-1"); const P = await p.evaluate(() => [...document.querySelectorAll(".expaper")].map((x) => (x.querySelector(".done-tag") || {}).textContent || ""));
  rec("Each paper of a done exam says «Done · n/25»", P.length === 4 && P.every((x) => /^Done · \d+\/25$/.test(x)), JSON.stringify(P));
  await go("#examenes"); const AL = await p.evaluate(() => (document.querySelector('.exlist a[href="#a1-examenes"] .done-tag') || {}).textContent || "");
  rec("The levels list counts done exams («1 of 15 done»)", /^1 of 15 done$/.test(AL), AL);
  await go("#a1-mock"); const M = await p.evaluate(() => ({ head: (document.querySelector(".mkp-in .shead .done-tag") || {}).textContent, tab: [...document.querySelectorAll("a")].filter((a) => a.getAttribute("href") === "#a1-mock").map((a) => a.textContent).join("|") }));
  rec("Mock test: the overview says «Done» and the level tab reads «Mock test ✓»", M.head === "Done" && /Mock test ✓/.test(M.tab), JSON.stringify(M));
  await go("#curso"); const RC = await p.evaluate(() => [...document.querySelectorAll('#rm-a1 .rm-chip')].map((a) => a.textContent).join("|"));
  rec("Lessons route: the A1 «Mock test ✓» chip", /Mock test ✓/.test(RC), RC);
  // Profe lists
  await go("#inicio"); await p.evaluate(() => { document.body.classList.add("tabs-peek"); document.querySelector('[data-act="t-open"]').click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-lvl"][data-v="a1"]').click()); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-type"][data-v="rp"]').click()); await p.waitForTimeout(300);
  const RP = await p.evaluate(() => ({ done: document.querySelectorAll("#tutor .prc.is-done .done-tag").length, all: document.querySelectorAll('#tutor [data-act="pr-rp"]').length }));
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-type"][data-v=""]').click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#tutor [data-act="pr-type"][data-v="sp"]').click()); await p.waitForTimeout(300);
  const SP = await p.evaluate(() => [...document.querySelectorAll("#tutor .done-tag")].map((x) => x.textContent));
  rec("Profe: the role-play done is marked «Done» (only that one); the oral task done says «Done · 21/25»", RP.done === 1 && RP.all > 10 && SP.length === 1 && SP[0] === "Done · 21/25", JSON.stringify({ RP, SP }));
  // writing
  await p.evaluate(() => document.body.classList.remove("tutor-open")); await go("#escritura"); await p.evaluate(() => { const b = document.querySelector('[data-act="w-lvl"][data-v="a1"]'); b && b.click(); }); await p.waitForTimeout(400);
  await p.evaluate(() => { const S = __store(), id = document.querySelector(".wcard").getAttribute("href").replace("#escritura-", ""); S.wa = S.wa || {}; S.wa[id] = [{ sc: 18, mode: "practice" }]; __saveS(); window.__wid = id; });
  await go("#inicio", 400); await go("#escritura"); await p.evaluate(() => { const b = document.querySelector('[data-act="w-lvl"][data-v="a1"]'); b && b.click(); }); await p.waitForTimeout(400);
  const WR = await p.evaluate(() => ({ tag: (document.querySelector('.wcard[href="#escritura-' + window.__wid + '"] .done-tag') || {}).textContent, n: document.querySelectorAll(".wcard .done-tag").length }));
  rec("Writing: the task done says «Done · best 18/25»; the others have no mark", WR.tag === "Done · best 18/25" && WR.n === 1, JSON.stringify(WR));
  rec("No page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
