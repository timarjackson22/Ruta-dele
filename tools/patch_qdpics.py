"""v460 Quick drill › Pictures: embeds tools/qdpics.js (before the drill's state) and tools/qdpics.css, and wires the hooks. Re-runnable."""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "qdpics.js"), encoding="utf-8").read(); css = open(os.path.join(T, "qdpics.css"), encoding="utf-8").read()
def rep(a, b, done):
    global s
    if done in s: return
    assert s.count(a) == 1, ("anchor", s.count(a), a[:100]); s = s.replace(a, b)
if "  /* ==QDPICS== v460" in s: s = re.sub(r"  /\* ==QDPICS== v460[\s\S]*?/\* ==/QDPICS== \*/\n", lambda m: js, s, count=1)
else: rep("  function qdKey(d) { try { return window.__sk.key(d);", js + "  function qdKey(d) { try { return window.__sk.key(d);", "\0")
if "/* ==QDPICS-CSS== v460 */" in s: s = re.sub(r"/\* ==QDPICS-CSS== v460 \*/[\s\S]*?/\* ==/QDPICS-CSS== \*/\n", lambda m: css, s, count=1)
else: rep('.qdchip[aria-pressed="true"] { background: var(--cobalt)', css + '.qdchip[aria-pressed="true"] { background: var(--cobalt)', "\0")
# the old set of ten → qpBuild
if "const same = (w, n) =>" in s:
    i = s.index("      const P = window.__vd ? shuf(window.__vd.pool(lv)) : []; if (P.length < 12)"); j = s.index("      QDR = { ex, i: 0, ok: 0, miss: 0, state: {} }; qdRender(); return;\n    }\n    if (f === \"ear\")", i)
    s = s[:i] + '      const ex = qpBuild(lv); if (!ex || !ex.length) return none("No picture words yet."); /* v460 */\n' + s[j:]
if '} else if (e.t === "pic" || e.t === "pich" || e.t === "picw") {' in s:
    i = s.index('} else if (e.t === "pic" || e.t === "pich" || e.t === "picw") {'); j = s.index('    } else if (e.t === "hear") {', i)
    s = s[:i] + '} else if (/^pic/.test(e.t)) { body = qpBody(e, st); /* v460 */\n' + s[j:]
rep('(e.t === "match" ? "" : \'<div class="drfoot">', '(e.t === "match" || e.t === "picm" ? "" : \'<div class="drfoot">', 'e.t === "match" || e.t === "picm" ? ""')
rep('(e.t === "say" || e.t === "pic" || e.t === "pich" ? " hidden" : "")', '(e.t === "say" || (/^pic/.test(e.t) && !/^pic[wt]$/.test(e.t)) ? " hidden" : "")', "!/^pic[wt]$/.test(e.t)")
rep('nm + "</button>").join("") + "</div></div>" +\n      \'<div class="drtop">', 'nm + "</button>").join("") + "</div>" + (f === "pic" ? qpHead() : "") + "</div>" +\n      \'<div class="drtop">', 'f === "pic" ? qpHead()')
rep('  function qdCheck() {\n    const e = QDR.ex[QDR.i], st = QDR.state;\n', '  function qdCheck() {\n    const e = QDR.ex[QDR.i], st = QDR.state; if (qpCheck()) return; // v460\n', "if (qpCheck()) return;")
rep('st.res = ok ? "ok" : "no"; st.note = note || "";', 'st.res = ok ? "ok" : "no"; st.note = note || ""; try { qpMark(QDR.ex[QDR.i], ok && !st.missed); } catch (x) {}', "qpMark(QDR.ex[QDR.i], ok")
rep('    if (a === "dr-check") { qdCheck(); return; }', '    if (qpAct(a, t)) return; // v460\n    if (a === "dr-check") { qdCheck(); return; }', "if (qpAct(a, t)) return;")
rep('    if (a === "qd-lv" || a === "qd-f") {', '    if (a === "qd-pt") { ev.preventDefault(); S.qpT = t.dataset.v; save(); QDR = null; qdStart(); scrollTo(0, 0); return; } // v460\n    if (a === "qd-lv" || a === "qd-f") {', 'a === "qd-pt"')
rep('r.onresult = (ev) => { st.heard = ev.results[0][0].transcript; };\n      r.onerror = (ev) => { st.err', 'r.onresult = (ev) => { st.heard = ev.results[0][0].transcript; st.alts = [...ev.results[0]].map((x) => x.transcript); };\n      r.onerror = (ev) => { st.err', "st.alts = [...ev.results[0]]")
rep('const sc = pcScore(st.heard, e.s[0]); qdResult(', 'if (e.t === "pics") { const ok = qpHeard(st.alts || [st.heard], e.w); qpDone(ok, (ok ? "Heard as «" : "I heard «") + esc(st.heard) + "»."); return; } /* v460 */ const sc = pcScore(st.heard, e.s[0]); qdResult(', 'e.t === "pics") { const ok = qpHeard')
rep('    QDR = { ex: ex.slice(0, 12), i: 0, ok: 0, miss: 0, state: {} }; QDR.ex.forEach((e) => e.t === "sk"', '    { const pz = qpMix(lv, 2); ex.length = Math.min(ex.length, 12); [2, 8].forEach((at, k) => { if (pz[k]) ex.splice(Math.min(at, ex.length), 0, pz[k]); }); } /* v460: two picture questions in every Mixed drill */\n    QDR = { ex, i: 0, ok: 0, miss: 0, state: {} }; QDR.ex.forEach((e) => e.t === "sk"', "const pz = qpMix(lv, 2);")
rep('document.querySelector(".qdfoc"), on = fc && fc.querySelector(\'[aria-pressed="true"]\'); if (on && on.offsetLeft + on.offsetWidth > fc.clientWidth) fc.scrollLeft = on.offsetLeft - 8; }', 'document.querySelector(".qdfoc"), on = fc && fc.querySelector(\'[aria-pressed="true"]\'); if (on && on.offsetLeft + on.offsetWidth > fc.clientWidth) fc.scrollLeft = on.offsetLeft - 8; const f2 = document.querySelector(".qptop"), o2 = f2 && f2.querySelector(\'[aria-pressed="true"]\'); if (o2 && o2.offsetLeft - f2.offsetLeft + o2.offsetWidth > f2.clientWidth) f2.scrollLeft = o2.offsetLeft - f2.offsetLeft - 8; }', 'const f2 = document.querySelector(".qptop")')
open(p, "w", encoding="utf-8").write(s); print("quick drill pictures embedded")
