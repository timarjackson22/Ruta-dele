"""v471 role-plays: embeds tools/roleplay.js before the ADAPTIVE block. Re-runnable.
Usage: python3 tools/patch_roleplay.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "roleplay.js"), encoding="utf-8").read().rstrip() + "\n"
if "  /* ==ROLEPLAY== " in s: s = re.sub(r"  /\* ==ROLEPLAY== [\s\S]*?/\* ==/ROLEPLAY== \*/\n", lambda m: js, s, count=1)
else:
    a = re.search(r"  /\* ==STAGE==", s); assert a, "STAGE marker"; s = s[:a.start()] + js + s[a.start():]
open(p, "w", encoding="utf-8").write(s); print("role-plays embedded")
