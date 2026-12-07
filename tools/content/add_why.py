"""v365 — a «Why» column on the course tables whose rows each have a reason (textbook standard §2).
Re-runnable: finds each table by title (and its first header), adds the column once. Run AFTER any content script
that rebuilds these blocks (add_*.py, fix_coverage.py), like fix_notes.py / fix_rules.py."""
import json, os, sys
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html")
W = {
("Plurals and spelling changes", "Singular ends in"): [
 "A vowel takes a plain s: casas is easy to say.",
 "Two consonants together (papels) are hard to say in Spanish, so a vowel e is added between them.",
 "Spanish doesn't write z before e (except in a few borrowed words), so the same sound is written c: luces, not luzes.",
 "The plural gains a syllable, so the stress is now on the next-to-last syllable — where a word ending in -s is stressed anyway. The tilde is no longer needed.",
 "The plural gains a syllable, so the stress is now three from the end: words stressed there always take a tilde.",
 "These words already end in an unstressed -s, so they can't take another: the article shows the number (el lunes, los lunes)."],
("Irregular comparatives", "Adjective / adverb"): [
 "Inherited from Latin melior (better), not built with más — English does the same: good → better, never “gooder”.",
 "From Latin peior (worse), like English bad → worse.",
 "From Latin maior (bigger, older). For size, Spanish now says más grande; mayor is kept for age and for “main” (la calle mayor).",
 "From Latin minor (smaller, younger). For size, say más pequeño; menor is kept for age (menor de edad, a minor).",
 "más is the comparative of mucho itself: more of something.",
 "menos is the comparative of poco: less of something."],
("Spelling changes", "Ending"): [
 "c before e would sound like s or th (busce), so qu keeps the k sound: busque.",
 "g before e would sound like the throaty h (llege), so a silent u is added: llegue.",
 "Spanish writes c, not z, before e; the sound doesn't change: empiece.",
 "g before a or o would sound hard (escoga), so j keeps the throaty sound: escoja.",
 "The silent u is only needed before e or i; before a it would be heard, so it goes: siga."],
("More irregular and stem-changing tú commands", "Verb"): [
 "Very common commands wear down in fast speech: tiene lost its ending and became ten.",
 "The same wearing down: viene → ven.",
 "sale → sal; the short form is the old Latin command (sali).",
 "Shortened from the old form; it takes a tilde to tell it apart from se (oneself).",
 "Regular: the positive tú command is the él/ella present, so the stem change stays.",
 "Regular: él calienta → calienta. The change happens because the stem is stressed.",
 "Regular: él pide → pide. -ir verbs change e → i when the stem is stressed.",
 "Regular: él duerme → duerme. The stem is stressed, so o → ue."],
("No stem changes", "Infinitive"): [
 "Stem changes only happen when the stem is stressed. In the imperfecto the stress is always on the ending (ju-GA-ba), so the stem stays as it is.",
 "re-cor-DA-ba: the stress is on -da-, so the o of the stem doesn't change.",
 "po-DÍ-a: the stress is on the í of the ending.",
 "que-RÍ-a: the stress is on the ending, so no e → ie.",
 "dor-MÍ-a: the stress is on the ending, so no o → ue.",
 "pe-DÍ-a: the stress is on the ending, so no e → i."],
("Irregular future stems", "Verb"): [
 "The e of the infinitive drops out in fast speech (tener-é → tenré); a d slips in to make n + r easy to say: tendré.",
 "The e drops out: poder-é → podré.",
 "The i drops out and a d slips in between l and r: salir-é → saldré.",
 "The e drops out and a d slips in between n and r: pondré.",
 "The i drops out and a d slips in between n and r: vendré.",
 "Very common verbs wear down most: hacer-é shrank to haré.",
 "decir-é shrank to diré, the same wearing down as hacer.",
 "The e drops out, leaving two r's: querré.",
 "The e drops out: saber-é → sabré.",
 "The e drops out: haber-é → habré (habrá: there will be)."],
("Cambios de tiempo", "Directo"): [
 "Lo que era presente para quien habló ya es pasado cuando lo contamos: el presente pasa a imperfecto.",
 "La compra ocurrió antes de que lo dijera: es un pasado anterior a otro pasado, así que pasa a pluscuamperfecto.",
 "Su futuro se ve ahora desde el pasado: el condicional es justamente el futuro visto desde el pasado.",
 "Igual que el indefinido: algo terminado antes del momento en que habló → pluscuamperfecto.",
 "Una orden contada es un deseo sobre otra persona: subjuntivo, en imperfecto porque el verbo introductor está en pasado.",
 "Los dos verbos retroceden: quiero → quería, y el subjuntivo sigue la correlación (vengas → viniera / fuera)."],
("Certeza → suposición: correspondencia de tiempos", "Si lo sabes"): [
 "El futuro sirve para suponer porque lo supuesto, como el futuro, todavía no está comprobado.",
 "El futuro compuesto supone sobre algo terminado que llega hasta ahora, como el perfecto.",
 "El condicional es el «futuro del pasado», así que supone sobre el pasado.",
 "El condicional compuesto supone sobre lo que había pasado antes de otro momento pasado."],
("Otros cambios: tiempo, lugar, personas y verbos", "Directo"): [
 "«Hoy» era el día de quien habló; al contarlo otro día, ya es «aquel día».",
 "Su «mañana» ya pasó o no es el nuestro: se cuenta desde aquel día.",
 "Su «ayer» es el día anterior a aquel en que habló.",
 "La semana que venía después de que hablara.",
 "La semana anterior a aquella en que habló.",
 "Su «ahora» es un momento del pasado para nosotros.",
 "«Aquí» y «este» señalan el lugar del hablante; quien lo cuenta suele estar en otro sitio.",
 "venir y traer apuntan hacia el hablante; si ya no estamos allí, la dirección se cuenta con ir y llevar.",
 "Quien cuenta no es quien habló: «yo» pasa a ser «él» o «ella»."],
("Contractions: al and del", "Without contraction"): [
 "de + el join because the two e sounds run together in speech (de el → del).",
 "a + el join the same way: the two vowels merge (a el → al).",
 "la doesn't contract: only the masculine el became a short ending.",
 "Plurals never contract: de los, a las stay separate in speech and writing."],
("Spelling changes in commands", "Verb"): [
 "The command uses the subjunctive ending -e; g before e would change the sound, so u is added.",
 "Same as apagar: gu keeps the hard g before e.",
 "c before e would sound like s or th, so qu keeps the k sound.",
 "z is written c before e; the stem also changes e → ie because it is stressed.",
 "g before a would be hard, so j keeps the throaty sound; the stem changes e → i."],
("One sound, two spellings", "Sound"): [
 "In Latin, c was always k; Spanish c softened before e and i, so qu took over the k sound there.",
 "g also softened before e and i, so a silent u is written to keep it hard: guerra.",
 "Spanish keeps z for a, o, u and writes c before e, i for the same sound.",
 "g before e, i already has the throaty sound; a few words keep j there for historical reasons (jefe, jirafa)."],
}
NEW = {
("Irregular participles", "Infinitive"): (["Infinitive", "Participle", "Why"], [
 ["hacer", "hecho", "From Latin factum: the ct became ch, as in noche (noctem) and leche (lactem)."],
 ["decir", "dicho", "From Latin dictum: ct → ch again."],
 ["escribir", "escrito", "From Latin scriptum: the pt became t."],
 ["ver", "visto", "From Latin visum (spoken Latin vistum)."],
 ["poner", "puesto", "From Latin positum; the stressed o became ue, as in puedo."],
 ["volver", "vuelto", "From Latin volutum, shortened; stressed o → ue. Devolver → devuelto, resolver → resuelto."],
 ["abrir", "abierto", "From Latin apertum; stressed e → ie, as in cierro. Cubrir → cubierto, descubrir → descubierto."],
 ["romper", "roto", "From Latin ruptum: the pt became t."],
 ["morir", "muerto", "From Latin mortuum; stressed o → ue."],
 ["satisfacer, deshacer", "satisfecho, deshecho", "Built on hacer, so they keep hecho."]]),
}
ES = {"Cambios de tiempo", "Certeza → suposición: correspondencia de tiempos", "Otros cambios: tiempo, lugar, personas y verbos"}
WH = lambda t: "Por qué" if t in ES else "Why"
s = open(p, encoding="utf-8").read(); n = 0
for (t, h0), why in W.items():
    k = '{"t":' + json.dumps(t, ensure_ascii=False) + ','; i = s.find(k); done = False
    while i >= 0:
        o, e = json.JSONDecoder().raw_decode(s[i:])
        if o.get("h") and o["h"][0] == h0:
            if o["h"][-1] in ("Why", "Por qué"): done = True
            else:
                assert len(o["rows"]) == len(why), (t, len(o["rows"]), len(why))
                o["h"] = o["h"] + [WH(t)]; o["rows"] = [r + [w] for r, w in zip(o["rows"], why)]
                new = json.dumps(o, ensure_ascii=False, separators=(",", ":")); s = s[:i] + new + s[i + e:]; e = len(new); n += 1; done = True
        i = s.find(k, i + e)
    if not done and k in s: print("not found:", t)
