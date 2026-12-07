"""v359 (Tab S9 FE: «I prefer the usage of masculine and feminine»): gender tables say Masculine / Feminine, not Man / Woman.
Re-runnable: rewrites the headers in index.html's lesson data; the English in tools/content/table_en.json says (masculine) / (feminine)."""
import json, os, sys
T = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(T, "..", "..", "index.html")
s = open(p, encoding="utf-8").read(); s2 = s.replace('"Pattern","Man","Woman"', '"Pattern","Masculine","Feminine"')
if s2 != s: open(p, "w", encoding="utf-8").write(s2); print("headers fixed")
f = os.path.join(T, "table_en.json"); d = json.load(open(f, encoding="utf-8"))
for k, v in d.items():
    if isinstance(v, str): d[k] = v.replace("(a man)", "(masculine)").replace("(a woman)", "(feminine)")
json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("table_en ok")
