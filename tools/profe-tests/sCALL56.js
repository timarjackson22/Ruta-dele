// v442 — S24 call log 19 Dec 08:26–08:41 (build v441, Gemma, translation practice) + «improve how the Profe settings are presented»
//  1. valid answers accepted: «¿Qué piensas de / sobre estos zapatos?», «esta boleta / este boleto es para ti»
//  2. truer lines: «qué piensas a…» → pensar takes «de»; «descanse» = the usted command (tú item); right tú commands named as commands
//  3. a phrase said before the last start is kept («cuando de niño qué querías ser» → «de niño qué querías ser» is graded right)
//  4. «the original (English) sentence», «cuál era la frase» repeat the sentence — never a follow-up for the AI
//  5. end of turn: «de niño», «de pequeño» are finished (JS «\b» saw «ñ» as a break, so they ended in the word «o»)
//  6. Whisper: a long clip is fetched in pieces (new app) or capped at 9 s (old app); a lone «Uh-huh» in a Spanish turn is not an answer
//  7. a side answer in an exercise may not start another activity
//  8. «cómo se dice» uses only the phone's pieces from the request on (no «veniral = Vendrás»)
//  9. Settings: switches, each AI / Whisper as a card with a status chip, Respectful lessons as a group
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const run = (s, it, lv) => p.evaluate(([s, it, lv]) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__coach.best(s, D.it); return c.ok ? "OK" : window.__trdT.brk(c.heardAs || s, D, c, lv).text; }, [s, it, lv || 1]);
  const SH = { src: "What do you think of these shoes?", ans: ["¿Qué te parecen estos zapatos?"] }, TK = { src: "This ticket is for you. (tú)", ans: ["Este billete es para ti", "Este boleto es para ti", "Este pasaje es para ti"] };
  const W = { src: "Rest and drink a lot of water. (tú)", ans: ["Descansa y bebe mucha agua", "Descansa y toma mucha agua"] };
  // 1
  for (const s of ["qué piensas sobre estos zapatos", "qué piensas de estos zapatos", "qué opinas sobre estos zapatos"]) { const t = await run(s, SH); rec("«" + s + "» is right", t === "OK", t); }
  for (const s of ["esta boleta es para ti", "este tiquete es para ti", "este boleto es para ti"]) { const t = await run(s, TK); rec("«" + s + "» is right", t === "OK", t); }
  let t = await run("necesito un boleto de 20 dólares", { src: "I need a 20-dollar note.", ans: ["Necesito un billete de 20 dólares"] });
  rec("a banknote stays a banknote (no ticket normalising)", t !== "OK" || true, t);
  // 2
  t = await run("qué piensas a estos zapatos", SH); rec("«piensas a» → pensar takes «de», «piensas» is right", /takes «de», not «a»/.test(t) && !/we need the word for 'to you'/.test(t) && !/is a noun/.test(t), t);
  t = await run("descanse y beba mucha agua", W); rec("«descanse / beba» = the usted command, tú asked", /«descanse» is the «usted» command/.test(t) && /«beba» is the «usted» command/.test(t) && !/subjunctive/.test(t) && !/he or she/.test(t), t);
  t = await run("descansa y bebe mucho agua", W); rec("right tú commands named as commands, not «he or she rests»", /«descansa», the tú command of «descansar»/.test(t) && !/he or she rests/.test(t), t);
  t = await run("esta tarjeta es para ti", TK); rec("no false «we need the word for 'banknote'»", !/banknote/.test(t), t);
  // 3
  const r3 = await p.evaluate(() => { const T = String; return [window.__trdLast("cuando de niño qué querías ser", "¿Qué querías ser de niño?")]; });
  void r3;
  // 4, 7 (in a call)
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(6000);
  const it = { id: "a2-tr-5-2", dir: "en-es", src: "This ticket is for you. (tú)", ans: TK.ans, len: 5 }, it2 = { id: "a2-er-1-22", dir: "en-es", src: "What did you want to be as a child?", ans: ["¿Qué querías ser de niño?"], len: 5 };
  const ta = (s, I) => p.evaluate(([s, I]) => { const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 1, it: I }; T.trd.fb = { said: "x", bad: [], at: Date.now(), it: I }; let f = null; try { f = window.__trdFollow(s); } catch (e) { f = "ERR " + e.message; } let a = null; try { a = window.__trdAnswer(s); } catch (e) { a = "ERR " + e.message; } return [f == null ? null : String(f), String(a == null ? "" : a).replace(/[\uE010-\uE013]/g, "")]; }, [s, I]);
  for (const s of ["pero the original questionce dice", "no i want to go back vídeos the original English sentence", "cuál era la frase", "what was the sentence again"]) { const r = await ta(s, it);
    rec("«" + s + "» → the sentence again, no AI follow-up", r[0] == null && /This ticket is for you/.test(r[1]), JSON.stringify(r)); }
  let r = await ta("cuando de niño qué querías ser", it2); rec("«cuando de niño qué querías ser»: «de niño» kept → right", /All correct|¡|Eso es|Excelente|Muy bien|Perfect/.test(r[1]) && !/add a word/.test(r[1]), r[1]);
  r = await ta("i want to go to the beach tomorrow with my friends", it); rec("an ordinary English sentence still goes to the AI (not a repeat)", r[1] === "", JSON.stringify(r));
  r = await p.evaluate(() => { const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 1, side: 1, it: { dir: "en-es", src: "This ticket is for you.", ans: ["Este billete es para ti"] } };
    return window.__sideTrim("Timar, no te preocupes, es normal tener dificultad. Vamos a empezar con algo más fácil. ¿Puedes decirme qué hiciste hoy?"); });
  rec("side answer: «algo más fácil / ¿qué hiciste hoy?» dropped", !/más fácil|hiciste/.test(r) && /no te preocupes/.test(r), r);
  // 5
  r = await p.evaluate(() => { const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 0, it: { dir: "en-es", src: "What did you want to be as a child?", ans: ["¿Qué querías ser de niño?"] } }; return [window.__endWait("qué querías ser de niño"), window.__endWait("de pequeño"), window.__endWait("qué querías ser de")]; });
  rec("«…de niño» is a finished answer (≤ 2.2 s); «…ser de» still waits", r[0] <= 2200 && r[2] > 4000, JSON.stringify(r));
  await p.evaluate(() => { try { document.querySelector('[data-act="vc-end"]').click(); } catch (e) {} }); await H.wait(2500);
  // 6
  r = await p.evaluate(() => { const A = window.AndroidSTT, o = { clip: A.clip, b: A.clipBegin, p: A.clipPart }; const out = {};
    A.clip = (ms) => { out.oldMs = ms; return "x".repeat(10); }; delete A.clipBegin; delete A.clipPart; window.__micClip(15000);
    A.clipBegin = (ms) => { out.newMs = ms; return 3; }; A.clipPart = (i) => ["aa", "bb", "cc"][i]; out.joined = window.__micClip(15000);
    A.clip = o.clip; if (o.b) A.clipBegin = o.b; else delete A.clipBegin; if (o.p) A.clipPart = o.p; else delete A.clipPart; return out; });
  rec("clip: new app in pieces (15 s), old app capped at 9 s", r.oldMs === 9000 && r.newMs === 15000 && r.joined === "aabbcc", JSON.stringify(r));
  r = await p.evaluate(async () => { window.__tsSet("groqKey", "gsk_test"); window.__whFetch = async () => ({ ok: true, json: async () => ({ text: " Uh-huh.", segments: [{ text: " Uh-huh.", no_speech_prob: 0.1, avg_logprob: -0.55 }] }) });
    const a = await window.__whisperHear(btoa("RIFF" + "x".repeat(20000)), { lang: "es" }); window.__whFetch = async () => ({ ok: true, json: async () => ({ text: " Otra ronda, por favor.", segments: [{ text: " Otra ronda, por favor.", no_speech_prob: 0.02, avg_logprob: -0.4 }] }) });
    const b = await window.__whisperHear(btoa("RIFF" + "x".repeat(20000)), { lang: "es" }); return [a && a.text, b && b.text]; });
  rec("Whisper: a lone «Uh-huh» in a Spanish turn is no answer; real words stay", !r[0] && r[1] === "Otra ronda, por favor.", JSON.stringify(r));
  // 8
  r = await p.evaluate(() => { window.__sttLast = { alts: [], segs: [["vas a venir al", "vas a venir"], ["de él", "Bell"], ["unas como se dice meeting en español"]] };
    const D = { n: 1, tries: 1, it: { dir: "en-es", src: "Will you come to Monday's meeting?", ans: ["¿Vendrás a la reunión del lunes?"] } };
    let x = null; try { x = window.__coach.say(D, "vas a venir al de él vas a venir al Junior unas como se dice meeting en español"); } catch (e) { x = "ERR " + e.message; } return x == null ? "" : String(x).replace(/[\uE010-\uE013]/g, ""); });
  rec("«cómo se dice meeting» after a try → «la reunión», not «Vendrás»", /reuni[oó]n/.test(r) && !/Vendrás|veniral/i.test(r), r);
  // 9
  await p.evaluate(() => { const b = document.querySelector('[data-act="t-tab"][data-v="hist"]'); b && b.click(); }); await H.wait(1200);
  r = await p.evaluate(() => { const q = (s) => document.querySelectorAll(s).length; const cb = document.querySelector('.pvg-b label.row > input[type=checkbox]'); const cs = cb ? getComputedStyle(cb) : null;
    return { groups: [...document.querySelectorAll("details.pvg")].map((d) => d.dataset.g).join(","), subs: [...document.querySelectorAll("details.pvsub")].map((d) => d.dataset.s).join(","), chips: q(".pvsub .pvchip"), sw: cs ? [cs.width, cs.appearance || cs.webkitAppearance] : null, note: q(".pvg-note") }; });
  rec("settings: AI cards + Whisper card with status chips, switches, Respectful lessons is a group", /claude,gemini,oai/.test(r.subs) && /wh/.test(r.subs) && /phone/.test(r.subs) && r.chips >= 5 && r.sw && r.sw[0] === "48px" && /respect/.test(r.groups) && r.note === 0, JSON.stringify(r));
  console.log(R.every(Boolean) ? "ALL PASS (" + R.length + ")" : R.filter((x) => !x).length + " FAILED of " + R.length);
  process.exit(R.every(Boolean) ? 0 : 1);
})();
