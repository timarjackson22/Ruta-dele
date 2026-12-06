"""v340 «taught before practised» audit.

For every practice question in every unit (Mastery fill-in, choice, translation, correct-the-mistake; the same items feed
the Check yourself drills), find each verb form in the expected answer, name its tense with verbecc, and flag it when
  • its tense is first taught in a LATER unit (or never), or
  • it is an irregular form (not what the regular endings give) that the learner has not yet seen in any lesson text
    up to that unit, or
  • it is a vosotros form (only Spain teaches it) — reported separately, because LatAm mode hides those rows.
Input: a dump of the rendered units (tools/profe-tests/dumpUnits.js → /tmp/aud/units.json).
Usage: python3 tools/curric/taught_audit.py /tmp/aud/units.json [report.json]
Needs: pip install verbecc (first run trains its small model, ~15 s).
"""
import json, re, sys, unicodedata, logging
logging.disable(logging.WARNING)
from verbecc import CompleteConjugator

U = json.load(open(sys.argv[1]))
ORDER = [f"a1-u{i}" for i in range(1, 11)] + [f"a2-u{i}" for i in range(1, 8)] + [f"b1-u{i}" for i in range(1, 8)] + \
        [f"b2-u{i}" for i in range(1, 8)] + [f"c1-u{i}" for i in range(1, 7)] + [f"c2-u{i}" for i in range(1, 7)]
ORDER = [k for k in ORDER if k in U and U[k]["title"] != "Ruta DELE"]
POS = {k: i for i, k in enumerate(ORDER)}
LV = ["a1", "a2", "b1", "b2", "c1", "c2"]
# where each tense is first TAUGHT (unit route). Present: the three verbs of a1-u2 are taught as forms; regular endings a1-u5.
FIRST = {
    ("indicativo", "presente"): "a1-u5", ("indicativo", "pretérito-perfecto-simple"): "a2-u1",
    ("indicativo", "pretérito-imperfecto"): "a2-u2", ("indicativo", "pretérito-perfecto-compuesto"): "a2-u3",
    ("imperativo", "afirmativo"): "a2-u5", ("gerundio", "gerundio"): "a2-u6", ("indicativo", "futuro"): "a2-u7",
    ("indicativo", "pretérito-pluscuamperfecto"): "b1-u1", ("subjuntivo", "presente"): "b1-u2",
    ("imperativo", "negativo"): "b1-u4", ("condicional", "presente"): "b1-u5",
    ("subjuntivo", "pretérito-imperfecto-1"): "b2-u1", ("subjuntivo", "pretérito-imperfecto-2"): "b2-u1",
    ("subjuntivo", "pretérito-pluscuamperfecto-1"): "b2-u2", ("subjuntivo", "pretérito-pluscuamperfecto-2"): "b2-u2",
    ("condicional", "perfecto"): "b2-u2", ("subjuntivo", "pretérito-perfecto"): "b1-u3",
    ("indicativo", "futuro-perfecto"): "c2-u3", ("infinitivo", "infinitivo"): "a1-u1", ("participio", "participio"): "a2-u3", ("participo", "participo"): "a2-u3",
}
TNAME = {"presente": "present", "pretérito-perfecto-simple": "preterite (indefinido)", "pretérito-imperfecto": "imperfect",
         "pretérito-perfecto-compuesto": "present perfect", "pretérito-pluscuamperfecto": "pluperfect", "futuro": "future",
         "futuro-perfecto": "future perfect", "afirmativo": "imperative", "negativo": "negative imperative", "gerundio": "gerund",
         "pretérito-imperfecto-1": "imperfect subjunctive", "pretérito-imperfecto-2": "imperfect subjunctive (-se)",
         "pretérito-pluscuamperfecto-1": "pluperfect subjunctive", "pretérito-pluscuamperfecto-2": "pluperfect subjunctive",
         "perfecto": "perfect", "pretérito-perfecto": "perfect subjunctive", "participio": "participle", "infinitivo": "infinitive"}
def tname(m, t): return ({"subjuntivo": "", "condicional": "conditional ", "imperativo": ""}.get(m, "") + TNAME.get(t, t)).strip() if m != "subjuntivo" or "subjunctive" in TNAME.get(t, "") else "present subjunctive"

D = json.load(open("dictdata/es-en.json"))
F = {}  # form -> set(lemma) for verbs
for e in D["L"]:
    if e[1] != "verb": continue
    for base in e[0].split(", "):
        base = base.strip()
        F.setdefault(base, set()).add(base)
        if len(e) > 3 and e[3]:
            for s in e[3].split("|"):
                if s.startswith("~"): f = s[1:]
                else:
                    m = re.match(r"^(\d+)(.*)$", s)
                    if not m: continue
                    f = base[: len(base) - int(m.group(1))] + m.group(2)
                F.setdefault(f, set()).add(base)
