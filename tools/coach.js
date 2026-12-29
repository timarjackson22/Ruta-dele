  /* ==COACH== v382 — Profe coaches inside translation practice (Tab S9 FE call log 8 Dec 16:17–16:42: after every failed retry
     he said «Bien, lo practicaremos otra vez más tarde» and moved on; «puedes enseñarme las formas de verbo» was graded as an
     attempt). Now: a mistake is named (its grammar point), and when it is clear the learner needs it — a failed retry, or the
     same point missed twice — Profe offers a short review: explanation, the verb's forms, examples, then focused practice of
     that point in three kinds (whole sentences, the verb form alone, «say it in another tense»), and after three items he asks
     whether to go on, go back to mixed sentences, or talk. The learner can ask for any of it at any time («enséñame el
     subjuntivo», «quiero practicar el pretérito traduciendo», «frases con el verbo tener»). Embedded by
     tools/patch_coach.py just before trdAnswer (same scope: tCur, adBank, adGen, adCheckEs, adReadings, adConj). */
  const CO_T = {
    pres: { n: "el presente", es: "El presente dice lo que haces normalmente o ahora. Terminaciones: con -ar, o, as, a, amos, an; con -er, o, es, e, emos, en; con -ir, o, es, e, imos, en.", en: "The present: what you usually do, or are doing now." },
    pret: { n: "el pretérito", es: "El pretérito cuenta una acción terminada en un momento del pasado: ayer, el sábado, en 2019. Con -ar: é, aste, ó, amos, aron. Con -er y -ir: í, iste, ió, imos, ieron.", en: "The preterite: a finished action at a point in the past." },
    impf: { n: "el imperfecto", es: "El imperfecto describe el pasado: costumbres y cómo eran las cosas. Con -ar: aba, abas, aba, ábamos, aban. Con -er y -ir: ía, ías, ía, íamos, ían.", en: "The imperfect: past habits and descriptions — «used to», «was …ing»." },
    perf: { n: "el pretérito perfecto", es: "El pretérito perfecto une el pasado con hoy: he, has, ha, hemos, han, más el participio: hablado, comido, vivido.", en: "The present perfect: haber plus the participle, for today, this week, or ever." },
    plusc: { n: "el pluscuamperfecto", es: "El pluscuamperfecto es un pasado antes de otro pasado: había, habías, había, habíamos, habían, más el participio.", en: "The pluperfect: «had done», a past before another past." },
    fut: { n: "el futuro", es: "El futuro es el infinitivo más é, ás, á, emos, án. Algunos verbos cambian la raíz: tendré, haré, saldré, podré, diré.", en: "The future: the infinitive plus endings; a few verbs change their stem." },
    cond: { n: "el condicional", es: "El condicional es el infinitivo más ía, ías, ía, íamos, ían. Dice lo que harías: me gustaría, podría, iría.", en: "The conditional: «would»." },
    subj: { n: "el subjuntivo", es: "El subjuntivo va después de deseos, dudas y emociones con «que»: quiero que, espero que, ojalá, no creo que, es importante que, y con «aunque» para algo que todavía no pasa. Se forma desde el «yo» del presente y cambia la vocal: hablo, hable; como, coma; tengo, tenga.", en: "The subjunctive: after wishes, doubts and feelings with «que»; the vowel swaps." },
    subjRa: { n: "el imperfecto de subjuntivo", es: "El imperfecto de subjuntivo sale del pretérito: hablaron, hablara; tuvieron, tuviera. Va con «si» y con deseos en pasado: ojalá tuviera, quería que vinieras.", en: "The past subjunctive: built from the preterite «they» form." },
    si: { n: "las frases con «si»", es: "Si más presente, y después presente o futuro: si llueve, me quedo. Si más imperfecto de subjuntivo, y después condicional: si tuviera tiempo, viajaría.", en: "«If» sentences: real ones with the present, imagined ones with the past subjunctive and «would»." },
    imp: { n: "el imperativo", es: "El imperativo da órdenes. Con tú se usa la forma de «él»: habla, come. Con usted, la del subjuntivo: hable, coma. En negativo siempre subjuntivo: no hables.", en: "Commands: tú uses the «he» form; usted and all negatives use the subjunctive." },
    /* v449 */ ph: { n: "«he visto» y «había visto»", es: "«He visto» une el pasado con ahora. «Había visto» es un pasado antes de otro pasado. Solo cambia la primera palabra.", en: "'Have' is he, has, ha, hemos, han. 'Had' is había. The participle never changes.", ex: [["Ya lo he visto.", "I've already seen it."], ["Ya había salido cuando llegué.", "She had already left when I arrived."]] },
    /* v447 */ pi: { n: "el pretérito y el imperfecto", es: "El pretérito cuenta lo que pasó y terminó. El imperfecto describe la escena, las costumbres y cómo eran las cosas.", en: "Ask yourself: was it already going on, or did it happen and finish?", ex: [["Leía cuando sonó el teléfono.", "I was reading when the phone rang."], ["Íbamos a la playa todos los domingos.", "We used to go to the beach every Sunday."], ["Ayer fuimos a la playa.", "Yesterday we went to the beach."]] },
    serestar: { n: "ser y estar", es: "Ser dice qué es algo: origen, profesión, carácter, la hora. Estar dice dónde está y cómo está ahora.", en: "Ser: what something is. Estar: where it is and how it is now.", ex: [["Soy de Panamá.", "I'm from Panama."], ["Estoy en casa.", "I'm at home."], ["Hoy estoy cansado.", "Today I'm tired."]] },
    porpara: { n: "por y para", es: "Para mira a la meta: destino, para quién, para qué. Por mira a la causa o al camino: por qué, por dónde, a cambio de qué.", en: "Para points to the goal; por to the cause or the way.", ex: [["Este regalo es para ti.", "This present is for you."], ["Gracias por todo.", "Thanks for everything."], ["Paseamos por el parque.", "We walk through the park."]] },
    agree: { n: "la concordancia", es: "El artículo y el adjetivo van como el nombre: masculino o femenino, singular o plural.", en: "Articles and adjectives match the noun in gender and number.", ex: [["el niño alto", "the tall boy"], ["la niña alta", "the tall girl"], ["los niños altos", "the tall children"]] },
    article: { n: "los artículos", es: "El, la, los, las es «the»; un, una, unos, unas es «a» o «some». En español se usa el artículo más que en inglés: me gusta el café; los lunes trabajo.", en: "Spanish uses «the» more than English: for things in general and for days.", ex: [["Me gusta el café.", "I like coffee."], ["Los lunes trabajo.", "I work on Mondays."], ["Tengo un perro.", "I have a dog."]] },
  };
  const CO_TENSE = ["pres", "pret", "impf", "perf", "plusc", "fut", "cond", "subj", "subjRa", "si", "imp"];
  const coName = (k) => (CO_T[k] ? CO_T[k].n : k);
  // the learner's words → a grammar point and/or a verb
  function coWant(q) {
    const T = [[/imperfecto de subjuntivo|subjuntivo (pasado|imperfecto)|past subjunctive/, "subjRa"], [/frases? con si\b|condicionales? con si|if.clauses?|oraciones? (con|de) si\b/, "si"], [/subjuntivo|subjunctive/, "subj"], [/condicional|conditional/, "cond"], [/futuro|future/, "fut"], [/pluscuamperfecto|pluperfect|past perfect/, "plusc"], [/(?:^|[^a-záéíóúñ])(?:pret[eé]rito )?perfecto|present perfect/, "perf"], [/imperfecto|imperfect|used to/, "impf"], [/pret[eé]rito|preterite|indefinido|pasado|past tense|(?:^|\s)(?:in the|the|el|en el) past(?![a-z])/, "pret"], [/imperativo|imperative|mandatos|[oó]rdenes|commands/, "imp"], [/presente|present tense/, "pres"], [/ser (y|o|vs) estar/, "serestar"], [/por (y|o|vs) para/, "porpara"], [/concordancia|g[eé]nero|masculino y femenino|agreement|gender/, "agree"], [/art[ií]culos|articles/, "article"]];
    let topic = null; for (const [re, k] of T) if (re.test(q)) { topic = k; break; }
    let verb = null; const m = /(?:verbo|verb|formas? de(?:l)?(?: verbo)?|conjugar|conjugaci[oó]n de|frases con|oraciones con) ([a-záéíóúñ]+(?:ar|er|ir|ír))\b/.exec(q);
    if (m) { try { verb = adConj(m[1]) && adConj(m[1]).pres ? m[1].replace(/í/, "i") : null; } catch (e) {} }
    return topic || verb ? { topic, verb } : null;
  }
  /* v445: every tense or point named, in the order it was said («el imperfecto y el perfecto») */
  function coWants(q) { const out = [], add = (re, k) => { const m = re.exec(q); if (m) out.push([m.index, k]); };
    add(/pluscuamperfecto|pluperfect|past perfect/, "plusc"); add(/(?:^|[^a-záéíóúñ])perfecto|present perfect/, "perf"); add(/imperfecto|imperfect(?!o)|used to/, "impf"); add(/pret[eé]rito(?! (?:im|pluscuam)?perfecto)|preterite|indefinido/, "pret"); add(/condicional|conditional/, "cond"); add(/futuro|future/, "fut"); add(/subjuntivo|subjunctive/, "subj"); add(/(?:el|tiempo|en) presente|present tense/, "pres");
    return [...new Set(out.sort((a, b) => a[0] - b[0]).map((x) => x[1]))]; }
  // the grammar point of a missed sentence: what the checker found, else the item's tense
  function coTopicOf(chk, it) {
    const I = (chk && chk.issues) || [];
    const ART = /^(el|la|los|las|un|una|unos|unas|al|del)$/i;
    for (const x of I) if (/^(serestar|porpara|agree|article)$/.test(x.type)) { /* v390 (07:09: «de una panadería» for «en la panadería» — a preposition slip — got «los artículos te está costando»): an article slip is two articles of different gender or number for the same noun, with nothing else wrong around it */
      if (x.type === "article" && (!(x.l && x.a && ART.test(x.l) && ART.test(x.a)) || I.some((y) => y !== x && /^(missing|extra|usage|verb)$/.test(y.type) || (y !== x && y.l && /^(de|en|a|por|para|con)$/i.test(y.l)) || (y !== x && y.a && /^(de|en|a|por|para|con)$/i.test(y.a))))) continue;
      return x.type; }
    const v = I.find((x) => (x.type === "verb" || x.type === "usage") && x.a);
    if (v) { try { const rd = adReadings(String(v.a).toLowerCase()).map((r) => r.t).filter((t) => CO_TENSE.includes(t)); if (rd.length) { if (it.tags && it.tags.includes("v:perf") && rd.includes("pres")) return "perf"; return rd.find((t) => t !== "pres") || rd[0]; } } catch (e) {} }
    if (!I.some((x) => x.type === "verb" || x.type === "order" || x.type === "missing" || x.type === "extra")) return null; // a vocabulary slip: no grammar lesson
    const tg = (it && it.tags) || []; if (tg.includes("g:si")) return "si";
    const t0 = ["subjRa", "subj", "cond", "fut", "plusc", "perf", "impf", "pret", "imp"].find((t) => tg.includes("v:" + t));
    /* v389 (S24 call 9 Dec 05:43: «es posible que salga tarde» — «salga» right — got «Veo que el subjuntivo te está costando»): the item's
       tense is blamed only when the learner's answer lacks its verb form */
    if (t0 && chk && chk.best && chk.best.L) { try { const nz = (w) => String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), L = new Set(chk.best.L.map(nz));
      const fs = (String((it.ans || [])[0] || "").toLowerCase().match(/[a-záéíóúüñ]+/g) || []).filter((w) => { try { return adReadings(w).some((r) => r.t === t0); } catch (e) { return false; } });
      if (fs.length && fs.every((w) => L.has(nz(w)))) return null; } catch (e) {} }
    return t0 || null; /* v390 (07:16: «para quedo saludable» for «para estar en forma» got «ser y estar te está costando»): ser/estar is blamed only when the checker saw one used for the other */
  }
  // the item's own verb and tense («enséñame las formas de este verbo»)
  function coItemVerb(it) {
    if (!it) return null; if (it.verb) return { v: it.verb, t: it.t || null };
    const ws = String((it.ans || [])[0] || "").toLowerCase().match(/[a-záéíóúñü]+/g) || [];
    for (const w of ws) { if (/^(el|la|los|las|un|una|de|que|a|en|y|o|se|me|te|lo|le|no|si|ya|muy|mi|tu|su|es|hay)$/.test(w) && ws.length > 2) continue;
      try { const rd = adReadings(w).filter((r) => CO_TENSE.includes(r.t)); if (rd.length) { const r = rd.find((x) => x.t !== "pres") || rd[0]; return { v: r.v, t: r.t }; } } catch (e) {} }
    return null;
  }
  const CO_PRON = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"];
  function coForms(v, t) {
    try { const R = adConj(v); if (t === "imp") return "tú " + R.imp.tu + ", usted " + R.imp.ud + ", ustedes " + R.imp.uds;
      const pick = typeof S !== "undefined" && S.region === "es" ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 5];
      if (t === "perf" || t === "plusc") { const H = adConj("haber")[t === "perf" ? "pres" : "impf"]; return pick.map((i) => CO_PRON[i] + " " + H[i] + " " + R.part).join(", "); }
      const A = R[t === "si" ? "subjRa" : t]; if (!A) return "";
      return pick.map((i) => (t === "subj" || t === "subjRa" ? "que " : "") + CO_PRON[i] + " " + A[i]).join(", "); } catch (e) { return ""; }
  }
  function coLesson(k, it, lv) {
    const T = CO_T[k]; if (!T) return ""; window.__lastSrc = { topic: T.n, at: Date.now() }; /* v404: where this explanation came from (provenance for the AI) */
    const iv = coItemVerb(it), v = (iv && iv.v) || "hablar", parts = ["Vamos a repasar " + T.n + ".", T.es];
    if (CO_TENSE.includes(k) && k !== "si") { const f = coForms(v, k); if (f) parts.push("Con «" + v + "»: " + f + "."); }
    let ex = T.ex || [];
    if (!ex.length) { for (let i = 0; i < 6 && ex.length < 2; i++) { try { const g = adGen(lv, k, null, true); const es = g.dir === "en-es" ? g.ans[0] : g.src, en = g.dir === "en-es" ? g.src.replace(/\s*\([^)]*\)/g, "") : g.ans[0]; if (es && !ex.some((x) => x[0] === es)) ex.push([es, en]); } catch (e) {} } }
    if (ex.length) parts.push("Ejemplos: " + ex.slice(0, 3).map((x) => "«" + String(x[0]).replace(/[.]+$/, "") + "»" + (x[1] ? ", " + String(x[1]).replace(/[.]+$/, "") : "")).join("; ") + ".");
    parts.push(T.en); /* v383: «In English:» was spoken as «In» */
    /* v388: each part's language is registered, so the Spanish voice says the Spanish and the English voice the English — never cut
       at a Spanish word inside an English sentence (#41: «Ser says what something is; estar says…») */
    try { const M = window.__langMark; if (M) { M(T.es, true); M(T.en, false); ex.slice(0, 3).forEach((x) => { M(String(x[0]).replace(/[.]+$/, ""), true); if (x[1]) M(String(x[1]).replace(/[.]+$/, ""), false); }); } } catch (e) {}
    try { if (window.__vc && window.__vc.st) window.__vc.st.coachNow = 1; } catch (e) {} // the call lets this one English line through
    return parts.join(" ");
  }
  // a focused item: one of three kinds, for the point (and verb) being practised
  function coPick(D, lv, max) {
    if (/^p[ih]$/.test(D.focus)) return lsPick(D); // v447: the mixed round
    const v = D.fverb, lvT = { a1: ["pres", "pret", "fut"], a2: ["pres", "pret", "impf", "fut", "perf"] }[lv] || ["pres", "pret", "impf", "fut", "perf", "cond", "subj"];
    const k = D.focus || (v ? lvT[Math.floor(Math.random() * lvT.length)] : null), tense = CO_TENSE.includes(k), kind = ["sent", "form", "trans"][(D.fk = (D.fk || 0) + 1) % 3];
    const seen = (it) => D.seen.includes(it.id);
    if (tense && kind === "form" && k !== "si") { try { return adGenForm(lv, k, v); } catch (e) {} }
    if (tense && kind === "trans" && !/^(si|imp|subjRa|plusc)$/.test(k)) { try { return adGenTrans(lv, k, v); } catch (e) {} }
    if ((k === "agree" || k === "article") && kind !== "sent") { try { return adGenAgree(lv); } catch (e) {} } /* v383 */
    if (k === "serestar") { try { return window.__adGenSerEstar(D.seen); } catch (e) {} } /* v390 */
    let B = []; try { B = adBank(lv).filter((it) => it.dir === "en-es" && it.len <= max && !seen(it) && it.src.length < 90 && (k ? it.tags.includes(k === "si" ? "g:si" : tense ? "v:" + k : "g:" + k) : true) && (!v || String((it.ans || [])[0] || "").toLowerCase().split(/[^a-záéíóúñü]+/).some((w) => { try { return adReadings(w).some((r) => r.v === v); } catch (e) { return false; } }))); } catch (e) {}
    const genOK = !v || (typeof AD_VERBS !== "undefined" && AD_VERBS.some((x) => x[0] === v));
    if (B.length && (!tense || !genOK || Math.random() < 0.6)) return B[Math.floor(Math.random() * B.length)];
    if ((tense || v) && genOK) { for (let i = 0; i < 8; i++) { try { const g = adGen(lv, k && tense ? k : null, v, true); if (g.dir === "en-es") return g; } catch (e) {} } }
    if (k === "agree" || k === "article") { try { return adGenAgree(lv); } catch (e) {} }
    return B[0] || null;
  }
  // next() with a focus: 3 items, then «¿seguimos?»
  function coNext(D, lv, max, ask) {
    if (!D.focus && !D.fverb) return null;
    const per = /^p[ih]$/.test(D.focus) ? 8 : 3; if ((D.fn || 0) >= per && !D.fq) { D.fq = 1; D.fn = 0; const okN = Math.min(per, D.fok || 0); D.fok = 0; /* v390 (S24 9 Dec 07:08, 07:13: «Llevas cuatro de tres», «seis de tres»): the count starts again with every round */ return " Llevas " + okN + " de " + per + " bien con " + (D.focus ? coName(D.focus) : "«" + D.fverb + "»") + ". ¿Seguimos con esto, volvemos a frases variadas, o hablamos de otra cosa?"; }
    const it = coPick(D, lv, max); if (!it) { D.focus = D.fverb = null; return null; }
    D.it = it; D.seen.push(it.id); D.tries = 0; D.n++; D.fn = (D.fn || 0) + 1; D.total = Math.max(D.total, D.n + 3); if (D.noLead) { D.noLead = 0; return " " + ask(D); } if (/^p[ih]$/.test(D.focus) && trdEn()) return " " + vary("nextEn", VY.nextEn) + " " + lsAsk(D); /* v447 */ return " " + (window.__vary ? window.__vary("nextAsk", window.__VY.nextAsk) : "Ahora:") + " " + ask(D); /* v414: varied lead-in */
  }
  const CO_YES = /^(s[ií]|vale|dale|claro|ok(ay)?|bueno|por favor|yes|sure|perfecto|de acuerdo|venga|me gustar[ií]a|quiero|est[aá] bien|good|please|ejemplos?|con ejemplos|dame (un |unos )?ejemplos?|expl[ií]ca(me|lo)?|ens[eé][ñn]ame|por qu[eé] no|why not|examples?|go ahead|let'?s do it|okey)(?![a-záéíóúñ])/; /* v389 (05:43:20: «ejemplos» was taken as no) */
  const CO_NO = /^(no|seguimos|sigue|sigamos|contin[uú]\w*|ahora no|despu[eé]s|luego|m[aá]s tarde|next|skip|siguiente|otra frase)(?![a-záéíóúñ])/;
  const CO_TEACH = /(ens[eé][nñ]a(me|rme)|ense[nñ]ar|expl[ií]ca(me|r|rme)|me explicas|quiero (repasar|aprender|entender)|repas(emos|ar)|teach me|explain|can you (show|teach)|c[oó]mo (se usa|funciona|se forma)|no entiendo (el|la|los|las|c[oó]mo) |las formas)/;
  // the learner's turn while a focus, an offer or the «¿seguimos?» question is open — or a request to be taught
  function coIn(D, text, q, nw, lv, max, ask, next) {
    if (D.offer) { const k = D.offer; D.offer = null;
      if (CO_YES.test(q) && !/^no\b/.test(q)) { D.focus = k; D.fverb = null; D.fn = 0; D.fok = 0; D.fq = 0; D.taught = (D.taught || []).concat(k); try { window.__vlog("call", "coach: review of " + k + " accepted"); } catch (e) {} return coLesson(k, D.it, lv) + " Vamos a practicar." + next(D).replace(/^ Ahora:/, ""); }
      if (CO_NO.test(q) || nw <= 3) { D.declined = (D.declined || []).concat(k); return "Vale, seguimos." + next(D); }
    }
    if (D.fq && CO_TEACH.test(q) && nw <= 16) D.fq = 0; /* v385 (S24 22:50:41: «puedes enseñarme» after «¿Seguimos con esto…?» got «¡Seguimos!»): a request to be taught is answered first */
    if (D.fq) { D.fq = 0;
      if (/(variad|mezcl|otras? (frases|cosas)|normal|volv(er|amos)|diferentes|random)/.test(q)) { D.focus = D.fverb = null; D.total = D.n + 3; return "Vale, frases variadas." + next(D); }
      if (/(hablar|conversar|otra cosa|cambiar|tema|para(r|mos)?$|basta|terminar|stop|ya est[aá])/.test(q)) { D.done = 1; ssDone("trd", "traducción", D.ok, Math.max(1, D.n)); return "Muy bien. " + ssRecap() + " ¿De qué quieres hablar?"; }
      if (/(segu|sigamos|m[aá]s|otra|s[ií]|contin|vale|dale|ok)/.test(q) || nw <= 3) return "¡Seguimos!" + next(D);
    }
    // «enséñame…», «explícame el subjuntivo», «puedes enseñarme las formas de (verbo)» — even mid-sentence
    /* v389 (05:44:32: «Can you explain again» started a lesson on «el presente» while the item was a subjunctive one): «again / otra vez /
       de nuevo» asks for the explanation again — not for a new lesson (the AI answers it, then the same sentence) */
    if (/(again|otra vez|de nuevo|una vez m[aá]s)/.test(q) && !coWant(q)) { D.side = 1; return null; }
    /* v406 (Tab S9 FE call 10 Dec 22:02–22:04: «¿puedes explicarme si en Latinoamérica se usa mucho el perfecto?» got the canned
       perfect-tense lesson twice): a question about where or how much a form is used is a real question — the AI answers it (it sees
       the item), then the same sentence */
    if (CO_TEACH.test(q) && /(latino?am[eé]ric|latin ?am[eé]ric|espa[nñ]a|spain|m[eé]xico|se usa(n)?( mucho| m[aá]s)?|usan mucho|m[aá]s com[uú]n|m[aá]s usad|diferencia entre|difference between|which is more|used (a lot|more)|in (latin america|spain))/.test(q)) { D.side = 1; try { window.__vlog("call", "coach: a question about usage → answered, not the canned lesson"); } catch (e) {} return "\u0000side"; }
    if (CO_TEACH.test(q) && /(diferencia|difference)/.test(q) && !coWant(q)) { D.side = 1; return "\u0000side"; } /* v454 (S24 21:35:16: «puedes explicar la diferencia» got the lesson on the present) */
    if (CO_TEACH.test(q) && nw <= 16) {
      const w = coWant(q) || {}; let k = w.topic; const iv = coItemVerb(D.it);
      const tgT = (() => { const tg = (D.it && D.it.tags) || []; return tg.includes("g:si") ? "si" : ["subjRa", "subj", "cond", "fut", "plusc", "perf", "impf", "pret", "imp", "pres"].find((t) => tg.includes("v:" + t)) || (D.it && D.it.t) || null; })(); /* v389: the item's own point first */
      if (!k && w.verb) { D.fverb = w.verb; D.focus = tgT || (iv && iv.t) || null; }
      if (!k && tgT && CO_T[tgT]) k = tgT; if (!k && iv && iv.t) k = iv.t; if (!k) k = coTopicOf(null, D.it) || "pres";
      if (w.verb && !CO_T[k]) k = "pres";
      D.focus = k; if (w.verb) D.fverb = w.verb; D.fn = 0; D.fok = 0; D.fq = 0; D.taught = (D.taught || []).concat(k);
      try { window.__vlog("call", "coach: taught " + k + (w.verb ? " with " + w.verb : "") + " on request"); } catch (e) {}
      const it0 = w.verb ? { verb: w.verb, t: k } : D.it;
      D.noLead = 1; return coLesson(k, it0, lv) + " Vamos a practicar." + next(D); /* v392: not «Vamos a practicar. Ahora: …» */
    }
    return null;
  }
  // a miss: remember the point; after a failed retry (or the 2nd miss of a point) offer a review
  function coMiss(D, chk) { const k = coTopicOf(chk, D.it); D.mk = k; if (k && D.missAt !== D.n + ":" + k) { D.missAt = D.n + ":" + k; /* v390: once per sentence, not once per try */ D.miss = D.miss || {}; D.miss[k] = (D.miss[k] || 0) + 1; } if (D.focus) D.fbad = (D.fbad || 0) + 1; return k; }
  function coOffer(D, failed) {
    const k = D.mk; if (!k || !CO_T[k] || D.offer || /^p[ih]$/.test(D.focus)) return null;
    if ((D.declined || []).includes(k) || ((D.taught || []).includes(k) && D.focus === k)) return null;
    const n = (D.miss && D.miss[k]) || 0; if (!failed) return null; /* v390: never right after a correct retry («¡Eso es! Veo que… te está costando») */
    if (D.lastOffer && D.n - D.lastOffer < 3) return null;
    D.offer = k; D.lastOffer = D.n; try { window.__vlog("call", "coach: offered a review of " + k + " (" + n + "× missed)"); } catch (e) {}
    return "Veo que " + coName(k) + (/^(los|las) /.test(coName(k)) ? " te están costando" : " te está costando") + (n >= 2 ? " (" + n + " veces hoy)" : "") + ". ¿Quieres que lo repasemos un momento? Te lo explico con ejemplos y practicamos unas frases. ¿Sí, o seguimos?";
  }
  // the learner restarts and the phone hears every try: the last complete try counts; the phone's other hearings count too
  /* v420 (S24 13 Dec 21:24–21:28: «vivía en chiche / teacher / teatro / Chile» for «vivía en Chitré» — four tries, three breakdowns):
     a place or person's name in the answer that the phone wrote as another word is the learner's name, when it sits where the name
     sits (after the same word, or at the end) and sounds like it. Only capitalised names of the answer, never ordinary words. */
  const coSk = (w) => String(w || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ]/g, "").replace(/ch/g, "C").replace(/qu/g, "k").replace(/c([ei])/g, "s$1").replace(/c/g, "k").replace(/z/g, "s").replace(/v/g, "b").replace(/h/g, "").replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1");
  const coLcs = (a, b) => { const d = Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let pr = 0; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = a[i - 1] === b[j - 1] ? pr + 1 : Math.max(d[j], d[j - 1]); pr = t; } } return d[b.length]; };
  function coNameFix(text, it) { try { const out = []; let W = String(text).split(/\s+/).filter(Boolean); const acc = (w) => String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ0-9]/g, "");
      (it.ans || []).forEach((a) => { const T = String(a).split(/\s+/); T.forEach((t, i) => { const n = t.replace(/[^\p{L}]/gu, ""); if (i === 0 || /[.?!:]$/.test(T[i - 1]) || /^[¿¡]/.test(t) /* v445 (Tab 22 Dec 19:10: «dámelos» → «Dámelas», «I went by the sound»): a capital that only starts a sentence is not a name */ || n.length < 3 || n.charAt(0) !== n.charAt(0).toUpperCase() || n.charAt(0) === n.charAt(0).toLowerCase()) return;
          const prev = i > 0 ? acc(T[i - 1]) : "", last = i === T.length - 1, kn = coSk(n);
          if (W.some((w) => acc(w) === acc(n))) return;
          for (let k = 0; k < W.length; k++) { const w = W[k], aw = acc(w); if (!aw || aw.length < 2) continue; if (T.some((x) => acc(x) === aw)) continue; const pos = (prev && k > 0 && acc(W[k - 1]) === prev) || (last && k === W.length - 1 && !prev); if (!pos) continue;
            const kw = coSk(w), sim = kw && kn ? coLcs(kw, kn) / Math.max(kw.length, kn.length) : 0; if (!(kw.charAt(0) === kn.charAt(0) || sim >= 0.5)) continue;
            out.push([w, n]); W[k] = n; break; } }); });
      return out.length ? { text: W.join(" "), fix: out } : null; } catch (e) { return null; } }
  /* v422 (S24 13 Dec 23:44–23:46: «the best hacer una cita», «the best pedir cita» for «Debes…» — the phone wrote «debes» as the English
     «the best» four times; one try went to the AI as an English question): English words that SOUND like a word of the answer (one or
     two words joined; t ≈ d; a final t after s is dropped) become that word. Only English words that aren't Spanish, only answer words
     of 4+ letters that weren't heard as such. */
  const coEnK = (w) => coSk(w).replace(/t/g, "d").replace(/f/g, "b").replace(/sd$/, "s"); /* v447: f = v («dos faces» = «dos veces») */
  /* v447 (voice lesson 22 Dec): short past forms an English ear writes as English words; only when the answer has the Spanish word and it wasn't heard */
  const CO_HEAR = [["i hear|i heard|i here|ah yeah", "ayer"], ["a seal|a sear|a zeal|he so|easel|iso", "hizo"], ["komi|call me|coming|commie", "comí"], ["super|soup eh|soupe", "supe"], ["a sea a|a see a|así|asia|a sia", "hacía"], ["poo they|pooday|put they", "pude"], ["faces|basis|vases", "veces"], ["d|dee|the", "di"], ["fool eh|foo eh|fway", "fue"], ["leah|lee a", "leía"], ["vivian|bebia", "vivía"], ["terrier|tenia", "tenía"], ["ven|ben|an|in|hen|em", "en"], ["ah|uh", "a"], ["kay|key", "que"]]; /* v453 (Tab 28 Dec 17:29: «nació ven ciudad de Panamá» for «en»: «ven means 'they see'») */
  function coHear(text, it) { try { const acc = (w) => String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), A = acc((it.ans || []).join(" ")), out = []; let t = String(text);
      for (const [alts, es] of CO_HEAR) { if (!new RegExp("(^|[^a-zñ])" + acc(es) + "(?![a-zñ])").test(A) || new RegExp("(^|[^a-zñ])" + acc(es) + "(?![a-zñ])").test(acc(t))) continue;
        const m = new RegExp("(^|\\s)(" + alts + ")(?=\\s|$)", "i").exec(t); if (!m || new RegExp("(^|[^a-zñ])" + acc(m[2]) + "(?![a-zñ])").test(A)) continue; const c = t.slice(0, m.index) + m[1] + es + t.slice(m.index + m[0].length);
        let a = null, b = null; try { a = adCheckEs(t, it); b = adCheckEs(c, it); } catch (e) {} if (b && b.best && (b.ok || (a && a.best && b.best.d < a.best.d))) { out.push([m[2], es]); t = c.replace(/\s+/g, " ").trim(); } }
      return out.length ? { text: t, fix: out } : null; } catch (e) { return null; } }
  function coEnFix(text, it) { try { const L = window.__raLex && window.__raLex(); if (!L || !L.en || !L.en.has) return null; const acc = (w) => String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ]/g, "");
      const isEn = (w) => { if (/[áéíóúñü]/i.test(w)) return false; /* v423 (audit): «admití» lost its «í» and read as English «admit» */ const a = String(w).toLowerCase().replace(/[^a-z']/g, ""); return !!a && L.en.has(a) && !(L.es && L.es.has && L.es.has(a)) && !(typeof TG !== "undefined" && TG[a]); };
      const A = []; (it.ans || []).forEach((a) => String(a).split(/\s+/).forEach((t) => { const n = t.replace(/[^\p{L}]/gu, ""); if (n.length >= 4 && !A.some((x) => acc(x) === acc(n))) A.push(n); }));
      let W = String(text).split(/\s+/).filter(Boolean); const out = [];
      for (let k = 0; k < W.length; k++) { for (const span of [2, 1]) { if (k + span > W.length) continue; const ws = W.slice(k, k + span); if (!ws.every(isEn)) continue; const key = coEnK(ws.join(""));
          if (key.length < 2) continue; const hit = A.find((n) => !W.some((w) => acc(w) === acc(n)) && coEnK(n) === key); if (!hit) continue;
          out.push([ws.join(" "), hit]); W.splice(k, span, hit); break; } }
      return out.length ? { text: W.join(" "), fix: out } : null; } catch (e) { return null; } }
  /* v445 (Tab 22 Dec 19:17: «Noé es un problema…» for «No es…» got «It's «No» here, not «Noé»»): one to three heard words that sound exactly
     like one to three words of the answer, split or spelled another way, and that hold a name or a non-Spanish word, are the phone's spelling.
     Real Spanish words are never touched. */
  function coJoinFix(text, it) { try { let W = String(text).split(/\s+/).filter(Boolean); const out = [], bare = (w) => String(w).toLowerCase().replace(/[^a-záéíóúüñ]/g, ""), na = (w) => String(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const odd = (w) => /^[A-ZÁÉÍÓÚÑ]/.test(w) && w.length > 1 && !(it.ans || []).some((a) => String(a).includes(w)) || coEs(bare(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "")) === false;
      const A = (it.ans || []).map((a) => String(a).split(/\s+/).map(bare).filter(Boolean));
      for (let k = 0; k < W.length; k++) { let done = false; for (let n = 3; n >= 1 && !done; n--) { if (k + n > W.length) continue; const H = W.slice(k, k + n), Hb = H.map(bare); if (H.some((w) => /\d/.test(w)) || Hb.some((w) => !w) || !H.some((w, x) => odd(w) && !A.some((M) => M.some((y) => na(y) === na(Hb[x]))))) continue; /* digits, and words the answer has, are not misspellings */ const key = coSnd(H.join("")); if (key.length < 3) continue;
          for (const M of A) { for (let j = 0; j < M.length && !done; j++) for (let m = 1; m <= 3 && j + m <= M.length; m++) { const T = M.slice(j, j + m); if (coSnd(T.join("")) !== key || T.some((x) => Hb.includes(x)) && !(m === n && H.some((w, x) => /^\p{Lu}\p{Ll}/u.test(w) && !T.includes(Hb[x]) && coEs(Hb[x]) === false && coEs(na(Hb[x])) === false))) continue; /* a word already right on either side is not part of the slip («querías saber» is not «quería saber») */ out.push([H.join(" "), T.join(" ")]); W.splice(k, n, ...T); done = true; break; } if (done) break; } } }
      return out.length ? { text: W.join(" "), fix: out } : null; } catch (e) { return null; } }
  function coBest(text, it) {
    try { if (window.__adSleepErr && window.__adSleepErr(text, it)) return adCheckEs(text, it); } catch (e) {} /* v447: «me dormía…» is not cut down to «dormía…» */
    { const h = coHear(text, it); if (h) { try { window.__vlog("call", "heard English for Spanish: " + h.fix.map((x) => "«" + x[0] + "» → «" + x[1] + "»").join(", ")); } catch (e) {} const r0 = coBest(h.text, it); if (r0 && r0.ok) { r0.heardAs = h.text; r0.nameFix = (r0.nameFix || []).concat(h.fix); return r0; } text = h.text; } } /* v447 */
    { const jf = coJoinFix(text, it); if (jf) { try { window.__vlog("call", "same sound, other spelling: " + jf.fix.map((x) => "«" + x[0] + "» → «" + x[1] + "»").join(", ")); } catch (e) {} const r = coBest(jf.text, it); if (r) { r.nameFix = (r.nameFix || []).concat(jf.fix); if (!r.heardAs) r.heardAs = jf.text; } return r; } }
    const ef = coEnFix(text, it); if (ef) { try { window.__vlog("call", "heard English for Spanish: " + ef.fix.map((x) => "«" + x[0] + "» → «" + x[1] + "»").join(", ")); } catch (e) {} text = ef.text; }
    const nf = coNameFix(text, it); if (nf) { try { window.__vlog("call", "heard a name: " + nf.fix.map((x) => "«" + x[0] + "» → «" + x[1] + "»").join(", ")); } catch (e) {} text = nf.text; }
    const r0 = coBest0(text, it); if (r0 && nf) { r0.nameFix = nf.fix; if (!r0.heardAs) r0.heardAs = text; } if (r0 && ef) { r0.nameFix = (r0.nameFix || []).concat(ef.fix); if (!r0.heardAs) r0.heardAs = text; } return r0; }
  function coBest0(text, it) {
    let best = adCheckEs(text, it); if (best && best.ok) return best;
    const M = adToks(String(it.ans[0])).length, W = String(text).split(/\s+/).filter(Boolean), cands = [];
    for (let i = 1; i < W.length; i++) { const n = W.length - i; if (n >= Math.max(1, Math.floor(M * 0.6)) && n <= Math.ceil(M * 1.6) + 1) cands.push(W.slice(i).join(" ")); }
    try { const L = window.__sttLast; if (L && !L.typed && Date.now() - (L.at || 0) < 8000 && L.segs && L.segs.length) { const segs = L.segs, pre = segs.slice(0, -1).map((a) => a[0] || "").join(" ");
        (segs[segs.length - 1] || []).slice(1, 5).forEach((a) => { cands.push((pre + " " + a).trim()); cands.push(a); }); } } catch (e) {}
    /* v416 (Tab S9 FE 12 Dec 21:34: «te llamaré en la mañana» was graded as its tail «la mañana» — «0 right, after la add the word for
       I will call»): a shorter tail replaces the whole answer only when it is really a second try — the words dropped before it share a
       word with it («yo pagué salí | yo pagué y salí», «creemos que trabajar… | tendremos que trabajar…») */
    const cw = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-zñ]+/g) || [], CO_SM = /^(el|la|los|las|un|una|y|e|o|de|del|a|al|en|que|se|te|me|le|lo|nos|mi|tu|su|con|por|para|no|es)$/;
    const reTry = (c) => { const tail = cw(c), head = cw(String(text).slice(0, Math.max(0, String(text).length - String(c).length))); if (!head.length) return true; const T = new Set(tail.filter((w) => !CO_SM.test(w) && w.length > 2)); return head.some((w) => T.has(w)) || (tail[0] && head.includes(tail[0]) && !CO_SM.test(tail[0])); };
    for (const c of cands.slice(0, 24)) { let r = null; try { r = adCheckEs(c, it); } catch (e) {} if (!r) continue; const sfx = String(text).endsWith(c) && c !== String(text); if (sfx && !reTry(c)) continue; if (r.ok) { try { window.__vlog("call", "graded the try «" + c.slice(0, 60) + "» (the phone heard more)"); } catch (e) {} r.heardAs = c; return r; } if (!best || (r.best && best.best && r.best.d < best.best.d)) best = r; }
    /* v383 (S24 log 8 Dec 19:55: «el transporte de public en Panamá a mejorar O mucho» for «…transporte público en Panamá ha mejorado
       mucho» — the phone wrote «público» as «public» and «ha mejorado» as «a mejorar O»; Profe then offered a review of agreement).
       A SPOKEN answer whose only differences from the model are sound slips of the phone (coSndOk) is right: Profe says the sentence
       so the learner hears it, and no grammar point is blamed. A real other word («mejoró», «no», «la») is never excused. */
    try { const L = window.__sttLast; if (L && !L.typed && Date.now() - (L.at || 0) < 8000) {
        for (const a of it.ans || []) { if (!coSndOk(text, a)) continue; let r = null; try { r = adCheckEs(a, it); } catch (e) {} if (r && r.ok) { r.snd = true; r.heardAs = text; r.model = a; try { window.__vlog("call", "phone slips only (heard «" + String(text).slice(0, 60) + "»): counted as right"); } catch (e) {} return r; } } } } catch (e) {}
    return best;
  }
  const coSnd = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ]/g, "").replace(/h/g, "").replace(/v/g, "b").replace(/qu/g, "k").replace(/c([ei])/g, "s$1").replace(/z/g, "s").replace(/c/g, "k").replace(/ll/g, "y").replace(/g([ei])/g, "j$1").replace(/(.)\1+/g, "$1");
  const coW = (t) => (" " + String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ ]/g, " ") + " ").replace(/ (?:yo )?(?:pienso|creo) que /g, " creo que ").split(/\s+/).filter(Boolean);
  const coEs = (w) => { try { const LX = typeof raLex === "function" ? raLex() : null; if (!LX) return null; if (LX.esN && LX.esN.has(w)) return true; if (LX.es && LX.es.has(w)) return true; const vf = window.__verbForms && window.__verbForms(); if (vf && vf.has && vf.has(w)) return true; return /^(?:a|e|o|y|u|de|en|el|la|lo|ha|he|un|mi|tu|su|se|te|me|le|ya|no|si|es)$/.test(w); } catch (e) { return null; } };
  const CO_FILL = /^(?:ah|eh|um|mm|o|e|de|a)$/;
  function coSndOk(said, model) {
    { const sl = " " + String(said).toLowerCase().replace(/[.,;:!¡¿?]/g, "") + " ", ml = " " + String(model).toLowerCase().replace(/[.,;:!¡¿?]/g, "") + " "; const m = / al ([a-záéíóúñü]+) /.exec(sl); if (m && ml.includes(" a la " + m[1] + " ") || (/ a la ([a-záéíóúñü]+) /.exec(sl) || [])[1] && ml.includes(" al " + / a la ([a-záéíóúñü]+) /.exec(sl)[1] + " ")) return false; } /* v447: «al playa» is a gender mistake, not the phone's spelling */
    const H = coW(said), M = coW(model); if (!H.length || !M.length) return false;
    const T = []; for (let i = 0; i <= H.length; i++) { T[i] = []; for (let j = 0; j <= M.length; j++) T[i][j] = !i || !j ? 0 : H[i - 1] === M[j - 1] ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1]); }
    const gaps = []; let i = H.length, j = M.length, h = [], m = [];
    while (i > 0 || j > 0) { if (i > 0 && j > 0 && H[i - 1] === M[j - 1]) { if (h.length || m.length) gaps.push([h, m]); h = []; m = []; i--; j--; } else if (j > 0 && (i === 0 || T[i][j - 1] >= T[i - 1][j])) { m.unshift(M[--j]); } else { h.unshift(H[--i]); } }
    if (h.length || m.length) gaps.push([h, m]); if (!gaps.length) return false; // identical words: the normal checker already decided
    let slips = 0;
    const CO_LET = { b: "be", c: "ce", d: "de", f: "efe", g: "ge", h: "hache", j: "jota", k: "ka", l: "ele", m: "eme", n: "ene", p: "pe", q: "cu", r: "erre", s: "ese", t: "te", v: "uve", x: "equis", z: "zeta" };
    for (const [hs0, ms] of gaps) { const hs = hs0.map((w) => CO_LET[String(w).toLowerCase()] || w), hc = hs.filter((w) => !CO_FILL.test(w));
      if (!ms.length) { if (hc.length) return false; continue; } if (!hs.length) return false;
      /* v398 (07:15:22 «tío enorme» for «patio enorme», 07:22:24 «mi F» for «mi jefe»): the start of a word lost, or a word written as a
         letter («F» = «efe» ≈ «jefe»), is the phone's slip */
      /* v406 (Tab S9 FE 22:02:18: «alguien rompí / rompe la ventana» for «rompió» was taken as the phone's slip → «All correct»): two forms
         of the same verb (same stem, different verb ending) are a real tense or person mistake, never a slip */
      if (hs.length === 1 && ms.length === 1) { const na = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), A = na(hs[0]), B = na(ms[0]), VE = /(o|a|e|i|as|es|an|en|amos|emos|imos|aste|iste|aron|ieron|io|aba|ia|ado|ido|ara|iera|are|era|ira)$/;
        if (A !== B && A.length >= 4 && B.length >= 4 && A.slice(0, 4) === B.slice(0, 4) && VE.test(A) && VE.test(B) && /(o|io|aron|ieron|aste|iste|e|i)$/.test(B)) return false;
        /* v423 (grading audit: «toco», «perderé», «querías», «escuché» for the él / ella form were excused as the phone's spelling): any two
           different forms of the same verb are the learner's choice of person or tense */
        if (A !== B) { try { const orig = (txt, x) => (String(txt).toLowerCase().match(/[a-záéíóúñü]+/g) || []).find((t) => na(t) === x) || x;
            const R = (w) => new Set((window.__adReadings(w) || []).map((r) => r.v)); const ra = R(orig(said, A)), rb = R(orig(model, B)); if ([...ra].some((v) => rb.has(v))) return false; } catch (e) {} } }
      /* v445: «dámelos» for «dámelas» — the pronoun on the end of a verb is the learner's choice, never the phone's */
      if (hs.length === 1 && ms.length === 1) { const cl = (x) => /^(.{2,}?)(las|los|les|la|lo|le)$/.exec(String(x)), p = cl(hs[0]), r = cl(ms[0]); if (p && r && p[1] === r[1] && p[2] !== r[2]) return false; }
      if (hs.length === 1 && ms.length === 1) { const a = coSnd(hs[0]), b = coSnd(ms[0]); if (a.length >= 3 && b.length - a.length >= 1 && b.length - a.length <= 2 && b.endsWith(a)) { slips++; continue; } }
      const odd = hs.some((w) => coEs(w) === false) || hs0.some((w) => CO_LET[String(w).toLowerCase()]); if (!odd && hs.length === ms.length) return false;
      /* v423 (audit: «a el espera» for «a la espera» was excused): a different article is the learner's, never the phone's */
      { const AR = /^(el|la|los|las|un|una|unos|unas|lo)$/; const ha = hs.filter((w) => AR.test(w)), ma = ms.filter((w) => AR.test(w)); if (ha.length && ha.join(" ") !== ma.join(" ")) return false; }
      const mk = coSnd(ms.join("")), d = Math.min(coLev(coSnd(hs.join("")), mk), coLev(coSnd(hc.join("")), mk)); if (d > Math.max(1, Math.floor(mk.length / 5))) return false; slips++; }
    return slips > 0 && slips <= Math.max(2, Math.ceil(M.length / 4));
  }
  const coEnKey = (w) => String(w || "").toLowerCase().replace(/gh/g, "").replace(/ck/g, "k").replace(/(.)\1+/g, "$1").replace(/[aeiouy]+/g, "a").replace(/a$/, "");
  const coLev = (a, b) => { const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; };
  /* v398 (Tab S9 FE call 10 Dec 07:17–07:21, learner: «when I say "cómo se dice" it's almost as if it's trying not to hear the word —
     it heard "throat" as so many other words — and I'm usually asking for ONE word, not the whole sentence it always gives»):
     · every hearing the phone gave (its alternatives, each segment) is scored against the English words of the sentence by their
       sound skeleton (th = t, ph = f, silent letters, vowels loose: «fruit / suit / true» → «throat»);
     · when no word wins clearly, Profe asks for the word alone and the next mic listens in ENGLISH (window.__vcEnOnce);
     · the answer is that one word, as it is in this sentence («'throat' is «la garganta»»), then «Now say the whole sentence» —
       never the whole sentence again. */
  const CO_SAYRE = /(c[oó]mo se dice|c[oó]mo digo|c[oó]mo se escribe|how (do|are|is|can|would) (you|i) sa(y|id)|how to say|what('?s| is) .+ in spanish|qu[eé] es .+ en espa[nñ]ol)/i;
  const coSkel = (w) => { let x = String(w || "").toLowerCase().replace(/[^a-z]/g, ""); x = x.replace(/^kn/, "n").replace(/^wr/, "r").replace(/mb$/, "m").replace(/th/g, "t").replace(/ph/g, "f").replace(/gh/g, "").replace(/ck/g, "k").replace(/qu/g, "kw").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/x/g, "ks").replace(/z/g, "s").replace(/sh/g, "s").replace(/(.)\1+/g, "$1"); if (x.length > 3) x = x.replace(/e$/, ""); return x; };
  const coSim = (a, b) => { const A = coSkel(a), B = coSkel(b); if (!A || !B) return 0; if (A === B) return 1; const ca = A.replace(/[aeiouy]/g, "") || A, cb = B.replace(/[aeiouy]/g, "") || B, m = Math.max(ca.length, cb.length);
    return Math.max(0, 1 - coLev(ca, cb) / m) * 0.75 + (A[0] === B[0] ? 0.15 : 0) + (Math.max(0, 1 - coLev(A, B) / Math.max(A.length, B.length))) * 0.1; };
  const CO_SAYFILL = /^(c[oó]mo|se|dice|digo|escribe|say|said|you|how|do|are|is|can|would|i|spanish|espa[nñ]ol|espanol|ingl[eé]s|english|in|en|the|a|an|to|de|el|la|los|las|word|palabra|por|favor|please|what|qu[eé]|es|this|esta|frase|sentence)$/i;
  function coSpanishFor(hit, ans) { const toks = String(ans).replace(/[¿?¡!.,;:]/g, "").split(/\s+/).filter(Boolean), h = String(hit).toLowerCase(), hs = [h, h.replace(/ies$/, "y"), h.replace(/(es|s|ed|ing)$/, ""), h.replace(/'s$/, "")];
    for (let k = 0; k < toks.length; k++) { const w = toks[k].toLowerCase(); if (TB_FW[w] || TB_ART.test(w)) continue; let g = ""; try { g = String(tbG(w) || "").toLowerCase(); } catch (e) {} if (!g) continue;
      const gw = g.split(/[^a-z']+/).filter(Boolean); if (hs.some((x) => x.length >= 3 && gw.some((y) => y === x || (y.length >= 4 && (y.startsWith(x) || x.startsWith(y)))))) { const pv = k > 0 ? toks[k - 1].toLowerCase() : ""; return (TB_ART.test(pv) ? toks[k - 1] + " " : "") + toks[k]; } }
    return null; }
  /* v450 (S24 call 24 Dec 06:04–06:07: the learner had just said «Si consigo el puesto» and asked six times what «consigo» means. «¿Cómo se
     dice consigo en inglés?» was taken as asking for an English word (twice, with the English mic), «qué significa cansigo» got a meaning
     made up by the phone's AI ('you are tired'), «consejo … consigo» another one): a question about what a Spanish word means is answered
     by the app. The word is found by its sound among the words on the table — this sentence, the last one, what Profe has just said — in
     everything the phone heard; a word nobody knows is never explained, by any brain. */
  const CO_MEANRE = /(qu[eé]\s+(?:significa|quiere decir)|significan?(?![a-záéíóúñ])|quiere decir|what (?:does|do|did) .*mean|(?:c[oó]mo se dice|qu[eé] es|how do you say)\s.+\b(?:en ingl[eé]s|in english)|meaning of)/i;
  const CO_MEANFILL = /^(qu[eé]|que|significa|significan|significado|significant|quiere|decir|c[oó]mo|se|dice|es|en|in|ingl[eé]s|english|what|does|do|did|mean|means|meaning|of|the|how|you|say|la|el|los|las|una?|palabra|word|frase|oraci[oó]n|laza|lasa|raza|taza|no|ah|eh|uh|um|mm+|don|pero|yo|quiero|comprender|entender|saber|comprendo|entiendo|por|favor|please|profe|y|a|de|i|want|to|understand|puedes|me|decirme|explicar|explicarme)$/i;
  function coKnown(w) { const x = String(w || "").toLowerCase(), nf = x.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); try { const L = window.__raLex && window.__raLex(); if (L && ((L.es && L.es.has(x)) || (L.esN && L.esN.has(nf)))) return true; } catch (e) {} try { if (window.__verbForms && window.__verbForms().has(x)) return true; } catch (e) {} try { if (typeof tbVerb === "function" && tbVerb(x).length) return true; } catch (e) {} return false; }
  const CO_NOUN = { puesto: "job, position", trabajo: "job, work", dicho: "saying", hecho: "fact", vuelta: "walk, or turn", vuelto: "change (money back)", entrada: "ticket, or entrance", salida: "exit", comida: "food, meal", bebida: "drink", ida: "way there", llegada: "arrival", parada: "stop", cita: "appointment, or date", cuenta: "bill", vista: "view" };
  function coMeanWord(D, text) { // → {w, src, es} | {unknown: w} | null
    const s0 = String(text || ""); if (!CO_MEANRE.test(s0) || /en espa[nñ]ol|in spanish|diferencia|difference/i.test(s0) || s0.split(/\s+/).length > 14) return null;
    const H = [s0]; try { const sl = window.__sttLast; if (sl && !sl.typed && Date.now() - (sl.at || 0) < 20000) { (sl.alts || []).forEach((a) => H.push(String(a))); (sl.segs || []).forEach((g) => (Array.isArray(g) ? g : []).forEach((a) => H.push(String(a)))); } } catch (e) {}
    const toks = (v) => (String(v).toLowerCase().match(/[a-záéíóúüñ]+/g) || []).filter((w) => w.length > 1 && !CO_MEANFILL.test(w)), said = toks(s0), asked = [...new Set(H.flatMap(toks))]; if (!asked.length || said.length > 3) return null;
    if (D && D.it) { const EW = String(D.it.say || D.it.src || "").toLowerCase().match(/[a-z']+/g) || []; if (said.length && said.every((w) => EW.includes(w) && !coKnown(w))) return null; } // an English word of the sentence: «how do you say»
    const pool = []; const add = (es, src, wt) => (String(es || "").toLowerCase().match(/[a-záéíóúüñ]{4,}/g) || []).forEach((w) => pool.push({ w, es: String(es), src, wt }));
    if (D && D.it) { if (D.tries || D.retry || D.help) add(D.it.ans[0], D.it.src || D.it.say, 0); if (D.prevIt) add(D.prevIt.ans[0], D.prevIt.src || D.prevIt.say, 0.01); }
    try { (tCur ? tCur.msgs.slice(-5) : []).filter((m) => m.r === "a").forEach((m) => ((String(m.c || "").match(/[¿¡]?[A-ZÁÉÍÓÚÑa-záéíóúñ][^.!?\n]*/g)) || []).forEach((z) => { if (!looksEnglish(z)) add(z.replace(/[«»*]/g, ""), "", 0.02); })); } catch (e) {}
    let best = null; asked.forEach((a) => { const k = coSnd(a), own = said.includes(a) ? 0 : 0.03; pool.forEach((p) => { const pk = coSnd(p.w), d = a === p.w ? 0 : pk.length < 4 ? 9 : coLev(k, pk) / Math.max(k.length, pk.length); const sc = d + p.wt + own; if (d <= 0.3 && (!best || sc < best.sc)) best = { sc, d, w: p.w, src: p.src, es: p.es, a }; }); });
    const last = said[said.length - 1] || asked[0], lit = said.length <= 1 && coKnown(last) ? last : null;
    if (best && (best.d === 0 || !lit)) return best; if (lit) return { w: lit, a: lit, d: 0 };
    if (said.length > 1) return said.every(coKnown) ? null : { unknown: last }; return { unknown: last }; }
  function coMean(D, text) { // the answer, in the exercise's words
    const R = coMeanWord(D, text); if (!R) return null; const EN = typeof trdEn === "function" ? trdEn() : true, back = () => "Now our sentence: " + (D.it.ask ? D.it.ask : (D.it.say || D.it.src));
    D.askWord = 0; D.askN = 0; window.__vcEnOnce = 0; const out = (s) => (typeof trdMark === "function" ? trdMark(s) : s), log = (m) => { try { window.__vlog("call", "word question: " + m); } catch (e) {} };
    if (R.unknown) { log("«" + R.unknown + "» isn't a word the app knows: not explained"); return out(EN ? "I'm not sure which word you mean. Say it inside its phrase, or type it, and I'll tell you what it means." : "No sé qué palabra dices. Dímela dentro de su frase, o escríbela, y te digo qué significa."); }
    const w = R.w, noun = !!R.es && new RegExp("(^|\\s)(el|la|los|las|un|una|unos|unas|mi|tu|su|mis|tus|sus|este|esta|ese|esa)\\s+" + w + "(?![a-záéíóúüñ])", "i").test(R.es), V = noun ? [] : (() => { try { return tbVerb(w).filter((r) => r.t !== "inf"); } catch (e) { return []; } })(), r = V[0]; let g = noun ? CO_NOUN[w] || "" : "", b = ""; if (noun && !g) try { const n0 = String(tbGloss(w) || ""), E0 = String(R.src || "").toLowerCase(); if (n0 && !/^(to |past|participle)/.test(n0) && (/noun/.test(tbPos(w)) || n0.toLowerCase().split(/[^a-z]+/).some((y) => y.length > 2 && E0.includes(y)))) g = n0; } catch (e) {}
    if (!g) try { g = String((r ? tbVerbEn(w, R.src || "") : "") || (noun ? "" : tbG(w)) || ""); } catch (e) {} if (r) try { b = String(TB_BASE[r.v] || tbG(r.v) || "").replace(/^to /, ""); } catch (e) {}
    if (!g) { try { const a = window.__meaningAnswer && window.__meaningAnswer(w); const m = a && /\*\*\s*=\s*([^*\n]+)/.exec(a); if (m) g = m[1].trim(); } catch (e) {} } if (!g) return null;
    log("«" + R.a + "» = «" + w + "»: " + g); const who = r && typeof r.pi === "number" && r.pi >= 0 ? (TB_PN[r.pi] || "").split(" ")[0] : "";
    const inS = R.src && R.es && D.it && R.es !== "" ? " As in our sentence: «" + String(R.es).replace(/[.]+$/, "") + "», '" + String(R.src).replace(/\s*\([^)]*\)/g, "").replace(/[.]+$/, "") + "'." : "";
    if (!EN) return out("«" + w + "» en inglés es '" + g + "'" + (r ? ", del verbo «" + r.v + "»" : "") + ". ") + (D.it.ask || "Ahora la frase.");
    return out("«" + w + "» means '" + g + "'." + (r ? " It comes from «" + r.v + "»" + (b && !g.includes(b + ",") ? ", 'to " + b + "'" : "") + (who ? ", with «" + who + "»" : "") + "." : "") + inS + " " + back()); }
  function coSay(D, text, q) {
    if (CO_MEANRE.test(text) && !trdIsTry(text)) { const mw = coMean(D, text); if (mw) return mw; } /* v450 */
    const pend = D.askWord && Date.now() - D.askWord < 90000;
    if (trdIsTry(text)) return null; /* v463 */
    if (!D.it || (!CO_SAYRE.test(text) && !pend)) return null;
    if (pend && !CO_SAYRE.test(text) && String(text).split(/\s+/).length > 5) { D.askWord = 0; return null; } // a sentence instead of the word: an attempt, not the word
    const EN = typeof trdEn === "function" ? trdEn() : true, src = String(D.it.say || D.it.src || "").replace(/\s*\([^)]*\)/g, ""), EW = [...new Set((src.match(/[a-z']{2,}/gi) || []).filter((w) => !/^(the|and|are|you|was|were|what|this|that|with|for|have|has|did|does|will|would|i'm|it's|they|their|there|a|an|to|of|in|on|at|is|it|my|i|me|we|he|she|his|her|its|our)$/i.test(w)))];
    const H = [String(text)]; try { const sl = window.__sttLast; if (sl && !sl.typed) { (sl.alts || []).forEach((a) => H.push(String(a))); let after = pend; /* v442 (S24 08:40: «vas a venir al … cómo se dice meeting» → «veniral = Vendrás»): only the phone's pieces from the request on count — words said before it were the learner's try */ (sl.segs || []).forEach((sg) => { const A = Array.isArray(sg) ? sg.map(String) : []; if (!after && A.some((a) => CO_SAYRE.test(a))) after = true; if (after) A.forEach((a) => H.push(a)); }); } } catch (e) {}
    const cut = (x) => (pend && !CO_SAYRE.test(x) ? x : String(x).split(CO_SAYRE).slice(-1)[0] || "");
    /* v415 (S24 call 12 Dec 13:16: «Cómo se dice … How do you says adjustice in spanish How do you say so yest» → «suggest or get?»):
       every request in the turn counts, not only the last one, and two heard words next to each other are also tried as one
       («so yest» = «suggest»), since the phone splits an English word it doesn't expect */
    const pieces = (v) => { const xs = String(v).split(new RegExp(CO_SAYRE.source, "gi")); const hadReq = xs.length > 1; return (hadReq ? xs.filter((x, k) => k > 0 && x && !CO_SAYRE.test(x) && !/^(do|are|is|can|would|you|i|y|said)$/i.test(String(x).trim())) : [cut(v)]); };
    const words0 = []; H.forEach((v) => pieces(v).forEach((pc) => { const ws = (String(pc).match(/[\p{L}*']+/gu) || []).filter((w) => !CO_SAYFILL.test(w)); ws.forEach((w, k) => { if (w.length >= 2) words0.push(w); if (ws[k + 1] && w.length <= 4) words0.push(w + ws[k + 1]); }); }));
    const asked = [...new Set(words0)];
    /* v416 (Tab S9 FE 12 Dec 21:46: «Cómo se dice halando… alando… a lo ando» right after Profe said «Se están alojando en un hotel del
       centro» → «hotel is un hotel»): the learner was asking about a SPANISH word they had just heard. A heard word (or 2–3 short words
       run together: «a lo ando» → «aloando») that sounds like a word of the answer, and not like an English word of the sentence, is
       explained: what it means, its verb, and the phrase it sits in. */
    try { const nzs = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); const Hs = []; H.forEach((v) => pieces(v).forEach((pc) => { const ws = (String(pc).match(/[\p{L}']+/gu) || []).filter((w) => !CO_SAYFILL.test(w)); ws.forEach((w, k) => { Hs.push(w); if (ws[k + 1]) Hs.push(w + ws[k + 1]); if (ws[k + 2]) Hs.push(w + ws[k + 1] + ws[k + 2]); }); }));
      const AT = String(D.it.ans[0]).replace(/[¿?¡!.,;:]/g, "").split(/\s+/).filter(Boolean), EK = EW.map((w) => coEnKey(w));
      let bestS = null; Hs.forEach((h) => { const hk = coSnd(h); if (hk.length < 4 || EK.includes(coEnKey(h)) || EW.some((w) => w.toLowerCase() === nzs(h))) return; AT.forEach((t, k) => { const tk = coSnd(t); if (tk.length < 4 || TB_FW[nzs(t)]) return; const d = coLev(hk, tk) / Math.max(hk.length, tk.length); if (d <= 0.34 && (!bestS || d < bestS.d)) bestS = { d, k, t, h }; }); });
      if (bestS) { const t = bestS.t, R = (() => { try { return tbVerb(t.toLowerCase()); } catch (e) { return []; } })(), k = bestS.k, refl = k > 0 && /^(se|nos|me|te|os)$/i.test(AT[k - 1]) || (k > 1 && /^(se|nos|me|te|os)$/i.test(AT[k - 2]) && R.some((r) => r.t === "ger" || r.t === "inf")) || /(se|nos|me|te)$/i.test(t) && R.length;
        const lem = R.length ? R[0].v + (refl ? "se" : "") : "", g = (() => { try { return String(tbG(t.toLowerCase()) || ""); } catch (e) { return ""; } })(), base = lem ? (() => { try { return String(tbG(R[0].v) || ""); } catch (e) { return ""; } })() : "";
        const ph = AT.slice(Math.max(0, k - (refl && k > 1 && !/^(se|nos|me|te|os)$/i.test(AT[k - 1]) ? 2 : refl ? 1 : 0)), k + 1).join(" ");
        const STAY = /^(alojar|hospedar|quedar)se$/.test(lem) ? "to stay (at a hotel or somewhere)" : "";
        D.askWord = 0; D.askN = 0; window.__vcEnOnce = 0; try { window.__vlog("call", "coach: «how do you say» «" + bestS.h + "» = the Spanish word «" + t + "» from the answer"); } catch (e) {}
        const line = "«" + t + "»" + (lem ? " comes from «" + lem + "», '" + (STAY || base.replace(/^to /, "to ") || g) + "'" : g ? " means '" + g + "'" : "") + (ph !== t ? ": «" + ph + "»" + (g ? " = '" + (() => { const aux = k > 0 && !/^(se|nos|me|te|os)$/i.test(AT[k - 1]) ? AT[k - 1] : ""; let ag = ""; try { ag = aux && R.some((r) => r.t === "ger") ? String(tbG(aux.toLowerCase()) || "") : ""; } catch (e) {} return (ag ? ag + " " : "") + g; })() + "'" : "") : "") + "." + (lem === "alojarse" ? " You can also say «quedarse»: «se están quedando»." : "");
        return typeof trdMark === "function" ? trdMark(EN ? line + " Now say the whole sentence." : line + " Ahora di la frase entera.") : line; } } catch (e) {}
    const masked = /\*{2,}/.test(text); let hit = null, alt = null;
    if (asked.length && EW.length) { const sc = EW.map((w) => { let tot = 0, bestA = 0; asked.forEach((a) => { const v = a.toLowerCase() === w.toLowerCase() ? 1.5 : coSim(a, w); tot += v; bestA = Math.max(bestA, v); }); return [w, bestA + tot * 0.15]; }).sort((x, y) => y[1] - x[1]);
      if (sc[0][1] >= 0.62 && (!sc[1] || sc[0][1] - sc[1][1] >= 0.08 || sc[0][1] >= 1.4)) hit = sc[0][0]; else if (sc[0][1] >= 0.45) { alt = sc.filter((x) => x[1] >= sc[0][1] - 0.12).slice(0, 2).map((x) => x[0]); } }
    if (!hit && masked && EW.length) hit = EW.slice().sort((a, b) => b.length - a.length)[0];
    // a real English word that isn't in this sentence: the dictionary, one word
    if (!hit && !alt && asked.length === 1 && /^[a-z']{3,}$/i.test(asked[0])) { let r = null; try { r = window.__sayCall && window.__sayCall(asked[0]); } catch (e) {} const m = r && /se dice «([^»]+)»/.exec(r); if (m) { D.askWord = 0; window.__vcEnOnce = 0; try { window.__vlog("call", "coach: «how do you say» «" + asked[0] + "» (not in the sentence) → «" + m[1] + "»"); } catch (e) {} return typeof trdMark === "function" ? trdMark(EN ? "'" + asked[0] + "' is «" + m[1] + "». Now back to the sentence." : "«" + asked[0] + "» se dice «" + m[1] + "». Volvemos a la frase.") : "«" + asked[0] + "» se dice «" + m[1] + "»."; } }
    if (!hit) { if (pend && D.askN >= 2) { D.askWord = 0; return null; } D.askWord = Date.now(); D.askN = (D.askN || 0) + 1; window.__vcEnOnce = Date.now(); try { window.__vlog("call", "coach: «how do you say» — which word? asked again with the English mic" + (alt ? " (" + alt.join(" / ") + ")" : "")); } catch (e) {}
      const ex = alt && alt.length > 1 ? (EN ? "Did you mean '" + alt[0] + "' or '" + alt[1] + "'? " : "¿«" + alt[0] + "» o «" + alt[1] + "»? ") : alt ? (EN ? "Did you mean '" + alt[0] + "'? " : "¿«" + alt[0] + "»? ") : "";
      return EN ? ex + "Say just the English word, and I'll tell you the Spanish." : ex + "Dime solo la palabra en inglés."; }
    D.askWord = 0; D.askN = 0; window.__vcEnOnce = 0;
    let sp = coSpanishFor(hit, D.it.ans[0]); try { window.__vlog("call", "coach: «how do you say» → the sentence's word «" + hit + "»" + (sp ? " = «" + sp + "»" : " (not found in the answer)")); } catch (e) {}
    /* v400 — the word for «how do you say X» in THIS sentence, in order: (1) the sentence's own glosses (above); (2) any of the dictionary's
       words for X (or its stem: packing → pack) found in the answer by stem; (3) by elimination — the one content word whose meaning no
       other English word claims; (4) when X ends the English, the last 1–3 words of the answer; (5) the dictionary's word alone. Never the
       whole sentence. */
    const nz0 = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), aToks = String(D.it.ans[0]).replace(/[¿?¡!.,;:]/g, "").split(/\s+/).filter(Boolean);
    const withArt = (k) => (k > 0 && TB_ART.test(aToks[k - 1].toLowerCase()) ? aToks[k - 1] + " " : "") + aToks[k];
    let dict = []; if (!sp) { const forms = [hit, String(hit).replace(/ing$/, ""), String(hit).replace(/ing$/, "e"), String(hit).replace(/(ed|es|s)$/, "")].filter((x, k, A) => x.length >= 3 && A.indexOf(x) === k);
      for (const f of forms) { try { const r = window.__sayCall && window.__sayCall(f); const L = (String(r || "").match(/«([^»]+)»/g) || []).slice(1).map((x) => x.slice(1, -1)); if (L.length) { dict = L; break; } } catch (e) {} }
      for (const dw of dict) { const ws = nz0(dw).replace(/^(el|la|los|las|un|una|unos|unas)\s+/, "").split(/\s+/), core = ws.slice(-1)[0], c0 = ws[0];
        for (let k = 0; k < aToks.length && !sp; k++) { const t = nz0(aToks[k]); const stem = (a, b) => a.length >= 4 && b.length >= 4 && a.slice(0, Math.min(5, a.length - 1)) === b.slice(0, Math.min(5, a.length - 1));
          if (t === core || stem(core, t) || stem(c0, t)) { if (ws.length > 1 && k >= ws.length - 1 && nz0(aToks[k]) === core) sp = aToks.slice(k - ws.length + 1, k + 1).join(" "); else sp = withArt(k); } }
        if (sp) { try { window.__vlog("call", "coach: «how do you say» «" + hit + "» — the dictionary's «" + dw + "» is «" + sp + "» here"); } catch (e) {} break; } } }
    const hitVerb = /ing$/i.test(hit) || dict.some((x) => /(ar|er|ir)$/.test(nz0(x).split(/\s+/)[0])); /* a noun asked for: the sentence's verbs are not candidates */
    if (sp && /ing$/i.test(hit) && !/ndo(?![a-záéíóúñ])/i.test(sp)) { try { const f = nz0(sp.split(/\s+/)[0]), k = aToks.findIndex((t) => nz0(t) === f); if (k > 0 && /ndo$/i.test(aToks[k - 1])) sp = aToks[k - 1] + " " + sp; } catch (e) {} }
    let elim = null; if (!sp) { try { const ew = (src.match(/[a-z']{3,}/gi) || []).map((w) => w.toLowerCase()), others = ew.filter((w) => w !== String(hit).toLowerCase() && !/^(the|and|you|are|was|were|what|this|that|with|for|have|has|did|does|will|would|they|their|there|used|time|from|our|his|her|i'm|it's)$/.test(w));
        const left = []; let direct = -1; aToks.forEach((t, k) => { const w = t.toLowerCase(); if (TB_FW[w] || TB_ART.test(w) || w.length < 3) return; let g = ""; try { g = String(tbG(w) || (/s$/.test(w) ? tbG(w.replace(/(es|s)$/, "")) || tbG(w.replace(/s$/, "")) : "") || "").toLowerCase(); } catch (e) {} const gw = g.split(/[^a-z']+/).filter(Boolean);
          /* v442 (sCALL33: «break» → «mangos»): a word whose own meaning holds the word asked about wins at once (recreo = 'break, recess at school'),
             and a plural is looked up by its singular (mangos had no meaning, so nothing claimed it) */
          { const hw = String(hit).toLowerCase(); if (direct < 0 && hw.length >= 3 && gw.some((y) => y === hw || (hw.length >= 4 && y.length >= 4 && y.startsWith(hw.slice(0, Math.min(5, hw.length)))))) direct = k; }
          if (!hitVerb && !(k > 0 && TB_ART.test(aToks[k - 1].toLowerCase()))) { try { if (tbVerb(w).some((r) => r.t !== "inf")) { if (direct !== k) return; } } catch (e) {} } /* v442: after an article it is a noun («el recreo»), not «I recreate» */ 
          if (others.some((o) => gw.some((y) => y === o || (o.length >= 4 && y.length >= 4 && (y.startsWith(o.slice(0, 4)) || o.startsWith(y.slice(0, 4))))))) return; left.push(k); });
        try { window.__vlog("call", "coach: «how do you say» «" + hit + "» — " + (direct >= 0 ? "«" + aToks[direct] + "» means it" : "words no other English word claims: " + left.map((k) => aToks[k]).join(", "))); } catch (e) {}
        if (direct >= 0) elim = withArt(direct);
        else if (left.length === 1) { const k0 = left[0], kA = k0 > 0 && TB_ART.test(aToks[k0 - 1].toLowerCase()) ? k0 - 1 : k0; elim = /ing$/i.test(hit) && kA > 0 && /ndo$/i.test(aToks[kA - 1]) ? aToks.slice(kA - 1, k0 + 1).join(" ") : withArt(k0); }
        else if (left.length > 1 && left.length <= 3) { const hr = Math.max(0, ew.indexOf(String(hit).toLowerCase())) / Math.max(1, ew.length - 1), d = (k) => Math.abs(k / Math.max(1, aToks.length - 1) - hr), L2 = left.slice().sort((a, b) => d(a) - d(b)); if (d(L2[1]) - d(L2[0]) >= 0.2) elim = withArt(L2[0]); } /* where the word sits: «break» opens the English, «recreo» the Spanish */
        else if (left.length && ew[ew.length - 1] === String(hit).toLowerCase() && left[left.length - 1] === aToks.length - 1) { let a = aToks.length - 1, n = 1; while (a > 0 && n < 3 && (left.includes(a - 1) || TB_ART.test(aToks[a - 1].toLowerCase()))) { a--; n++; } if (/ing$/i.test(hit) && a > 0 && /ndo$/i.test(aToks[a - 1])) a--; /* «packing» → «haciendo la maleta» */ elim = aToks.slice(a).join(" "); } } catch (e) {} }
    if (elim && /ing$/i.test(hit) && !/ndo(?![a-záéíóúñ])/i.test(elim)) { try { const f = nz0(elim.split(/\s+/)[0]), k = aToks.findIndex((t) => nz0(t) === f); if (k > 0 && /ndo$/i.test(aToks[k - 1])) elim = aToks[k - 1] + " " + elim; } catch (e) {} }
    if (elim) { const gen = dict.filter((x) => !nz0(elim).includes(nz0(x)));
      try { window.__vlog("call", "coach: «how do you say» «" + hit + "» by elimination → «" + elim + "»"); } catch (e) {}
      return EN ? trdMark("In this sentence, '" + hit + "' is «" + elim + "»." + (gen.length ? " Elsewhere it can also be «" + gen.slice(0, 2).join("» or «") + "»." : "") + " Now say the whole sentence.") : "En esta frase, «" + hit + "» se dice «" + elim + "». Ahora di la frase entera."; }
    if (!sp && dict.length) { sp = dict[0]; try { window.__vlog("call", "coach: «how do you say» «" + hit + "» from the dictionary → «" + sp + "»"); } catch (e) {} }
    if (!sp) { return EN ? trdMark("I don't have '" + hit + "' on its own in my dictionary. Ask me another word, or try the sentence and I'll help you with each part.") : "No tengo «" + hit + "» sola en mi diccionario. Pregúntame otra palabra, o di la frase y te ayudo por partes."; }
    return EN ? trdMark("'" + hit + "' is «" + sp + "». Now say the whole sentence.") : "«" + hit + "» se dice «" + sp + "». Ahora di la frase entera.";
  }
  window.__coach = { meanWord: coMeanWord, mean: coMean, known: coKnown, enFix: coEnFix, sk: coSk, lcs: coLcs, nameFix: coNameFix, joinFix: coJoinFix, wants: coWants, sim: coSim, offer: coOffer, round: (D) => coNext(D, "a2", 12, () => "x"), sndOk: coSndOk, want: coWant, topicOf: coTopicOf, lesson: coLesson, best: coBest, say: coSay, enKey: coEnKey,
    trd: () => (typeof tCur !== "undefined" && tCur ? tCur.trd : null), // tests: the exercise state; set(item) puts a known sentence on
    set: (it) => { const D = tCur && tCur.trd; if (!D) return false; D.it = Object.assign({ id: "test-" + Math.random(), dir: "en-es", tags: [], len: 6 }, it); D.tries = 0; D.retry = 0; return true; } };
  /* ==/COACH== */
