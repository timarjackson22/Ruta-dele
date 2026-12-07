"""v358: embeds tools/content/table_en.json (English for Spanish table cells given without a translation) as TBL_EN,
right before enIdx in index.html, between /* ==TBLEN== */ markers. Re-runnable (no-op when current)."""
import json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(T, "..", "index.html")
d = json.load(open(os.path.join(T, "content", "table_en.json"), encoding="utf-8")); d.pop("_note", None)
blk = "/* ==TBLEN== */ const TBL_EN = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "; /* ==/TBLEN== */"
s = open(p, encoding="utf-8").read()
if "/* ==TBLEN== */" in s: s2 = re.sub(r"/\* ==TBLEN== \*/.*?/\* ==/TBLEN== \*/", lambda m: blk, s, count=1, flags=re.S)
else:
    a = "  let ENIX = null;"; assert s.count(a) == 1; s2 = s.replace(a, "  " + blk + "\n" + a, 1)
if s2 != s: open(p, "w", encoding="utf-8").write(s2); print("patched index.html ·", len(d), "cells")
else: print("no change ·", len(d), "cells")
