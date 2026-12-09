"""Word Builder v386: adds the learner's 1,000-entry list (tools/wordbuilder/source_1000.txt) to the Word Builder.
Re-runnable: rewrites the managed block /* ==WB-MORE== */ … /* ==/WB-MORE== */ in tools/wordbuilder_data.js.
Entries the app already had are skipped; every new entry gets a source, marks, its English and one example (ex_*.py).
New lists: -ive, -al, -able/-ible, -ance/-ence, -logy/-graphy/-cracy, -ize, -ify, exceptions, word families,
-mente adverbs, qualities and verbs from adjectives. Then: python3 tools/patch_wordbuilder.py index.html"""
import json, os, re, sys, unicodedata, importlib.util
T = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(T))
DATA = os.path.join(ROOT, "tools", "wordbuilder_data.js")
src = open(os.path.join(T, "source_1000.txt"), encoding="utf-8").read()
EX = {}
for f in sorted(os.listdir(T)):
    if f.startswith("ex_") and f.endswith(".py"):
        sp = importlib.util.spec_from_file_location(f[:-3], os.path.join(T, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); EX.update(m.EX)
data = open(DATA, encoding="utf-8").read()
base = re.sub(r"  /\* ==WB-MORE==.*?/\* ==/WB-MORE== \*/\n", "", data, flags=re.S)
have = set(x.replace("[", "").replace("]", "").strip().lower() for x in re.findall(r"^[^|\n]+\| ([^|]+) \|", base, re.M))
SKIP = {"sexualidad", "el más rápido", "especializarse en"}
NOTE = {
  "destinación": "A destination is usually «destino»; «destinación» is more specialised (allocating funds or staff).",
  "examinación": "A school examination is «un examen».",
  "infinidad": "Mathematical infinity is «el infinito»; «una infinidad de…» = countless…",
  "efectivo": "As a noun, «el efectivo» = cash.",
  "objetivo": "As a noun, «el objetivo» = goal, aim.",
  "extensivo": "English «extensive» is often «extenso» or «amplio».",
  "elegible": "English «eligible» is often «apto» or «que reúne los requisitos».",
  "competencia": "Also «competition» (rivals in business or sport).",
  "evidencia": "Proof in court is usually «prueba»; a clue is «un indicio».",
  "experiencia": "An experiment is «un experimento».",
  "identificar": "It belongs to the -ificar family, not -izar.",
  "organizar": "z → c before e: «organicé».",
  "verificar": "c → qu before e: «verifiqué».",
  "cualificar": "«Qualify» is often «calificar», «clasificarse» or «reunir los requisitos».",
  "clarificar": "In conversation «aclarar» is more common.",
  "comprensivo": "«Comprehensive» = «exhaustivo, integral», not «comprensivo».",
  "gracioso": "«Gracious» = «amable, cortés», not «gracioso».",
  "realizar": "«Realise» (become aware) = «darse cuenta de».",
  "sugestión": "A suggestion (a proposal) is «una sugerencia».",
  "actualmente": "«Actually» = «en realidad» or «de hecho».",
  "seguramente": "Usually «probably», not «surely».",
  "diferentemente": "«De otra manera» is more natural in conversation.",
  "ahorita": "Mexico and Central America; its exact time varies by country.",
  "cochecito": "Also a baby's pram or stroller.",
  "pececito": "z → c: pez → pececito.",
  "agüita": "The diaeresis keeps the u sounded: agua → agüita.",
  "camioncito": "camión → camioncito: the tilde goes.",
  "corazoncito": "corazón → corazoncito: the tilde goes.",
  "riquísimo": "Also «delicious»: «¡Está riquísimo!»",
  "frutero": "Also a fruit bowl.",
  "desenvolver": "«Desenvolverse» = to get by, manage.",
  "submarino": "As a noun, «un submarino» = a submarine.",
  "bilingüe": "From the learned element -lingüe, not «lengua» + a prefix.",
  "multilingüe": "From the learned element -lingüe, not «lengua» + a prefix.",
  "médico": "As a noun, «el médico» = the doctor.",
  "periódico": "As a noun, «el periódico» = the newspaper.",
  "económico": "Also «cheap, good value».",
  "principal": "Usually «main»: «la calle principal».",
  "vocal": "As a noun, «una vocal» = a vowel.",
}
# section → list (18 is routed per word; 19 per ending)
SEC_LIST = {1: "cion", 2: "idad", 3: "oso", 4: "ivo", 5: "al", 6: "ico", 7: "ble", 8: "ismo", 9: "ncia", 10: "logia", 11: "izar", 12: "ificar",
            13: "excep", 14: "familias", 15: "mente", 16: "diminutivos", 17: "superlativos"}
DES_REV = {"desconocer", "desenvolver", "desmontar", "desordenar"}
NEG = re.compile(r"^(in|im|i|ir|a)(?=[a-záéíóúñ])")
PREF = [("antiinflamatorio", "inflamatorio"), ("antisocial", "social"), ("autocontrol", "control"), ("autocrítica", "crítica"), ("autoempleo", "empleo"),
        ("autoestima", "estima"), ("bilingüe", "lengua"), ("multilingüe", "lengua"), ("coautor", "autor"), ("cofundador", "fundador"), ("exministro", "ministro"),
        ("expresidente", "presidente"), ("precocinado", "cocinado"), ("preexistente", "existente"), ("sobrenatural", "natural"), ("submarino", "marino"),
        ("subsuelo", "suelo"), ("supermercado", "mercado"), ("superpoblación", "población"), ("inconsciente", "consciente")]
PREF = dict(PREF)
ID_SUF = {3: 3, 4: 2, 5: 2, 6: 3, 7: 3, 8: 3, 9: 4, 10: 4, 11: 3, 12: 5}

def nrm(s): return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
def mark(a, b, sec):
    """bracket the part that changes in the source a and the word b"""
    na, nb = nrm(a), nrm(b)
    if nb.endswith(na) and len(nb) > len(na):  # a prefix was added
        k = len(b) - len(a); return a, "[" + b[:k] + "]" + b[k:]
    p = 0
    while p < min(len(na), len(nb)) and na[p] == nb[p]: p += 1
    if p == len(na) == len(nb):  # same word in both languages: mark the shared ending
        k = ID_SUF.get(sec, 2); return a[:-k] + "[" + a[-k:] + "]", b[:-k] + "[" + b[-k:] + "]"
    p = min(p, len(na) - 1, len(nb) - 1)  # both sides keep a marked part: serious → seri[ous] / seri[o], cocinar → cocin[ar] / cocin[a]
    if p < 2:
        for k in (1, 2):  # a- / en- + verb: blando → [a]bland[ar], viejo → [en]vej[ecer]
            q = 0
            while q < min(len(na), len(nb) - k) and na[q] == nb[k + q]: q += 1
            if q >= 3: return a[:q] + ("[" + a[q:] + "]" if a[q:] else ""), "[" + b[:k] + "]" + b[k:k + q] + ("[" + b[k + q:] + "]" if b[k + q:] else "")
        return "[" + a + "]", "[" + b + "]"
    return a[:p] + ("[" + a[p:] + "]" if a[p:] else ""), b[:p] + ("[" + b[p:] + "]" if b[p:] else "")

secs = []
for s in re.split(r"\n(?=\d+\. )", src):
    m = re.match(r"(\d+)\. ", s)
    if not m: continue
    n = int(m.group(1)); blocks = re.split(r"\n\s*\n", s)
    ents = []
    for bi, blk in enumerate(blocks):
        for w, mean in re.findall(r"^([a-záéíóúüñ ]+) = (.+)$", blk, re.M): ents.append((w.strip(), mean.strip(), bi))
    secs.append((n, ents))
MEAN = {w: mean for n, ents in secs for w, mean, b in ents}

out = {}; seen = set(); missing = []; bad = []
for n, ents in secs:
    fam = {}
    if n == 14:  # each block: its base verb
        for w, mean, b in ents:
            if re.search(r"(ar|er|ir)$", w) and not re.search(r"(from|related to)", mean): fam.setdefault(b, w)
    for w, mean, b in ents:
        if w in SKIP or w in have or w in seen: continue
        en = re.split(r";\s*(?:from|related to|affectionate form of)\b|;\s*[a-záéíóúñ]+ → ", mean)[0].strip()
        rel = re.search(r"(?:from|related to|affectionate form of) ([a-záéíóúñü]+)", mean)
        arrow = re.search(r"([a-záéíóúñü]+) → " + re.escape(w), mean)
        lid = SEC_LIST.get(n); srcw = None; srcmean = ""
        if n <= 12:
            srcw = re.split(r";", mean)[0].strip()
            srcw = re.sub(r"\s*\(.*?\)", "", srcw); srcw = srcw.split(" ")[0] if n in (11, 12) else srcw
        elif n == 13: srcw = w
        elif n == 14:
            srcw = rel.group(1) if rel else fam.get(b)
            if srcw == w or not srcw: continue  # the base itself: it is the source of its family
            sm = MEAN.get(srcw, "").split(";")[0].strip(); srcmean = ("to " + sm) if sm and re.search(r"(ar|er|ir)$", srcw) else sm
        elif n in (15, 16, 17): srcw = rel.group(1) if rel else None
        elif n == 18:
            srcw = arrow.group(1) if arrow else PREF.get(w)
            lid = "des" if w in DES_REV else ("negativos" if (w.startswith("des") or (arrow and NEG.match(w)) or w in ("inconsciente",)) else "prefijos")
        elif n == 19:
            if not rel: continue  # a base word
            srcw = rel.group(1).split("/")[0]; srcmean = MEAN.get(srcw, "").split(";")[0].strip()
            lid = "oficios" if re.search(r"(ero|era|ería|ista)$", w) else "cualidades"
        srcw = srcw or {"cochecito": "coche", "solecito": "sol", "desenvolver": "envolver"}.get(w)
        if not srcw: bad.append((n, w, "no source")); continue
        if w not in EX: missing.append(w); continue
        es, enx = EX[w]
        if n == 13: sm2, wm = srcw, w
        else: sm2, wm = mark(srcw, w, n)
        if srcmean and n in (14, 19): sm2 += " (" + srcmean + ")"
        line = " | ".join([sm2, wm, en, es, enx] + ([NOTE[w]] if w in NOTE else []))
        out.setdefault(lid, []).append(line); seen.add(w)

if missing: print("MISSING EXAMPLES:", missing); sys.exit(1)
if bad: print("PROBLEMS:", bad)

NEW = [
 dict(g="en", id="ivo", t="-ive → -ivo / -iva", ex=["creative", "creativo"], lv="a2", adj=1, use="to describe a person, an idea or a thing",
  pts=["r|-ive → -ivo / -iva: *creativo, creativa*", "r|It agrees: *activo · activa · activos · activas*", "w|*efectivo* also = cash · *objetivo* = goal", "w|extensive → often *extenso*"],
  how="English adjectives ending in -ive usually end in -ivo in Spanish, and they agree with the noun: un chico creativo, una idea creativa.",
  lim="Some have extra meanings: «efectivo» is also cash, «objetivo» is also a goal. English «extensive» is often «extenso» or «amplio».",
  sp="The stress falls on the i of -ivo, so no tilde: activo, positivo. Plurals add -s: creativos."),
 dict(g="en", id="al", t="-al → -al", ex=["natural", "natural"], lv="a1", use="in a short sentence about a place, a thing or an idea",
  pts=["r|Often the same word: *natural, normal, local*", "g|Same form for masculine and feminine: *un problema / una reacción natural*", "s|Plural -es: *naturales*", "w|*principal* = main · *vocal* also = a vowel"],
  how="Many English adjectives ending in -al are spelt the same in Spanish; only the stress moves to the end: natural, normal, especial.",
  lim="Not every -al word matches: English «actual» is not Spanish «actual» (current). Some differ slightly: special → especial, essential → esencial.",
  sp="The stress is on -al, so no tilde: final, social. They don't change for gender, only for number: dos casas rurales."),
 dict(g="en", id="ble", t="-able / -ible → -able / -ible", ex=["possible", "posible"], lv="a2", use="to say what can or can't be done",
  pts=["r|-able / -ible stay: *aceptable, posible*", "g|Same form for both genders: *un / una persona responsable*", "s|Spelling shifts: *possible → posible, credible → creíble*", "w|eligible → often *apto*"],
  how="Most English adjectives in -able and -ible keep the same ending in Spanish: aceptable, flexible, posible.",
  lim="Spelling changes: double letters go (possible → posible, accessible → accesible) and some take a tilde (creíble, increíble). English «eligible» is often «apto» or «que reúne los requisitos».",
  sp="They don't change for gender, only for number: dos opciones posibles. -íble takes a tilde only after a vowel: creíble."),
 dict(g="en", id="ncia", t="-ance / -ence → -ancia / -encia", ex=["importance", "importancia"], lv="b1", use="in a sentence about a situation or a quality",
  pts=["r|-ance → -ancia · -ence → -encia", "g|Always feminine: *la importancia, la experiencia*", "w|experience = *experiencia* · experiment = *experimento*", "w|evidence → often *prueba* or *indicio*"],
  how="English nouns in -ance and -ence usually end in -ancia and -encia in Spanish: importancia, paciencia, diferencia.",
  lim="Some have several meanings: «competencia» is competence and competition. Evidence in court is usually «prueba».",
  sp="No tilde: the stress falls on the syllable before -cia (im-por-TAN-cia). These nouns are feminine."),
 dict(g="en", id="logia", t="-logy · -graphy · -cracy → -logía · -grafía · -cracia", ex=["biology", "biología"], lv="b1", use="in a sentence about a subject or a system",
  pts=["r|-logy → -logía · -graphy → -grafía · -cracy → -cracia", "s|Tilde on the í: *biología, geografía*", "g|All feminine: *la psicología, la democracia*"],
  how="Subjects and systems from Greek keep their parts: -logía (study), -grafía (writing, drawing), -cracia (rule): biología, fotografía, democracia.",
  lim="«Fotografía» is both photography and a photograph (often shortened to «la foto»).",
  sp="-logía and -grafía carry a tilde on the í; -cracia doesn't (de-mo-CRA-cia)."),
 dict(g="en", id="izar", t="-ize → -izar", ex=["organize", "organizar"], lv="b1", use="in a sentence about something you do or plan",
  pts=["r|-ize / -ise → -izar: *organizar, analizar*", "s|z → c before e: *organicé, analice*", "w|identify → *identificar* (-ificar)", "t|Some are reflexive: *especializarse en*"],
  how="English verbs in -ize (or -ise) usually end in -izar in Spanish. They are regular -ar verbs: organizo, organizas, organizamos.",
  lim="Not every -ize verb takes -izar: «identify» is «identificar», «criticize» is «criticar», «recognize» is «reconocer».",
  sp="Before e the z becomes c: organicé, que analicen."),
 dict(g="en", id="ificar", t="-ify → -ificar", ex=["simplify", "simplificar"], lv="b2", use="in a sentence about changing or checking something",
  pts=["r|-ify → -ificar: *simplificar, verificar*", "s|c → qu before e: *verifiqué*", "w|clarify → also *aclarar*", "w|qualify → often *calificar* or *clasificarse*"],
  how="English verbs in -ify end in -ificar in Spanish: modificar, justificar, verificar. They are regular -ar verbs.",
  lim="In conversation some have a simpler everyday verb: «aclarar» (clarify), «cambiar» (modify). «Qualify» is often «calificar», «clasificarse» or «reunir los requisitos».",
  sp="Before e the c becomes qu: verifiqué, que modifiquen."),
 dict(g="en", id="excep", t="Exceptions and look-alikes", ex=["sensible", "sensitive"], lv="b1", mode="ff", use="in a short sentence with its real meaning",
  pts=["x|comprehensive ≠ *comprensivo* (understanding)", "x|gracious ≠ *gracioso* (funny)", "x|realise ≠ *realizar* (carry out)", "w|Learn each one with its real meaning"],
  how="These words break the patterns or mean something else: say what each Spanish word really means in English.",
  lim="Not all of them are false friends; some are just endings that don't follow the usual rule (capable → capaz, financial → financiero).",
  sp="Watch the stress and tildes: cómodo, lógico, técnico, agrícola."),
 dict(g="es", id="familias", t="Word families: verb → person, thing, adjective", ex=["escribir", "escritor"], lv="a2", use="in a short sentence about work, study or free time",
  pts=["r|-dor / -tor = the person: *comprador, conductor*", "r|-ción, -ura, -anza, -aje = the thing: *conducción, escritura, enseñanza, aprendizaje*", "r|-ble = can be done: *traducible, legible*", "w|Not every member is formed with one ending: *leer → lectura*"],
  how="One verb, many relatives: the person who does it (-dor, -tor), the action or result (-ción, -ura, -anza, -aje), and what can be done (-ble).",
  lim="Families aren't always regular: leer → lector, lectura; correr → carrera. Participles like «escrito» and «pintado» also work as adjectives.",
  sp="Watch the tildes: bailarín, intérprete, natación. Feminines: escritora, pintora, bailarina."),
 dict(g="es", id="mente", t="Adjective → adverb: -mente", ex=["rápido", "rápidamente"], lv="a2", use="to say how you do something",
  pts=["r|Feminine form + -mente: *lenta → lentamente*", "s|The tilde stays: *rápida → rápidamente, fácil → fácilmente*", "w|*actualmente* = currently · actually = *en realidad*", "w|*seguramente* = probably"],
  how="Take the feminine form of the adjective and add -mente: lento → lentamente, claro → claramente. Adjectives without a feminine form just add it: fácil → fácilmente.",
  lim="A -mente form is not always the most natural choice: «de otra manera» sounds better than «diferentemente». «Actualmente» means currently, not actually.",
  sp="The adjective keeps its tilde: rápidamente, fácilmente, prácticamente."),
 dict(g="es", id="cualidades", t="Qualities and verbs from adjectives and nouns", ex=["dulce", "dulzura"], lv="b1", use="to describe a thing, a person or a change",
  pts=["r|-ez, -eza, -ura, -dad = the quality: *rapidez, dureza, altura, bondad*", "r|-oso = full of: *lluvioso, ruidoso*", "r|a-, en- + -ar / -ecer = make, become: *acortar, envejecer*", "s|z → c: *dulce → dulzura*"],
  how="Adjectives give nouns for their quality (rápido → rapidez, alto → altura) and verbs for making or becoming (corto → acortar, viejo → envejecer); nouns give adjectives in -oso (ruido → ruidoso).",
  lim="Learn which ending each word takes: rapidez but dureza, altura but bondad. Not every combination exists.",
  sp="Nouns in -ez, -eza and -ura are feminine: la rapidez, la dureza, la altura. Verbs in -ecer: envejezco (c → zc)."),
]
for L in NEW:
    if L["id"] not in out: print("empty list", L["id"]); sys.exit(1)
    L["e"] = "\n".join(out.pop(L["id"]))
add = {k: "\n".join(v) for k, v in out.items()}
js = "  /* ==WB-MORE== v386: the learner's 1,000-entry list (tools/wordbuilder/add_more.py writes this block; do not edit by hand) */\n" + \
     "  (function () { const A = " + json.dumps(add, ensure_ascii=False) + ";\n    WB_DATA.forEach((L) => { if (A[L.id]) L.e += \"\\n\" + A[L.id]; });\n    " + \
     "WB_DATA.push(..." + json.dumps(NEW, ensure_ascii=False) + "); })();\n  /* ==/WB-MORE== */\n"
new = base.replace("  /* ==/WORDBUILDER-DATA== */", js + "  /* ==/WORDBUILDER-DATA== */")
open(DATA, "w", encoding="utf-8").write(new)
print("added", sum(len(v.split("\n")) for v in add.values()) + sum(len(L["e"].split("\n")) for L in NEW), "entries;", {k: len(v.split("\n")) for k, v in add.items()}, {L["id"]: len(L["e"].split("\n")) for L in NEW})
