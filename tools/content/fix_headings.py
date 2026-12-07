"""v361 (S24: «prefer time as heading rather than clock — address any weird headings like this»).
Table headings say what the column holds, in plain words, no abbreviations. Re-runnable: rewrites the header arrays in
index.html and in the content scripts that create those tables (so re-running them keeps the new headings)."""
import json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(T, "..", "..")
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, "index.html")
M = [  # old header row → new header row
 (["Clock", "Spanish"], ["Time", "Spanish"]),
 (["", "the", "a / some", "Example"], ["Gender and number", "Definite (the)", "Indefinite (a, some)", "Example"]),
 (["Case", "Examples"], ["Where it goes", "Examples"]),
 (["Word", "With", "Example"], ["Word", "Goes with", "Example"]),
 (["Who", "+ singular / verb", "+ plural"], ["Person", "With one thing or a verb", "With several things"]),
 (["Verb", "+ singular", "+ plural"], ["Verb", "With one thing", "With several things"]),
 (["Word ends in…", "Stress on", "Examples"], ["Word ends in…", "Stressed syllable", "Examples"]),
 (["Stress on", "Tilde when…", "With tilde", "Without tilde"], ["Stressed syllable", "Tilde when…", "With tilde", "Without tilde"]),
 (["Verb", "Imperfecto", "Say it"], ["Verb", "Imperfecto", "Pronunciation"]),
 (["Verb", "Conditional", "Say it"], ["Verb", "Conditional", "Pronunciation"]),
 (["Written", "Said", "Note"], ["Written", "Pronounced", "Note"]),
 (["Type", "Example", "Tune"], ["Type", "Example", "Intonation"]),
 (["To…", "Say", "Example"], ["When you want to…", "Pattern", "Example"]),
 (["Direct", "Reported"], ["Direct speech", "Reported speech"]),
 (["Direct", "Reported (dijo que…)"], ["Direct speech", "Reported speech (dijo que…)"]),
 (["Direct", "Reported", "Note"], ["Direct speech", "Reported speech", "Note"]),
 (["Move", "Expressions", "Example"], ["Strategy", "Expressions", "Example"]),
 (["Verbo", "Prep.", "Verbo", "Prep."], ["Verbo", "Preposición", "Verbo", "Preposición"]),
 (["Prep.", "Verbos", "Ejemplo"], ["Preposición", "Verbos", "Ejemplo"]),
 (["Resource", "Example", "What it really means"], ["Device", "Example", "What it really means"]),
]
CELL = {"Pret. -ar": "Pretérito -ar", "Pret. -er/-ir": "Pretérito -er/-ir", "Imp. -ar": "Imperfecto -ar", "Imp. -er/-ir": "Imperfecto -er/-ir",
        "Imperf. subj. (yo)": "Imperfecto de subjuntivo (yo)", "Pluscuamp. de subjuntivo": "Pluscuamperfecto de subjuntivo",
        "Imperf. (tener)": "Imperfecto (tener)", "tener (fut. / cond.)": "tener (futuro / condicional)",
        "+ singular / infinitivo": "Con una cosa o un infinitivo", "+ plural": "Con varias cosas", "+ singular": "Con una cosa", "(A quién)": "A quién", "+ indicativo (habitual / pasado)": "Con indicativo (habitual / pasado)", "+ subjuntivo (futuro)": "Con subjuntivo (futuro)", "+ indicativo": "Con indicativo", "+ subjuntivo": "Con subjuntivo", "+ oración (que…)": "Con una oración (que…)", "+ sustantivo / infinitivo": "Con un sustantivo o un infinitivo"}
def js(a): return json.dumps(a, ensure_ascii=False, separators=(",", ":"))
def py(a): return json.dumps(a, ensure_ascii=False, separators=(", ", ": "))
s = open(p, encoding="utf-8").read(); n = 0
for o, w in M:
    for f in (js, py):
        if f(o) in s: n += s.count(f(o)); s = s.replace('"h":' + f(o), '"h":' + f(w)).replace(f(o), f(w))
# headings written with abbreviations, inside any header row
def fixh(m):
    arr = json.loads(m.group(1)); new = [CELL.get(x, x) for x in arr]
    return '"h":' + js(new) if new != arr else m.group(0)
s2 = re.sub(r'"h":(\[(?:"(?:[^"\\]|\\.)*",?)*\])', fixh, s)
open(p, "w", encoding="utf-8").write(s2); print("headings", n, "abbr", sum(1 for _ in re.finditer("|".join(map(re.escape, CELL)), s)) - sum(1 for _ in re.finditer("|".join(map(re.escape, CELL)), s2)))
for f in os.listdir(T):
    if not f.endswith(".py") or f == "fix_headings.py": continue
    fp = os.path.join(T, f); t = open(fp, encoding="utf-8").read(); t0 = t
    for o, w in M: t = t.replace(py(o), py(w))
    if t != t0: open(fp, "w", encoding="utf-8").write(t); print("source", f)
