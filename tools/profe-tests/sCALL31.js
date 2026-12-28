// v398 — Tab S9 FE call 10 Dec 07:13–07:31 (build 202612100611 = v397). The learner: «it's still missing a lot of what I'm saying…
// look into the solíamos matter: accept versions that mean the same… when I say «cómo se dice» it's as if it's trying not to hear the
// word (throat)… I want ONE word, not the whole sentence… make what I have right more distinct from what I need to improve… the
// connection and awareness of what the user is saying is important… voice cadence, pitch, pauses…». Each case replays a moment.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__fbKeep = 1; window.__explEs = 0; window.__store().region = "latam"; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  let lastMsg = "";
  const turn = async (t, ms) => { await listening(); await H.wait(1600); /* v411: a learner who speaks within 1.5 s of Profe saying the same sentence is taken as his echo */ const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 9000); await listening(); const M = await H.msgs(); lastMsg = (M.filter((x) => /^P: /.test(x)).pop() || ""); return (await H.tts()).slice(n); };
  const txt = (a) => (a && a.length ? lastMsg : "") + " || " + a.map((e) => e.text).join(" | ");
  const set = (it) => p.evaluate((it) => { window.__coach.set(it); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.chunk = null; D.help = 0; D.askWord = 0; D.endAsk = 0; }, it);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);

  // 1. «solíamos ir» means the same as «íbamos»
  await set({ src: "We used to go to the beach every summer.", ans: ["Íbamos a la playa todos los veranos."], tags: ["v:impf"] });
  let a = await turn("solíamos ir a la playa todos los veranos");
  rec("«Solíamos ir…» for «Íbamos…» is right, with a note that «soler» + infinitive says the same", /(Perfect|Excellent|Great|That's it|Muy bien|Perfecto|Excelente|Eso es)/i.test(txt(a)) && /soler/.test(txt(a)), txt(a));
  await set({ src: "We used to go to the beach every summer.", ans: ["Solíamos ir a la playa todos los veranos."], tags: ["v:impf"] });
  a = await turn("íbamos a la playa todos los veranos");
  rec("…and the other way round («íbamos» for «solíamos ir»)", /(Perfect|Excellent|Great|That's it|Muy bien|Perfecto|Excelente|Eso es)/i.test(txt(a)) && !/to fix/i.test(txt(a)), txt(a));

  // 2. «mi CV» for «el currículum» (the English says «my CV»)
  const CV = { src: "I'll send you my CV this afternoon.", ans: ["Te enviaré el currículum esta tarde."], tags: ["v:fut"] };
  await set(CV);
  a = await turn("te enviaré mi CV esta tarde");
  rec("«Te enviaré mi CV esta tarde» is right (my CV = mi currículum)", /(Perfect|Excellent|Great|That's it|Muy bien|Perfecto|Excelente|Eso es)/i.test(txt(a)) && !/to fix/i.test(txt(a)), txt(a));

  // 3. several tries in one turn: the stretch that sounds most like the answer is graded
  await set(CV);
  a = await turn("mandar mi CV esta tarde mandar bebé mandar mandar mi CV es mandre te enviaré el currículum esta tarde");
  rec("Five tries in one turn: the best one is graded (here the last, right one)", /(Perfect|Excellent|Great|That's it|Muy bien|Perfecto|Excelente|Eso es)/i.test(txt(a)) && !/to fix/i.test(txt(a)), txt(a));

  // 4. what is right and what to fix, clearly apart
  const COAT = { src: "It's the most comfortable coat in the shop.", ans: ["Es el abrigo más cómodo de la tienda."], tags: [] };
  await set(COAT);
  a = await turn("es el abrigo más cómoda en la tienda");
  const t4 = txt(a);
  rec("Breakdown: «You got these right: …» first, then «Two things to fix», «First: … Second: …»", /You got these right:/.test(t4) && /Two things to fix/.test(t4) && /First:/.test(t4) && /Second:/.test(t4) && t4.indexOf("You got these right:") < t4.indexOf("things to fix"), t4);
  rec("…a level-1 fix says the rule, not half a word («cómoda» should match «abrigo», which is masculine)", /should match «?abrigo»?, which is masculine/.test(t4) && !/«?c[oó]m…/.test(t4) && !/starts «/.test(t4), t4);
  rec("…«en» → 'of or from' — the meaning of the word they need, no letters", (/'in or at'/.test(t4) && /'of or from'/.test(t4) || /Spanish uses «?de»? for the group/.test(t4)) /* v452: the superlative has its own rule */, t4);
  const fb = await p.evaluate(() => { const el = document.getElementById("vc-fb"); return el ? { hidden: el.hidden, r: el.querySelectorAll(".vc-fbr").length, x: el.querySelectorAll(".vc-fbx").length, t: el.textContent } : null; });
  rec("…on screen: a green ✓ row for what is right and an amber row per fix", fb && !fb.hidden && fb.r === 1 && fb.x === 2, JSON.stringify(fb));
  { const iR = a.findIndex((e) => /got these right/.test(e.text)), iF = a.findIndex((e) => /things to fix/.test(e.text)), iN = a.findIndex((e) => /^Second/.test(e.text));
    const pr = iR >= 0 ? a[iR].pitch : 0, pf = iF >= 0 ? a[iF].pitch : 0, gap = iF > 0 && a[iF - 1].t1 ? a[iF].tq - a[iF - 1].t1 : -1, gap2 = iN > 0 && a[iN - 1].t1 ? a[iN].tq - a[iN - 1].t1 : -1;
    rec("Voice: what is right a little brighter than the fixes; a pause (≥ 400 ms) before «things to fix» and before each fix", pr > pf && gap >= 400 && gap2 >= 250, JSON.stringify({ pr, pf, gap, gap2, seq: a.map((e) => e.text + "@" + (e.pitch || 0).toFixed(2)) })); }

  // 5. «¿Cómo se dice throat?» — one word, not the sentence
  const THR = { src: "Does your throat hurt?", ans: ["¿Te duele la garganta?"], tags: [] };
  await set(THR);
  a = await turn("cómo se dice throat en español");
  rec("«Cómo se dice throat»: «'throat' is «la garganta»» — the word, not the whole sentence", /'throat' is «?la garganta/.test(txt(a)) && !/Te duele la garganta/.test(txt(a)), txt(a));
  rec("…«la garganta» in the Spanish voice, the rest in the English voice", a.some((e) => /^la garganta/i.test(e.text) && /^es/i.test(e.vl)) && a.some((e) => /throat/.test(e.text) && /^en/i.test(e.vl)), a.map((e) => e.vl + ":" + e.text).join(" | "));
  // misheard: «fruit», «suit», «true» → throat
  await set(THR);
  a = await turn("cómo se dice fruit en español cómo se dice suit en español cómo se dice true en español");
  rec("Misheard as «fruit / suit / true»: the sound of the words leads to «throat»", /'throat' is «?la garganta/.test(txt(a)) || /throat/.test(txt(a)), txt(a));
  // the word lost: Profe asks for it, and listens in English
  await set(THR);
  a = await turn("cómo se dice en español");
  const lang = await p.evaluate(async () => { await new Promise((r) => setTimeout(r, 300)); return window.__R.lang || ""; });
  rec("«Cómo se dice» with the word lost: «Say just the English word», and the mic listens in English", /Say just the English word/.test(txt(a)) && /^en/i.test(lang), txt(a) + " · mic " + lang);
  a = await turn("throat");
  rec("…«throat» → «'throat' is «la garganta»»", /'throat' is «?la garganta/.test(txt(a)), txt(a));

  // 6. awareness: the English sentence said back
  await set(THR);
  a = await turn("does your throat hurt");
  rec("The English sentence said back: «That's the English sentence — now say it in Spanish»", /That's the English sentence/.test(txt(a)) && /Spanish/.test(txt(a)), txt(a));
  // the score
  await set(COAT);
  a = await turn("no comprendo cero de seis");
  rec("A remark about the score: the score, kindly, then the same sentence", /So far/.test(txt(a)) && /every try is practice/.test(txt(a)) && /comfortable coat/.test(txt(a)), txt(a));
  // frustration
  await set(COAT);
  a = await turn("estoy muy frustrado");
  rec("Frustration: «I hear you…», then the sentence a piece at a time", /I hear you/.test(txt(a)) && /Say: /.test(txt(a)), txt(a));
  // tiredness
  await set(COAT);
  a = await turn("estoy cansado");
  rec("Tiredness: «One more sentence, or shall we stop here?»", /One more sentence, or shall we stop/.test(txt(a)), txt(a));
  a = await turn("no");
  rec("…«no» → a kind end with the recap", /Good work today/.test(txt(a)), txt(a));

  // 7. «traduciendo» as the answer to «¿Qué te gustaría practicar?»
  await p.evaluate(() => { window.__tPush("a", "¿Qué tipo de cosas te gustaría practicar hoy?"); });
  a = await turn("traduciendo");
  rec("«traduciendo» after «¿Qué te gustaría practicar?» starts translation practice", /Vamos a traducir|frase en inglés|Next one|Try this one|Traduce/.test(txt(a)), txt(a));

  // 9. a non-native speaker's Spanish, heard in context (S24 07:53: «¿Te gusta el jugo?» → «sí me gusta Google / Hugo / yugo»)
  await p.evaluate(() => { const D = window.__coach.trd(); D.done = 1; window.__tPush("a", "¿Te gusta el jugo?"); });
  a = await turn("sí me gusta Google");
  let M = await H.msgs(); let lastU = M.filter((x) => /^U: /.test(x)).pop() || "";
  rec("«sí me gusta Google» after «¿Te gusta el jugo?» is understood as «sí me gusta jugo»", /me gusta jugo/.test(lastU) && !/¿Dijiste/.test(txt(a)), lastU + " || " + txt(a));
  await p.evaluate(() => { window.__tPush("a", "¿Te gusta el jugo?"); });
  a = await turn("not Google me gusta Hugo drink Hugo me gusta yugo");
  M = await H.msgs(); lastU = M.filter((x) => /^U: /.test(x)).pop() || "";
  rec("«…me gusta Hugo… me gusta yugo» → «jugo», no «¿Dijiste…?»", !/Hugo|yugo|Google/.test(lastU) && /jugo/.test(lastU) && !/¿Dijiste/.test(txt(a)), lastU + " || " + txt(a));
  await p.evaluate(() => { window.__tPush("a", "¿Te gusta el mango o la papaya?"); });
  a = await turn("sí me gusta mango y papaya pero yo prefiero piña");
  rec("«papaya», a word Profe just said, is never «odd» (no «¿Dijiste…?»)", !/¿Dijiste/.test(txt(a)), txt(a));
  const lf = await p.evaluate(() => ({ s: window.__lrnForm("sabo"), h: window.__lrnForm("hací"), p: window.__lrnForm("ponido"), real: window.__lrnForm("hice"), g: window.__garbled ? window.__garbled("yo sabo la respuesta") : null, q: window.__qf ? window.__qf("yo sabo la respuesta") : "" }));
  rec("Learner forms of irregular verbs: «sabo» = «sé», «hací» = «hice», «ponido» = «puesto»; not «odd»; the checker says the real form", lf.s === "sé" && lf.h === "hice" && lf.p === "puesto" && !lf.real && !lf.g && /yo sé la respuesta/.test(lf.q), JSON.stringify(lf));
  const ck = await p.evaluate(() => [window.__vck("jugo"), window.__vck("Hugo"), window.__vck("yugo"), window.__vck("Google")]);
  rec("Sound classes: jugo = Hugo = yugo, Google one class off", ck[0] === ck[1] && ck[1] === ck[2] && ck[3].length === ck[0].length + 1, JSON.stringify(ck));

  // 8. the briefs carry the awareness and one-word rules
  const br = await p.evaluate(() => ({ c: window.__vcNote(true), f: window.__vcNote(false) }));
  rec("Briefs: answer what they actually said first; «¿Cómo se dice X?» → only the Spanish for X", /First answer what they actually said/.test(br.c) && /only the Spanish for X/.test(br.c) && /Awareness:/.test(br.f) && /give that word only/.test(br.f) && /say what was right first/.test(br.f), "");

  await p.evaluate(() => window.__vc.end());
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length);
  await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
