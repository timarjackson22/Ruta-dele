"""v323 item-writer review: Mastery questions that sit in a set whose instruction does not fit them get their own
instruction (4th field of the item: [question, answer, why, instruction]). Re-runnable: an item that already has the
instruction is left alone. Usage: python3 tools/content/fix_items.py index.html"""
import json, re, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
Q = "Add the question word (dónde, cuándo, cuánto…)."
QES = "Escribe el interrogativo que falta."
PREP = "Add the missing preposition."
TIME = "Write the time in words, starting with «Son las…» or «Es la…»."
REL = "Add the relative pronoun (que, quien, donde, lo que, cuyo…)."
REP = "Add the question word of the reported question (qué, dónde, cuándo…)."
FIX = {
    # A1 — sets: «Complete with hay, está or están», «Complete with gusta / gustan…», «Write these in Spanish words»
    "Perdone, ¿___ está la parada de autobús?": Q,
    "¿Puedo pagar ___ tarjeta?": PREP,
    "Hoy es lunes; mañana es ___.": "Write the day of the week.",
    "El mes después de marzo es ___.": "Write the month.",
    # A2 — set: «Complete with estar + gerund, por or para»
    "¿___ sale el tren? A las nueve.": Q,
    "No sé ___ está el andén 3.": Q,
    "¿___ cuesta el billete?": Q,
    "Quiero un billete de ida y ___.": "Complete the travel phrase (return ticket).",
    "Prefiero ir ___ tren porque es más rápido.": PREP,
    "El vuelo sale ___ las diez y media.": PREP,
    "Voy ___ aeropuerto en taxi.": "Add the preposition (joined to the article if needed).",
    # B1 — set: «Write the command»
    "¿Las llaves? No ___ pierdas.": "Add the object pronoun (lo, la, los, las).",
    # B2 — sets in Spanish
    "¿___ te lo ha contado?": QES,
    "___ llueva, el partido se jugará.": "Escribe el conector que falta.",
    "Le pregunté si quería venir y me dijo que ___.": "Escribe «si» o «sí» según el sentido.",
    "Solo piensa en ___ mismo.": "Escribe el pronombre que falta (con tilde si la lleva).",
    "___ estaba cansado, terminó el informe.": "Escribe el conector que falta.",
    "___ no ha terminado la reunión.": "Escribe el adverbio que falta.",
    "No quiero café, ___ té.": "Escribe el conector que falta.",
    "___ te das prisa, perderás el tren.": "Escribe el conector que falta.",
    "Negó ___ lo hubiera hecho.": "Escribe la palabra que falta.",
    # A1 unit 1 — «Stressed syllable of «x»: ___»
    "Stressed syllable of «café»: ___": "Type the stressed syllable (e.g. casa → ca).",
    "Stressed syllable of «comer»: ___": "Type the stressed syllable (e.g. casa → ca).",
    "Stressed syllable of «hablan»: ___": "Type the stressed syllable (e.g. casa → ca).",
    "Stressed syllable of «mesa»: ___": "Type the stressed syllable (e.g. casa → ca).",
    "Stressed syllable of «música»: ___": "Type the stressed syllable (e.g. casa → ca).",
    "Stressed syllable of «universidad»: ___": "Type the stressed syllable (e.g. casa → ca).",
    # B1 review set (units 7–12) «Report the sentence or add the relative»: say which of the two each blank wants
    "Es la ciudad ___ nací.": REL, "El chico ___ vive aquí es mi primo.": REL, "No entiendo ___ dices.": REL, "La persona con ___ hablé.": REL,
    "Este es el restaurante ___ comimos el sábado.": REL, "Los amigos con ___ viajé a Bocas son de Colombia.": REL, "___ más me preocupa es el cambio climático.": REL,
    "Ese es el vecino ___ perro ladra toda la noche.": REL,
    "Me preguntó ___ hora era.": REP, "Le pregunté ___ vivía, y me dijo que en Colón.": REP, "Dijo ___ llegaría tarde.": "Add the word that introduces what she said (reported speech).",
    # A1 unit 3 — times and the date: say the form of the answer
    "3:30": TIME, "1:15": TIME, "8:45": TIME, "25/12 (date)": "Write the date in words (el … de …).",
    # A1 unit 4
    "Plural of: el lápiz azul": "Write it in the plural: article, noun and adjective.",
    # C1 / C2
    "Llegó ___ ser ministra.": "Escribe la preposición.",
    "La escuela antigua pasó ___ ser una biblioteca.": "Escribe la preposición.",
    "Desempeña el ___ de directora.": "Escribe la palabra precisa.",
}
dec = json.JSONDecoder()
n = 0
for q, ins in FIX.items():
    key = json.dumps(q, ensure_ascii=False)
    pos = 0
    while True:
        i = s.find("[" + key, pos)
        if i < 0: break
        try:
            arr, end = dec.raw_decode(s, i)
        except Exception:
            pos = i + 1; continue
        if isinstance(arr, list) and arr and arr[0] == q and len(arr) >= 2 and all(isinstance(x, str) for x in arr):
            arr = arr + [""] * (3 - len(arr)) if len(arr) < 3 else arr
            if len(arr) < 4 or arr[3] != ins:
                arr = arr[:3] + [ins] + arr[4:]
                new = json.dumps(arr, ensure_ascii=False)
                s = s[:i] + new + s[end:]; n += 1; end = i + len(new)
        pos = end
open(P, "w", encoding="utf-8").write(s)
print("item instructions set:", n)
