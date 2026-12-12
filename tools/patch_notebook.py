"""v415 Profe's notebook (the learner model): embeds tools/notebook.js right after the LEARNER block. Re-runnable.
Usage: python3 tools/patch_notebook.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "notebook.js"), encoding="utf-8").read().rstrip() + "\n"
if "/* ==NOTEBOOK== " in s: s = re.sub(r"  /\* ==NOTEBOOK== [\s\S]*?/\* ==/NOTEBOOK== \*/\n", lambda m: js, s, count=1)
else:
    a = "  /* ==/LEARNER== */\n"
    assert s.count(a) == 1, ("anchor", s.count(a)); s = s.replace(a, a + js)
open(p, "w", encoding="utf-8").write(s)
print("notebook embedded")
