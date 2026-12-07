"""Rule boxes with the reason behind each rule (textbook standard). Re-runnable: reads R = {old rule: new rule} from every
tools/content/rules_*.py and replaces them in index.html (base COURSE `r: "…"` and LXS `"r":"…"`)."""
import importlib.util, json, os, sys, glob
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(T, "..", "..", "index.html")
R = {}
for f in sorted(glob.glob(os.path.join(T, "rules_*.py"))):
    sp = importlib.util.spec_from_file_location("m" + os.path.basename(f)[:-3], f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); R.update(m.R)
enc = lambda x: json.dumps(x, ensure_ascii=False)
s = open(p, encoding="utf-8").read(); n = 0
for o, w in R.items():
    hit = False
    for pre in ('"r":', 'r: '):
        a, b = pre + enc(o), pre + enc(w)
        if a in s: n += s.count(a); s = s.replace(a, b); hit = True
        elif b in s: hit = True
    if not hit: print("not found:", o[:70])
open(p, "w", encoding="utf-8").write(s); print("rules", n, "of", len(R))
