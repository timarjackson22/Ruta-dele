"""v457 memory model: embeds tools/fsrs.js before the flashcards' schedule(). Re-runnable. Usage: python3 tools/patch_fsrs.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "fsrs.js"), encoding="utf-8").read().rstrip() + "\n"
if "/* ==FSRS (v457)==" in s: s = re.sub(r"  /\* ==FSRS \(v457\)==[\s\S]*?/\* ==/FSRS== \*/\n", lambda m: js, s, count=1)
else:
    a = "  const STEPS = [1, 10], RSTEPS = [10];\n"; assert s.count(a) == 1; s = s.replace(a, js + a)
open(p, "w", encoding="utf-8").write(s); print("fsrs embedded")