CG = CompleteConjugator(lang="es"); CACHE = {}
def table(lemma):
    if lemma in CACHE: return CACHE[lemma]
    out = {}
    try:
        c = json.loads(str(CG.conjugate(lemma.replace("se", "", 1) if lemma.endswith("se") and len(lemma) > 4 else lemma)))
        for mood, tenses in c["moods"].items():
            for tense, rows in tenses.items():
                for r in rows:
                    for form in r.get("c", []):
                        w = form.split()[-1] if mood not in ("indicativo", "subjuntivo", "condicional") or len(form.split()) == 2 else " ".join(form.split()[1:])
                        if r.get("pr") == "vos": continue
                        out.setdefault(w.lower(), set()).add((mood, tense, r.get("pr", "")))
    except Exception:
        pass
    CACHE[lemma] = out; return out
def regular(lemma, mood, tense, pr):  # what the regular endings would give (present / preterite / imperfect / future / conditional only)
    v = lemma[:-2] if lemma.endswith("se") else lemma
    if len(v) < 3 or v[-2:] not in ("ar", "er", "ir"): return None
    st, ty = v[:-2], v[-2:]
    P = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"]
    pr = {"ella": "él", "usted": "él", "ellas": "ellos", "ustedes": "ellos", "nosotras": "nosotros", "vosotras": "vosotros"}.get(pr, pr)
    if pr not in P: return None
    i = P.index(pr)
    E = {("indicativo", "presente"): {"ar": "o as a amos áis an", "er": "o es e emos éis en", "ir": "o es e imos ís en"},
         ("indicativo", "pretérito-perfecto-simple"): {"ar": "é aste ó amos asteis aron", "er": "í iste ió imos isteis ieron", "ir": "í iste ió imos isteis ieron"},
         ("indicativo", "pretérito-imperfecto"): {"ar": "aba abas aba ábamos abais aban", "er": "ía ías ía íamos íais ían", "ir": "ía ías ía íamos íais ían"}}
    if (mood, tense) in E: return st + E[(mood, tense)][ty].split()[i]
    if (mood, tense) == ("indicativo", "futuro"): return v + "é ás á emos éis án".split()[i]
    if (mood, tense) == ("condicional", "presente"): return v + "ía ías ía íamos íais ían".split()[i]
    return None
SPELL = [("qu", "c"), ("gu", "g"), ("gü", "gu"), ("z", "c"), ("j", "g"), ("y", "i")]
def spell_fold(w):
    w = fold(w)
    for a, b in SPELL: w = w.replace(a, b)
    return w
STEM = [("ie", "e"), ("ue", "o"), ("i", "e"), ("ue", "u")]
def ruled(w, tags, seen, pos):
    """True when the form follows a rule the course has taught by this point (regular endings, spelling changes, stem
    changes from a1-u8, subjunctive from the yo form, imperfect subjunctive from the preterite, future stems)."""
    for (l, m, t, p) in tags:
        r = regular(l, m, t, p)
        if r and (r == w or spell_fold(r) == spell_fold(w)): return True
        if m == "indicativo" and t == "presente" and pos >= POS.get("a1-u8", 0) and r:
            for a, b in STEM:
                i = w.rfind(a)
                if i > 0 and spell_fold(w[:i] + b + w[i + len(a):]) == spell_fold(r): return True
        v = l[:-2] if l.endswith("se") else l
        if m == "subjuntivo" and t == "presente":
            yo = [x for x, tg in table(l).items() if ("indicativo", "presente", "yo") in tg]
            ends = ["e", "es", "emos", "éis", "en"] if v.endswith("ar") else ["a", "as", "amos", "áis", "an"]
            for y in yo:
                st = y[:-1] if y.endswith("o") else None
                if st and (y in seen or regular(l, "indicativo", "presente", "yo") == y) and any(spell_fold(st + e) == spell_fold(w) for e in ends): return True
            if pos >= POS.get("b1-u2", 0) and any(spell_fold(w[:i] + b + w[i + len(a):])[:3] == spell_fold(v)[:3] for a, b in STEM for i in [w.rfind(a)] if i > 0): return True
        if m == "subjuntivo" and t.startswith("pretérito-imperfecto"):
            pret = [x for x, tg in table(l).items() if ("indicativo", "pretérito-perfecto-simple", "ellos") in tg]
            if any(fold(x[:-3]) == fold(w)[: len(fold(x[:-3]))] for x in pret): return True
        if (m, t) in (("indicativo", "futuro"), ("condicional", "presente")):
            stem = re.sub(r"(é|ás|á|emos|éis|án|ía|ías|íamos|íais|ían)$", "", w)
            if stem == v or stem in seen or any(x.startswith(stem) and x != w for x in seen if len(stem) >= 3 and re.search(r"(é|ás|á|emos|éis|án|ía|ías|íamos|íais|ían)$", x)): return True
        if m == "imperativo" and pos >= POS.get(FIRST.get((m, t), "c2-u6"), 99): return True
        if m in ("participio", "participo", "gerundio"): return True
    return False
