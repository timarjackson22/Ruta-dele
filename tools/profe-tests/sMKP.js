// v350 — the mock test as one question per page: Profe's review on the results page (what went well, what to focus on, tips,
// verdict on the DELE pass rule, spoken), and typing: the keyboard hides the Back/Next bar and the answer box sits just above it.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ hash: "#inicio", noOpen: true }); const p = H.p;
  await p.evaluate(() => { localStorage.clear(); window.__noWin = 1; }); await p.reload(); await H.wait(1300); await p.evaluate(() => window.__gradeReady()); await p.evaluate(() => { location.hash = "#b1-mock"; }); await H.wait(1300);
  // a strong run: every answer right, every model answer
  await p.evaluate(() => { const L = COURSE.find((c) => c.id === "b1"), D = __mk.data().b1, P = __mp.pages("b1");
    P.forEach((x, k) => { __mp.go(k); if (x.t === "k") document.querySelector('[data-act="mp-k"][data-o="' + L.mock[x.qi][2] + '"]').click();
      else if (x.t === "q") document.querySelector('[data-act="mk-opt"][data-i="' + x.i + '"][data-q="' + x.qi + '"][data-o="' + D[x.i].q[x.qi][2] + '"]').click();
      else __mk.check("b1", x.i, D[x.i].model); }); });
  await H.tts(); await p.evaluate(() => __mp.go(__mp.st().n)); for (let w = 0; w < 60; w++) { await H.wait(500); if (await p.evaluate(() => (window.__mkSpoke() || []).some((x) => /^Tip:/.test(x)))) break; } await H.wait(2500);
  const A = await p.evaluate(() => { const r = document.querySelector(".mkp-rev"); return { txt: r.innerText, face: !!r.querySelector(".mkp-face svg"), sum: document.querySelector(".mkp-end .mk-sum").innerText }; });
  const said = (await H.tts()).map((e) => e.text).join(" | ");
  const words = A.txt.replace(/Hear Profe|Detailed notes/g, "").split(/\s+/).length;
  rec("Results page: a SHORT review with his face — «¡Excelente trabajo!», the verdict first (pass level in both groups), one «Strong» line, one tip; under 70 words", A.face && /Excelente/.test(A.txt) && /Pass level in both groups/.test(A.txt) && /STRONG/i.test(A.txt) && /TIP/i.test(A.txt) && words < 70 && /Knowledge\s*10 \/ 10/.test(A.sum), words + " words: " + A.txt.slice(0, 600));
  const sp = await p.evaluate(() => window.__mkSpoke());
  rec("He says EVERY line of the review (headline, verdict, strong, tip) — nothing left unsaid", sp.length >= 4 && /Excelente/.test(sp[0]) && /Pass level/.test(sp[1]) && sp.some((x) => /^Strong:/.test(x)) && /^Tip:/.test(sp[sp.length - 1]) && sp.every((t) => said.includes(t.slice(0, 20))), JSON.stringify(sp) + " / " + said.slice(0, 300));
  // a weak run
  await p.evaluate(() => document.querySelector('[data-act="mp-reset"]').click()); await H.wait(400);
  await p.evaluate(() => { const L = COURSE.find((c) => c.id === "b1"), D = __mk.data().b1, P = __mp.pages("b1");
    P.forEach((x, k) => { __mp.go(k); if (x.t === "k") document.querySelector('[data-act="mp-k"][data-o="' + ((L.mock[x.qi][2] + 1) % L.mock[x.qi][1].length) + '"]').click();
      else if (x.t === "q") document.querySelector('[data-act="mk-opt"][data-i="' + x.i + '"][data-q="' + x.qi + '"][data-o="' + ((D[x.i].q[x.qi][2] + 1) % D[x.i].q[x.qi][1].length) + '"]').click();
      else __mk.check("b1", x.i, "Yo bien. Me gusta."); }); __mp.go(P.length); });
  await H.wait(800);
  const B = await p.evaluate(() => document.querySelector(".mkp-rev").innerText);
  const bn = (B.match(/^(Knowledge|Reading|Listening|Writing|Speaking) \d/gm) || []).length;
  rec("A weak run: at most two «Next» points, each concrete (a missed question with its answer, or a fix from the learner's own text); the verdict names the group below 30", /NEXT/i.test(B) && /review “|fix “/.test(B) && /below the 30 needed/.test(B) && bn <= 2 && !/Excelente/.test(B), B.slice(0, 700));
  // typing: the keyboard
  const wi = await p.evaluate(() => { const P = __mp.pages("b1"), k = P.findIndex((x) => x.t === "p"); __mp.go(k); return k; }); await H.wait(300);
  const K = await p.evaluate(async () => { const ta = document.querySelector(".mkp .mk-ta"); ta.focus(); const vv = window.visualViewport; const h = Math.round(innerHeight * 0.55);
    Object.defineProperty(vv, "height", { get: () => h, configurable: true }); vv.dispatchEvent(new Event("resize")); await new Promise((r) => setTimeout(r, 700));
    const r = ta.getBoundingClientRect(), top = document.querySelector(".mkp-top").getBoundingClientRect(); return { kb: document.body.classList.contains("kb-open"), nav: getComputedStyle(document.querySelector(".mkp-nav")).display, bot: Math.round(r.bottom), h, taTop: Math.round(r.top), barBot: Math.round(top.bottom) }; });
  rec("Typing: the keyboard hides the Back / Next bar, the answer box sits above the keyboard and below the question bar (no need to reposition)", K.kb && K.nav === "none" && K.bot <= K.h && K.taTop >= K.barBot - 2, JSON.stringify(K));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
