"""v473 DELE oral practice: embeds tools/oral.js before the STAGE block. Re-runnable.
Usage: python3 tools/patch_oral.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "oral.js"), encoding="utf-8").read().rstrip() + "\n"
if "  /* ==ORAL== " in s: s = re.sub(r"  /\* ==ORAL== [\s\S]*?/\* ==/ORAL== \*/\n", lambda m: js, s, count=1)
else:
    a = re.search(r"  /\* ==STAGE==", s); assert a, "STAGE marker"; s = s[:a.start()] + js + s[a.start():]
open(p, "w", encoding="utf-8").write(s); print("oral practice embedded")
