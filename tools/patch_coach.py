"""v382 coaching in the call's translation practice: embeds tools/coach.js before trdAnswer and wires its hooks.
Re-runnable. Usage: python3 tools/patch_coach.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "coach.js"), encoding="utf-8").read().rstrip() + "\n"
def rep(a, b):
    global s
    assert s.count(a) == 1, ("anchor", a[:100], s.count(a)); s = s.replace(a, b)
if "/* ==COACH== " in s: s = re.sub(r"  /\* ==COACH== [\s\S]*?/\* ==/COACH== \*/\n", lambda m: js, s, count=1)
else: rep("  function trdAnswer(text) {\n", js + "  function trdAnswer(text) {\n")
H = "/* v382 coach */"
if H not in s:
    # next(): a focus first (its own 3-item rhythm), then the round's usual end
    rep('''    const next = (D) => { if (D.n >= D.total) {''', '''    const next = (D) => { ''' + H + ''' if (D.focus || D.fverb) { const lv0 = D.lv || String(curLvl() || "a1").toLowerCase(), r0 = coNext(D, lv0, ({ a1: 9, a2: 11, b1: 14 }[lv0] || 16), ask); if (r0 != null) return r0; } if (D.n >= D.total) {''')
    # starting: «enséñame el subjuntivo», «quiero practicar el pretérito traduciendo», «frases con el verbo tener», «quiero continuar»
    rep('''      const again = T && T.done && /^(otra|otra ronda|otra vez|s[ií]|vale|dale|m[aá]s)\\b/.test(q) && nw <= 3;
      if (!want && !again) return null;''', '''      const again = T && T.done && (/^(otra|otra ronda|otra vez|s[ií]|vale|dale|m[aá]s)\\b/.test(q) && nw <= 3 || /\\b(quiero |vamos a )?(continuar|seguir|continuemos|sigamos|otra ronda|m[aá]s (frases|oraciones))\\b/.test(q) && nw <= 6);
      ''' + H + ''' const cw = coWant(q), cTeach = CO_TEACH.test(q) && cw, cPrac = cw && (cw.topic ? /(practic|traduc|frases|oraciones|ejercicio|repas)/.test(q) : /(traduc|frases|oraciones)/.test(q)) && !/(conjug|verbos? (regulares|irregulares|de movimiento))/.test(q);
      if ((cTeach || cPrac) && nw <= 16) { if (tCur.drill) tCur.drill.done = 1; const D = (tCur.trd = { n: 0, ok: 0, total: 6, seen: (T && T.seen) || [], tries: 0 }); D.focus = cw.topic || (cw.verb ? null : "pres"); D.fverb = cw.verb || null; D.fn = 0; D.fok = 0;
        const lv0 = String(curLvl() || "a1").toLowerCase(), intro = cTeach ? coLesson(D.focus || "pres", cw.verb ? { verb: cw.verb, t: D.focus || "pres" } : null, lv0) + " Vamos a practicar." : "¡Vamos! Practicamos " + (D.focus ? coName(D.focus) : "") + (D.focus && D.fverb ? " con " : "") + (D.fverb ? "el verbo «" + D.fverb + "»" : "") + " traduciendo: frases, la forma del verbo y frases que cambias de tiempo.";
        try { window.__vlog("call", "coach: focused practice " + (D.focus || "") + (D.fverb ? " " + D.fverb : "")); } catch (e) {}
        const r = next(D); if (!D.it) { tCur.trd = null; return null; } return intro + r; }
      if (!want && !again) return null;''')
    # in an exercise: offers, «¿seguimos?», teach requests, «how do you say …» about the sentence
    rep('''    const stopW = /^(stop|para|basta|terminamos|termina|ya est[aá]|fin|enough|no m[aá]s|salir)(?![a-záéíóúñ])/.test(q) || /\\b(hablar de|cambiar (de|el|la) tema|otra cosa)\\b/.test(q);''', H + ''' { const lv0 = D.lv || String(curLvl() || "a1").toLowerCase(), cr = coIn(D, text, q, nw, lv0, ({ a1: 9, a2: 11, b1: 14 }[lv0] || 16), ask, next); if (cr != null) return cr; const cs = coSay(D, text, q); if (cs) return cs; }
    const stopW = /^(stop|para|basta|terminamos|termina|ya est[aá]|fin|enough|no m[aá]s|salir)(?![a-záéíóúñ])/.test(q) || /\\b(hablar de|cambiar (de|el|la) tema|otra cosa)\\b/.test(q);''')
    rep('''    let chk = null; try { chk = adCheckEs(text, D.it); } catch (e) { return null; }
    // after the answer was given, the learner says it once: praise it, then the next sentence (no penalty either way)
    if (D.retry) { D.retry = 0; return (chk && chk.ok ? "¡Eso es! Ahora sí." : "Bien, lo practicaremos otra vez más tarde.") + next(D); }''', '''    let chk = null; try { chk = coBest(text, D.it); } catch (e) { return null; } ''' + H + '''
    // after the answer was given, the learner says it once: praise it, then the next sentence — or, when a grammar point keeps
    // tripping them, Profe offers to review it (v382)
    if (D.retry) { D.retry = 0; const of = coOffer(D, !(chk && chk.ok)); if (of) return (chk && chk.ok ? "¡Eso es! " : "Casi. ") + of; return (chk && chk.ok ? "¡Eso es! Ahora sí." : "Bien, lo practicaremos otra vez más tarde.") + next(D); }''')
    rep('''    if (chk && chk.ok) { D.ok++; const pr =''', '''    if (chk && chk.ok) { D.ok++; if (D.focus || D.fverb) D.fok = (D.fok || 0) + 1; const pr =''')
    rep('''    if (!D.tries) { D.tries = 1; return trdHint(chk, D, text) + " Otra vez: " + say(D.it); }''', '''    if (!D.tries) { D.tries = 1; coMiss(D, chk); return trdHint(chk, D, text) + " Otra vez: " + (D.it.ask ? D.it.ask : say(D.it)); }''')
    # the item's own prompt (verb form, «say it in another tense») when it has one
    rep('''    const ask = (D) => "Traduce al español: " + say(D.it) + (D.it.note ? " " + D.it.note : "");''', '''    const ask = (D) => (D.it.ask ? D.it.ask : "Traduce al español: " + say(D.it) + (D.it.note ? " " + D.it.note : ""));''')

H2 = "/* v382 coach say */"
if H2 not in s:
    # «¿cómo se dice X?» about the sentence on screen goes to the exercise before the general «cómo se dice» answer
    rep("    let I = null; try { I = aiIntent(lastU); } catch (e) {}\n    const exOn =", "    " + H2 + " if (window.__vcOn && tCur && tCur.trd && !tCur.trd.done) { let cs = null; try { cs = coSay(tCur.trd, lastU, \"\"); } catch (e) {} if (cs) { AI_TURN = { k: \"say\" }; return { reply: cs }; } }\n    let I = null; try { I = aiIntent(lastU); } catch (e) {}\n    const exOn =")
open(p, "w", encoding="utf-8").write(s)
print("patched", p)
