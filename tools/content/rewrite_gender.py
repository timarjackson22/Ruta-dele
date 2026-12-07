"""v362 — textbook rewrite of A1 u4 «Gender»: every pattern with its exceptions AND the reason behind each one
(Latin and Greek origins, shortened words, euphony, hidden nouns). Re-runnable: replaces the block by its old or new title."""
import json, re, sys, os
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html")
NEW = {
 "t": "Gender: the patterns, the exceptions and why",
 "r": "Every Spanish noun is masculine or feminine. For things, gender belongs to the word, not to the thing — a table isn't “female”. It comes from Latin, the ending usually tells you, and most exceptions have a reason you can remember.",
 "h": ["Pattern", "Gender", "Examples", "Why"],
 "rows": [
  ["-o", "masculine", "el libro (book), el vaso (glass), el banco (bank)", "Latin masculine nouns ended in -us, which became -o."],
  ["-a", "feminine", "la casa (house), la mesa (table), la playa (beach)", "Latin feminine nouns ended in -a and kept it."],
  ["-ción, -sión, -dad, -tad, -tud, -umbre", "feminine", "la canción (song), la televisión, la ciudad (city), la libertad (freedom), la juventud (youth), la costumbre (habit)", "They come from Latin feminine nouns for ideas and states."],
  ["-aje, -or", "masculine", "el viaje (trip), el paisaje (landscape), el color, el amor (love), el calor (heat)", "-aje comes from French -age, which is masculine; -or from Latin masculine nouns. Two famous exceptions: la flor (flower) and la labor (work)."],
  ["-ma from Greek", "masculine", "el problema, el tema (topic), el sistema, el idioma (language), el programa, el clima (climate)", "Greek neuter nouns came into Spanish as masculine, because Spanish has no neuter. Latin words in -ma stay feminine: la cama (bed), la forma (shape)."],
  ["-a but masculine", "masculine", "el día (day), el mapa (map), el planeta, el sofá", "Each has its own story: Latin dies (day) was masculine, el mapa comes from mappa mundi, planeta is Greek, sofá is a borrowed word."],
  ["-o but feminine", "feminine", "la mano (hand)", "Latin manus was feminine, and Spanish kept it."],
  ["Shortened words", "same as the full word", "la foto (fotografía), la moto (motocicleta), la radio (radiodifusión), el cine (cinematógrafo), el auto (automóvil)", "A short form keeps the gender of the word it was cut from."],
  ["-e or another consonant", "either: learn it with el / la", "el coche (car), el café, el árbol (tree), el papel (paper) · la noche (night), la leche (milk), la calle (street), la sal (salt)", "Latin had masculine and feminine words with these endings, and each kept its own. Always learn the noun with its article."],
  ["People in -o / -a", "follows the person", "el amigo / la amiga, el niño / la niña (boy / girl)", "For people and many animals, gender follows who they are."],
  ["People in -ista, -nte", "same word: the article shows who", "el / la periodista (journalist), el / la turista, el / la estudiante, el / la cantante (singer)", "-ista comes from Greek and -nte from a verb form (estudiar → estudiante): neither had separate forms."],
  ["Always masculine", "masculine", "days (el lunes), months (enero), numbers (el tres), colours (el rojo), languages (el español), rivers and seas (el Amazonas, el Pacífico)", "The word hidden behind them is masculine: el día, el mes, el número, el color, el idioma, el río, el mar."],
  ["Letters of the alphabet", "feminine", "la a, la eñe, la hache", "The hidden word is la letra (letter)."],
  ["One word, two meanings", "the article changes the meaning", "el capital (money) / la capital (capital city), el cura (priest) / la cura (cure), el orden (tidiness) / la orden (an order)", "Two different words that happen to look the same."]
 ],
 "n": [
  "el agua, el aula, el águila — feminine words with el|Before a stressed a- or ha-, la becomes el so you don't hear two a sounds together (la agua would sound like “laagua”). The word is still feminine: el agua fría (the cold water), las aguas, mucha agua.",
  "Gender is grammar, not meaning|It tells you which article and which adjective ending to use: la mesa blanca (the white table), el libro blanco (the white book).",
  "The best way to learn gender|Always learn a noun with its article — la noche, not just noche — and say it with an adjective: la noche fría (the cold night), el coche nuevo (the new car).",
  "la radio or el radio?|In Spain and much of South America the device is la radio; in Mexico, Central America and the Caribbean people often say el radio.",
  "“Car” changes by country|el carro (Panama and most of Latin America), el coche (Spain), el auto (Argentina, Chile, Uruguay)."
 ]
}
s = open(p, encoding="utf-8").read(); n = 0
for title in ("Gender: clues and exceptions", "Gender: why a noun is masculine or feminine — and why the exceptions make sense", NEW["t"]):
    key = '{"t":' + json.dumps(title, ensure_ascii=False) + ','
    i = s.find(key)
    while i >= 0:
        obj, end = json.JSONDecoder().raw_decode(s[i:])
        s = s[:i] + json.dumps(NEW, ensure_ascii=False, separators=(",", ":")) + s[i + end:]; n += 1
        i = s.find(key, i + 10)
    if n: break
open(p, "w", encoding="utf-8").write(s); print("gender block", n)
