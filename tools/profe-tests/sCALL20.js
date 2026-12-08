// v380 — S24 call log 8 Dec 13:11–13:26 + screenshot: «Tap to interrupt» didn't interrupt, the mic button muted the learner while
// Profe talked on, unclear speech was answered anyway, «es demasiado difícil» was graded as a translation attempt, a voseo
// sentence for a Panama learner, «¿cómo se dice parking?» read the dictionary aloud.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const speaking = () => p.waitForFunction(() => window.__vc.state() === "speaking", null, { timeout: 15000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const said = async (fn, ms) => { await listening(); const n = (await H.tts()).length; await fn(); await H.wait(ms || 6000); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  await p.evaluate(() => window.__setName("Timar", true));
  // low confidence for the next turn (the phone's evidence): the turn record is rewritten after the call's own record
  const lowConf = (c) => p.evaluate((c) => { const o = window.__sttTurn; window.__sttTurn = function (t, e, s) { const r = o.apply(this, arguments); if (window.__sttLast) window.__sttLast.conf = c; window.__sttTurn = o; return r; }; }, c);
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();

  // --- interrupting
  const longR = "Bueno, te voy a contar una historia bastante larga sobre mi ciudad, sus calles, sus mercados, sus playas y la gente tan amable que vive allí todo el año.";
  await p.evaluate((x) => { window.__L.replies.push({ text: x }); }, longR);
  await H.say("me gusta mucho viajar por el país"); await speaking(); await H.wait(900);
  await p.evaluate(() => document.getElementById("vc-hint").click()); await H.wait(1200);
  const s1 = await p.evaluate(() => ({ st: window.__vc.state(), sp: window.__vc.st ? null : null, hint: document.getElementById("vc-hint").tagName }));
  rec("The «Tap to interrupt» pill is a button and tapping it stops Profe and listens", s1.hint === "BUTTON" && /listening|connecting/.test(s1.st) && /interrupted by a tap/.test(await vit()), JSON.stringify(s1));
  await listening();
  await p.evaluate((x) => { window.__L.replies.push({ text: x }); }, longR);
  await H.say("vivo cerca de la playa con mi familia"); await speaking(); await H.wait(900);
  await p.evaluate(() => document.querySelector('[data-act="vc-mute"]').click()); await H.wait(1200);
  const s2 = await p.evaluate(() => ({ st: window.__vc.state(), muted: document.querySelector('[data-act="vc-mute"]').getAttribute("aria-pressed") }));
  rec("The mic button while Profe speaks interrupts him (it doesn't mute you)", /listening|connecting/.test(s2.st) && s2.muted !== "true" && /interrupted with the mic button/.test(await vit()), JSON.stringify(s2));
  await listening();
  await p.evaluate((x) => { window.__L.replies.push({ text: x }); }, longR);
  await H.say("me encanta la comida de mi abuela"); await speaking(); await H.wait(900);
  await p.evaluate(() => { const c = document.querySelector("#vc-cap, .vc-cap"); c.click(); }); await H.wait(1200);
  rec("Tapping the captions while Profe speaks interrupts him", /listening|connecting/.test(await p.evaluate(() => window.__vc.state())) && /interrupted by a tap on the captions/.test(await vit()));

  // --- checking what was heard
  await lowConf(0.56);
  const a1 = await said(() => H.say("has estado alguna vez en toro"), 6000);
  rec("Low confidence → Profe repeats what he heard and asks «¿Dijiste…?» (nothing sent to the AI)", /No estoy seguro de haberte entendido/.test(txt(a1)) && /has estado alguna vez en toro/.test(txt(a1)), txt(a1));
  const n1 = (await H.reqs()).length;
  await p.evaluate(() => { window.__L.replies.push({ text: "¡Sí! Bocas del Toro es precioso. ¿Fuiste a la playa?" }); });
  const a2 = await said(() => H.say("sí"), 7000);
  rec("«Sí» → the sentence he heard is answered", (await H.reqs()).slice(n1).some((r) => /has estado alguna vez en toro/.test(r.user)) && /Bocas del Toro/.test(txt(a2)), txt(a2));
  await lowConf(0.6);
  const a3 = await said(() => H.say("yo quiero ir a la luna mañana"), 6000);
  const a4 = await said(() => H.say("no"), 5000);
  rec("«No» → «Dilo otra vez, despacio»", /Dijiste/.test(txt(a3)) && /Dilo otra vez/.test(txt(a4)), txt(a3) + " || " + txt(a4));
  await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué bien! ¿Con quién vas?" }); });
  const a5 = await said(() => H.say("yo quiero ir a la playa mañana"), 7000);
  rec("A clear new try is answered normally", /Con quién vas/.test(txt(a5)) && !/Dijiste/.test(txt(a5)), txt(a5));
  const a6 = await said(() => H.say("los the topics in ayo one of this Quest"), 6000);
  rec("Words that make no sense (mixed English, unknown words) → «¿Dijiste…?»", /Dijiste/.test(txt(a6)), txt(a6));
  await said(() => H.say("no"), 4000);
  const a7 = await said(() => H.say("cómo se dice f****** en español"), 6000);
  rec("A word the phone masked (f******) is never said; Profe asks again", !/\*/.test(txt(a7)) && /entendido/.test(txt(a7)), txt(a7));
  const rs = await p.evaluate(() => [window.__vcRestart("Cómo se dice parking en español paque f****** Cómo se dice packing in spanish"), window.__vcRestart("me gusta mucho la playa")]);
  rec("Started again inside one turn → the last start is kept", rs[0] === "Cómo se dice packing in spanish" && rs[1] === "me gusta mucho la playa", JSON.stringify(rs));

  // --- «¿cómo se dice…?» in a call
  const sc = await p.evaluate(() => [window.__sayCall("parking"), window.__sayCall("página"), window.__sayCall("to eat")]);
  rec("«¿Cómo se dice parking?» → one sentence («…se dice «estacionamiento»»), not the dictionary list; a Spanish word gets its English", /parking» en español se dice «/.test(sc[0]) && !/noun|;/.test(sc[0]) && /ya es español/.test(sc[1]) && /comer/.test(sc[2]), JSON.stringify(sc));

  // --- translation practice: too hard, no voseo
  await p.evaluate(() => window.__tsSet("clvl", "open"));
  const t1 = await said(() => H.say("quiero practicar traduciendo oraciones"), 8000);
  const t2 = await said(() => H.say("es demasiado difícil para mí"), 8000);
  rec("Translation: «es demasiado difícil para mí» → one level easier and a new sentence (not «Casi»)", /frases más fáciles/.test(txt(t2)) && !/Casi/.test(txt(t2)) && /too hard → level C1/.test(await vit()), txt(t1) + " || " + txt(t2));
  const vos = await p.evaluate(() => { const B = window.__ad && window.__ad.bank ? window.__ad.bank("c2") : null; return B ? B.filter((it) => it.dir === "en-es" && /\(vos\)/.test(it.src)).length : -1; });
  rec("The C2 bank has voseo sentences (kept for lessons) but translation in calls never picks them", vos !== 0 && !/tenés|Vos /i.test(txt(t1) + txt(t2)), vos);
  await p.evaluate(() => { window.__tsSet("clvl", ""); document.querySelector('[data-act="vc-end"]').click(); }); await H.wait(600); await p.evaluate(() => { const c = document.querySelector('[data-act="vc-rclose"]'); if (c) c.click(); });

  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
