"""Profe's photo faces (v381): embeds tools/vcphoto_data.js (made by tools/vcphoto/build.py) and lets the small portraits
(chat, settings, picker) use the same photos. The renderer itself is in tools/vcall.js (embedded by patch_vcall.py).
Re-runnable. Usage: python3 tools/patch_vcphoto.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
data = open(os.path.join(T, "vcphoto_data.js"), encoding="utf-8").read().rstrip() + "\n"
blk = "<script>\n" + data + "</script>\n"
if "/* ==VCPHOTO-DATA (v381)==" in s:
    s = re.sub(r"<script>\n/\* ==VCPHOTO-DATA \(v381\)==[\s\S]*?/\* ==/VCPHOTO-DATA== \*/\n</script>\n", lambda m: blk, s, count=1)
else:
    k = s.index("</head>"); s = s[:k] + blk + s[k:]
# small portraits: the photo in a circle (unless the learner chose the drawn look)
old = '''  function portrait(k, uid) {
    const o = PV_PORTRAITS[k]; if (!o) return ""; const id = "pp" + (uid || k.slice(2));'''
new = '''  const PPURL = {}; const ppUrl = (k, th) => PPURL[k] || (PPURL[k] = (() => { try { const m = /^data:([^;,]+);base64,(.*)$/.exec(th); if (!m || !window.Blob || !window.URL || !URL.createObjectURL) return th; const b = atob(m[2]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: m[1] })); } catch (e) { return th; } })());
  function portrait(k, uid) {
    const o = PV_PORTRAITS[k]; if (!o) return ""; const id = "pp" + (uid || k.slice(2));
    try { const ph = window.PV_PHOTO && window.PV_PHOTO[k]; if (ph && ph.th && !(typeof TS !== "undefined" && TS.vc_look === "drawn")) return '<svg class="pp" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="' + id + 'c"><circle cx="50" cy="50" r="50"/></clipPath></defs><image href="' + ppUrl(k, ph.th) + '" width="100" height="100" clip-path="url(#' + id + 'c)" preserveAspectRatio="xMidYMid slice"/></svg>'; } catch (e) {} /* v381: the real Profe */'''
if "/* v381: the real Profe */" not in s:
    assert s.count(old) == 1, "portrait anchor"; s = s.replace(old, new, 1)
if "window.__portrait = " not in s:
    a = "  function portrait(k, uid) {\n"; assert s.count(a) == 1; s = s.replace(a, "  window.__portrait = (k, u) => portrait(k, u); /* tests (v381) */\n" + a, 1)
open(p, "w", encoding="utf-8").write(s)
print("patched", p)
