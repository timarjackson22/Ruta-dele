"""v303: longer role-plays (8–10 Profe turns each) and more real-life situations at every level.

Re-runnable. The original role-plays are kept in tools/content/rp_base.json (snapshot taken on the first run);
every run rebuilds VOICE.roleplays = base + the extra turns in rp_ext_<lvl>.py + the new situations in rp_new_<lvl>.py.

Step line format (one string per Profe turn):
  "Profe says (es) | Profe says (en) | your task (English hint) | accept | model answer | Profe's reply (es) | reply (en) [| reject]"
  accept: keyword groups separated by " ; ", alternatives by ","; every group needs one match (accent-free stems, as the
          checker strips accents; short words match whole words).
  v471: rp_day/<lvl>.txt holds the day-to-day situations (34+ a level): "# cat | title | English | end es | end en | tip", then
          "<1|2|3> " + a step line (1 easy, 2 medium, 3 hard: every scene mixes them). rp_day/extra.txt: one hard turn for every older
          A1–B1 scene. rp_fix.py: the flow audit of the older scenes. A hard turn at B1+ with 3+ groups is open («o»: n parts of the
          task may be said another way). Every scene carries the units of its level it makes the learner produce (`u`, rp_units.py).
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
def slack(d, lv, groups):
    """how many parts of a hard, open question may be missing (the answer is long and free)"""
    return 0 if d != 3 or lv[0] == "a" or len(groups) < 3 else 2 if len(groups) >= 5 else 1
def step(line, where, d=0, lv="a1"):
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
    o = slack(d, lv, groups)
    if len(bad) > o: FAILS.append((where, model, bad))
    if d: st["d"] = d
    if o: st["o"] = o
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

# v471 ---------------------------------------------------------------------------------------------------------------------
sys.path.insert(0, HERE)
from rp_fix import FIX
from rp_units import U, units
DAY = os.path.join(HERE, "rp_day")
idx = {r["id"][3:]: r for r in out}
for k, f in FIX.items():
    r = idx[k]; S = r["steps"]
    for n, ch in f.get("s", {}).items():
        if "line" in ch: S[n] = step(ch["line"], r["id"] + " fix")
        else: S[n] = dict(S[n], **{a: list(b) for a, b in ch.items()})
    if "o" in f:
        assert sorted(f["o"]) == list(range(len(S))), k
        r["steps"] = [S[n] for n in f["o"]]
    if "drop" in f: r["steps"] = [x for n, x in enumerate(r["steps"]) if n not in f["drop"]]
    if "end" in f: r["end"] = list(f["end"])
def load_of(st): return len(re.findall(r"\w+", st["model"])) + 2 * len(st["accept"])
for r in out:                                   # the older scenes: how hard each turn is, inside its scene
    S = r["steps"]; rank = sorted(range(len(S)), key=lambda q: load_of(S[q])); n = len(S)
    hard = 0 if r["lvl"] in ("a1", "a2", "b1") else 3
    for p, q in enumerate(rank): S[q]["d"] = 3 if p >= n - hard else 1 if p < n * 0.45 else 2
seen = set()
for l in open(os.path.join(DAY, "extra.txt"), encoding="utf-8"):
    l = l.rstrip("\n")
    if not l or l[0] == ";": continue
    k, line = l.split(" | ", 1); k, _, at = k.partition("@"); r = idx[k]; assert k not in seen, k; seen.add(k)
    r["steps"].insert(int(at) if at else len(r["steps"]) - 1, step(line, r["id"] + " extra", 3, r["lvl"]))
assert len(seen) == sum(r["lvl"] in ("a1", "a2", "b1") for r in out), "every older A1–B1 scene needs its hard turn"
day_n = 0
for lv in LV:
    c = max(int(r["id"].split("-")[-1]) for r in out if r["lvl"] == lv); r = None; R = []; T = {x["t"] for x in out if x["lvl"] == lv}
    for l in open(os.path.join(DAY, lv + ".txt"), encoding="utf-8"):
        l = l.rstrip("\n")
        if not l: continue
        if l.startswith("# "):
            cat, t, en, e1, e2, tip = l[2:].split(" | "); c += 1; assert t not in T, (lv, t); T.add(t)
            r = {"id": "rp-%s-%02d" % (lv, c), "lvl": lv, "t": t, "en": en, "cat": cat, "steps": [], "end": [e1, e2], "tip": tip}; R.append(r)
        else: r["steps"].append(step(l[2:], r["id"], int(l[0]), lv))
    for r in R:
        D = [s["d"] for s in r["steps"]]; assert 8 <= len(D) <= 10 and min(D.count(1), D.count(2), D.count(3)) >= 2, (r["id"], D)
    out += R; day_n += len(R)
out.sort(key=lambda r: LV.index(r["lvl"]))      # stable: the older ones first in each level
# v472: where the answer is open, the lines after it fit any answer
from rp_fit import FIT
idx = {r["id"][3:]: r for r in out}
for (k, n), f in FIT.items():
    r = idx[k]
    if n == "end": assert f["was"] in r["end"][0], (k, n, r["end"]); r["end"] = list(f["say"]); continue
    S = r["steps"][n]; now = S["ok"][0]; assert any(w in now for w in f["was"].split("|")), (k, n, now)
    r["steps"][n] = dict(S, **{a: (list(b) if a in ("ok", "say") else b) for a, b in f.items() if a != "was"})
MIN = 5
from collections import Counter as _C
for lv in LV:
    R = [r for r in out if r["lvl"] == lv]; assert len(R) >= 60, (lv, len(R))
    cov = {u: sum(any(u in units(lv, s["model"]) for s in r["steps"]) for r in R) for u, _ in U[lv]}
    print(lv, len(R), "role-plays · scenes that make you produce each unit:", cov)
    assert min(cov.values()) >= MIN, (lv, cov)
    for r in R:                                 # `u` of a turn: the (at most 2) most particular units its answer uses; of a scene: its 4 most used
        h = _C()
        for s_ in r["steps"]:
            k = sorted(units(lv, s_["model"]), key=lambda u: cov[u])[:2]; h.update(k)
            if k: s_["u"] = k
        r["u"] = [u for u, _ in sorted(h.items(), key=lambda x: (-x[1], cov[x[0]]))][:4]
if FAILS:
    for f in FAILS: print("MODEL FAILS ITS OWN CHECK:", f)
    sys.exit(1)
V["roleplays"] = out
js = json.dumps(V, ensure_ascii=False, separators=(",", ":"))
s2 = s[:i] + js + s[i + end:]
if s2 != s:
    open(P, "w", encoding="utf-8").write(s2)
from collections import Counter
print("role-plays:", len(out), "· extended", ext_n, "· new", new_n, "· day to day", day_n, "· turns", dict(sorted(Counter(len(r["steps"]) for r in out).items())))
