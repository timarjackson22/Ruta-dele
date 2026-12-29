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
  function hVerb(w) { try { return verbReadings(String(w || "").toLowerCase()).filter((r) => r.t && r.t !== "inf"); } catch (e) { return []; } }
  /* {es, en}: a hint for one mistake {from, to, why, hes, hen} */
  function hintFor(f, text) {
    const fr = String(f.from || "").trim(), to = /leave it out|remove/i.test(f.to || "") ? "" : String(f.to || "").trim(), w = String(f.why || f.en || ""), q = "«" + fr + "»", said = String(text || f.wrong || fr), C = [], add = (es, en) => C.push({ es, en });
    if (f.hes && f.hen && f.hes.split(/\s+/).length <= 18) add(f.hes, f.hen);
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
      else if (s && k) { if (k.t === "pret") add("Mira " + q + ": el verbo es correcto, pero esto ya pasó y terminó. ¿Qué forma va?", "Look at " + q + ": right verb, but this happened and finished. Which form?"); else if (k.t === "impf") add("Mira " + q + ": el verbo es correcto, pero es una costumbre o el fondo de la historia. ¿Qué forma va?", "Look at " + q + ": right verb, but this is a habit or the background. Which form?"); else add("Mira " + q + ": el verbo es correcto, pero va en otra forma.", "Look at " + q + ": right verb, but it needs another form."); }
      else if (a.length && b.length) add("Mira " + q + ": aquí va otro verbo.", "Look at " + q + ": another verb goes here.");
      if (SMW.test(lf) && SMW.test(lt)) add("Mira " + q + ": aquí va otra palabra pequeña.", "Look at " + q + ": another small word goes here."); }
    if (one && F[0].length > 2 && O[0].length > 2 && F[0].replace(/(?:os|as|es|o|a|e|s)$/, "") === O[0].replace(/(?:os|as|es|o|a|e|s)$/, "")) add("Mira el final de " + q + ".", "Look at the ending of " + q + ".");
    if (O.length > F.length && F.every((x) => O.includes(x))) add("Falta una palabra pequeña cerca de " + q + ".", "A small word is missing near " + q + ".");
    if (F.length > O.length && O.length && O.every((x) => F.includes(x))) add("En " + q + " sobra una palabra. ¿Cuál?", "There's one word too many in " + q + ". Which one?");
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
  function fxQuick(text, ms, ctx) { if (FXQ.text !== text || !FXQ.p) { if (!fxQuickOk()) return Promise.resolve(null); FXQ.text = text; FXQ.p = fxQuick0(text, ctx); }
    return Promise.race([FXQ.p, new Promise((r) => setTimeout(() => r(null), ms || 2500))]); }
  async function fxQuick0(text, ctx) { const t0 = Date.now(), U = (() => { try { return sttUnsure(text); } catch (e) { return []; } })(), ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    const sys = "You check one spoken Spanish sentence by a learner. Report ONLY certain errors that a DELE examiner would mark: agreement, verb form, wrong preposition with a verb, a missing obligatory word, a word that does not exist. It is speech recognition: ignore punctuation, capitals, accents and names. Never report style, anything said in some Spanish-speaking country, a short but natural answer, or something that depends on context. If in doubt, report nothing.";
    const usr = (ctx ? "Said to the learner: «" + String(ctx).slice(0, 160) + "»\n" : "") + "Learner: «" + text + "»" + (U.length ? "\nPossibly misheard, never report: " + U.join(", ") : "") + "\nJSON only: {\"issues\":[{\"wrong\":\"exact words\",\"right\":\"replacement\",\"es\":\"reason in very simple Spanish, max 12 words\",\"en\":\"reason in simple English, max 16 words\",\"hint_es\":\"a hint or question in simple Spanish, max 14 words, that does NOT contain the right words\",\"hint_en\":\"the same hint in English\"}]} — at most 2; {\"issues\":[]} if correct.";
    try { const r = await (window.__fxFetch || fetch)("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + window.__whKey() }, body: JSON.stringify({ model: "openai/gpt-oss-120b", temperature: 0, reasoning_effort: "low", max_completion_tokens: 700, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: usr }] }), signal: ac.signal });
      clearTimeout(tm); if (!r.ok) { const m = await r.text().catch(() => ""); FXQ.rest = Date.now() + (r.status === 429 && !/per day|RPD|TPD/i.test(m) ? 60e3 : 30 * 60e3); throw new Error(r.status + " " + m.slice(0, 80)); }
      const j = await r.json(), o = JSON.parse((String(j.choices[0].message.content).match(/\{[\s\S]*\}/) || ["{}"])[0]);
      const out = (o.issues || []).filter((x) => x && x.wrong && x.right != null).slice(0, 2).map((x) => ({ from: String(x.wrong), to: String(x.right), why: String(x.en || ""), es: String(x.es || "").trim(), en: String(x.en || "").trim(), hes: String(x.hint_es || "").trim(), hen: String(x.hint_en || "").trim(), ai: 1 })).filter((x) => fxSure(x));
      try { window.__vlog(window.__vcOn ? "call" : "ai", "quick check (" + (Date.now() - t0) + " ms): " + (out.length ? out.map((x) => "«" + x.from + "» → «" + x.to + "»").join(", ") : "nothing to correct")); } catch (e) {} return out; }
    catch (e) { clearTimeout(tm); try { window.__vlog(window.__vcOn ? "call" : "ai", "quick check failed: " + (ac.signal.aborted ? "no answer in 8 s" : String(e && e.message || e).slice(0, 100))); } catch (x) {} if (/^(401|403)/.test(e && e.message)) try { window.__keyBad("groq", e.message); } catch (x) {} return null; } }
  /* an AI item is dropped when it only adds an object pronoun, swaps «sobre / de / por», or changes nothing you can hear (29 Dec: «Sí ella tiene» → «Sí ella lo tiene», «llamando sobre» → «por») */
  function fxSure(x) { const a = hTok(x.from), b = hTok(x.to); if (!a.length || a.join(" ") === b.join(" ")) return false; const plus = b.filter((w) => !a.includes(w)), minus = a.filter((w) => !b.includes(w));
    if (!minus.length && plus.length && plus.every((w) => /^(lo|la|los|las|yo|tu|el|ella|ya|pues|si|usted)$/.test(w))) return false; if (minus.length === 1 && plus.length === 1 && minus[0] === "sobre") return false; return b.length <= a.length + 3; }
  window.__fxQuick = fxQuick; window.__fxQ = FXQ;
  /* ==/HINT== */
