// v459 — S24 call 29 Dec 2026 01:01–01:16 (build v456): translation practice with Gemini not answering
const { open } = require("./h.js"), G = require("./gemlive.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open({ init: G }); const p = H.p; await H.wait(8000); await p.waitForFunction(() => window.__verbsReady, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; window.__tsSet("lnameOwner", "Timar"); window.__tsSet("vc_live", "off"); window.__tsSet("gemKey", "AIzaT"); window.__tsSet("nv", "off");
    window.__FE = []; const f0 = window.fetch; window.fetch = (u, o) => /generativelanguage/.test(String(u)) ? (window.__FE.push(Date.now()), new Promise((_, no) => o.signal && o.signal.addEventListener("abort", () => no(new Error("aborted"))))) : f0(u, o);
    document.querySelector('[data-act="vc-open"]').click(); });
  await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 30000 }); await H.wait(1700); await H.say("quiero practicar traduciendo oraciones"); await H.wait(8000);
  await p.evaluate(() => window.__tsSet("vc_live", "on"));
  const I = { b: ["Are you coming to the beach?", ["¿Vienes a la playa?"]], j: ["My boss asked me to send him the report.", ["Mi jefe me pidió que le enviara el informe"]], w: ["I have written the email.", ["He escrito el correo", "Ya he escrito el correo"]], c: ["Why didn't you call him?", ["¿Por qué no lo llamaste?"]] };
  const start = (k, en) => p.evaluate(([x, en]) => { window.__tsSet("noEnLine", !en); const T = window.__tc(); T.trd = { n: 2, ok: 0, total: 6, seen: [], tries: 0, it: { dir: "en-es", id: "t" + x[0], src: x[0], ans: x[1].slice() } }; }, [I[k], en]);
  const ans = (s) => p.evaluate((s) => { window.__sttLast = { alts: [s], segs: [[s]], unsure: [], at: Date.now(), heard: s, conf: 0.95 }; const h = window.__aiHandle(s); return String((h && h.reply) || window.__trdAnswer(s)).replace(/[\uE010-\uE013]/g, ""); }, s);
  const live = () => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 45000 }).catch(() => {});
  let t;
  // 1 the app first, whatever the AI brain
  await start("w", 0); await live(); await H.wait(1700); let f = await p.evaluate(() => window.__FE.length); await H.say("puedes repetir"); await H.wait(3500);
  t = await p.evaluate(() => [window.__FE.length, window.__tc().msgs.filter((m) => m.r === "a").slice(-1)[0].c]); rec("«puedes repetir» with Gemini on: the sentence again, no AI", t[0] === f && /I have written the email/.test(t[1]), JSON.stringify([f, t]));
  await live(); await H.wait(1700); await H.say("mi correo es muy bonito"); await H.wait(3000); rec("an exercise answer is not sent to an AI for corrections", await p.evaluate(() => window.__FE.length) === f, await p.evaluate(() => window.__FE.length));
  for (const en of [0, 1]) for (const q of ["sí podemos continuar", "Si, pero yo quiero practicar, continuar practicar traduciendo oraciones."]) { await start("w", en); t = await ans(q); rec((en ? "EN" : "ES") + " «" + q.slice(0, 34) + "»: carry on, the same sentence", /(seguimos|carry on)\.? I have written the email/.test(t), t); }
  // 2 tries are tries; hints are true
  await start("b", 1); t = await ans("¿Estás viendo al Playa?"); rec("a question that shares a word with the question asked for is a try", /playa/.test(t) && /Try again/.test(t), t);
  await start("b", 0); t = await ans("estás viendo a la playa"); rec("«viendo» is not «another form» of «venir»", !/otra forma/.test(t) && !/art[ií]culo/.test(t), t);
  await start("b", 1); t = await ans("estás viendo a la playa"); rec("…in English either", !/another form of «venir»/.test(t), t);
  await start("j", 0); t = await ans("mi jefa me pidió a mandar la reporta"); rec("the real mistake is named first: pedir que", !/jefa/.test(t) && /usa «que»/.test(t), t);
  await start("j", 1); t = await ans("Mi jefe me pidió a enviar la reporta."); rec("'asked me to' = «que» + a verb with its person, with its trick", /Spanish needs «que»/.test(t) && /Two people|one person wants another/i.test(t) && !/dictionary form/.test(t), t);
  await start("j", 1); t = await ans("mi jefa me pidió que le mandara el informe"); rec("«mi jefa» with 'him' in the English: the true reason", /The English says 'him', so it's a man: «jefe»/.test(t), t);
  await start("c", 1); t = await ans("que buenas noches profe"); rec("«buenas» never means 'inheritance'", !/inheritance/.test(t), t);
  await start("w", 1); t = await ans("No comprendo."); rec("«no comprendo»: the English sentence, no «..»", !/\.\./.test(t) && /I have written the email/.test(t), t);
  // 3 an AI side answer may not run its own exercise
  await start("b", 0); t = await p.evaluate(() => { window.__tc().trd.side = 1; const o = ["¡Qué bien! ¿Cómo traduciría usted la siguiente frase al español, «Do you like to watch movies on the weekend?»", "Empecemos con otra oración. Traduce: I like pizza."].map((x) => [window.__sideTrim(x), window.__sideTrim(x, true)]); window.__tc().trd.side = 0; return JSON.stringify(o); }); rec("its own sentence to translate is not said", !/movies|pizza|traducir/.test(t) && /Qué bien/.test(t), t);
  // 4 what was heard
  await start("j", 1); const K = await p.evaluate(() => { const k = (w, ph, c, pc, wc) => { window.__sttLast = { conf: pc, at: Date.now() }; return window.__whKeep(w, ph, c, wc); }; const P = "Now put it all together: Mi jefe me pidió que le enviara el informe."; return [k("Me pidió que le enviara el informe.", "mi efeméride vivió lee en enviara el informe", P, 0.71, 0.74), k("Que le enviara el informe.", "que le enviara la informe", "Good. Next: que le enviara el informe.", 0.85, 0.64)]; });
  rec("asked to repeat: Whisper's words when the phone was unsure; a clear «la informe» stays", K[0] === "" && K[1] !== "", JSON.stringify(K));
  await start("w", 1); const K2 = await p.evaluate(() => { window.__sttLast = { conf: 0.79, at: Date.now() }; return window.__whKeep("Ah, ya había escrito el correo.", "ya lo escribí ah ya había esquivé en Corea", "", 0.46); }); rec("«ya había escrito el correo», not «esquivé en Corea»", K2 === "", K2);
  // 5 end of turn
  await start("j", 1); const W = await p.evaluate(() => { const v = window.__eotFast; window.__eotFast = 0; const o = ["mi jefe me pidió le enviara el informe", "no comprendo", "sí podemos continuar", "mi jefe me pidió"].map((x) => window.__endWait(x)); window.__eotFast = v; return o; }); rec("a finished answer or a plain request: about 2 s; half an answer still gets time", W[0] <= 2200 && W[1] <= 1800 && W[2] <= 1800 && W[3] >= 4500, W.join());
  // 6 Gemini silent: one wait, then it rests
  await start("w", 0); await live(); await H.wait(1700); f = await p.evaluate(() => window.__FE.length); await p.evaluate(() => (window.__tc().trd.done = 1)); await H.say("me gustan los perros grandes de mi vecino"); await H.wait(9000); const f1 = await p.evaluate(() => window.__FE.length); await live(); await H.wait(1700); await H.say("mi vecino tiene cuatro perros muy grandes"); await H.wait(5000); const f2 = await p.evaluate(() => [window.__FE.length, window.__cloudDown(), window.__vc.state()]); rec("Gemini gives no answer: asked once, then it rests and the phone's AI answers", f1 > f && f2[0] === f1 && f2[1], JSON.stringify([f, f1, f2]));
  rec("no page errors", !H.errs.length, H.errs.join(" | "));
  const n = R.filter(Boolean).length; console.log((n === R.length ? "ALL " : "") + n + "/" + R.length + " PASS"); await H.close(); process.exit(n === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH " + e.stack); process.exit(1); });
