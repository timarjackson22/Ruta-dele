// v415 — S24 call log 12 Dec 13:08–13:25 (build v414, Gemma, translation practice) + screenshot 13:24. Learner: «seems to have some
// fixed expectations about what should be said… still having problems with my cómo se dice requests… the text box should ration
// out the space so more shows, especially when corrections are given… the top better organised and Profe pushed up… the interrupt
// can stay but be more see-through».
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const chk = (s, it) => p.evaluate(([s, it]) => { const c = window.__ad.checkEs(s, Object.assign({ dir: "en-es" }, it)); return { ok: c.ok, note: (c.usage || []).join(" ") }; }, [s, it]);
  const brk = (s, it) => p.evaluate(([s, it]) => { const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__ad.checkEs(s, D.it); return c.ok ? "OK" : window.__trdT.brk(s, D, c, 1).text.replace(/[-]/g, ""); }, [s, it]);
  const SUG = { src: "I suggest you get some sleep before the trip.", ans: ["Les sugiero que duerman un poco antes del viaje."] };
  let r = await chk("te sugiero que duermas un poco antes del viaje", SUG);
  rec("English «you» = tú: «Te sugiero que duermas…» is right, with a note on tú / usted / ustedes", r.ok && /tú», «usted» o?r? ?«ustedes|can be «tú»/.test(r.note), JSON.stringify(r));
  r = await chk("le sugiero que duerma un poco antes del viaje", SUG); rec("…and usted («Le sugiero que duerma…»)", r.ok, JSON.stringify(r));
  r = await chk("te sugiero dormir un poco antes del viaje", SUG); rec("sugerir + infinitive is right too", r.ok, JSON.stringify(r));
  r = await chk("debes hablar con ella", { src: "You should talk to her. (tú)", ans: ["Deberías hablar con ella."] });
  rec("«should» = «debes» (with a note on the softer conditional)", r.ok && /debes/.test(r.note), JSON.stringify(r));
  const HOL = { src: "What I need is a holiday.", ans: ["Lo que necesito son unas vacaciones."] };
  r = await chk("lo que necesito es unas vacaciones", HOL); rec("«lo que necesito es unas vacaciones» is right (es / son)", r.ok, JSON.stringify(r));
  r = await chk("lo que necesito es un día libre", HOL); rec("«a holiday» = «un día libre», with a note", r.ok && /vacaciones/.test(r.note), JSON.stringify(r));
  const RAIN = { src: "Since it was raining, we stayed at home.", ans: ["Como llovía, nos quedamos en casa."] };
  r = await chk("ya que llovía nos quedamos en casa", RAIN); rec("«since» = como = ya que", r.ok, JSON.stringify(r));
  const HOPE = { src: "I hope it doesn't rain in Panama City tomorrow.", ans: ["Ojalá que mañana no llueva en Ciudad de Panamá."] };
  r = await chk("espero que no llueva en Ciudad de Panamá mañana", HOPE); rec("«I hope» = espero que, and «mañana» can move", r.ok && /espero que/.test(r.note), JSON.stringify(r));
  r = await chk("ojalá que no llueva mañana en Ciudad de Panamá", HOPE); rec("…«mañana» after the verb is right too", r.ok, JSON.stringify(r));
  r = await chk("mi mamá quiere que la llame todos los días", { src: "My mother wants me to call her every day.", ans: ["Mi madre quiere que la llame todos los días."] }); rec("«mamá» for «mother»", r.ok, JSON.stringify(r));
  let t = await brk("así lloviendo nos quedamos en casa", RAIN);
  rec("«nos quedamos en casa» is not explained like gustar («plural because en is plural»)", !/because «en»/.test(t) && !/agrees with the thing/.test(t), t);
  t = await brk("mi madre me quiere llamarle todos los días", { src: "My mother wants me to call her every day.", ans: ["Mi madre quiere que la llame todos los días."] });
  rec("«llame» is «(that) I call», never «I summon»", !/summon/.test(t), t);
  t = await brk("yo esperaré que no llueva en ciudad de Panamá mañana", HOPE);
  rec("«llueva» is «it rains», not «I rain»", !/I rain/.test(t), t);
  t = await brk("lo que necesito un día para descansar", HOL);
  rec("no «to to» in a phrase's meaning", !/\bto to\b/.test(t), t);
  // cómo se dice: every request in the turn counts; split words are joined
  const say = await p.evaluate((it) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it) }; return String(window.__coach.say(D, "Cómo se dice en español Cómo se dice Just in spanish How do you says adjustice in spanish How do you say so yest", "")); }, SUG);
  rec("«How do you says adjustice… How do you say so yest» → «suggest» = «sugiero», at once", /sugiero/.test(say) && !/Did you mean/.test(say), say);
  // «cuál es la respuesta, no sé» is a request for help, not an answer
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(9000);
  await p.evaluate((it) => window.__coach.set(it), RAIN);
  const n0 = (await H.tts()).length; await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }).catch(() => {}); await H.wait(1700);
  await H.say("cuál es la respuesta no sé"); await H.wait(6000);
  const tts = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("«cuál es la respuesta, no sé» gets help (a start / the answer), not «things to fix»", !/things? to fix/i.test(tts) && /(start|Como|llovía)/i.test(tts), tts);
  // layout at 412 × 915: one header row, the portrait under it, the captions card taking the rest, a faint interrupt pill inside the card
  const L = await p.evaluate(() => { window.__vcFb({ right: "«quiere», he or she wants.", fixes: ["one", "two", "three"] }); const g = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, h: b.height }; };
    const hint = document.getElementById("vc-hint"); hint.textContent = "Toca para interrumpir";
    return { top: g("#vcall .vc-top"), pill: g("#vcall .vc-top .vc-pill"), stage: g("#vcall .vc-stage"), card: g("#vcall .vc-card"), hint: g("#vc-hint"), op: +getComputedStyle(hint).opacity, pos: getComputedStyle(hint).position, vh: innerHeight }; });
  rec("Header is one row with the status pill in it; Profe starts right under it", L.pill && L.pill.t >= L.top.t && L.pill.b <= L.top.b + 1 && L.stage.t - L.top.b < 20, JSON.stringify(L));
  rec("The captions card has at least 45 % of the screen", L.card.h >= 0.45 * L.vh, JSON.stringify(L));
  rec("«Toca para interrumpir» floats see-through inside the card", L.pos === "absolute" && L.op < 0.8 && L.hint.b <= L.card.b && L.hint.t >= L.card.t, JSON.stringify(L));
  rec("No page errors", !errs.length, errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(0);
})();
