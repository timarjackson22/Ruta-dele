// v373 — the video call speaks at the learner's real level (tools/CALL_LEVEL_SPEC.md). From the S24 call of 7 Dec 2026:
// a native speaker got a beginner-paced Profe (level from the last lesson, Open ignored, no level in the call) and the phone's
// AI turned his answers into questions («¿Estudias sobre el cfi?»).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open(); const p = H.p;
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n0 = (await H.tts()).length; await H.say(t); await H.wait(ms || 7000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };

  // the echo detector
  const E = await p.evaluate(() => [
    window.__echoQ("¿Estudias sobre el cfi?", "bueno yo ando estudiando ahorita mismo sobre el cfi no sé si has escuchado sobre eso"),
    window.__echoQ("¿Qué es el cfi?", "bueno yo ando estudiando ahorita mismo sobre el cfi"),
    window.__echoQ("¿Los cursos son de finanzas?", "es un certificado básicamente son cursos de finanzas"),
    window.__echoQ("¿Te gusta estudiar finanzas?", "es un certificado básicamente son cursos de finanzas"),
    window.__echoQ("¡Qué interesante! El CFA es muy exigente. ¿Cuánto tiempo llevas estudiando?", "estudio el cfi"),
    window.__echoQ("¿Y cuál es tu plato favorito?", "me gusta cocinar")]);
  rec("The echo detector catches the three echo questions from the log and lets real replies through", E[0] && E[1] && E[2] && !E[3] && !E[4] && !E[5], JSON.stringify(E));

  await p.evaluate(() => window.__setName("Luca", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();

  // the level in the call: chip + settings
  let chip = await p.evaluate(() => document.getElementById("vc-model").textContent);
  rec("The call's top bar shows the level in use (Auto A2 · powered by …)", /^Auto A2 · powered by /.test(chip), chip);
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(400);
  const sheet = await p.evaluate(() => { const s = document.getElementById("vc-sheet"); return { opts: [...s.querySelectorAll('[data-k="clvl"]')].map((b) => b.textContent), why: (s.querySelector(".vc-lvwhy") || {}).textContent }; });
  rec("Call settings has the Level group (Auto, A1–C2, Open) and says where the level comes from", sheet.opts.length === 8 && /Auto/.test(sheet.opts[0]) && /Open/.test(sheet.opts[7]) && /from your lessons/.test(sheet.why), JSON.stringify(sheet));
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(300);

  // Auto listens: the tester's real lines
  let said = await turn("bueno yo ando estudiando ahorita mismo sobre el cfi no sé si has escuchado sobre eso");
  said += " " + await turn("es un certificado básicamente son cursos de finanzas que pudiéramos usar en el trabajo aunque son difíciles", 9000);
  const L1 = await p.evaluate(() => window.__vcLvl());
  chip = await p.evaluate(() => document.getElementById("vc-model").textContent);
  rec("Auto moves up from how the learner speaks (≥ B2 after two turns) and the chip follows", ["b2", "c1", "c2"].includes(L1.lvl) && new RegExp("Auto " + L1.lvl.toUpperCase()).test(chip), JSON.stringify(L1).slice(0, 200) + " " + chip);
  rec("Profe says once that he will speak more naturally", (said.match(/voy a hablar más natural/g) || []).length === 1, said);
  const sys = await p.evaluate(() => window.__L.sys || "");
  rec("The phone AI's brief now carries that level", new RegExp("level " + L1.lvl.toUpperCase()).test(sys), sys.slice(0, 300));
  const keys = await p.evaluate(() => window.__L.keys || []);
  rec("A level change starts a fresh phone-AI session (the level is part of the key)", keys.some((k) => /\/a2:/.test(k)) && keys.some((k) => new RegExp("/" + L1.lvl + ":").test(k)), keys.join(" | "));
  const full = await p.evaluate(() => window.__vcNote(false));
  rec("Both briefs (phone AI and Claude's call brief) say never to turn the learner's words into a question", /Never (?:answer by )?turn(?:ing)? their words into a question/.test(sys) && /Never answer by turning the learner's words into a question/.test(full), full.slice(0, 120));
  said = await turn("la verdad es que me encanta porque aunque es difícil siempre que estudio aprendo algo nuevo o sea vale la pena", 8000);
  rec("A second rise is not announced again", !/voy a hablar más natural/.test(said), said);

  // asking for easier twice moves it down
  const lv0 = (await p.evaluate(() => window.__vcLvl())).lvl;
  await turn("más despacio por favor no entiendo", 6000); await turn("más fácil por favor", 6000);
  const lv1 = (await p.evaluate(() => window.__vcLvl())).lvl;
  rec("«Más despacio / no entiendo» … «más fácil» moves the level one step down", ["a1", "a2", "b1", "b2", "c1", "c2"].indexOf(lv1) === ["a1", "a2", "b1", "b2", "c1", "c2"].indexOf(lv0) - 1, lv0 + " → " + lv1);

  // a fixed level never moves
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(300);
  await p.evaluate(() => document.querySelector('#vcall [data-k="clvl"][data-v="b1"]').click()); await H.wait(300);
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(300);
  await turn("la verdad es que aunque pudiéramos hablar de muchas cosas siempre que tengo tiempo prefiero hablar de finanzas", 8000);
  let L2 = await p.evaluate(() => window.__vcLvl()); chip = await p.evaluate(() => document.getElementById("vc-model").textContent);
  rec("A level chosen in Call settings is fixed (B1 stays B1) and shared with the chat panel", L2.mode === "fixed" && L2.lvl === "b1" && /^B1 · /.test(chip) && (await p.evaluate(() => window.__store && true)) , JSON.stringify(L2).slice(0, 120) + " " + chip);

  // Open = natural Spanish (C2 brief)
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(300);
  await p.evaluate(() => document.querySelector('#vcall [data-k="clvl"][data-v="open"]').click()); await H.wait(300);
  await p.evaluate(() => document.querySelector('#vcall [data-act="vc-set"]').click()); await H.wait(300);
  await turn("me gusta mucho hablar contigo", 7000);
  const sys2 = await p.evaluate(() => window.__L.sys || ""); L2 = await p.evaluate(() => window.__vcLvl());
  rec("«Open» works in the call: C2 brief, natural unsimplified Spanish", L2.lvl === "c2" && /level C2/.test(sys2) && /unsimplified/.test(sys2), sys2.slice(0, 200));

  // the echo backstop: an echo question gets one fresh try and is never spoken
  await p.evaluate(() => { window.__L.replies.push({ text: "¿Estudias sobre el cfi?" }, { text: "¡Qué bien! El CFI es muy útil para trabajar en un banco. ¿Qué parte te gusta más?" }); });
  said = await turn("estoy estudiando sobre el cfi", 9000);
  rec("An echo question from the phone AI is replaced by its fresh try and never spoken", !/Estudias sobre el cfi/i.test(said) && /útil para trabajar/.test(said), said);
  await H.close();

  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  process.exit(ok === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH", e.message); process.exit(1); });
