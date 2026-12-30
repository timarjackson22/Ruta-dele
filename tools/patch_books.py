"""Library › Books (#libros, #libros/<book>, #libros/<book>/<chapter>). Embeds the stories (tools/books/*.txt), covers (tools/books/art.js), chapter pictures (tools/books/art_ch.js),
tools/books.js and tools/books.css, adds the routes and the Library tile. Re-runnable.   Usage: python3 tools/patch_books.py index.html"""
import re, sys, os, json
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"; T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(T, "books")); sys.dont_write_bytecode = True
import build
s = open(P, encoding="utf-8").read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda *p: open(os.path.join(T, *p), encoding="utf-8").read()
js = rd("books.js").replace("  /* ==BOOKS-DATA== */\n", "  const BOOKS = " + json.dumps(build.books(), ensure_ascii=False, separators=(",", ":")) + ";\n").replace("  /* ==BOOKS-ART== */\n", rd("books", "art.js") + rd("books", "art_ch.js"))
m = re.search(r"  /\* ==BOOKS== .*?/\* ==/BOOKS== \*/\n", s, flags=re.S)
if m: s = s[:m.start()] + js + s[m.end():]
else: i = s.index("  /* ==VISUAL== "); s = s[:i] + js + s[i:]  # before the picture dictionary (its patch keeps itself last before CURRIC)
css = rd("books.css"); m = re.search(r"/\* ==BOOKS-CSS== .*?/\* ==/BOOKS-CSS== \*/\n", s, flags=re.S)
if m: s = s[:m.start()] + css + s[m.end():]
else: rep("/* ==/VISUAL-CSS== */\n", "/* ==/VISUAL-CSS== */\n" + css)
if 'h === "libros"' not in s:
    rep('    else if (h === "visual") {', '    else if (h === "libros") { setSec("biblioteca"); navChips(null); bkHub(); }\n    else if (/^libros\\/[a-z]+$/.test(h)) { setSec("biblioteca"); navChips(null); bkView(h.slice(7)); }\n    else if (/^libros\\/[a-z]+\\/\\d$/.test(h)) { setSec("biblioteca"); navChips(null); bkRead(h.slice(7, -2), +h.slice(-1)); }\n    else if (h === "visual") {')
    rep('    if (/^visual\\//.test(h)) return ["#visual", "Picture dictionary"]; // v262', '    if (h === "libros") return ["#biblioteca", "Library"]; // v466\n    { const m = /^libros\\/([a-z]+)(\\/\\d)?$/.exec(h), b = m && BKB(m[1]); if (m) return m[2] && b ? ["#libros/" + m[1], "Chapters"] : ["#libros", "Books"]; }\n    if (/^visual\\//.test(h)) return ["#visual", "Picture dictionary"]; // v262')
    rep("const MENU_HUBS = /^(|inicio|hoy|", "const MENU_HUBS = /^(|libros|inicio|hoy|")
    rep('\'<div class="sgrid">\' + [["guides", "Guides", GUIDES.length + " topics", "#guias"', '\'<div class="sgrid">\' + [["books", "Books", "Six stories to read and hear", "#libros", "#e8617c", "#a52a52"], ["guides", "Guides", GUIDES.length + " topics", "#guias"')
    rep("const UIC = {", 'const UIC = {books:["#a52a52",\'<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13v-4"/><path d="M8.500 8h6.500M8.500 11.500h4.500"/>\'],')
    rep("    try { if (WP.on) return true; } catch (e) {}\n", "    try { if (WP.on) return true; } catch (e) {}\n    try { if (window.__bkPlaying && window.__bkPlaying()) return true; } catch (e) {} // v466: a book being read aloud\n")
open(P, "w", encoding="utf-8").write(s)
print("books: 6 books embedded")
