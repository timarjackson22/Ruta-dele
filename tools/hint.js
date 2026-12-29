  /* ==HINT== v460 (learner 29 Dec 07:42: «I would prefer the corrections are done at the same time… It identified what I had right and
     gave a hint of what could be improved without giving away the answer. I want to go back to that approach for videos as well as… the
     practice mode»). One teacher for calls and practice (tools/CORRECTION_SPEC.md §9): what is right → a hint → try again; the answer
     only after another miss. A hint NEVER holds the right form (hLeak) and is always true. Spanish and English say the same thing. */
  function hTok(s) { return (adAcc(String(s || "").toLowerCase()).match(/[a-zñ]+|\d+/g) || []); }
  /* does a line give away a word of the answer that the learner has not said? (words inside «…») */
  function hLeak(line, ans, said) { const S0 = new Set(hTok(said)), A = new Set(hTok(ans).filter((w) => !S0.has(w))); if (!A.size) return false;
    return (String(line).match(/«[^»]*»/g) || []).some((q) => hTok(q.replace(/[«»]/g, "").replace(/[a-záéíóúüñ]*(?:…|_+)/gi, " ")).some((w) => A.has(w))); }
  var H_SM = /^(?:el|la|los|las|lo|un|una|unos|unas|y|e|o|u|de|del|a|al|en|con|por|para|que|te|me|se|le|les|nos|mi|tu|su|mis|tus|sus|mas|muy|no|ya|es|pero|si|como|cuando|porque|este|esta|yo|ella|ellos|ellas|nosotros|usted|ustedes|tambien|tan|mucho|mucha|muchos|muchas)$/;
  /* the longest right stretch (≥ 2 words, one of them a real word); it never ends on a small word */
  function hRun(words, bad) { let best = []; let cur = []; const end = () => { while (cur.length && H_SM.test(adAcc(cur[cur.length - 1].toLowerCase()))) cur.pop(); if (cur.length >= 2 && cur.length > best.length) best = cur; cur = []; };
    words.forEach((w, i) => { if (bad(i)) end(); else cur.push(w); if (cur.length >= 7) end(); }); end(); return best.join(" "); }
  function hRightCx(text, items) { const T = cxTok(text), B = new Set(); items.forEach((f) => { const a = cxAt(T, f); if (a >= 0) for (let k = 0; k < Math.max(1, cxTok(f.from).length); k++) B.add(a + k); });
    try { (sttUnsure(text) || []).forEach((u) => T.forEach((w, i) => { if (w.toLowerCase() === String(u).toLowerCase()) B.add(i); })); } catch (e) {} return hRun(T, (i) => B.has(i)); }
  /* the same for a graded sentence: the longest run of the answer's words, in order, in what they said */
  function hRightChk(chk, text) { const RAW = new Set(hTok(text)), L = (chk && chk.best && chk.best.L) || [], M = (chk && chk.best && chk.best.M) || []; let b = [0, 0]; const k = (w) => adAcc(String(w || "").toLowerCase());
    for (let i = 0; i < L.length; i++) for (let j = 0; j < M.length; j++) { let n = 0; while (L[i + n] && M[j + n] && k(L[i + n]) === k(M[j + n])) n++; if (n > b[1]) b = [i, n]; }
    const W = L.slice(b[0], b[0] + b[1]).map(String); const r0 = hRun(W, (i) => text != null && !hTok(W[i]).every((w) => RAW.has(w))); if (text == null || !r0) return r0;
    const X = r0.split(" "), t = " " + hTok(text).join(" ") + " "; for (let n = X.length; n > 1; n--) for (let i = 0; i + n <= X.length; i++) if (t.includes(" " + hTok(X.slice(i, i + n).join(" ")).join(" ") + " ")) return hRun(X.slice(i, i + n), () => false); return ""; } /* only words they really said, in a row (the grader drops «al», «que», writes «billete» as «boleto») */
  const hGood = (r) => (r ? { es: "Esto está bien: «" + r + "».", en: "You got this right: «" + r + "»." } : { es: "", en: "" });
  function hVerb(w) { try { return fxRead(String(w || "").toLowerCase()).filter((r) => r.t && r.t !== "inf"); } catch (e) { return []; } }
  /* {es, en}: a hint for one mistake {from, to, why, hes, hen} */
  function hintFor(f, text) {
    if (f.own && f.hes) return { es: f.hes, en: f.hen };
    const fr = String(f.from || "").trim(), to = /leave it out|remove/i.test(f.to || "") ? "" : String(f.to || "").trim(), w = String(f.why || f.en || ""), q = "«" + fr + "»", said = String(text || f.wrong || fr), C = [], add = (es, en) => C.push({ es, en });
    const lf = fr.toLowerCase(), lt = to.toLowerCase(), F = hTok(fr), O = hTok(to), one = F.length === 1 && O.length === 1, noun = (/^«([^»]+)» is (?:feminine|masculine|plural|singular)/.exec(w) || [])[1];
    const SER = /^(soy|eres|es|somos|son|era|eras|eran|éramos|fui|fue|ser)$/, EST = /^(estoy|est[aá]s?|estamos|est[aá]n|estaba[sn]?|estuve|estuvo|estar)$/, SMW = /^(a|al|de|del|en|con|por|para|sobre|que|y|o)$/;
    if (/conmigo|contigo/.test(w + " " + lt) || (lf === "con" && !to && /(?:^|\s)con (?:yo|t[uú])(?![a-záéíóúñ])/i.test(String(text || "")))) add("«Con yo» y «con tú» no se dicen así: hay una sola palabra. ¿Cuál es?", "«Con yo» and «con tú» don't exist: Spanish has a single word. Which one?");
    else if (/^(yo|tú|tu)$/.test(lf) && /^(mí|ti)$/.test(lt)) add("Después de una palabra como «para» o «de», " + q + " cambia.", "After a word like «para» or «de», " + q + " changes.");
    if (/false friend/i.test(w)) add("Cuidado: " + q + " no significa lo que parece.", "Careful: " + q + " doesn't mean what it looks like.");
    if (/With an action/.test(w)) add("Mira " + q + ": ¿una acción es una cosa o varias?", "Look at " + q + ": is an action one thing or several?");
    { const cl = /(?:me|te|se|nos|os)$/; if (one && lf !== lt && cl.test(lf) && cl.test(lt) && lf.replace(cl, "") === lt.replace(cl, "")) add("Mira el final de " + q + ": cambia con la persona. ¿Quién lo hace?", "Look at the end of " + q + ": it changes with the person. Who is doing it?"); }
    try { if (one && window.__lrnForm && window.__lrnForm(lf)) add("Mira " + q + ": ese verbo es irregular. ¿Cómo se dice?", "Look at " + q + ": that verb is irregular. How do you say it?"); } catch (e) {}
    if (!to) add("Mira " + q + ": ¿hace falta aquí?", "Look at " + q + ": do you need it here?");
    if (one && ((SER.test(lf) && EST.test(lt)) || (EST.test(lf) && SER.test(lt)))) add("Mira " + q + ". ¿Es «ser» o «estar» aquí?", "Look at " + q + ". Is it «ser» or «estar» here?");
    if (/Age uses tener/.test(w)) add("Para la edad, ¿qué verbo usamos?", "For your age, which verb does Spanish use?");
    if (/weather|hace (?:mucho )?calor/.test(w)) add("Para hablar del tiempo usamos otro verbo. ¿Cuál?", "For the weather, Spanish uses another verb. Which one?");
    if (/Several things are liked|With a plural thing/.test(w)) add("Mira " + q + ": ¿es una cosa o son varias?", "Look at " + q + ": is it one thing or several?");
    if (/One thing is liked/.test(w)) add("Mira " + q + ": ¿es una cosa o son varias?", "Look at " + q + ": is it one thing or several?");
    if (/thing you like takes the article/.test(w)) add("Con «gustar» falta una palabra pequeña delante de la cosa.", "With «gustar», a small word is missing before the thing.");
    if (/a mí me gusta|thing you like is the subject|person who likes/.test(w)) add("«Gustar» funciona de otra manera. Piensa en cómo dices que algo te gusta.", "«Gustar» works the other way round: the thing pleases the person. Try again.");
    if (noun) { if (/is (?:feminine|masculine)(?! plural)/.test(w) && !(F[0] && O[0] && F[0].replace(/s$/, "") === O[0].replace(/s$/, ""))) add("Mira " + q + ": ¿«" + noun + "» es masculino o femenino?", "Look at " + q + ": is «" + noun + "» masculine or feminine?"); else add("Mira " + q + " y «" + noun + "»: ¿es uno o son varios?", "Look at " + q + " and «" + noun + "»: one, or more than one?"); }
    if (/After «yo» the verb is conjugated/.test(w)) add("Mira " + q + ": ¿cómo cambia el verbo con «yo»?", "Look at " + q + ": how does the verb change with «yo»?");
    if (/infinitive/.test(w) && /(?:ar|er|ir|ír)(?:me|te|se|nos|lo|la|los|las|le|les)?$/.test(lt)) add("Mira " + q + ": después de lo que va delante, ¿el verbo cambia o se queda en su forma base?", "Look at " + q + ": after the words before it, does the verb change or keep its basic form?");
    if (/subjunctive/.test(w)) add("Mira " + q + ": en esta clase de frase el verbo cambia. ¿Cómo es?", "Look at " + q + ": in this kind of sentence the verb changes. What form?");
    if (one) { const a = hVerb(lf), b = hVerb(lt), s = a.find((x) => b.some((y) => y.v === x.v)), k = s && b.find((y) => y.v === s.v);
      if (s && k && a.some((x) => b.some((y) => y.v === x.v && y.t === x.t))) add("Mira " + q + ": el verbo es correcto, pero ¿quién lo hace?", "Look at " + q + ": right verb, but who is doing it?");
      else if (s && k) { if (k.t === "pret") add("Mira " + q + ": el verbo es correcto, pero esto ya pasó y terminó. ¿Qué forma va?", "Look at " + q + ": right verb, but this happened and finished. Which form?"); else if (k.t === "pres" && /^(?:pret|impf)$/.test(s.t)) add("Mira " + q + ": el verbo es correcto, pero esto no es del pasado. ¿Qué forma va?", "Look at " + q + ": right verb, but this isn't in the past. Which form?"); else if (k.t === "impf") add("Mira " + q + ": el verbo es correcto, pero es una costumbre o el fondo de la historia. ¿Qué forma va?", "Look at " + q + ": right verb, but this is a habit or the background. Which form?"); else add("Mira " + q + ": el verbo es correcto, pero va en otra forma.", "Look at " + q + ": right verb, but it needs another form."); }
      else if (a.length && b.length) add("Mira " + q + ": aquí va otro verbo.", "Look at " + q + ": another verb goes here.");
      if (SMW.test(lf) && SMW.test(lt)) add("Mira " + q + ": aquí va otra palabra pequeña.", "Look at " + q + ": another small word goes here."); }
    if (one && F[0].length > 2 && O[0].length > 2 && F[0].replace(/(?:os|as|es|o|a|e|s)$/, "") === O[0].replace(/(?:os|as|es|o|a|e|s)$/, "")) add("Mira el final de " + q + ".", "Look at the ending of " + q + ".");
    if (O.length > F.length && F.every((x) => O.includes(x))) add("Falta una palabra pequeña cerca de " + q + ".", "A small word is missing near " + q + ".");
    if (F.length > O.length && O.length && O.every((x) => F.includes(x))) add("En " + q + " sobra una palabra. ¿Cuál?", "There's one word too many in " + q + ". Which one?");
    if (f.hes && f.hen && f.hes.split(/\s+/).length <= 18) add(f.hes, f.hen); /* v461: the AI's own hint only when the app has no better one («Which letter is missing?») */
    add(F.length > 1 ? "Mira " + q + ": se dice de otra manera. ¿Cómo?" : "Mira " + q + ": aquí no va esa palabra o esa forma.", F.length > 1 ? "Look at " + q + ": Spanish says it another way. How?" : "Look at " + q + ": that word or form doesn't fit here.");
    return C.find((c) => !hLeak(c.es, to, said) && !hLeak(c.en, to, said)) || C[C.length - 1];
  }
  /* a graded sentence (translation): what to look at, in either language, from the grader's own findings */
  function hPoint(x) { const L = x.l && "«" + x.l + "»", rl = hVerb(x.l), ra = hVerb(x.a);
    if (x.type === "missing" || (!x.l && x.a)) { const sm = String(x.a || "").length <= 4, af = x.after ? "«" + x.after + "»" : ""; return { es: "Falta una palabra" + (sm ? " pequeña" : "") + (af ? " después de " + af : "") + ".", en: "There's a " + (sm ? "small " : "") + "word missing" + (af ? " after " + af : "") + "." }; }
    if (x.type === "extra" || (L && !x.a)) return { es: L + " sobra en esta frase.", en: L + " doesn't belong in this sentence." };
    if (x.type === "order" || !L) return { es: "Las palabras están bien, pero el orden es otro.", en: "All the right words, but the order is different." };
    if (x.type === "porpara") return { es: "¿«Por» o «para»? Mira " + L + ".", en: "«Por» or «para»? Look at " + L + "." };
    if (rl.length && ra.length && !rl.some((r) => ra.some((k) => k.v === r.v))) return { es: x.type === "serestar" ? "¿«Ser» o «estar»? Mira " + L + "." : L + " no es el verbo que necesitamos aquí.", en: x.type === "serestar" ? "«Ser» or «estar»? Look at " + L + "." : L + " isn't the verb we need here." };
    return hintFor({ from: x.l, to: x.a, why: "" }, x.l); }
  /* first try: a breakdown line that gives the answer away keeps only its explanation, or becomes a pointer */
  function hSoft(line, ans, said, chk) { if (!hLeak(line, ans, said)) return line;
    const m = String(line), re = /;|:|, so | — |\. /g; let cut = "", k; while ((k = re.exec(m))) { const p = m.slice(0, k.index); if (hLeak(p, ans, said)) break; cut = p; }
    if (cut.split(/\s+/).length >= 3 && /»[^«]* (?:is|are|means|needs|agrees|comes)\b/.test(cut) && !/\b(?:it's|here|so)$/i.test(cut)) return cut.replace(/[,\s]+$/, "") + ".";
    const I = ((chk && chk.issues) || []).filter((x) => x.type !== "syn"), x = I.find((y) => (y.l && m.includes("«" + y.l)) || (y.a && m.includes(y.a))) || I[0]; const h = x ? hPoint(x).en : ""; return h && !hLeak(h, ans, said) ? h : "Something in this sentence isn't right yet."; }
  function hSoftBreak(b, text, chk, D) { try { if (!b || !b.bad) return b; const M = (chk && chk.best && chk.best.M) || [], ans = M.join(" ") + " " + String(D.it.ans[0]), seen = new Set();
      b.bad = b.bad.map((x) => { let n = hSoft(x, ans, text, chk); if (n !== x) { if (seen.has(n)) n = "One more thing isn't right yet."; b.text = b.text.split(x).join(n); } seen.add(n); return n; }); } catch (e) { try { window.__vlog("error", "hint: " + e.message); } catch (x) {} } return b; }
  /* English off: the same teacher in Spanish. {good, fix} */
  function hEs(text, D, chk) { const M = (chk && chk.best && chk.best.M) || [], ans = M.join(" ") + " " + String(D.it.ans[0]); let fix = String(trdHint(chk, D, text)).replace(/^Casi[.:]\s*/, "");
    if (hLeak(fix, ans, text)) { const x = ((chk && chk.issues) || []).filter((y) => y.type !== "syn")[0]; fix = x ? hPoint(x).es : ""; if (!fix || hLeak(fix, ans, text)) fix = "Hay algo que todavía no está bien."; }
    fix = fix.charAt(0).toUpperCase() + fix.slice(1); return { good: /^¡Bien empezado/.test(fix) ? "" : hGood(hRightChk(chk, text)).es, fix }; }
  /* verbs practice, English off */
  function hCj(it, said) { const tn = (typeof AD_TN_ES !== "undefined" && AD_TN_ES[it.t]) || "", a = hVerb(said).filter((r) => r.v === it.v), same = a.find((r) => r.t === it.t); if (same) return "El tiempo está bien. ¿Y la persona? Aquí es «" + it.p + "»."; if (a.length) return "El verbo está bien, pero es otro tiempo: aquí va " + tn + "."; return "Aquí va «" + it.v + "» con «" + it.p + "», " + tn + "."; }
  window.__hint = { leak: hLeak, cx: hintFor, right: hRightCx, rightChk: hRightChk, soft: hSoft, es: hEs, cj: hCj, point: hPoint };

  /* the quick check of a sentence by a cloud AI, for corrections at the time. The learner's free Groq key (the one Whisper uses) answers
     fast; Gemini took 6–28 s on 29 Dec, so it is only asked for the review afterwards. null = no answer in time */
  var FXQ = { rest: 0, text: "", p: null };
  function fxQuickOk() { try { return !!window.__whKey() && !window.__keyIsBad("groq") && Date.now() > FXQ.rest && navigator.onLine !== false && TS.noFix !== true; } catch (e) { return false; } }
  function fxQuick(text, ms, ctx, model) { if (FXQ.text !== text || !FXQ.p) { if (!fxQuickOk()) return Promise.resolve(null); FXQ.text = text; FXQ.p = fxQuick0(text, ctx, model); }
    return Promise.race([FXQ.p, new Promise((r) => setTimeout(() => r(null), ms || 2500))]); }
  async function fxQuick0(text, ctx, model) { const t0 = Date.now(), U = (() => { try { return sttUnsure(text); } catch (e) { return []; } })(), ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    const sys = "You check one spoken Spanish sentence by a learner. Report ONLY certain errors that a DELE examiner would mark: agreement, verb form, wrong preposition with a verb, a missing obligatory word, a word that does not exist. It is speech recognition: ignore punctuation, capitals, accents and names; commas are missing, so «no soy de Francia» can be «No, soy de Francia» and «voy al banco después al cine» is a list. Repeating back what was heard or answering in a few words is fine. Never add y, ni, o, pero, articles or object pronouns. Never report style, anything said in some Spanish-speaking country, a short but natural answer, or something that depends on context. If in doubt, report nothing.";
    const usr = (ctx ? "Said to the learner: «" + String(ctx).slice(0, 160) + "»\n" : "") + "Learner: «" + fxClean(text) + "»" + (U.length ? "\nPossibly misheard, never report: " + U.join(", ") : "") + "\nJSON only: {\"issues\":[{\"wrong\":\"exact words\",\"right\":\"replacement\",\"es\":\"reason in very simple Spanish, max 12 words\",\"en\":\"reason in simple English, max 16 words\",\"hint_es\":\"a hint or question in simple Spanish, max 14 words, that does NOT contain the right words\",\"hint_en\":\"the same hint in English\"}]} — at most 2; {\"issues\":[]} if correct.";
    try { const r = await (window.__fxFetch || fetch)("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + window.__whKey() }, body: JSON.stringify({ model: "openai/gpt-oss-120b", temperature: 0, reasoning_effort: "low", max_completion_tokens: 700, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: usr }] }), signal: ac.signal });
      clearTimeout(tm); if (!r.ok) { const m = await r.text().catch(() => ""); FXQ.rest = Date.now() + (r.status === 429 && !/per day|RPD|TPD/i.test(m) ? 60e3 : 30 * 60e3); throw new Error(r.status + " " + m.slice(0, 80)); }
      const j = await r.json(), o = JSON.parse((String(j.choices[0].message.content).match(/\{[\s\S]*\}/) || ["{}"])[0]);
      const out = (o.issues || []).filter((x) => x && x.wrong && x.right != null).slice(0, 2).map((x) => ({ from: String(x.wrong), to: String(x.right), why: String(x.en || ""), es: String(x.es || "").trim(), en: String(x.en || "").trim(), hes: String(x.hint_es || "").trim(), hen: String(x.hint_en || "").trim(), ai: 1 })).map((x) => fxSure(x, text, { say: ctx, model })).filter(Boolean);
      try { window.__vlog(window.__vcOn ? "call" : "ai", "quick check (" + (Date.now() - t0) + " ms): " + (out.length ? out.map((x) => "«" + x.from + "» → «" + x.to + "»").join(", ") : "nothing to correct")); } catch (e) {} return out; }
    catch (e) { clearTimeout(tm); try { window.__vlog(window.__vcOn ? "call" : "ai", "quick check failed: " + (ac.signal.aborted ? "no answer in 8 s" : String(e && e.message || e).slice(0, 100))); } catch (x) {} if (/^(401|403)/.test(e && e.message)) try { window.__keyBad("groq", e.message); } catch (x) {} return null; } }
  /* v461 (learner 29 Dec 09:08, two role-plays; every one of the AI's five corrections was wrong or badly put: «recto dos cuadras» → «a dos
     cuadras», «voy al metro después al hotel» → «y después», «No, soy de Estados Unidos y Jamaica» → «no soy … ni de Jamaica», «sí, ah, una
     más» → «Sí a una más»). The rule of the answer judge (v443) for AI corrections too: a turn is wrong only with EVIDENCE the app can
     see itself. An item passes when it is one of these, and nothing else does:
     the same verb in another form · the same word with another ending · a word that isn't Spanish · ser / estar, bien / bueno, muy / mucho ·
     the small word a verb takes (voy A, sueño CON, creo QUE) · a missing me / te / se / nos before a verb. */
  var FX_FILL = /^(?:ah+|eh+|em+|um+|uh+|mm+|hm+|ehm+|oh+|ay+|este+m)$/;
  var FX_GOV = { a: "ir venir llegar volver regresar empezar comenzar ayudar aprender ver conocer visitar llamar jugar invitar enseñar salir subir entrar asistir acostumbrar buscar esperar", al: "ir venir llegar volver regresar jugar salir subir entrar asistir", de: "depender acordar salir tratar acabar dejar hablar venir ser terminar disfrutar olvidar enamorar quejar bajar", del: "depender acordar salir hablar venir ser disfrutar bajar", con: "soñar casar hablar contar estar trabajar vivir quedar", en: "pensar vivir entrar confiar trabajar quedar estar estudiar", que: "creer pensar decir parecer tener haber esperar saber querer suponer" };
  var FX_PAIR = [["bien", "bueno buena buenos buenas buen"], ["mal", "malo mala malos malas"], ["muy", "mucho mucha muchos muchas"]];
  /* v463: «sí a está deliciosa» is «sí, ah, está deliciosa» */
  function fxClean(t) { return String(t || "").split(/\s+/).filter((w) => !FX_FILL.test(hTok(w).join(""))).join(" ").replace(/^(s[ií]|no),? a(?= (?:es|esta|está|estaba|estuvo|fue|fuera|era|son|tengo|quiero|voy|me|muy)(?![a-záéíóúñ]))/i, "$1"); }
  function fxLem(w) { const out = new Set(); try { verbReadings(w).forEach((r) => out.add(hTok(r.v).join(""))); } catch (e) {} try { (window.__adReadings ? window.__adReadings(w) || [] : []).forEach((r) => r && r.v && out.add(hTok(r.v).join(""))); } catch (e) {} try { const l = window.__verbLemma && window.__verbLemma(w, true); if (l) String(l).split(/[ ,\/]+/).forEach((x) => out.add(hTok(x).join(""))); } catch (e) {} if (/(?:ar|er|ir|ír)$/.test(w)) out.add(hTok(w).join("")); return out; }
  var FX_GF = null; /* every form of those verbs («sueño» is a noun in the dictionary) */
  function fxGovL(w) { if (!FX_GF) { try { if (!VI) return []; FX_GF = new Map(); [...new Set(Object.values(FX_GOV).join(" ").split(" "))].forEach((v) => { try { const r = VI.find((x) => x[0] === v), C = CONJ.conjugate(v, r ? r[2] : ""); Object.keys(TNAMES).forEach((t) => (C[t] || []).forEach((f) => { if (f) FX_GF.set(f.toLowerCase(), (FX_GF.get(f.toLowerCase()) || []).concat(hTok(v).join(""))); })); } catch (e) {} }); } catch (e) { return []; } } return FX_GF.get(w) || []; }
  function fxStem(w) { return w.replace(/(?:os|as|es|o|a|e|s)$/, ""); }
  /* the item as it may be used ({from, to, …}), or null */
  /* v462 (learner 29 Dec 10:25, «¿A qué hora abren?»: «cerraron» → «cerramos», asking a shop; «¿tiene un abanico?» → «Tengo un abanico»):
     which form of a verb is right depends on who and when, and the AI guesses. A change of form needs its own evidence: the same verb in
     the task's model answer (that form is the right one, whatever the AI says) · a subject pronoun or a time word in the sentence ·
     Profe's own question said back («¿Encontró…?» → «sí, encontró») · an infinitive after querer, poder, ir a… . null = leave it alone */
  function fxRead(w) { const o = []; try { verbReadings(w).forEach((r) => o.push(r)); } catch (e) {} try { (window.__adReadings ? window.__adReadings(w) || [] : []).forEach((r) => { if (r && r.v && !o.some((q) => q.v === r.v && q.t === r.t && q.pi === r.pi)) o.push(r); }); } catch (e) {}
    if (!o.length) fxLem(w).forEach((v) => { if (!/(?:ar|er|ir|ír)$/.test(v)) return; try { const r = VI && VI.find((x) => hTok(x[0]).join("") === v), n = r ? r[0] : v, C = CONJ.conjugate(n, r ? r[2] : ""); Object.keys(TNAMES).forEach((t) => (C[t] || []).forEach((f, pi) => { if (f && f.toLowerCase() === w) o.push({ v: n, t, pi }); })); } catch (e) {} }); /* «como», «gusto» are other words in the dictionary */ return o; }
  function fxVerb(a, b, T, at, ev) { const k = (w) => hTok(w).join(""), W = (s) => (String(s || "").toLowerCase().match(/[a-záéíóúüñ]+/g) || []), A = fxRead(a), B = fxRead(b), V = new Set([...fxLem(a)].filter((v) => fxLem(b).has(v)));
    const inf = (w) => /(?:ar|er|ir|ír)(?:me|te|se|nos|lo|la|los|las|le|les)?$/.test(w), PAST = (r) => /^(?:pret|impf)$/.test(r.t);
    if (ev && ev.model) { const M = W(ev.model).filter((m) => [...fxLem(m)].some((v) => V.has(v))); if (M.length) { if (M.some((m) => k(m) === k(a))) return null; const m = M[0], R = fxRead(m); if (inf(m) !== inf(a) && (inf(m) || inf(a))) return null; if (R.some((r) => A.some((q) => q.t === r.t && [2, 5].includes(q.pi) && [2, 5].includes(r.pi)))) return null; return m; } }
    const pre = T.slice(Math.max(0, at - 3), at).filter((w) => !/^(?:no|también|ya|siempre|nunca|me|te|se|nos|lo|la|le|los|las|les)$/.test(w)), p1 = pre[pre.length - 1] || "", p2 = pre[pre.length - 2] || "";
    const SU = { yo: 0, "tú": 1, tu: 1, "él": 2, ella: 2, usted: 2, nosotros: 3, nosotras: 3, ellos: 5, ellas: 5, ustedes: 5 }, su = Object.prototype.hasOwnProperty.call(SU, p1) && !/^(?:para|de|a|con|que|como|por|sin)$/.test(p2) ? SU[p1] : -1;
    if (su >= 0 && (A.length || inf(a)) && !A.some((r) => r.pi === su) && B.some((r) => r.pi === su)) return b;
    if (inf(b) && !inf(a) && (/^(?:quiero|quieres|quiere|queremos|quieren|puedo|puedes|puede|podemos|pueden|necesito|necesitas|necesita|necesitamos|debo|debes|debe|debemos|prefiero|prefieres|prefiere|gustaría)$/.test(p1) || (p1 === "a" && /^(?:voy|vas|va|vamos|van|iba|ibas)$/.test(p2)))) return b;
    const S = " " + T.join(" ") + " "; if (/ (?:ayer|anoche|anteayer|(?:semana|mes|año|lunes|martes|miércoles|jueves|viernes|sábado|domingo|verano) pasad[oa]) /.test(S) && A.length && !A.some(PAST) && B.some(PAST) && B.some((r) => A.some((q) => q.pi === r.pi))) return b;
    if (/^(?:he|has|ha|hemos|han|había|habías|habían|habíamos)$/.test(p1) && /(?:do|to|so|cho)$/.test(b) && !/(?:do|to|so|cho)$/.test(a)) return b;
    if (ev && /\?/.test(ev.say || "") && W(ev.say).some((w) => k(w) === k(a)) && /^(?:hola |buen[oa]s? |días |tardes |noches |ah |ok )*(?:s[ií]|no) /.test(T.join(" ") + " ") && B.some((r) => r.pi === 0 && A.some((q) => q.t === r.t && q.pi === 2))) return b;
    return null; }
  /* v463: a correction that leaves «a está», «de fue» was made on words the phone got wrong: not usable */
  function fxFit(x, text, ev) { const y = fxFit0(x, text, ev); if (!y) return null; const T = fxClean(text).toLowerCase(), t = T.replace(String(y.from).toLowerCase(), String(y.to).toLowerCase()); return /(?:^| )(?:a|de|en|con|por) (?:está|están|estaba|es|fue|era|son|fueron|estuvo|tiene|tengo|quiero|voy)(?= |$)/.test(t) && t !== T ? null : y; }
  function fxFit0(x, text, ev) { const W = (s) => (String(s || "").toLowerCase().match(/[a-záéíóúüñ]+|\d+/g) || []), k = (w) => hTok(w).join(""); const A0 = W(x.from), B0 = W(x.to), T = W(text); if (!A0.length || A0.map(k).join(" ") === B0.map(k).join(" ")) return null;
    let i = 0, j = 0; while (i < A0.length && i < B0.length && k(A0[i]) === k(B0[i])) i++; while (j < A0.length - i && j < B0.length - i && k(A0[A0.length - 1 - j]) === k(B0[B0.length - 1 - j])) j++;
    const A = A0.slice(i, A0.length - j); let B = B0.slice(i, B0.length - j); if (A.some((w) => FX_FILL.test(k(w)))) return null;
    let at = -1; for (let n = 0; n + A0.length <= T.length; n++) if (A0.every((w, m) => k(T[n + m]) === k(w))) { at = n; break; } if (at < 0) return null;
    const P = T[at + i - 1] || "", N = T[at + i + A.length] || "", lem = (w) => fxLem(w), gov = (sm, w) => { const L = lem(w); fxGovL(w).forEach((v) => L.add(v)); return (" " + (FX_GOV[sm] || "") + " ").split(" ").some((v) => v && L.has(k(v))); }, sm = (w) => !!FX_GOV[k(w)], CL = /^(?:me|te|se|nos)$/, OBJ = /^(?:lo|la|los|las|le|les|yo|tu|el|ella|usted|si|ya|pues)$/;
    if (!A.length) { if (B.length !== 1) return null; const b = k(B[0]); if (sm(b)) return P && gov(b, P) ? x : null; return CL.test(b) && N && lem(N).size && !CL.test(k(P)) ? x : null; }
    if (!B.length) return A.length === 1 && sm(A[0]) && P && lem(P).size && /(?:ar|er|ir|ír)$/.test(N) && !gov(k(A[0]), P) ? x : null;
    if (A.length === 1) { const a = A[0], same = B.find((b) => { const L = lem(a); return L.size && [...lem(b)].some((v) => L.has(v)); });
      if (same) { const f = fxVerb(a, same, T, at + i, ev); if (!f) return null; if (k(f) !== k(same)) return Object.assign({}, x, { from: a, to: f, es: "Aquí es «" + f + "», no «" + a + "».", en: "Here it's «" + f + "», not «" + a + "».", why: "", hes: "", hen: "" }); }
      if (same && B.every((b) => b === same || OBJ.test(k(b)) || CL.test(k(b)) || sm(b))) { if (B.length === 1) return x; const keep = B.filter((b) => b === same || CL.test(k(b))); if (keep.length === B.length) return x; if (k(same) === k(a)) return null; return Object.assign({}, x, { from: x.from, to: A0.slice(0, i).concat(keep, A0.slice(A0.length - j)).join(" "), es: "Aquí es «" + same + "», no «" + a + "».", en: "Here it's «" + same + "», not «" + a + "».", why: "", hes: "", hen: "" }); } /* «encontró» → «lo encontré»: only the form is a mistake */
      if (B.length === 1) { const b = B[0], ka = k(a), kb = k(b); if ((sm(a) || /^(?:el|la)$/.test(ka)) && sm(b)) return P && gov(kb, P) && !gov(ka, P) ? x : null;
        const SE = (w) => lem(w).has("ser") || lem(w).has("estar"); if (SE(a) && SE(b)) return x; if (FX_PAIR.some(([p, q]) => (ka === p && q.split(" ").includes(kb)) || (kb === p && q.split(" ").includes(ka)))) return x;
        if (ka.length > 2 && fxStem(ka) === fxStem(kb) && fxStem(ka).length > 1) return x; }
      if (B.length <= 2 && fxNotEs(a)) return x; return null; }
    const VA = new Set(A.flatMap((w) => [...lem(w)])); if (B.length <= A.length + 1 && A.length > 1 && B.some((b) => CL.test(k(b))) && !A.some((b) => CL.test(k(b))) && B.some((b) => [...lem(b)].some((v) => VA.has(v)))) return x; /* «yo gusto» → «me gusta» */
    if (A.length === B.length && A.some((a, n) => k(a) !== k(B[n]) && [...lem(a)].some((v) => lem(B[n]).has(v)) && fxVerb(a, B[n], T, at + i + n, ev) !== B[n])) return null;
    if (A.length === B.length && A.every((a, n) => k(a) === k(B[n]) || (fxStem(k(a)) === fxStem(k(B[n])) && k(a).length > 1) || [...lem(a)].some((v) => lem(B[n]).has(v)))) return x; /* «las casa blanco» */
    return null; }
  function fxNotEs(w) { if (w.length < 3) return false; try { if (/^(?:es|s[ií]|no)$/.test(w) || (window.__safeSp && window.__safeSp(w))) return false; const X = window.__raLex(); if (!X) return false; const n = hTok(w).join(""); if ((X.esN && X.esN.has(n)) || (X.es && X.es.has(w))) return false; const v = window.__verbForms && window.__verbForms(); if (v && v.has && v.has(w)) return false; return !fxLem(w).size; } catch (e) { return false; } }
  function fxSure(x, text, ev) { const r = fxFit(x, text == null ? x.from : text, ev); if (!r) try { window.__vlog(window.__vcOn ? "call" : "ai", "not corrected (no evidence): «" + x.from + "» → «" + x.to + "»"); } catch (e) {} return r; }
  window.__fxFit = fxFit; window.__fxClean = fxClean;
  window.__fxQuick = fxQuick; window.__fxQ = FXQ;
  /* ==/HINT== */