def fold(s): return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
TOK = re.compile(r"[a-záéíóúüñ]+", re.I)
def toks(s): return [t.lower() for t in TOK.findall(s or "")]
# cumulative words SEEN in lesson text (vocabulary, grammar tables, notes, examples, dialogues)
seen_upto = {}; acc = set()
for k in ORDER:
    acc |= set(toks(U[k]["text"]))
    for s in U[k]["secs"]:
        acc |= set(toks(json.dumps(s["tables"], ensure_ascii=False)))
    seen_upto[k] = set(acc)
def answers(it):
    if it["t"] == "mc":
        try: return [it["opts"][it["c"]]]
        except Exception: return []
    return [a for a in (it.get("a") or []) if a]
REFL = {"me", "te", "se", "nos", "os"}
GUIDE_SEEN = {}
def analyse(route, it, lv_pos):
    seen = seen_upto.get(route) or seen_upto[ORDER[min(len(ORDER) - 1, lv_pos)]]
    guide = route not in POS
    if guide:  # a grammar guide is reference, not a step in the course: it may use any tense it teaches itself
        if route not in GUIDE_SEEN:
            g = set(toks(U[route]["text"]))
            for sct in U[route]["secs"]: g |= set(toks(json.dumps(sct["tables"], ensure_ascii=False)) + toks(sct["text"]))
            GUIDE_SEEN[route] = seen | g
        seen = GUIDE_SEEN[route]; lv_pos = len(ORDER) - 1
    best = None
    for alt in answers(it)[:6]:
        issues = []
        words = toks(alt)
        for j, w in enumerate(words):
            if w in ("es", "son", "está", "hay", "era") and False: pass
            lem = F.get(w)
            if not lem or len(w) < 2: continue
            # skip common non-verb homographs
            if w in {"como", "para", "sobre", "entre", "bajo", "casa", "mesa", "vino", "sal", "río", "cara", "nada", "fuera", "media", "mira", "vale", "bien", "nos", "la", "lo", "le", "a", "de", "en", "y", "o", "un", "una", "el", "mi", "tu", "su", "que", "al", "del", "si", "no", "ya", "muy", "más", "menos", "este", "esta", "eso", "esto", "todo", "toda", "poco", "mucho", "bueno", "solo", "claro", "cierto", "hoy", "ayer", "dos", "tres", "seis", "siete", "ocho", "nueve", "diez", "once", "cien", "mil", "parte", "llama", "cuenta", "vista", "hecho", "dicho", "puesto", "visto", "libre"}: continue
            tags = set()
            for l in lem:
                for t in table(l).get(w, set()): tags.add((l,) + t)
            if not tags: continue
            mt = {(m, t) for (_, m, t, _) in tags}
            if ("infinitivo", "infinitivo") in mt: continue
            vos = all(p in ("vosotros", "vosotras") for (_, _, _, p) in tags)
            if w in seen:  # shown in a lesson up to here (a table, an example, a dialogue): taught as a form
                if vos and not all(m == "imperativo" for (m, _) in mt): issues.append(("vosotros", w, sorted(mt)[0]))
                continue
            firsts = [FIRST.get(x) for x in mt]
            known = [f for f in firsts if f]
            if not known: issues.append(("never", w, sorted(mt)[0])); continue
            earliest = min(known, key=lambda f: POS.get(f, 99))
            if POS.get(earliest, 99) > lv_pos:
                issues.append(("later", w, sorted(mt, key=lambda x: POS.get(FIRST.get(x), 99))[0], earliest)); continue
            # irregular and never seen?
            old = POS.get(earliest, 0) <= max([POS[x] for x in ORDER if x[:2] == LV[max(0, LV.index(ORDER[min(lv_pos, len(ORDER) - 1)][:2]) - 2)]] or [-1]) and ORDER[min(lv_pos, len(ORDER) - 1)][:2] in ("c1", "c2", "b2")
            if w not in seen and not old:
                if not ruled(w, tags, seen, lv_pos):
                    issues.append(("unseen-irregular", w, sorted(mt)[0]))
            if any(p in ("vosotros", "vosotras") for (_, _, _, p) in tags) and all(p in ("vosotros", "vosotras") for (_, _, _, p) in tags):
                issues.append(("vosotros", w, sorted(mt)[0]))
        if best is None or len(issues) < len(best): best = issues
        if not issues: break
    return best or []
rows = []
for k, u in U.items():
    if u["title"] == "Ruta DELE" or not u.get("px"): continue
    if k in POS: p = POS[k]
    else:  # a guide: everything up to the end of its level counts as taught
        lv = u.get("lvl") or "c2"; p = max([POS[x] for x in ORDER if x.startswith(lv)] or [len(ORDER) - 1])
    for it in u["px"]["items"]:
        iss = analyse(k, it, p)
        if iss: rows.append({"route": k, "title": u["title"], "t": it["t"], "q": it["q"], "a": answers(it)[:2], "issues": iss})
from collections import Counter
C = Counter(i[0] for r in rows for i in r["issues"])
print("items with an issue:", len(rows), dict(C))
byu = Counter(r["route"] for r in rows if any(i[0] in ("later", "never", "unseen-irregular") for i in r["issues"]))
print("by unit (later / never / unseen-irregular):", byu.most_common(40))
if len(sys.argv) > 2: json.dump(rows, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
