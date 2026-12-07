"""v362: notes under grammar tables rewritten in plain, student-friendly English (teacher review). Re-runnable.
Each batch file tools/content/notes_<level>.py holds N = {old note: new note}. Notes live in index.html as JSON
strings and in the content scripts that created them; both are rewritten so a later re-run keeps the new text."""
import importlib.util, json, os, sys, glob
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(T, "..", "..", "index.html")
N = {}
for f in sorted(glob.glob(os.path.join(T, "notes_*.py"))):
    sp = importlib.util.spec_from_file_location("m", f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    N.update({k: v for k, v in m.N.items() if v})
enc = lambda x: json.dumps(x, ensure_ascii=False)[1:-1]
s = open(p, encoding="utf-8").read(); n = miss = 0
for o, w in N.items():
    a, b = '"' + enc(o) + '"', '"' + enc(w) + '"'
    if a in s: n += s.count(a); s = s.replace(a, b)
    elif b not in s: miss += 1; print("not found:", o[:70])
open(p, "w", encoding="utf-8").write(s); print("notes rewritten", n, "missing", miss)
for f in glob.glob(os.path.join(T, "*.py")):
    if os.path.basename(f).startswith(("notes_", "fix_notes")): continue
    t = open(f, encoding="utf-8").read(); t0 = t
    for o, w in N.items():
        for q in ('"', "'"):
            t = t.replace(q + o + q, q + w + q) if (q == '"' and '"' not in o) or (q == "'" and "'" not in o) else t
            t = t.replace(json.dumps(o, ensure_ascii=False), json.dumps(w, ensure_ascii=False))
    if t != t0: open(f, "w", encoding="utf-8").write(t); print("source", os.path.basename(f))
