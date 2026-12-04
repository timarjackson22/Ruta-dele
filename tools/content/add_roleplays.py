"""v303: longer role-plays (8–10 Profe turns each) and more real-life situations at every level.

Re-runnable. The original role-plays are kept in tools/content/rp_base.json (snapshot taken on the first run);
every run rebuilds VOICE.roleplays = base + the extra turns in rp_ext_<lvl>.py + the new situations in rp_new_<lvl>.py.

Step line format (one string per Profe turn):
  "Profe says (es) | Profe says (en) | your task (English hint) | accept | model answer | Profe's reply (es) | reply (en) [| reject]"
  accept: keyword groups separated by " ; ", alternatives by ","; every group needs one match (accent-free stems, as the
          checker strips accents; short words match whole words).
  reject: "word, word = why" (an answer that contradicts the task).
EXT[id] = steps            → inserted before the role-play's last turn
EXT[id] = (index, steps)   → inserted before that turn (0-based, in the original role-play)
NEW = [dict(id, t, en, cat, end=(es, en), steps=[...])]
"""
import json, os, sys, importlib.util, unicodedata, re

HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
K = "const VOICE = "
i = s.index(K) + len(K)
V, end = json.JSONDecoder().raw_decode(s[i:])
BASE = os.path.join(HERE, "rp_base.json")
if not os.path.exists(BASE):
    json.dump(V["roleplays"], open(BASE, "w", encoding="utf-8"), ensure_ascii=False)
base = json.load(open(BASE, encoding="utf-8"))

def strip(x):
    return "".join(c for c in unicodedata.normalize("NFD", x.lower()) if unicodedata.category(c) != "Mn")

FAILS = []
def step(line, where):
    f = [x.strip() for x in line.split(" | ")]
    assert len(f) in (7, 8), (where, len(f), line[:80])
    es, en, hint, acc, model, oke, okn = f[:7]
    groups = [[strip(a.strip()) for a in g.split(",") if a.strip()] for g in acc.split(" ; ")]
    assert groups and all(groups), (where, acc)
    st = {"say": [es, en], "hint": hint, "accept": groups, "model": model, "ok": [oke, okn]}
    if len(f) == 8 and f[7]:
        rj = []
        for part in f[7].split(" ;; "):
            w, why = part.split(" = ", 1)
            rj.append([[strip(x.strip()) for x in w.split(",") if x.strip()], why.strip()])
        st["reject"] = rj
    # the model answer must pass its own check (same rule as the app: every group has a match)
    m = " " + re.sub(r"[^a-zñ0-9 ]", " ", strip(model)) + " "
    m = re.sub(r"\s+", " ", m)
    def has(k):
        k = re.sub(r"\s+", " ", re.sub(r"[^a-zñ0-9 ]", " ", k)).strip()
        if len(k) <= 2 and k.isalpha(): return (" " + k + " ") in m
        if " " in k or (len(k) <= 3 and k.isalpha()): return (" " + k) in m
        return k in m
    bad = [g for g in groups if not any(has(k) for k in g)]
    if bad: FAILS.append((where, model, bad))
    return st

def load(name):
    p = os.path.join(HERE, name)
    if not os.path.exists(p): return {}
    sp = importlib.util.spec_from_file_location(name[:-3], p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return m

LV = ["a1", "a2", "b1", "b2", "c1", "c2"]
out, ext_n, new_n = [], 0, 0
byid = {r["id"]: r for r in base}
for lv in LV:
    E = getattr(load("rp_ext_%s.py" % lv), "EXT", {}) if load("rp_ext_%s.py" % lv) else {}
    N = getattr(load("rp_new_%s.py" % lv), "NEW", []) if load("rp_new_%s.py" % lv) else []
    for r in [x for x in base if x["lvl"] == lv]:
        r = json.loads(json.dumps(r))
        if r["id"] in E:
            e = E[r["id"]]; at, lines = (e if isinstance(e, tuple) else (len(r["steps"]) - 1, e))
            add = [step(l, r["id"]) for l in lines]
            r["steps"] = r["steps"][:at] + add + r["steps"][at:]; ext_n += 1
        out.append(r)
    for k, n in enumerate(N):
        assert n["id"] not in byid, n["id"]
        r = {"id": n["id"], "lvl": lv, "t": n["t"], "en": n["en"], "cat": n["cat"], "steps": [step(l, n["id"]) for l in n["steps"]], "end": list(n["end"])}
        assert 8 <= len(r["steps"]) <= 10, (n["id"], len(r["steps"]))
        out.append(r); new_n += 1
if FAILS:
    for f in FAILS: print("MODEL FAILS ITS OWN CHECK:", f)
    sys.exit(1)
V["roleplays"] = out
js = json.dumps(V, ensure_ascii=False, separators=(",", ":"))
s2 = s[:i] + js + s[i + end:]
if s2 != s:
    open(P, "w", encoding="utf-8").write(s2)
from collections import Counter
print("role-plays:", len(out), "· extended", ext_n, "· new", new_n, "· turns", dict(sorted(Counter(len(r["steps"]) for r in out).items())))
