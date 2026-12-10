"""v403 learning states + learner profile: embeds tools/learner.js before the COACH block. Re-runnable.
Usage: python3 tools/patch_learner.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "learner.js"), encoding="utf-8").read().rstrip() + "\n"
if "/* ==LEARNER== " in s: s = re.sub(r"  /\* ==LEARNER== [\s\S]*?/\* ==/LEARNER== \*/\n", lambda m: js, s, count=1)
else:
    a = "  /* ==COACH== v382"
    assert s.count(a) == 1, ("anchor", s.count(a)); s = s.replace(a, js + a)
open(p, "w", encoding="utf-8").write(s)
print("learner embedded")
