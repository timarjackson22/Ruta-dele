"""A1 · Unit 1 (Sonidos y alfabeto): «Punctuation and written signs» — the Spanish names of the accent, ñ, ü and the
punctuation marks and signs learners hear in class, in dictations and when someone spells an email (v298).
Re-runnable: inserts the block after «Accent pairs (tilde diacrítica)» once; replaces it in place when it changes.
Usage: python3 tools/content/add_punct.py index.html"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
BLOCK = {
    "t": "Punctuation and written signs (los signos)",
    "r": "Teachers use these Spanish names in class and in dictations, and you need them to spell an email address aloud.",
    "h": ["Spanish name", "Sign", "What it does"],
    "rows": [
        ["á é í ó ú", "la tilde", "the written accent: it marks the stressed syllable (café, árbol, teléfono)"],
        ["ü", "la diéresis", "makes the u sound after g in güe, güi: pingüino, vergüenza"],
        ["ñ", "la eñe", "a separate letter, after n in the alphabet: niño, España, año (year)"],
        [".", "el punto", "full stop · «punto y seguido» = carry on in the same paragraph · «punto y aparte» = new paragraph"],
        [",", "la coma", "comma"],
        [";", "el punto y coma", "semicolon"],
        [":", "los dos puntos", "colon. Spanish letters open with a colon, not a comma: «Querida Ana:»"],
        ["…", "los puntos suspensivos", "the three dots (ellipsis)"],
        ["¿ ?", "los signos de interrogación", "a question starts with ¿ and ends with ?"],
        ["¡ !", "los signos de exclamación", "an exclamation starts with ¡ and ends with !"],
        ["« »  “ ”", "las comillas", "quotation marks: the angled ones are usual in Spain, the curly ones are used everywhere"],
        ["( )", "los paréntesis", "brackets; «entre paréntesis» = in brackets"],
        ["-", "el guion", "hyphen: joins words (hispano-árabe) and splits a word at the end of a line"],
        ["—", "la raya", "long dash: opens each speaker's line in a written dialogue"],
        ["/", "la barra", "slash"],
        ["@", "la arroba", "the @ in an email address"],
        ["_", "el guion bajo", "underscore"],
        ["*", "el asterisco", "asterisk"],
        ["A  a", "la mayúscula · la minúscula", "capital letter · small letter. Days, months, languages and nationalities take a small letter: lunes, enero, español"],
    ],
    "n": [
        "What the teacher says in a dictation|abre interrogación means write ¿; cierra exclamación means write !; entre comillas means in quotation marks; punto y aparte means start a new paragraph.",
        "Saying an email address|ana.lopez@correo.com is said “ana punto lopez arroba correo punto com”. Todo junto means all one word, and con mayúscula means with a capital letter.",
    ],
}
BLOCK["rows"] = [[r[1], r[0], r[2]] for r in BLOCK["rows"]]
new = json.dumps(BLOCK, ensure_ascii=False, separators=(",", ":"))
key = '{"t":"Punctuation and written signs (los signos)"'
if key in s:
    i = s.index(key); d = 0
    for j in range(i, len(s)):
        if s[j] == "{": d += 1
        elif s[j] == "}":
            d -= 1
            if d == 0: break
    if s[i:j + 1] != new: s = s[:i] + new + s[j + 1:]; print("punctuation block updated")
    else: print("punctuation block: no change")
else:
    anc = '{"t":"Accent pairs (tilde diacrítica)"'; assert s.count(anc) == 1, s.count(anc)
    i = s.index(anc); d = 0
    for j in range(i, len(s)):
        if s[j] == "{": d += 1
        elif s[j] == "}":
            d -= 1
            if d == 0: break
    s = s[:j + 1] + "," + new + s[j + 1:]; print("punctuation block added to A1 unit 1")
# v299/v320: «tilde» is the Spanish name of the written accent. It is explained ONCE in the unit intro and ONCE in
# «When to write a tilde» (v299 had put it in five places, in slightly different words). Older wordings are replaced.
TIP = "A word about «tilde»|In Spanish, «la tilde» is the accent mark ´. In English, «tilde» means the ~ on top of ñ (Spanish calls that mark «la virgulilla»)."
OLD_TIPS = ["Spanish «tilde» vs English «tilde»|In Spanish, «la tilde» is the written accent ´ (café, canción) — this course uses the word that way. In English, «tilde» means ~; Spanish calls that mark on ñ «la virgulilla», and ñ is simply «la eñe»."]
for o in OLD_TIPS:
    if json.dumps(o, ensure_ascii=False) in s: s = s.replace(json.dumps(o, ensure_ascii=False), json.dumps(TIP, ensure_ascii=False)); print("tilde note reworded")
for R_OLD in ['"r":"Find the stressed syllable; write a tilde only if the word breaks the stress rules."', '"r":"Find the stressed syllable; write a tilde — the written accent ´ — only if the word breaks the stress rules."']:
    if R_OLD in s: s = s.replace(R_OLD, '"r":"Find the stressed syllable, then write a tilde (´) only if the word breaks the stress rules."', 1); print("rule box reworded")
k = s.find('{"t":"When to write a tilde"'); assert k > 0
if TIP not in s[k:k + 3000]:
    n = s.find('"n":[', k); assert 0 < n - k < 3000
    s = s[:n + 5] + json.dumps(TIP, ensure_ascii=False) + "," + s[n + 5:]; print("note: a word about tilde")
NOTE = " In Spanish this mark ´ is called «la tilde», and this course uses the word that way (in English a tilde is ~; Spanish calls that mark on ñ «la virgulilla»)."
if NOTE in s: s = s.replace(NOTE, ""); print("intro: repeated tilde note removed")
for a, b in [("Stress follows three simple rules; the written accent (tilde) appears only when a word breaks those rules, or to separate two short words with different meanings (el/él, tu/tú, si/sí).",
              "Stress follows three simple rules. The written accent ´ — in Spanish «la tilde» — appears only when a word breaks those rules, or to tell apart two short words with different meanings (el/él, tu/tú, si/sí)."),
             ("Stress follows three simple rules; the written accent appears only when a word breaks those rules, or to separate two short words with different meanings (el/él, tu/tú, si/sí).",
              "Stress follows three simple rules. The written accent ´ — in Spanish «la tilde» — appears only when a word breaks those rules, or to tell apart two short words with different meanings (el/él, tu/tú, si/sí).")]:
    if a in s: s = s.replace(a, b); print("unit 1 intro reworded")
open(P, "w", encoding="utf-8").write(s)
