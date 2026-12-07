"""v340: «taught before practised» and course-path coverage fixes (S24: «A1 lecture 2 asked me to conjugate llamarse, tener and
ser without the forms or conjugation being introduced»; review every level against the official inventories).

What the audit found (tools/curric/taught_audit.py + the coverage dashboard with the new «guide-only» rule):
- A1 unit 2 showed ser · llamarse · tener as a bare six-row table («Learn all six forms»): no subject pronouns anywhere in the
  course path, no word on what conjugating means, no English for the forms, no explanation of me/te/se in llamarse.
- Outcomes taught only in a grammar guide, never in the lessons of their level: A1 subject pronouns, A1 demonstratives,
  A1 themes «body/appearance/character» and «school», A2 narrating in order, A2 polite requests, B1 phase periphrases,
  B1 wishes and feelings, B2 weighing pros and cons, C1 summarising and reformulating.
- Practice that asked for forms taught later: A1 u1 (hablas, gusta), A1 u2 (viven), A2 u1 (hubo, not in the table),
  A2 u7 (pondremos: poner missing from the future stems), B1 u5 (devolviera = B2 imperfect subjunctive).
Re-runnable: blocks and items already present are left alone. Usage: python3 tools/content/fix_coverage.py index.html
"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
dec = json.JSONDecoder()
done = []

# ---------- 1. COURSE literal (the base units, a JS literal: plain string edits) ----------
def rep(old, new, label):
    global s
    if new in s: return
    assert s.count(old) == 1, label + ": anchor not found once"
    s = s.replace(old, new); done.append(label)

rep('g: [{ t: "ser · llamarse · tener", r: "Three verbs to introduce yourself. Learn all six forms of each.",',
    'g: [{ t: "ser · llamarse · tener", r: "To conjugate a verb is to give it the right ending for each person: ser (to be) → soy (I am), eres (you are)… These three verbs are irregular — their forms follow no pattern, so learn them by heart: they are the first things you say about yourself. Unit 5 teaches the regular pattern for -ar, -er and -ir verbs.",',
    "a1-u2 ser block: what conjugating means")
rep('n: ["ser (to be)|says who you are, where you are from and your job: Soy Ana (I'm Ana). Soy de Chile (I'm from Chile). Soy profesora (I'm a teacher).", "Age = tener|',
    'n: ["ser (to be)|says who you are, where you are from and your job: Soy Ana (I'm Ana). Soy de Chile (I'm from Chile). Soy profesora (I'm a teacher).", "Why “me llamo” means “my name is”|Literally it is “I call myself”: me, te, se, nos, os, se go before the verb and match the person. For now, learn the six forms as phrases; verbs like this (reflexive verbs) are explained in Unit 8.", "tener (to have)|tengo for “I have”; tienes, tiene and tienen change to tie-; tenemos (we have) keeps te-.", "Age = tener|',
    "a1-u2 ser block: llamarse and tener notes")
rep('"Age uses tener, not ser|Tengo 30 años means “I'm 30” (literally “I have 30 years”) — never “soy 30”.", "tú vs usted|',
    '"Age uses tener, not ser|Tengo 30 años means “I'm 30” (literally “I have 30 years”) — never “soy 30”.", "Three questions you'll hear first|¿Cómo te llamas? — Me llamo Ana (What's your name? — I'm Ana). ¿De dónde eres? — Soy de Panamá (Where are you from? — I'm from Panama). ¿Cuántos años tienes? — Tengo 25 años (How old are you? — I'm 25).", "tú vs usted|',
    "a1-u2 ser block: ask-and-answer note")
rep('["salir","saldr-","saldré"],["venir","vendr-","vendré"]', '["salir","saldr-","saldré"],["poner","pondr-","pondré"],["venir","vendr-","vendré"]',
    "a2-u7 future stems: poner → pondr-")
rep('"Irregulars that follow the same model|poder → pude, poner → puse, venir → vine, querer → quise, decir → dije, dar → di: a new stem, endings with no tilde."] }],',
    '"Irregulars that follow the same model|poder → pude, poner → puse, venir → vine, querer → quise, decir → dije, dar → di: a new stem, endings with no tilde.", "hay → hubo|there was / there were, for one event: Ayer hubo un accidente. (For a description: había mucha gente — Unit 2.)"] }],',
    "a2-u1 key irregulars: hay → hubo")

# ---------- 2. merge: blocks inserted at a position (gat) and extra vocabulary lists (vx) ----------
rep('    if (sup.g && sup.g.length) u.g = u.g.concat(sup.g);\n  }));',
    '    if (sup.gat && sup.gat.length) { const g = u.g.slice(); sup.gat.slice().sort((a, b) => b.at - a.at).forEach((x) => g.splice(Math.min(x.at, g.length), 0, x.b)); u.g = g; } // v340: a block placed before / between the base blocks\n'
    '    if (sup.g && sup.g.length) u.g = u.g.concat(sup.g);\n'
    '    if (sup.vx && sup.vx.length) u.v = u.v.concat(sup.vx); // v340: more vocabulary lists\n  }));',
    "merge: gat + vx")

# ---------- 3. LXS (the fuller lesson material, JSON) ----------
LX = s.find("const LXS = ") + len("const LXS = ")
LXS, lx_end = dec.raw_decode(s, LX)
def unit(lv, title):
    u = next((x for x in LXS[lv] if x.get("t") == title), None); assert u, title; return u
def add_items(u, key, items):
    L = u.setdefault(key, []); have = {x[0] for x in L}; n = 0
    for x in items:
        if x[0] not in have: L.append(x); n += 1
    if n: done.append(f"{u['t']}: +{n} {key}")
def replace_item(u, key, old_q, new):
    L = u.get(key, [])
    for i, x in enumerate(L):
        if x[0] == old_q: L[i] = new; done.append(f"{u['t']}: replaced «{old_q}»"); return
def add_block(u, b, at=None):
    if at is None:
        G = u.setdefault("g", [])
        if not any(x["t"] == b["t"] for x in G): G.append(b); done.append(f"{u['t']}: + block «{b['t']}»")
    else:
        G = u.setdefault("gat", [])
        if not any(x["b"]["t"] == b["t"] for x in G): G.append({"at": at, "b": b}); done.append(f"{u['t']}: + block «{b['t']}» at {at}")
def add_vocab(u, v):
    V = u.setdefault("vx", [])
    if not any(x["t"] == v["t"] for x in V): V.append(v); done.append(f"{u['t']}: + vocabulary «{v['t']}»")

# --- A1 unit 1: no verb forms before they are taught (a pronunciation unit) ---
u = unit("a1", "Sonidos y alfabeto")
TRU1 = ["Spain, Mexico and Panama.", "España, México y Panamá.|España, Méjico y Panamá.", "ñ in España; México has a tilde and an x said like j (Méjico is also accepted in Spain); Panamá has a tilde on the last a."]
replace_item(u, "tr", "Do you speak Spanish? — Yes.", TRU1); replace_item(u, "tr", "Spain and Mexico", TRU1); replace_item(u, "tr", "Spain, Mexico and Panama are big countries.", TRU1)
LET = "Write the Spanish name of the letter."
add_items(u, "x", [["H → ___", "hache", "H is called hache, and it is silent: hola, hotel.", LET], ["J → ___", "jota", "J is called jota; it sounds like a throaty h: jamón.", LET],
    ["Q → ___", "cu", "Q is called cu; it is always followed by u: queso, quince.", LET], ["Z → ___", "zeta", "Z is called zeta: «th» in Spain, «s» in Latin America.", LET]])
replace_item(u, "fix", "Me gusta el keso.", ["El keso y el vino.", "El queso y el vino.", "The k sound before e is written qu: queso."])

# --- A1 unit 2: subject pronouns, then the three verbs, then what each form means ---
u = unit("a1", "Saludos y presentaciones")
add_block(u, {"t": "Who's who: subject pronouns (yo, tú, él…)",
    "r": "Before you conjugate a verb you need the people. These are the subject pronouns (pronombres personales sujeto): the person who does the action.",
    "h": ["Spanish", "English", "Use it for"],
    "rows": [["yo", "I", "yourself"], ["tú", "you", "one person you know well: a friend, a child, someone your age"],
             ["usted (Ud.)", "you", "one person, politely: a stranger, an older person, a client"], ["él · ella", "he · she", "another person"],
             ["nosotros · nosotras", "we", "a group you are in (nosotras: only women)"],
             ["vosotros · vosotras", "you (plural)", "a group you know well — only in Spain"],
             ["ustedes (Uds.)", "you (plural)", "any group in Latin America; a polite group in Spain"], ["ellos · ellas", "they", "other people (ellas: only women)"]],
    "n": ["usted and ustedes|both mean “you”, but the verb takes the él / ellos form: usted es (you are), ustedes son (you all are).",
          "Leave them out|the verb ending already shows the person, so Spanish usually drops the pronoun: Soy Ana (I'm Ana). Use it for emphasis or contrast: Yo soy de Panamá, ¿y tú?",
          "No “it”|Spanish has no subject pronoun for “it”: Es grande = It's big.",
          "Mixed groups|a group of men and women uses the masculine forms nosotros (we) and ellos (they).",
          "Same words, different meanings|tú (you) and él (he) have a tilde; tu (your) and el (the) don't."]}, at=0)
# v343: the separate «What each form means» table repeated ser · llamarse · tener; the one table now shows the English
# (index.html cjAugment). Remove it from saved LXS and keep its «Ask and answer» note in the base block.
G = u.get("gat", [])
if any(x["b"]["t"] == "What each form means" for x in G):
    u["gat"] = [x for x in G if x["b"]["t"] != "What each form means"]; done.append("a1-u2: removed the duplicate «What each form means» table")
PRON = "Write the subject pronoun."
add_items(u, "x", [
    ["___ soy de Colombia. (I)", "yo|Yo", "soy is the yo form of ser.", PRON],
    ["___ tienen dos hijos. (they — a man and a woman)", "ellos|Ellos", "A mixed group is ellos.", PRON],
    ["¿___ se llama Pedro? (he)", "él|Él", "él (he) has a tilde; el = the.", PRON],
    ["___ somos estudiantes. (we — only women)", "nosotras|Nosotras", "A group of only women: nosotras.", PRON],
    ["Señora, ¿___ es la directora? (you, formal)", "usted|Usted", "Formal “you” = usted, with the él/ella form: usted es.", PRON]])
add_items(u, "mc", [
    ["You're talking to your new teacher (formal). “You” is:", ["usted", "tú", "vosotros"], 0, "usted is the polite “you” for one person; it takes the él/ella form: usted es, usted tiene."],
    ["“We”, when the whole group is women:", ["nosotras", "nosotros", "ellas"], 0, "nosotras: only women, and you are one of them. A mixed group is nosotros."],
    ["___ somos de Panamá.", ["Nosotros", "Ellos", "Yo"], 0, "somos is the nosotros form of ser (we are)."],
    ["___ tienes veinte años, ¿no?", ["Tú", "Usted", "Yo"], 0, "tienes is the tú form. With usted it would be tiene."],
    ["“Me llamo Ana” means:", ["My name is Ana", "Her name is Ana", "I call Ana"], 0, "me llamo = I call myself → my name is. “Her name is Ana” is Se llama Ana."],
    ["A friend asks: «¿Cómo te llamas?» You answer:", ["Me llamo…", "Se llama…", "Te llamas…"], 0, "te llamas asks about you; you answer with the yo form, me llamo."]])
replace_item(u, "tr", "They are English, but they live in Panama.", ["They are English and they are twenty years old.",
    "Son ingleses y tienen veinte años.|Ellos son ingleses y tienen veinte años.|Ellas son inglesas y tienen veinte años.|Son inglesas y tienen veinte años.|Son ingleses y tienen 20 años.",
    "ingleses has no tilde; age goes with tener: tienen veinte años."])

# --- A1 unit 4: muy / mucho / poco ---
u = unit("a1", "Nombres, artículos y adjetivos")
add_block(u, {"t": "muy, mucho, poco",
    "r": "muy goes with adjectives and adverbs; mucho goes with nouns (and agrees with them) or after a verb.",
    "h": ["Word", "Goes with", "Example"],
    "rows": [["muy", "an adjective or adverb", "La casa es muy grande. · Hablas muy bien."],
             ["mucho / mucha / muchos / muchas", "a noun (agrees with it)", "Tengo muchos amigos. · Hay mucha gente."],
             ["mucho", "after a verb (never changes)", "Trabajo mucho."],
             ["poco / poca / pocos / pocas", "a noun: not much, few", "Tengo poco tiempo. · Hay pocas tiendas."],
             ["un poco", "a little", "Hablo un poco de español."]],
    "n": ["Never “muy mucho”|say muchísimo (very much): Te quiero muchísimo.", "muy before an adjective|¿Es caro? — Sí, muy caro (Yes, very expensive), not “mucho caro”."]})
MUY = "Write muy, mucho, mucha, muchos or muchas."
add_items(u, "x", [
    ["Madrid es ___ bonita.", "muy", "Before an adjective: muy.", MUY],
    ["Hay ___ coches en la calle.", "muchos", "Before a masculine plural noun: muchos.", MUY],
    ["Mi hermano estudia ___.", "mucho", "After a verb: mucho, which never changes.", MUY],
    ["Tengo ___ hambre.", "mucha", "hambre is feminine (el hambre, but mucha hambre).", MUY],
    ["Las mesas son ___ caras.", "muy", "Before an adjective: muy, even with a plural noun.", MUY]])

# --- A1 unit 5: connectors + school vocabulary ---
u = unit("a1", "El presente y las preguntas")
add_block(u, {"t": "Joining ideas: y, o, pero, porque",
    "r": "Four small words turn short sentences into real answers.",
    "h": ["Word", "Meaning", "Example"],
    "rows": [["y", "and", "Hablo inglés y español."], ["o", "or", "¿Café o té?"], ["pero", "but", "Vivo en Panamá, pero soy de Chile."],
             ["porque", "because", "Estudio español porque trabajo en México."]],
    "n": ["y becomes e before an “i” sound|Ana e Isabel, padres e hijos (parents and children).", "o becomes u before an “o” sound|siete u ocho (seven or eight).",
          "porque or ¿por qué?|porque (because) answers ¿por qué? (why?): ¿Por qué estudias español? — Porque vivo en Panamá."]})
CON = "Write the connector: y (or e), o (or u), pero or porque."
add_items(u, "x", [
    ["Tengo un hermano ___ una hermana.", "y", "and = y.", CON],
    ["¿Vives en una casa ___ en un apartamento?", "o", "or = o.", CON],
    ["Hablo un poco de español, ___ no mucho.", "pero", "but = pero.", CON],
    ["Estudio español ___ vivo en Panamá.", "porque", "because = porque, one word, no tilde.", CON],
    ["Ana ___ Isabel son amigas.", "e", "y becomes e before the sound i: Ana e Isabel.", CON]])
add_vocab(u, {"t": "En clase y en la escuela", "w": [["la clase", "class; classroom"], ["el aula", "classroom"], ["el profesor / la profesora", "teacher"],
    ["el / la estudiante", "student"], ["el colegio · la escuela", "school"], ["la universidad", "university"], ["el examen", "exam"],
    ["los deberes · la tarea", "homework (Spain · Latin America)"], ["el libro", "book"], ["el cuaderno", "notebook"],
    ["el bolígrafo · el lapicero", "pen (Spain · much of Latin America)"], ["el lápiz", "pencil"], ["la pregunta", "question"], ["la respuesta", "answer"],
    ["aprender", "to learn"], ["estudiar", "to study"], ["enseñar", "to teach"], ["preguntar", "to ask"], ["contestar", "to answer"], ["escribir", "to write"]]})

# --- A1 unit 6: body, appearance and character ---
u = unit("a1", "La familia y las personas")
add_vocab(u, {"t": "El cuerpo, el aspecto y el carácter", "w": [["el cuerpo", "body"], ["la cabeza", "head"], ["el pelo", "hair"], ["los ojos", "eyes"],
    ["la cara", "face"], ["la boca", "mouth"], ["la nariz", "nose"], ["las manos", "hands"], ["alto / alta", "tall"], ["bajo / baja", "short"],
    ["delgado / delgada", "slim"], ["moreno / morena", "dark-haired; dark-skinned"], ["rubio / rubia", "blond(e)"], ["simpático / simpática", "nice, friendly"],
    ["tímido / tímida", "shy"], ["trabajador / trabajadora", "hard-working"], ["contento / contenta", "happy (right now)"], ["triste", "sad"],
    ["cansado / cansada", "tired"], ["nervioso / nerviosa", "nervous"]]})

# --- A1 unit 9: demonstratives este / ese ---
u = unit("a1", "Comida y compras")
add_block(u, {"t": "Demonstratives: este, ese (this, that)",
    "r": "Point at things in a shop or a market: este = this (near me), ese = that (near you).",
    "h": ["", "this (near me)", "that (near you)"],
    "rows": [["masc. sing.", "este", "ese"], ["fem. sing.", "esta", "esa"], ["masc. plural", "estos", "esos"], ["fem. plural", "estas", "esas"],
             ["a thing you don't name", "esto", "eso"]],
    "n": ["They match the noun|este pan, esta manzana, estos tomates, estas naranjas (this bread, this apple, these tomatoes, these oranges).",
          "Without the noun|Quiero este (I want this one). ¿Y esa? (And that one?) — no tilde needed.", "esto and eso|for something you don't name: ¿Qué es esto? (What's this?) Eso es todo, gracias (That's all, thanks).",
          "aquel (that one over there)|you'll meet aquel and aquella in A2 Unit 4."]})
DEM = "Write the demonstrative (this, that, these, those)."
add_items(u, "x", [
    ["¿Cuánto cuesta ___ camisa? (this)", "esta", "camisa is feminine singular: esta.", DEM],
    ["Quiero ___ tomates, por favor. (these)", "estos", "tomates is masculine plural: estos.", DEM],
    ["¿Me da ___ naranjas? (those, near you)", "esas", "Near the person you speak to: ese/esa; naranjas is feminine plural: esas.", DEM],
    ["¿Qué es ___? (this — something you don't name)", "esto", "A thing you don't name: esto (never “este” here).", DEM],
    ["___ es todo, gracias. (that)", "Eso|eso", "Eso es todo = That's all.", DEM]])
add_items(u, "mc", [["Pointing at a cake near the shop assistant: «Quiero ___ tarta.»", ["esa", "esta", "esto"], 0,
    "Near the person you speak to = ese/esa; tarta is feminine: esa tarta. Esto never goes before a noun."]])

# --- A1 unit 10: what comes next (recognise, don't produce) ---
u = unit("a1", "Tiempo libre y planes")
add_block(u, {"t": "Looking ahead: today's past and right now",
    "r": "At A1 you mostly need the present. You may meet these forms in reading and listening: recognise them for now — they are taught in full in A2.",
    "h": ["You may see", "It means", "Taught in"],
    "rows": [["Hoy he trabajado mucho.", "I've worked a lot today.", "A2 Unit 3"], ["¿Qué estás haciendo?", "What are you doing (right now)?", "A2 Unit 6"],
             ["Ayer fui al cine.", "Yesterday I went to the cinema.", "A2 Unit 1"]],
    "n": ["Time words are clues|hoy and esta semana go with he trabajado (I've worked), ahora with estoy haciendo (I'm doing), ayer with fui (I went)."]})

# --- A2 unit 2: telling a story in order ---
u = unit("a2", "El pretérito imperfecto")
add_block(u, {"t": "Telling what happened: a story in order (narrar)",
    "r": "Put the events in order with these words; use the indefinido for each event and the imperfecto for the background.",
    "h": ["Word", "Meaning", "Example"],
    "rows": [["Primero", "First", "Primero fuimos al mercado."], ["Luego · Después", "Then · Afterwards", "Luego comimos en un restaurante."],
             ["Más tarde", "Later", "Más tarde llovió mucho."], ["De repente", "Suddenly", "De repente se fue la luz."],
             ["Al final · Por fin", "In the end · At last", "Al final volvimos a casa muy cansados."], ["Mientras", "While (background)", "Mientras cenábamos, sonó el teléfono."]],
    "n": ["Background or event?|Hacía sol y estábamos en la playa (background: imperfecto). De repente empezó a llover (event: indefinido).",
          "después de + infinitive|Después de comer, dormimos la siesta (After eating, we had a nap) — the verb stays in the infinitive, as with English “after eating”."]})
NAR = "Write the verb in the indefinido or the imperfecto."
add_items(u, "x", [
    ["Primero ___ al mercado. (ir, nosotros)", "fuimos", "One event in the story: indefinido.", NAR],
    ["Mientras ___ (cenar, nosotros), sonó el teléfono.", "cenábamos", "mientras = background in progress: imperfecto.", NAR],
    ["___ mucho calor y estábamos en la playa. (hacer)", "Hacía|hacía", "Weather as background: imperfecto.", NAR],
    ["De repente ___ a llover. (empezar)", "empezó", "de repente introduces an event: indefinido.", NAR],
    ["Al final ___ a casa muy cansados. (volver, nosotros)", "volvimos", "The last event: indefinido.", NAR]])

# --- A2 unit 6: asking politely ---
u = unit("a2", "Viajes y transporte")
add_block(u, {"t": "Asking for things, favours and permission (¿Puedo…? ¿Me puede…?)",
    "r": "Use poder in the present to ask, and add por favor. ¿Podría…? is even more polite — learn it as a phrase for now (the conditional comes in B1).",
    "h": ["When you want to…", "Pattern", "Example"],
    "rows": [["ask permission", "¿Puedo + infinitive?", "¿Puedo abrir la ventana?"], ["ask a favour (tú)", "¿Me puedes + infinitive?", "¿Me puedes ayudar con la maleta?"],
             ["ask a favour (usted)", "¿Me puede + infinitive?", "¿Me puede decir dónde está la estación?"], ["ask very politely", "¿Podría + infinitive?", "¿Podría repetir, por favor?"],
             ["ask for something", "Quería… · ¿Me da…?", "Quería un billete para Madrid. · ¿Me da una botella de agua?"],
             ["say yes / no", "Claro. · Sí, por supuesto. · Lo siento, no se puede.", "—¿Puedo pasar? —Claro, adelante."]],
    "n": ["Quería|the imperfecto of querer softens a request: Quería una habitación doble.", "“Ticket” by country|billete in Spain, boleto in much of Latin America."]})
REQ = "Complete the polite request."
add_items(u, "x", [
    ["¿___ abrir la ventana? Hace calor. (I — permission)", "Puedo|puedo", "Permission: ¿Puedo + infinitive?", REQ],
    ["¿Me ___ ayudar con la maleta? (tú)", "puedes", "A favour from a friend: ¿Me puedes…?", REQ],
    ["¿Me ___ decir dónde está la estación, señora? (usted)", "puede", "A favour from a stranger: ¿Me puede…?", REQ]])
add_items(u, "mc", [
    ["At a ticket office, the most polite way to ask:", ["Quería un billete, por favor.", "Dame un billete.", "Quiero billete."], 0,
     "Quería (imperfecto of querer) + por favor sounds polite; “Dame” is abrupt with a stranger."],
    ["You didn't understand the guide. You say:", ["¿Podría repetir, por favor?", "¡Repite!", "¿Repites?"], 0,
     "¿Podría + infinitive? is the most polite way to ask a stranger."]])

# --- B1 unit 1: phase periphrases ---
u = unit("b1", "Narrar en pasado")
add_block(u, {"t": "Perífrasis: empezar a, volver a, dejar de, acabar de, seguir + gerundio",
    "r": "A verb + infinitive (or gerund) says when an action starts, stops, repeats or continues.",
    "h": ["Perífrasis", "Meaning", "Example"],
    "rows": [["empezar a + infinitive", "start to", "Empecé a estudiar español en 2023."], ["volver a + infinitive", "do again", "Volvió a llamar a las diez."],
             ["dejar de + infinitive", "stop doing", "Dejé de fumar hace dos años."], ["acabar de + infinitive", "have just done", "Acabo de llegar a casa."],
             ["seguir + gerund", "still be doing", "Sigue viviendo en Colón."], ["llevar + time + gerund", "have been doing (for)", "Llevo tres años trabajando aquí."]],
    "n": ["Only the first verb is conjugated|Empezamos a comer (We started eating). Empezaron a comer (They started eating). The second verb stays as it is.",
          "acabar de|present = just now: Acabo de comer (I've just eaten); imperfecto = had just: Acababa de salir cuando llamaste.",
          "seguir takes a gerund|Sigo trabajando (I'm still working / I keep working) — never “seguir a trabajar”."]})
PER = "Write the perífrasis in the tense shown."
add_items(u, "x", [
    ["No fumo desde 2024: ___ fumar ese año. (dejar de, yo, indefinido)", "dejé de", "dejar de = stop doing; yo, indefinido: dejé de.", PER],
    ["¡Hola! ___ llegar ahora mismo. (acabar de, yo, presente)", "Acabo de|acabo de", "acabar de in the present = have just done.", PER],
    ["No me entendió, así que ___ explicárselo. (volver a, yo, indefinido)", "volví a", "volver a = do again.", PER],
    ["A los cinco años ___ leer. (empezar a, ella, indefinido)", "empezó a", "empezar a = start to.", PER],
    ["Mi abuelo ___ trabajando en el campo. (seguir, presente)", "sigue", "seguir + gerund = still doing; seguir is e → i: sigue.", PER],
    ["___ tres años viviendo en Panamá. (llevar, yo, presente)", "Llevo|llevo", "llevar + time + gerund = have been doing for.", PER]])

# --- B1 unit 2: wishes and feelings ---
u = unit("b1", "El presente de subjuntivo")
add_block(u, {"t": "Wishes and feelings: ojalá, espero que, me alegra que",
    "r": "A wish or a feeling about someone else's action takes the present subjunctive.",
    "h": ["Structure", "Meaning", "Example"],
    "rows": [["Ojalá (que) + subjunctive", "I hope / if only", "Ojalá haga sol mañana."], ["Espero que + subjunctive", "I hope that", "Espero que te guste el regalo."],
             ["Quiero que + subjunctive", "I want (someone) to", "Quiero que vengas a mi cumpleaños."], ["Me alegra que + subjunctive", "I'm glad that", "Me alegra que estés mejor."],
             ["¡Que + subjunctive!", "wishing someone something", "¡Que tengas un buen día! · ¡Que te mejores!"]],
    "n": ["Same person|Espero llegar a tiempo (I hope I arrive on time): infinitive. Another person: Espero que llegues a tiempo.",
          "ojalá always takes the subjunctive|Ojalá venga (I hope she comes) — never “ojalá viene”. The word comes from Arabic “if God wills”: a wish, not a fact."]})
WIS = "Write the verb in the present subjunctive."
add_items(u, "x", [
    ["Ojalá ___ sol el sábado. (hacer)", "haga", "ojalá + subjunctive: haga.", WIS],
    ["Espero que te ___ el regalo. (gustar)", "guste", "espero que + another person: subjunctive.", WIS],
    ["Me alegra que ___ mejor. (estar, tú)", "estés", "A feeling about someone else: subjunctive, estés with a tilde.", WIS],
    ["¡Que ___ un buen viaje! (tener, tú)", "tengas", "¡Que + subjunctive! wishes something: tengas.", WIS],
    ["Quiero que ___ a mi fiesta. (venir, ustedes)", "vengan", "quiero que + another person: vengan.", WIS]])

# --- B1 unit 5: no B2 form in the practice ---
u = unit("b1", "El condicional")
replace_item(u, "tr", "I'd like you to give me my money back. (usted)", ["Could you give me my money back, please? (usted)",
    "¿Podría devolverme el dinero, por favor?|¿Me podría devolver el dinero, por favor?|¿Podría devolverme el dinero?|¿Me podría devolver el dinero?",
    "Polite request with the conditional: ¿podría + infinitive? The pronoun goes on the end (devolverme) or before podría (me podría devolver)."])

# --- B2 unit 6: weighing a proposal ---
u = unit("b2", "Perífrasis y argumentación")
add_block(u, {"t": "Valorar una propuesta: ventajas e inconvenientes",
    "r": "Para valorar una propuesta, presenta los pros y los contras y termina con tu postura.",
    "h": ["Para…", "Expresiones", "Ejemplo"],
    "rows": [["presentar ventajas", "Lo bueno de … es que · Una ventaja es que · Tiene la ventaja de que", "Lo bueno del teletrabajo es que ahorras tiempo."],
             ["presentar inconvenientes", "Lo malo es que · El inconveniente es que · Tiene el problema de que", "El inconveniente es que te sientes más aislado."],
             ["sopesar", "Por un lado… por otro (lado)… · Si bien… · Ahora bien,", "Por un lado es más barato; por otro, es más lento."],
             ["valorar", "Me parece una propuesta acertada / poco realista · Habría que tener en cuenta que", "Habría que tener en cuenta que no todos tienen internet."],
             ["concluir", "En definitiva · A mi juicio · Teniendo todo esto en cuenta", "En definitiva, creo que las ventajas pesan más."]],
    "n": ["Lo + adjetivo + es que|Lo mejor es que…, Lo peor es que…, Lo curioso es que… sirven para destacar un aspecto.", "si bien equivale a aunque, en registro formal|Si bien la idea es buena, es cara."]})
VAL = "Completa con una expresión para valorar."
add_items(u, "x", [
    ["___ del transporte público es que contamina menos. (lo positivo)", "Lo bueno|lo bueno|Lo mejor|lo mejor|Lo positivo|lo positivo", "Lo + adjetivo + de… es que presenta una ventaja.", VAL],
    ["Por un lado es más barato; por ___, tarda más.", "otro|otro lado", "Por un lado… por otro (lado)…", VAL],
    ["___ la propuesta es interesante, resulta muy cara. (aunque, formal)", "Si bien|si bien", "Si bien = aunque, en registro formal.", VAL],
    ["El ___ es que no todos tienen acceso a internet. (desventaja)", "inconveniente|problema", "El inconveniente / el problema es que…", VAL],
    ["En ___, creo que las ventajas pesan más. (para concluir)", "definitiva|resumen|conclusión", "En definitiva / en resumen / en conclusión cierra la valoración.", VAL]])

# --- C1 unit 2: summarising and reformulating ---
u = unit("c1", "Conectores y cohesión")
add_block(u, {"t": "Resumir y reformular",
    "r": "Para resumir un texto, presenta el tema, la tesis y la conclusión con tus propias palabras; para reformular, di lo mismo de otra manera.",
    "h": ["Para…", "Expresiones", "Ejemplo"],
    "rows": [["presentar el tema", "El texto trata de · El autor aborda · El artículo plantea", "El artículo plantea los efectos del turismo masivo."],
             ["recoger la tesis", "Según el autor, · El autor sostiene / defiende que", "El autor sostiene que el turismo debe regularse."],
             ["reformular", "Es decir, · O sea, · Dicho de otro modo, · En otras palabras,", "Los alquileres suben; dicho de otro modo, vivir en el centro es más caro."],
             ["resumir", "En resumen, · En síntesis, · En pocas palabras,", "En síntesis, propone limitar los pisos turísticos."],
             ["matizar", "Eso sí, · Ahora bien, · No obstante,", "Ahora bien, reconoce que el turismo crea empleo."]],
    "n": ["Verbos introductores|sostener, defender, afirmar, señalar, plantear, reconocer: varía el verbo en lugar de repetir “dice”.",
          "Resumir no es copiar|cambia las palabras y la estructura; conserva solo las ideas principales."]})
RES = "Completa con una expresión para resumir o reformular."
add_items(u, "x", [
    ["El autor ___ que el turismo debe regularse. (defiende la idea)", "sostiene|defiende|afirma", "Verbo introductor de la tesis: sostiene, defiende, afirma.", RES],
    ["Los alquileres suben; ___, vivir en el centro es cada vez más difícil. (en otras palabras)", "es decir|o sea|dicho de otro modo|en otras palabras", "Reformulación: es decir, o sea, dicho de otro modo.", RES],
    ["En ___, el texto propone limitar los pisos turísticos. (para resumir)", "resumen|síntesis|pocas palabras|definitiva", "En resumen / en síntesis introduce el resumen.", RES],
    ["El artículo ___ de los efectos del turismo masivo. (tema)", "trata", "El texto trata de… presenta el tema.", RES],
    ["___ bien, reconoce que el turismo crea empleo. (matizar)", "Ahora|ahora", "Ahora bien introduce un matiz.", RES]])

s = s[:LX] + json.dumps(LXS, ensure_ascii=False, separators=(",", ":")) + s[lx_end:]
open(P, "w", encoding="utf-8").write(s)
print("\n".join(done) if done else "nothing to do (already applied)")
