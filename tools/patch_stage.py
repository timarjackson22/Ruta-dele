"""v455 practice stage: embeds tools/stage.js before the ADAPTIVE block. Re-runnable.
Usage: python3 tools/patch_stage.py index.html"""
import sys, os, re
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]; s = open(p, encoding="utf-8").read()
js = open(os.path.join(T, "stage.js"), encoding="utf-8").read().rstrip() + "\n"
if "/* ==STAGE== " in s: s = re.sub(r"  /\* ==STAGE== [\s\S]*?/\* ==/STAGE== \*/\n", lambda m: js, s, count=1)
else:
    a = re.search(r"  /\* ==ADAPTIVE==", s); assert a, "ADAPTIVE marker"; s = s[:a.start()] + js + s[a.start():]
a = "    pan.innerHTML = head + body;"
if "/* v455 */ psPaint" not in s: assert s.count(a) == 1; s = s.replace(a, a + " try { /* v455 */ psPaint(); } catch (e) {}")
open(p, "w", encoding="utf-8").write(s); print("stage embedded")
