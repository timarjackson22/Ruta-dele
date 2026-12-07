"""Re-runnable: replace Survival Kit tips in data*.py with the versions in tips_*.py (old tip → new tip)."""
import glob, os, importlib.util, json
D = os.path.dirname(os.path.abspath(__file__)); T = {}
for f in sorted(glob.glob(os.path.join(D, "tips_*.py"))):
    sp = importlib.util.spec_from_file_location("t", f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); T.update(m.T)
n = 0; miss = set(T)
for f in sorted(glob.glob(os.path.join(D, "data*.py"))):
    s = open(f, encoding="utf-8").read()
    for o, w in T.items():
        for q in ('"', "'"):
            a = q + o + q
            if a in s: s = s.replace(a, json.dumps(w, ensure_ascii=False)); n += 1; miss.discard(o)
        if json.dumps(w, ensure_ascii=False) in s: miss.discard(o)
    open(f, "w", encoding="utf-8").write(s)
print("tips", n, "missing", len(miss)); [print(" ", x) for x in miss]
