"""v363 — A1 rule boxes with the reason behind the rule (textbook standard). Re-runnable: {old rule: new rule}."""
import json, os, sys
R = {
"Both mean “to be”, but they are not interchangeable.": "Both mean “to be”, but they come from two Latin verbs: ser from esse (to be, what something is) and estar from stare (to stand, where or how it is). That's still the difference: ser for identity, origin and character; estar for place and for states that can change.",
"The stem vowel changes in every form except nosotros and vosotros.": "The stem vowel changes only when it is stressed — e becomes ie, o becomes ue, e becomes i. In nosotros and vosotros the stress falls on the ending (empezamos, dormís), so the stem stays as it is.",
"Remove -ar / -er / -ir and add the endings.": "Take off -ar, -er or -ir and add the ending for the person. The ending says who is doing the action, which is why Spanish can drop yo, tú, él: hablo already means “I speak”.",
"Literally “it pleases me”: the verb agrees with the thing liked.": "Literally “it pleases me”: the thing you like is the subject, so the verb agrees with it — Me gusta el café (coffee pleases me), Me gustan los libros (books please me). The pronoun says who is pleased.",
"The pronoun (me, te, se…) goes before the conjugated verb.": "A reflexive verb is an action you do to yourself: me lavo (I wash myself). The pronoun (me, te, se…) goes before the conjugated verb and matches the person. Many daily-routine verbs are reflexive in Spanish where English drops “myself”: me levanto (I get up).",
"Hay = there is / are. Está = where a specific thing is.": "hay (there is / there are) says that something exists — new information, so it goes with un, una or a number. está says where a thing you already know about is — so it goes with el, la, mi…",
"The possessive agrees with the thing owned, not the owner.": "The possessive agrees with the thing owned, not with the owner, just like any adjective: mis libros (my books), nuestra casa (our house) — even if the owner is one man.",
"Every noun is masculine or feminine. Learn each noun with its article.": "Every noun is masculine or feminine, and the article shows which: el, un for masculine; la, una for feminine. The article also tells you the ending of every adjective, so always learn a noun with its article.",
"Adjectives match the noun in gender and number, and usually go after it.": "Adjectives match the noun in gender and number — un coche rojo, una casa roja, coches rojos — and usually go after it, because in Spanish the noun comes first and the description follows.",
"Add -s after a vowel and -es after a consonant; watch z → c and the tilde.": "Add -s after a vowel and -es after a consonant, so the word stays easy to say (papel → papeles). Spelling may change to keep the sound (lápiz → lápices), and a tilde may appear or disappear because the word gains a syllable.",
"(a + person) + pronoun + gusta / gustan + thing liked.": "(a + person) + pronoun + gusta / gustan + the thing liked. The a + person part is optional and adds emphasis or clarity: A mí me gusta, A Juan le gustan los perros.",
"tener que + infinitive = someone has to (personal); hay que + infinitive = one has to, in general (impersonal, never changes).": "tener que + infinitive says that a particular person has to do something (Tengo que trabajar — I have to work). hay que + infinitive says that it has to be done in general, by anyone, so it never changes (Hay que reciclar — You have to recycle).",
"The easiest way to talk about the future: just conjugate ir.": "The easiest way to talk about the future: conjugate ir (to go) and add a + the infinitive — exactly like English “I'm going to…”: Voy a estudiar (I'm going to study).",
"jugar for games and sports, tocar for instruments, quedar to arrange to meet.": "jugar is for games and sports (to play a game), tocar for instruments (literally “to touch”), and quedar to arrange to meet someone.",
}
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html")
enc = lambda x: json.dumps(x, ensure_ascii=False)
s = open(p, encoding="utf-8").read(); n = 0
for o, w in R.items():
    hit = False
    for pre in ('"r":', 'r: '):
        a, b = pre + enc(o), pre + enc(w)
        if a in s: n += s.count(a); s = s.replace(a, b); hit = True
        elif b in s: hit = True
    if not hit: print("not found:", o[:60])
open(p, "w", encoding="utf-8").write(s); print("rules", n)
