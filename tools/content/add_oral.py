"""v349: DELE oral tasks for Profe. Rebuilds VOICE.speaking in index.html from tools/content/oral/<level>.py (re-runnable).
Each task mirrors one tarea of that level's Prueba de Expresión e interacción orales (A1/A2 2020, B1, B2, C1/C2 2024).
Checks before writing: every model answer covers all of its own content points and is at least the task's minimum length;
conversation tasks have examiner questions; tasks that ask the candidate to ask questions have them in the model; the
lámina has guide points where the real tarea has them; ≥ 60 tasks per level (v474: oral/more.py + oral/more/*.txt); every Spanish text is unique."""
import json, os, sys, unicodedata, importlib.util, re

HERE = os.path.dirname(os.path.abspath(__file__)); OD = os.path.join(HERE, "oral")
sys.path.insert(0, OD)
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
K = "const VOICE = "
i = s.index(K) + len(K)
V, end = json.JSONDecoder().raw_decode(s[i:])

def norm(x):
    x = "".join(c for c in unicodedata.normalize("NFD", x.lower()) if unicodedata.category(c) != "Mn")
    return " " + re.sub(r"[^a-z0-9ñ ]+", " ", x).replace("  ", " ") + " "

import more
LV = ["a1", "a2", "b1", "b2", "c1", "c2"]
EXAM = {"a1": "DELE A1", "a2": "DELE A2", "b1": "DELE B1", "b2": "DELE B2", "c1": "DELE C1", "c2": "DELE C2"}
out, fails, seen = [], [], set()
for lv in LV:
    spec = importlib.util.spec_from_file_location("oral_" + lv, os.path.join(OD, lv + ".py")); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    tasks = more.flags(lv, more.official(lv, m.TASKS) + more.extra(lv, m)); nx = [t for t in tasks if not t.get("extra")]
    if len(nx) < 60: fails.append("%s: only %d tasks" % (lv, len(nx)))
    for k, t in enumerate(tasks):
        tid = "sp-%s-%02d" % (lv, k + 1)
        mod = norm(t["model"]); words = len(t["model"].split())
        for lab, kws in t["points"]:
            if not any(norm(kw).strip() in mod for kw in kws): fails.append("%s %s: model misses «%s»" % (tid, t["topic"], lab))
        if words < t["minWords"]: fails.append("%s %s: model %d words < %d" % (tid, t["topic"], words, t["minWords"]))
        if t["mode"] in ("conv", "mono+conv", "role") and not t.get("asks"): fails.append("%s: %s needs examiner lines" % (tid, t["mode"]))
        if t.get("must") and t["model"].count("?") < t["must"]: fails.append("%s: model asks fewer than %d questions" % (tid, t["must"]))
        key = norm(t["tarea"] + " " + t["topic"])
        if key in seen: fails.append("%s: duplicate task «%s»" % (tid, t["topic"]))
        seen.add(key)
        d = {"id": tid, "lvl": lv, "task": "%s · %s · %s" % (t["tarea"], t["name"], t["topic"]) if t["topic"] != t["name"] else "%s · %s" % (t["tarea"], t["name"]),
             "prompt": [t["es"], t["en"]], "exam": EXAM[lv]}
        d.update({k2: v for k2, v in t.items() if k2 not in ("es", "en")})
        out.append(d)
if fails:
    for f in fails: print("FAIL:", f)
    sys.exit(1)
V["speaking"] = out
js = json.dumps(V, ensure_ascii=False, separators=(",", ":"))
s2 = s[:i] + js + s[i + end:]
if s2 != s: open(P, "w", encoding="utf-8").write(s2)
from collections import Counter
print("oral tasks:", len(out), dict(Counter(x["lvl"] for x in out)), "· by tarea:", dict(Counter(x["lvl"] + " " + x["tarea"] for x in out)))
