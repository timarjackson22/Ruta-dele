// v460 (learner 29 Dec 07:42): corrections at the time, everywhere: what was right → a hint (never the answer) → try again; the answer
// only after another miss. Role-plays, translation, verbs, calls (step by step and live), English on and off.
const { open } = require("./h.js"); const fs = require("fs"), path = require("path"); const SH = process.env.SHOT;
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open({ home: true }); const p = H.p; await H.wait(8500); const shot = async (n) => { if (SH) await p.screenshot({ path: SH + "-" + n + ".png" }); };
  await p.evaluate(() => { window.__hintOff = 0; window.__explEs = 0; window.__store().region = "latam"; window.__tsSet("noEnLine", false); });
  // 1 every hint of the learner-error corpora: no answer in it
  const L = ["learner_errors.txt", "learner_errors2.tsv"].flatMap((f) => fs.readFileSync(path.join(__dirname, f), "utf8").split("\n").filter((x) => x && x[0] !== "#").map((x) => x.split("\t")[0]));
  const A = await p.evaluate((L) => { const bad = []; let n = 0; L.forEach((t) => { const I = window.__cx.items(t, []); I.forEach((f) => { n++; const h = window.__hint.cx(f, t); if (!h.es || !h.en || window.__hint.leak(h.es + " " + h.en, f.to, t)) bad.push(t + " :: " + h.es); const g = window.__hint.right(t, I); if (g && I.some((x) => (" " + g + " ").toLowerCase().includes(" " + x.from.toLowerCase() + " ") && t.toLowerCase().split(x.from.toLowerCase()).length === 2)) bad.push("praised a mistake: " + t + " :: " + g); }); }); return { n, bad }; }, L);
  rec("no hint gives the answer, no praise holds the mistake (" + A.n + " mistakes)", A.n > 45 && !A.bad.length, A.bad.join(" | "));
  // 2 translation: first breakdown, both languages
  const B = await p.evaluate(() => { const out = [], sw = { el: "la", la: "el", un: "una", una: "un", es: "está", "está": "es", de: "a", en: "a", por: "para", para: "por", los: "las", las: "los", tengo: "tiene", fui: "fue", son: "es" }; let n = 0;
    ["a1", "a2", "b1"].forEach((lv) => window.__ad.bank(lv).filter((i) => i.dir === "en-es" && i.ans[0].split(" ").length > 3).slice(0, 260).forEach((it) => { const w = it.ans[0].replace(/[.!?¿¡,;]/g, "").split(" "); let d = 0; w.forEach((x, k) => { const y = sw[x.toLowerCase()]; if (!y || d > 2) return; d++; const v = w.slice(); if (d === 2) v.splice(k, 1); else v[k] = y; const t = v.join(" "), c = window.__ad.checkEs(t, it); if (c.ok || c.unsure === "ai") return; n++;
      const h = window.__hint.es(t, { it }, c), b = window.__trdT.brk(t, { it, n: 1, tries: 0 }, c, 1); if (window.__hint.leak(h.fix, it.ans[0], t)) out.push("ES " + t + " :: " + h.fix); b.bad.forEach((z) => { if (window.__hint.leak(z, it.ans[0], t)) out.push("EN " + t + " :: " + z); }); if (!h.fix || !b.bad.length) out.push("EMPTY " + t);
      const q = (/«([^»]+)»/.exec(h.good) || [])[1]; const N = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, ""); if (q && !(" " + N(t) + " ").includes(" " + N(q) + " ")) out.push("NOTSAID " + t + " :: " + q); }); })); return { n, out }; });
  rec("translation, first miss: a hint, never the answer (" + B.n + " wrong answers, English and Spanish)", B.n > 300 && !B.out.length, B.out.length + ": " + B.out.slice(0, 6).join(" | "));
  // 3 role-play
  const typ = async (t) => { await p.fill("#pr-input", t); await p.press("#pr-input", "Enter"); };
  const card = () => p.evaluate(() => ({ c: ((document.querySelector("#tutor .psfb") || {}).textContent || "").replace(/[«»“”]/g, ""), step: window.__rpAt().step, sc: window.__rpAt().sc }));
  const rp = async () => { await p.evaluate(() => { const r = window.__rpAll().find((x) => x.steps.some((s) => /mensaje/.test(s.model))) || window.__rpAll()[3]; window.__startRp(window.__rpAll()[3].id); }); await H.wait(900); };
  const spoken = () => p.evaluate(() => window.__T.log.map((x) => x.lang.slice(0, 2) + ":" + x.text).join(" | "));
  await rp(); const m0 = await p.evaluate(() => window.__rpModel()); // «Buenas. Me duele la cabeza.»
  await p.evaluate(() => { window.__T.log.length = 0; }); await typ("mucho gracias me duele la cabeza"); await H.wait(700); let c = await card();
  rec("role-play: a slip in a right turn stops the scene at once: right part + hint, no answer", /You got this right: gracias me duele la cabeza/.test(c.c) && /Look at mucho/.test(c.c) && !/muchas/.test(c.c) && c.step === 0, JSON.stringify([m0, c])); await shot("rp-en");
  await H.wait(9000); let sp = await spoken(); rec("and he says it: right part, hint, «Dilo otra vez»", /You got this right/.test(sp) && /Look at/.test(sp) && /Dilo otra vez/.test(sp) && !/muchas/.test(sp), sp);
  await typ("mucho gracias me duele la cabeza"); await H.wait(600); c = await card(); rec("a second miss: now the answer, and why", /muchas gracias/i.test(c.c) && c.step === 0, JSON.stringify(c));
  await typ("muchas gracias me duele la cabeza"); await H.wait(3500); c = await card(); rec("said right: the scene goes on, the point is kept", c.step === 1 && c.sc === 1, JSON.stringify(c));
  await p.click('[data-act="t-en"]'); await rp(); await p.evaluate(() => { window.__T.log.length = 0; }); await typ("mucho gracias me duele la cabeza"); await H.wait(8000); c = await card(); sp = await spoken();
  rec("English off: the same in Spanish, shown and said", /Esto está bien: gracias me duele la cabeza/.test(c.c) && /Mira mucho/.test(c.c) && !/Look at/.test(c.c) && /Mira/.test(sp) && !/(^|\| )en:/.test(sp), JSON.stringify(c) + sp); await shot("rp-es");
  await typ("siguiente"); await H.wait(600); c = await card(); rec("«siguiente» carries on", c.step === 1, JSON.stringify(c));
  await typ("hola"); await H.wait(600); c = await card(); rec("a missed task, English off: a hint in Spanish", /Todavía no responde a la tarea/.test(c.c), JSON.stringify(c));
  // the quick AI check: a slip only the AI sees; a slow one never holds the scene; a doubtful one is dropped
  await p.evaluate(() => { window.__tsSet("groqKey", "gsk_test"); window.__fxN = 0; window.__fxDelay = 50; window.__fxItems = [{ wrong: "la cabeza", right: "el pecho", es: "Prueba.", en: "Test.", hint_es: "Mira la parte del cuerpo.", hint_en: "Look at the body part." }];
    window.__fxFetch = async () => { window.__fxN++; await new Promise((r) => setTimeout(r, window.__fxDelay)); return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ issues: window.__fxItems }) } }] }) }; }; });
  await rp(); await typ("buenas me duele mucho la cabeza"); await H.wait(900); c = await card(); rec("quick AI check: its hint, at the time", /Mira la parte del cuerpo/.test(c.c) && !/pecho/.test(c.c) && c.step === 0, JSON.stringify(c));
  await p.evaluate(() => { window.__fxItems = [{ wrong: "me duele", right: "me la duele", es: "x", en: "x", hint_es: "x", hint_en: "x" }]; }); await rp(); await typ("hola me duele mucho la cabeza"); await H.wait(900); c = await card(); rec("an AI item that only adds a pronoun is dropped", c.step === 1, JSON.stringify(c));
  await p.evaluate(() => { window.__fxDelay = 6000; }); await rp(); await typ("hola profe me duele la cabeza"); await H.wait(3300); c = await card(); rec("a slow AI check: the scene goes on after 2.5 s", c.step === 1, JSON.stringify(c));
  await p.evaluate(() => { window.__fxFetch = async () => ({ ok: false, status: 429, text: async () => "Rate limit reached: requests per day (RPD)" }); window.__fxQ.text = ""; }); await rp(); await typ("ay me duele la cabeza"); await H.wait(700); c = await card(); rec("the free limit reached: no waiting, and it rests", c.step === 1 && await p.evaluate(() => window.__fxQ.rest > Date.now() + 20 * 60e3), JSON.stringify(c));
  await p.evaluate(() => { window.__tsSet("groqKey", ""); });
  // 4 translation and verbs in the panel, English off
  await p.click('#tutor [data-act="pr-exit"]'); await H.wait(400); await p.evaluate(() => window.__ad.start("tr")); await H.wait(900);
  await p.evaluate(() => { const P = window.__ad.pr(); P.it = window.__ad.bank("a2").find((i) => i.dir === "en-es" && /^We stayed at home and watched/.test(i.src)); P.tries = 0; P.fb = null; P.over = false; window.__ad.render(); window.__T.log.length = 0; });
  await typ("nos quedamos en casa y vimos un película"); await H.wait(6000); c = await card(); sp = await spoken(); rec("translation, English off: what is right + the hint in Spanish, shown and said", /Esto está bien: nos quedamos en casa/.test(c.c) && /\bun\b/.test(c.c) && !/You got|feminine/.test(c.c) && /«?un»?/.test(sp) && !/(^|\| )en:/.test(sp), c.c + " ## " + sp); await shot("tr-es");
  await p.evaluate(() => window.__ad.start("cj")); await H.wait(900); await typ("comerieron"); await H.wait(500); c = await card(); rec("verbs, English off: a hint in Spanish", /Aquí va|El verbo está bien|El tiempo está bien/.test(c.c), c.c);
  await p.click('[data-act="t-en"]');
  // 5 the call, step by step
  await p.evaluate(() => { window.__tsSet("lnameOwner", "Timar"); document.querySelector('[data-act="vc-open"]').click(); });
  const lis = (n) => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: n || 40000 }); await lis(); await H.wait(1200);
  const turn = async (t) => { await p.evaluate(() => { window.__T.log.length = 0; }); await H.say(t); await H.wait(1500); const fb = await p.evaluate(() => { const e = document.getElementById("vc-fb"); return e && !e.hidden ? e.textContent : ""; }); await lis(30000).catch(() => 0); const s = await p.evaluate(() => window.__T.log.map((x) => x.text).join(" ")); await H.wait(900); return { s, fb }; };
  let t = await turn("ayer yo quiero dejar una mensaje para mi hermano"); rec("call: right part, hint, «Dilo otra vez», and no answer", /Esto está bien/.test(t.s) && /Mira/.test(t.s) && /Dilo otra vez/.test(t.s) && !/Se dice|un mensaje/.test(t.s), JSON.stringify(t)); rec("call: the panel shows the same, not the answer", /You got right/.test(t.fb) && /Look again/.test(t.fb) && !/→/.test(t.fb), t.fb); await shot("call");
  t = await turn("ayer yo quiero dejar una mensaje para mi hermano"); rec("call: after another miss, the answer", /Se dice/.test(t.s), t.s);
  await p.evaluate(() => { window.__cx.stop(); }); await p.evaluate(() => window.__L.replies.push({ text: "¡Qué bien! ¿Y tu hermano dónde vive?", delay: 60, wordMs: 15 }));
  await p.evaluate(() => { window.__tsSet("vc_expl", "es"); }); await H.say("quiero practicar traduciendo oraciones"); await H.wait(3000); await lis(40000); await p.evaluate(() => { const D = window.__tc().trd; D.it = window.__ad.bank("a2").find((i) => i.dir === "en-es" && /^We stayed at home and watched/.test(i.src)); D.tries = 0; D.retry = 0; });
  await H.wait(800); t = await turn("nos quedamos en casa y vimos un película"); rec("call translation, Spanish: right part + hint", /Esto está bien: ?«?nos quedamos en casa/.test(t.s.replace(/ «/g, " «")) && !/una película/.test(t.s), JSON.stringify(t));
  // 6 live conversation: the brief and the note's panel
  const br = await p.evaluate(() => window.__lv.brief()); rec("live: the brief asks for right part + hint, the answer only at step 2", /Esto está bien/.test(br) && /Do NOT say the right form in step 1/.test(br), br.slice(0, 200));
  rec("no page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); process.exit(R.every(Boolean) ? 0 : 1);
})();
