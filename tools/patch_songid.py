"""Videos › Identify a song (v425): embeds tools/songid.js (before the share handler, in the video module's scope) and
tools/songid.css (its own <style id="songid-css"> before hoy-css), and the small hooks in the video code (index.html and
tools/video.js alike). Re-runnable: blocks are replaced in place, hooks are added once."""
import sys, os, re
p = sys.argv[1]; s = open(p, encoding="utf-8").read(); s0 = s
D = os.path.dirname(os.path.abspath(__file__))
JS = open(os.path.join(D, "songid.js"), encoding="utf-8").read().rstrip("\n") + "\n"
CSS = open(os.path.join(D, "songid.css"), encoding="utf-8").read().rstrip("\n")
A = "  /* ---------- shared from another app (Android share sheet) ---------- */"
if "/* ==SONGID== " in s:
    a = s.index("  /* ==SONGID== "); b = s.index("/* ==/SONGID== */", a) + len("/* ==/SONGID== */\n")
    s = s[:a] + JS + s[b:]
else:
    assert s.count(A) == 1; s = s.replace(A, JS + A)
BLK = '<style id="songid-css">\n' + CSS + "\n</style>\n"
if '<style id="songid-css">' in s:
    a = s.index('<style id="songid-css">'); b = s.index("</style>\n", a) + len("</style>\n"); s = s[:a] + BLK + s[b:]
else:
    H = '\n<style id="hoy-css">'; assert s.count(H) == 1; s = s.replace(H, "\n" + BLK + H[1:], 1)
def hooks(t, strict=True):
    R = [
      ("const vFind = (id) => VID_ALL.find(", "const vFind = (id) => (window.__songPv && window.__songPv.yt === id ? window.__songPv : null) || VID_ALL.find("),
      ("const vData = (id) => { S.vid = S.vid || {};", "const vData = (id) => { if (window.__songPv && window.__songPv.yt === id) return (window.__songPv.d = window.__songPv.d || { c: [] }); S.vid = S.vid || {};"),
      ("try { const v0 = vFind(id); if (v0) {", "try { const v0 = vFind(id); if (v0 && !v0.pv) {"),
      ("  function vEnded(id) { // the video reached its end (or its clip end)\n    if (VP.id !== id) return;", "  function vEnded(id) { // the video reached its end (or its clip end)\n    if (VP.id !== id) return; try { window.__songEnded && window.__songEnded(id); } catch (e) {}"),
      ("    vcLoad(id);\n    ytApi().then((YT) => {", "    try { window.__songPage && window.__songPage(id); } catch (e) {}\n    vcLoad(id);\n    ytApi().then((YT) => {"),
      (" <span id=\"vadd-msg\" role=\"status\"></span></p>' +", " <span id=\"vadd-msg\" role=\"status\"></span></p>' + (window.__songBtn ? window.__songBtn() : \"\") +"),
    ]
    for a, b in R:
        if b in t: continue
        if t.count(a) != 1:
            assert not strict, ("hook anchor", a[:70], t.count(a)); print("video.js (older copy): no anchor for", a[:50]); continue
        t = t.replace(a, b)
    return t
s = hooks(s)
if s != s0: open(p, "w", encoding="utf-8").write(s); print("songid embedded")
else: print("songid: no change")
vj = os.path.join(D, "video.js"); v = open(vj, encoding="utf-8").read(); v2 = hooks(v, False)
if v2 != v: open(vj, "w", encoding="utf-8").write(v2); print("video.js hooks added")
