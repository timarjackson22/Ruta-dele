"""Library › Word Builder (#wordbuilder, #wordbuilder/<list>) + Profe › Practice › Word Builder (v336). Embeds tools/wordbuilder_data.js,
tools/wordbuilder.js and tools/wordbuilder.css; adds the route, the Library tile, the practice icon and the hooks into Profe's practice.
Re-runnable (a no-op when the page already holds the current sources).   Usage: python3 tools/patch_wordbuilder.py index.html"""
import re, sys, os
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"; T = os.path.dirname(os.path.abspath(__file__))
s = open(P, encoding="utf-8").read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:90], s.count(a)); s = s.replace(a, b)
data = open(os.path.join(T, "wordbuilder_data.js"), encoding="utf-8").read(); js = open(os.path.join(T, "wordbuilder.js"), encoding="utf-8").read(); css = open(os.path.join(T, "wordbuilder.css"), encoding="utf-8").read()
s = re.sub(r"  /\* ==WORDBUILDER-DATA== .*?/\* ==/WORDBUILDER-DATA== \*/\n", "", s, flags=re.S)
s = re.sub(r"  /\* ==WORDBUILDER== .*?/\* ==/WORDBUILDER== \*/\n", "", s, flags=re.S)
rep("  /* ==SYNANT-DATA== ", data + js + "  /* ==SYNANT-DATA== ")  # just before the synonyms block, so both embeds stay no-ops
m = re.search(r"/\* ==WORDBUILDER-CSS== .*?/\* ==/WORDBUILDER-CSS== \*/\n", s, flags=re.S)
if m: s = s[:m.start()] + css + s[m.end():]
else:
    e = s.index("/* ==/SYNANT-CSS== */\n") + len("/* ==/SYNANT-CSS== */\n"); s = s[:e] + css + s[e:]
if 'h === "wordbuilder"' not in s:
    rep('    else if (h === "sinonimos") { setSec("biblioteca"); navChips(null); synHub(); }', '    else if (h === "sinonimos") { setSec("biblioteca"); navChips(null); synHub(); }\n    else if (h === "wordbuilder") { setSec("biblioteca"); navChips(null); wbHub(); }\n    else if (/^wordbuilder\\/[a-z]+$/.test(h)) { setSec("biblioteca"); navChips(null); wbView(h.slice(12)); }')
if '"Formación de palabras", "#wordbuilder"' not in s:
    rep('["synant", "Synonyms & antonyms", "Sinónimos y antónimos", "#sinonimos", "#8b6cf0", "#5a3fc4"]]', '["synant", "Synonyms & antonyms", "Sinónimos y antónimos", "#sinonimos", "#8b6cf0", "#5a3fc4"], ["wbuild", "Word Builder", "Formación de palabras", "#wordbuilder", "#f59e0b", "#c2410c"]]')
if 'wbuild:["' not in s:
    rep('const UIC = {', 'const UIC = {wbuild:["#c2410c",\'<path d="M4 18h7M4 14h4M4 10h7"/><path d="M14 6h6v6h-6zM14 14h6v4h-6z"/>\'],')
if '"pa-wb"' not in s:
    rep('    "pa-sy": PA_TXT("≈≠", 11),', '    "pa-sy": PA_TXT("≈≠", 11),\n    "pa-wb": PA_TXT("+ión", 8.5),')
    rep('["pr-syn", "", "pa-sy", "Synonyms", "Synonyms and antonyms, spaced repetition"],', '["pr-syn", "", "pa-sy", "Synonyms", "Synonyms and antonyms, spaced repetition"], ["pr-wb", "", "pa-wb", "Word Builder", "Build Spanish words from patterns"],')
if 'PR.kind === "wb") return wbAnswer' not in s:
    rep('    if (PR.kind === "sy") return syAnswer(said);\n', '    if (PR.kind === "sy") return syAnswer(said);\n    if (PR.kind === "wb") return wbAnswer(said);\n')
    rep('    if (PR.kind === "sy") return syHTML();\n', '    if (PR.kind === "sy") return syHTML();\n    if (PR.kind === "wb") return wbHTML();\n')
    rep('  function prNext() { if (PR && PR.kind === "sy") return syNext();', '  function prNext() { if (PR && PR.kind === "wb") return wbNext(); if (PR && PR.kind === "sy") return syNext();')
    rep('    else if (act === "pr-syn") startSyn();', '    else if (act === "pr-syn") startSyn();\n    else if (act === "pr-wb") startWb();')
if 'if (/^wordbuilder/.test(h)) return' not in s:
    rep('    if (/^sinonimos/.test(h)) return ["#biblioteca", "Library"]; // v281', '    if (/^sinonimos/.test(h)) return ["#biblioteca", "Library"]; // v281\n    if (/^wordbuilder\\//.test(h)) return ["#wordbuilder", "Word Builder"]; // v336\n    if (/^wordbuilder/.test(h)) return ["#biblioteca", "Library"];')
open(P, "w", encoding="utf-8").write(s)
print("wordbuilder: Word Builder embedded")
