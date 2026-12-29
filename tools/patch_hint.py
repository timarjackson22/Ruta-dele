"""v460 the teacher's hints: embeds tools/hint.js before the CX engine. Re-runnable. Usage: python3 tools/patch_hint.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "hint.js"), encoding="utf-8").read().rstrip() + "\n"
if "  /* ==HINT== v460" in s: s = re.sub(r"  /\* ==HINT== v460[\s\S]*?/\* ==/HINT== \*/\n", lambda m: js, s, count=1)
else:
    a = "  /* ==CX== v378"; assert s.count(a) == 1; s = s.replace(a, js + a)
open(p, "w", encoding="utf-8").write(s); print("hint embedded")
