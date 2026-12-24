"""v447 lessons from a live lesson: embeds tools/lesson.js before the COACH block and wires its hooks. Re-runnable.
Usage: python3 tools/patch_lesson.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "lesson.js"), encoding="utf-8").read().rstrip() + "\n"
tr = open(os.path.join(T, "tricks.js"), encoding="utf-8").read().rstrip() + "\n"
def rep(a, b, done):
    global s
    if done in s: return
    assert s.count(a) == 1, ("anchor", a[:110], s.count(a)); s = s.replace(a, b)
if "/* ==LESSON== " in s: s = re.sub(r"  /\* ==LESSON== [\s\S]*?/\* ==/LESSON== \*/\n", lambda m: js, s, count=1)
else: rep("  /* ==COACH== ", js + "  /* ==COACH== ", "/* ==LESSON== ")
if "/* ==TRICKS== " in s: s = re.sub(r"  /\* ==TRICKS== [\s\S]*?/\* ==/TRICKS== \*/\n", lambda m: tr, s, count=1)
else: rep("  /* ==COACH== ", tr + "  /* ==COACH== ", "/* ==TRICKS== ")
a = "    /* v430: «practicar / conjugar / teach me + a verb (+ tenses)» switches to that verb's drill, from any activity */\n"
rep(a, "    /* v447 lesson */ { let lr = null; try { lr = lsTurn(lastU); } catch (e) { try { window.__vlog(\"error\", \"lesson: \" + (e && e.message)); } catch (x) {} } if (lr) { AI_TURN = { k: \"lesson\" }; if (tCur.trd) tCur.trd.side = 0; return { reply: lr }; } }\n" + a, "/* v447 lesson */")
rep("try { return trdBreak0(text, D, chk, level); } finally", "try { return lsBreak(trdBreak0(text, D, chk, level), D); } finally", "lsBreak(trdBreak0(")
a = "    let chk = null; try { chk = coBest(text, D.it); } catch (e) { return null; } /* v382 coach */\n"
rep(a, "    { const pt = lsPart(D, text); if (pt.wait) return pt.wait; text = pt.text; } /* v447 */\n" + a, "lsPart(D, text); if (pt.wait)")
a = "    if (trdEn()) { // v397: every wrong try is broken down word by word, in English\n"
rep(a, a + "      if (D.it.ls && !(D.lsBack || []).some((x) => x.r[0] === D.it.src)) { const r = lsRow(D.it.src); if (r) (D.lsBack = D.lsBack || []).push({ r, at: D.lsN || 0 }); } /* v447: a missed sentence comes back after three others */\n"
    + "      if (tCur.lsMine) { D.tries = (D.tries || 0) + 1; coMiss(D, chk); const b0 = trdBreak(text, D, chk, 1); D.fb = { said: text, bad: b0.bad.slice(0, 4), at: Date.now(), it: D.it }; return trdMark(lsPoint(text, chk, D) + \" \" + PZ.T + vary(\"again\", VY.again) + (D.it.ask ? D.it.ask : say(D.it))); }\n", "v447: a missed sentence comes back")
rep('''if (D.retry && trdEn()) { D.retry = 0;''', '''if (D.retry && trdEn() && !(tCur.lsMine && !(chk && chk.ok))) { D.retry = 0;''', "!(tCur.lsMine && !(chk && chk.ok))")
rep('''" All correct." + (hf ? " " + hf : "") + (gd.length ? " " + gd[0] + "." : "")''', '''" All correct." + (hf ? " " + hf : "") + (D.it.ls ? " " + D.it.ls.why.charAt(0).toUpperCase() + D.it.ls.why.slice(1) + "." : gd.length ? " " + gd[0] + "." : "")''', "D.it.ls ? \" \" + D.it.ls.why")
rep("what'?s the answer|tell me the answer|i don'?t know/", "what'?s the answer|(?:tell|give) me the answer|i don'?t know/", "(?:tell|give) me the answer")
rep('''D.chunk = null; D.help = 0; D.retry = 0; /* v389''', '''D.chunk = null; D.help = 0; D.retry = 0; D.lsMiss = 0; D.lsPart = null; /* v389''', "D.lsMiss = 0; D.lsPart = null;")
rep("    if (((chk && chk.issues) || []).some((x) => x.type === \"sino\")) {", "    lsPat(text, D, bad, chk); /* v447 */\n    if (((chk && chk.issues) || []).some((x) => x.type === \"sino\")) {", "lsPat(text, D, bad, chk);")
rep("    { let t2 = trdLastTry(text, String(D.it.ans[0]));", "    text = lsClean(text); const slp = window.__adSleepErr && window.__adSleepErr(text, D.it); /* v447 */\n    if (!slp) { let t2 = trdLastTry(text, String(D.it.ans[0]));", "text = lsClean(text); const slp")
rep("    { const t3 = trdBestWindow(text, String(D.it.ans[0]));", "    if (!slp) { const t3 = trdBestWindow(text, String(D.it.ans[0]));", "if (!slp) { const t3")
rep("const gd = tbGood([], String(A0)", "TB_EN0 = String(D.it.src || \"\"); /* v447: «llegamos», we arrived */ const gd = tbGood([], String(A0)", "/* v447: «llegamos», we arrived */")
rep('return trdMark("Here it is: «"', 'TB_EN0 = ""; return trdMark("Here it is: «"', 'TB_EN0 = ""; return trdMark("Here it is')
rep("now say it in Spanish. It starts «\" + clu + \"…».\"", "now say it in Spanish.\" + (tCur.lsMine ? \"\" : \" It starts «\" + clu + \"…».\")", "(tCur.lsMine ? \"\" : \" It starts «\"")
rep('      if (x.kind === "syn") { good.push(', '      if (x.kind === "syn") { const tn = lsTn(L[x.i], M[j]); if (tn) { bad.unshift(tn); continue; } /* v447 */ good.push(', "lsTn(L[x.i], M[j])")
# v448 memory tricks (tools/tricks.js)
rep("    /* v447 lesson */ {", "    /* v448 tricks */ { let mr = null; try { mr = mrTurn(lastU); } catch (e) { try { window.__vlog(\"error\", \"tricks: \" + (e && e.message)); } catch (x) {} } if (mr) { AI_TURN = { k: \"lesson\", steer: mr.steer }; if (mr.steer) return { steer: mr.steer }; if (tCur.trd) tCur.trd.side = 0; return { reply: mr.reply }; } }\n    /* v447 lesson */ {", "/* v448 tricks */")
rep("    lsPat(text, D, bad, chk); /* v447 */\n", "    lsPat(text, D, bad, chk); /* v447 */ mrFix(text, D, bad, noPraise); /* v448 */\n", "mrFix(text, D, bad, noPraise);")
rep("    const next = (D) => { if (D.it) D.prevIt = D.it;", "    const next = (D) => { const p0 = D.it, mi = mrNext(D, ask0); if (mi) { if (p0) D.prevIt = p0; D.chunk = null; D.help = 0; D.retry = 0; D.lsMiss = 0; D.lsPart = null; return mi; } return mrBefore(D, p0, next0(D)); }, ask0 = (D) => say(D.it) + (D.it.note ? \" \" + D.it.note : \"\"); /* v448 */\n    const next0 = (D) => { if (D.it) D.prevIt = D.it;", "mi = mrNext(D, ask0)")
rep("const slp = window.__adSleepErr && window.__adSleepErr(text, D.it); /* v447 */", "const slp = (window.__adSleepErr && window.__adSleepErr(text, D.it)) || mrKeep(text, D.it); /* v447, v448 */", "|| mrKeep(text, D.it)")
rep('(un ? " " + un : "") + (same ||', '(un ? " " + un : "") + ((x) => (x ? " " + x : ""))(mrRight(D)) + (same ||', "(mrRight(D")
s = s.replace("(mrRight(D))", "(mrRight(D, text))")
# v449: subject pronouns are optional: never a thing to fix; a breakdown always names something
s = s.replace("const r = LS_SET.find((x) => x[0] === D.it.src); if (r)", "const r = lsRow(D.it.src); if (r)")
rep("return lsBreak(trdBreak0(text, D, chk, level), D); }", "{ const z = lsSubj(text, D, chk); if (z) { text = z.text; chk = z.chk; } } return lsBreak(trdBreak0(text, D, chk, level), D); }", "const z = lsSubj(text, D, chk);")
rep("mrFix(text, D, bad, noPraise); /* v448 */\n", "mrFix(text, D, bad, noPraise); /* v448 */ if (!bad.length && chk && !chk.ok) lsRest(chk, D, bad); /* v449 */\n", "lsRest(chk, D, bad);")
open(p, "w", encoding="utf-8").write(s); print("patched", p)
