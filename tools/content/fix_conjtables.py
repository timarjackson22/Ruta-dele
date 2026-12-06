"""v343: one conjugation table per thing, and repeats say they are review.
(S24: «these two tables are repeating — the one with the English should be the only one».)
- A1 u2's duplicate «What each form means» is removed by fix_coverage.py; the English is drawn by index.html cjAugment.
- A1 u6 «ser: full present tense» repeated A1 u2's ser column: it is now «ser and estar side by side» and says so.
- B1 u1 «Imperfecto: all forms» repeats A2 u2: labelled as review.
Re-runnable. Usage: python3 tools/content/fix_conjtables.py index.html
"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read(); dec = json.JSONDecoder(); done = []
LX = s.find("const LXS = ") + len("const LXS = "); LXS, end = dec.raw_decode(s, LX)
RET = {
  "ser: full present tense": ("ser and estar side by side (present)",
    "You met ser in Unit 2. Here it is beside estar — both mean “to be”: ser for what someone or something is, estar for where it is and how it is now."),
  "Imperfecto: all forms": ("Imperfecto: all forms (review of A2 Unit 2)",
    "Review: you learnt these forms in A2 Unit 2. -ar → -aba; -er/-ir → -ía. Only three irregular verbs: ser, ir, ver."),
}
for lv in LXS:
    for u in LXS[lv]:
        for key in ("g", "gat"):
            for b in u.get(key, []):
                b = b.get("b", b)
                if b.get("t") in RET:
                    old = b["t"]; b["t"], b["r"] = RET[old]; done.append(f"{u['t']}: «{old}» → «{b['t']}»")
if done:
    s = s[:LX] + json.dumps(LXS, ensure_ascii=False, separators=(",", ":")) + s[end:]
    open(P, "w", encoding="utf-8").write(s); print("\n".join(done))
else: print("nothing to do (already applied)")