def base(t, h0, fn):  # base COURSE syntax: { t: "…", r: "…", h: [...], rows: [[...]] }
    global s, n
    i = s.find('t: ' + json.dumps(t, ensure_ascii=False) + ','); 
    if i < 0: return False
    hi = s.find("h: ", i); ri = s.find("rows: ", i); nx = s.find("{ t:", i + 5)
    if hi < 0 or ri < 0 or (0 <= nx < ri): return False
    h, he = json.JSONDecoder().raw_decode(s[hi + 3:]); rows, re_ = json.JSONDecoder().raw_decode(s[ri + 6:])
    if h[0] != h0: return False
    H, R = fn(h, rows)
    if H is None: return True
    enc = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    s = s[:ri + 6] + enc(R) + s[ri + 6 + re_:]; s = s[:hi + 3] + json.dumps(H, ensure_ascii=False) + s[hi + 3 + he:]; n += 1; return True
for (t, h0), why in W.items():
    if ("{\"t\":" + json.dumps(t, ensure_ascii=False)) in s: continue
    def ap(h, rows, why=why):
        if h[-1] in ("Why", "Por qué"): return None, None
        assert len(rows) == len(why), t
        return h + [WH(t)], [r + [w] for r, w in zip(rows, why)]
    if not base(t, h0, ap): print("not found (base):", t)
for (t, h0), (H, R) in NEW.items():
    if not base(t, h0, lambda h, rows: (None, None) if h == H else (H, R)): print("not found:", t)
open(p, "w", encoding="utf-8").write(s); print("why columns", n)
