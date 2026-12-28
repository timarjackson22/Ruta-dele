#!/usr/bin/env python3
"""v451: embed tools/livevoice.js (natural voice + live conversation) right before the call block, and wire the page. Re-runnable."""
import re, sys
p = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = s0 = open(p, encoding="utf-8").read(); src = open("tools/livevoice.js", encoding="utf-8").read().rstrip("\n") + "\n"
if "/* ==LIVEVOICE (v451)==" in s: s = re.sub(r"  /\* ==LIVEVOICE \(v451\)==[\s\S]*?/\* ==/LIVEVOICE== \*/\n", lambda m: src, s, count=1)
else: assert s.count("  /* ==VCALL== */\n") == 1; s = s.replace("  /* ==VCALL== */\n", src + "  /* ==VCALL== */\n")
def rep(a, b, n=1):
    global s
    if b in s: return
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
# every line Profe says is marked, so only his voice changes (texts read aloud and drills keep the phone's voice)
rep("TS.ppitch || 1); try { cgStart(u, t); }", "TS.ppitch || 1); u.__pv = 1; u.__es = !!es; /* v451: the natural voice may perform it */ try { cgStart(u, t); }")
rep("return !!(window.__vcOn && window.AndroidTTS && AndroidTTS.queues && AndroidTTS.queues()); }", "return !!((window.__nvOn && window.__nvOn()) || (window.__vcOn && window.AndroidTTS && AndroidTTS.queues && AndroidTTS.queues())); }", 2)
rep('const a = pvLook(), k = PV_PORTRAITS[a] ? a : "p:luis", g = vGender(', 'const a = pvLook(), k = PV_PORTRAITS[a] ? a : "p:luis"; if (window.__nvOn && window.__nvOn()) return k; /* v451: the natural voice has the picture\'s own gender */ const g = vGender(')
rep("""      '<p class="small" style="margin-top:10px">Spanish voice</p><select id="pv-es">'""", """      "</div>" + nvHTML() + '<div class="prbox"><p class="pvgl">The phone’s own voices</p>' + /* v451 */
      '<p class="small" style="margin-top:10px">Spanish voice</p><select id="pv-es">'""")
rep("window.__aiShort = () => { const tb", 'window.__aiShort = () => { if (window.__lv && window.__lv.on()) return "Gemini Live"; const tb')
# one bilingual voice says a mixed sentence whole; the pieces are kept (sg.sg) for the phone's two voices if they must take over
rep("if (last && last.es === es && (last.m || \"n\") === z.m && !z.gap) last.t", "if (last && !z.gap && (last.m || \"n\") === z.m && window.__nvJoin && window.__nvJoin(last, x, es)) return; if (last && last.es === es && (last.m || \"n\") === z.m && !z.gap) last.t")
rep("const L = segs[segs.length - 1]; if (L && L.es === es && !z.gap && L.m === z.m) L.t", "const L = segs[segs.length - 1]; if (L && !z.gap && L.m === z.m && window.__nvJoin && window.__nvJoin(L, p, es)) return; if (L && L.es === es && !z.gap && L.m === z.m) L.t")
rep("  function ksApply(u, sg) { if (sg", "  function ksApply(u, sg) { if (sg && sg.sg && window.__nvSegs) window.__nvSegs(u, sg.sg); /* v451 */ if (sg")
if s != s0: open(p, "w", encoding="utf-8").write(s)
print("livevoice:", "updated" if s != s0 else "no change")
