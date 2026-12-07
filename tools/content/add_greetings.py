"""v334: greetings that Latin America and Spain really use, with variations, in-context conversations and exercises
(S24: «expand to include greetings used in latam, e.g. Mucho gusto… give variations… update exercises… examples of the
greetings being used in context… in other chapters too»).

- A1 «Saludos y presentaciones»: the «Saludos y cortesía» word list gains Latin American and Spanish variants (appended, so
  saved progress keeps its indexes); the «Greetings and goodbyes» table gains rows; a new table «Asking how someone is — and
  answering»; more examples; four short conversations (`dd`); new Mastery items (fill-in, multiple choice, translation,
  correct the mistake), each with its own instruction.
- Other A1 units whose topic is things people say to each other get a short conversation in context (`dd`): numbers and
  time, family, house and city, food and shopping (market — the unit already has a restaurant dialogue), free time
  (hobbies — the unit already has weekend plans).
Re-runnable: items already present are left alone; `dd` is replaced. Usage: python3 tools/content/add_greetings.py index.html
"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
dec = json.JSONDecoder()

# ---------- 1. the word list (COURSE literal) ----------
NEW_W = [
    ["Mucho gusto", "Nice to meet you (very common in Latin America; same for men and women)"],
    ["Igualmente", "Likewise / You too"],
    ["El gusto es mío", "The pleasure is mine"],
    ["Buen día", "Good morning (Argentina, Uruguay and much of Latin America)"],
    ["Buenas", "Hi (short for buenos días / buenas tardes; informal)"],
    ["¿Cómo estás?", "How are you? (informal)"],
    ["¿Cómo está?", "How are you? (formal, to usted)"],
    ["¿Cómo te va?", "How's it going? (informal)"],
    ["¿Qué onda?", "What's up? (Mexico and Central America; very informal)"],
    ["¿Qué más?", "How's it going? (Colombia; informal)"],
    ["¿Qué hay?", "What's up? (informal; common in Spain)"],
    ["Bien, ¿y tú?", "Fine, and you?"],
    ["Más o menos", "So-so"],
    ["Todo bien", "All good"],
    ["Bienvenido / Bienvenida", "Welcome (to a man / to a woman)"],
    ["Chao / Chau", "Bye (informal; chau in Argentina and Uruguay)"],
    ["Nos vemos", "See you"],
    ["Hasta mañana", "See you tomorrow"],
    ["Hasta pronto", "See you soon"],
    ["Que te vaya bien", "Have a good day / Take care (to a friend)"],
    ["Que le vaya bien", "Have a good day / Take care (formal, to usted)"],
    ["Cuídate", "Take care (informal)"],
    ["Muchas gracias", "Thank you very much"],
    ["Con permiso", "Excuse me (to get past someone or leave the room)"],
    ["Disculpe", "Excuse me (to get someone's attention; formal)"],
]
a = s.find('{ t: "Saludos y cortesía", w: ')
assert a > 0, "word list not found"
wi = s.find("[", s.find("w: ", a))
W, we = dec.raw_decode(s, wi)
have = {x[0] for x in W}
add = [x for x in NEW_W if x[0] not in have]
if add:
    W = W + add
    s = s[:wi] + json.dumps(W, ensure_ascii=False, separators=(",", ":")) + s[we:]
print("words added:", len(add))

# ---------- 2. lesson content (LXS JSON) ----------
def unit_at(title):
    k = s.find('"t":"' + title + '","intro"')
    assert k > 0, title
    st = s.rfind("{", 0, k)
    u, en = dec.raw_decode(s, st)
    return u, st, en

def put_unit(u, st, en):
    global s
    s = s[:st] + json.dumps(u, ensure_ascii=False, separators=(",", ":")) + s[en:]

def add_items(lst, items):
    seen = {x[0] for x in lst}
    out = lst + [x for x in items if x[0] not in seen]
    return out, len(out) - len(lst)

def dlg(c, lines):
    return {"c": c, "l": lines}

# --- Saludos y presentaciones ---
u, st, en = unit_at("Saludos y presentaciones")
G = u["g"]
gt = next(g for g in G if g["t"] == "Greetings and goodbyes")
# v360 (Tab S9 FE: «this table is clearly mixed up»): one column per kind of content — the Spanish, its English, when you use it
gt["h"] = ["Spanish", "English", "When you use it"]
gt["rows"] = [
    ["Buenos días", "Good morning", "until about noon"],
    ["Buenas tardes", "Good afternoon", "from noon until it gets dark"],
    ["Buenas noches", "Good evening / Good night", "after dark, to say hello or goodbye"],
    ["Mucho gusto — Igualmente", "Nice to meet you — Likewise", "meeting someone; very common in Panama; the same for men and women"],
    ["Hasta mañana / Hasta pronto", "See you tomorrow / See you soon", "saying goodbye"],
    ["Chao", "Bye", "informal; very common in Latin America (chau in Argentina and Uruguay)"],
    ["Buen día", "Good morning", "Argentina, Uruguay and much of Latin America"],
    ["Hasta luego / Nos vemos", "See you later / See you", "saying goodbye"],
    ["Que te vaya bien / Que le vaya bien", "Have a good day / Take care", "to a friend / formal"],
    ["Cuídate / Cuídese", "Take care", "informal / formal"],
    ["Bienvenido / Bienvenida", "Welcome", "agrees with the person you welcome"],
]
n1 = 0
if not any(g["t"] == "Asking how someone is — and answering" for g in G):
    G.append({"t": "Asking how someone is — and answering",
              "r": "Ask, answer, then ask back: ¿y tú? (informal) or ¿y usted? (formal).",
              "h": ["Spanish", "Who says it", "English"],
              "rows": [
                  ["¿Qué tal?", "informal, everywhere", "How are you? / How's it going?"],
                  ["¿Cómo estás? · ¿Cómo está (usted)?", "to tú · to usted", "How are you?"],
                  ["¿Cómo te va? · ¿Cómo le va?", "to tú · to usted", "How's it going?"],
                  ["¿Qué onda?", "very informal: Mexico, Central America", "What's up?"],
                  ["¿Qué más? · ¿Quiubo?", "informal: Colombia (¿quiubo? also Mexico)", "How's it going? / What's up?"],
                  ["¿Qué hay? · ¿Qué pasa?", "informal: Spain", "What's up?"],
                  ["Muy bien, gracias. ¿Y tú? / ¿Y usted?", "answer", "Very well, thanks. And you?"],
                  ["Bien · Todo bien · Más o menos · Regular", "answer", "Fine · All good · So-so · Not great"],
              ],
              "n": ["Ask back|it's polite to return the question: ¿y tú? (and you?), or ¿y usted? to someone you speak to formally.",
                    "¿Qué pasa? depends on where you are|In Spain it's a friendly “what's up?”. In much of Latin America it sounds like “what's wrong?”, so use ¿Qué tal? there instead.",
                    "Buenas on its own|It works as “hi” at any time of day — a shortened buenos días / buenas tardes. It's very common in Panama and the Caribbean."]})
u["e"], n2 = add_items(u["e"], [
    ["Buenas, ¿qué tal? — Todo bien, gracias.", "Hi, how's it going? — All good, thanks."],
    ["Mucho gusto, señor Pérez. — El gusto es mío.", "Nice to meet you, Mr Pérez. — The pleasure is mine."],
    ["¿Qué onda, Diego? — Bien, ¿y tú?", "What's up, Diego? — Fine, and you? (Mexico)"],
    ["Buen día, ¿cómo le va? — Muy bien, gracias. ¿Y a usted?", "Good morning, how's it going? — Very well, thanks. And you?"],
    ["Bienvenida a Panamá, Laura.", "Welcome to Panama, Laura."],
    ["Hasta mañana, profesora. — Que le vaya bien.", "See you tomorrow, teacher. — Have a good day."],
    ["Con permiso, ¿puedo pasar?", "Excuse me, may I come in?"],
    ["Chao, nos vemos el lunes.", "Bye, see you on Monday."],
])
CONV = "Complete the conversation."
u["x"], n3 = add_items(u.get("x", []), [
    ["— Mucho gusto. — ___. (likewise)", "Igualmente", "Igualmente (likewise) answers Mucho gusto or Encantado/a.", CONV],
    ["— ¿Cómo estás? — Muy bien, ¿y ___? (you, informal)", "tú", "Ask back with ¿y tú? (informal) or ¿y usted? (formal); tú has a tilde.", CONV],
    ["— Gracias. — De ___.", "nada", "De nada = You're welcome.", CONV],
    ["— Hasta luego, señora. — Que le ___ bien.", "vaya", "Que le vaya bien (formal) / Que te vaya bien (informal) = Have a good day.", CONV],
])
u["mc"], n4 = add_items(u.get("mc", []), [
    ["Someone says «Mucho gusto». You answer:", ["Igualmente", "De nada", "Hasta luego"], 0, "Igualmente (likewise) answers Mucho gusto or Encantado/a. «De nada» answers «gracias»; «Hasta luego» is a goodbye."],
    ["You walk into a shop at 3 p.m.:", ["Buenos días", "Buenas tardes", "Buenas noches"], 1, "Buenas tardes is used from about midday until it gets dark."],
    ["Greeting a friend in Mexico, very informally:", ["¿Qué onda?", "¿Cómo está usted?", "Buenas noches, señor"], 0, "¿Qué onda? is a very informal «What's up?» in Mexico and Central America; «¿Cómo está usted?» is formal."],
    ["Leaving an office, to the receptionist (formal):", ["Que te vaya bien", "Que le vaya bien", "¿Qué tal?"], 1, "With usted: que le vaya bien. «Que te vaya bien» is for tú, and «¿Qué tal?» is a greeting, not a goodbye."],
    ["You need to get past someone on the bus:", ["Con permiso", "De nada", "Mucho gusto"], 0, "Con permiso asks to get past. «Disculpe» or «Perdón» also work."],
])
u["tr"], n5 = add_items(u.get("tr", []), [
    ["Nice to meet you. — Likewise.", "Mucho gusto. — Igualmente.|Encantado. — Igualmente.|Encantada. — Igualmente.|Mucho gusto. Igualmente.", "Mucho gusto is the same for men and women; encantado/encantada agrees with the speaker."],
    ["Good morning, how are you? (formal)", "Buenos días, ¿cómo está usted?|Buenos días, ¿cómo está?|Buen día, ¿cómo está usted?|Buen día, ¿cómo está?", "usted takes está, with a tilde; cómo has one too."],
    ["See you tomorrow!", "¡Hasta mañana!|Hasta mañana.|¡Nos vemos mañana!|Nos vemos mañana.", "Hasta mañana is the set phrase; nos vemos mañana also works."],
])
u["fix"], n6 = add_items(u.get("fix", []), [
    ["Mucho gusta.", "Mucho gusto.", "The phrase is mucho gusto (gusto = pleasure), the same for men and women."],
    ["Buenos tardes.", "Buenas tardes.", "tarde is feminine: buenas tardes (but buenos días)."],
])
u["dd"] = [
    dlg("A new colleague's first day at an office in Panama City (formal: usted).", [
        ["Sra. Castillo", "Buenos días. Usted es el nuevo ingeniero, ¿verdad?", "Good morning. You're the new engineer, right?"],
        ["Andrés", "Sí, buenos días. Me llamo Andrés Rivas. Mucho gusto.", "Yes, good morning. My name is Andrés Rivas. Nice to meet you."],
        ["Sra. Castillo", "El gusto es mío. Soy Elena Castillo, la directora. Bienvenido.", "The pleasure is mine. I'm Elena Castillo, the director. Welcome."],
        ["Andrés", "Muchas gracias, señora Castillo. ¿Cómo está?", "Thank you very much, Mrs Castillo. How are you?"],
        ["Sra. Castillo", "Muy bien, gracias. ¿Y usted?", "Very well, thanks. And you?"],
        ["Andrés", "Bien, gracias. Un poco nervioso.", "Fine, thanks. A little nervous."],
    ]),
    dlg("Two friends meet at a café in Mexico City (informal: tú).", [
        ["Diego", "¡Qué onda, Sofía! ¿Cómo estás?", "What's up, Sofía! How are you?"],
        ["Sofía", "¡Hola, Diego! Todo bien, ¿y tú?", "Hi, Diego! All good, and you?"],
        ["Diego", "Más o menos. Mucho trabajo.", "So-so. Lots of work."],
        ["Sofía", "Oye, te presento a mi prima Ana.", "Hey, this is my cousin Ana."],
        ["Diego", "Hola, Ana. Mucho gusto.", "Hi, Ana. Nice to meet you."],
        ["Ana", "Igualmente, Diego.", "Likewise, Diego."],
    ]),
    dlg("In a small shop in Panama: coming in and leaving.", [
        ["Dependienta", "Buenas. ¿En qué le puedo ayudar?", "Hi. How can I help you?"],
        ["Cliente", "Buenas tardes. ¿Tiene agua fría?", "Good afternoon. Do you have cold water?"],
        ["Dependienta", "Sí, aquí tiene. Es un dólar.", "Yes, here you are. It's one dollar."],
        ["Cliente", "Muchas gracias. Hasta luego.", "Thank you very much. See you."],
        ["Dependienta", "De nada. Que le vaya bien.", "You're welcome. Have a good day."],
    ]),
    dlg("Two friends say goodbye at night in Madrid (Spain).", [
        ["Pablo", "Bueno, me voy. ¡Hasta mañana!", "Well, I'm off. See you tomorrow!"],
        ["Marta", "¿Ya? Vale. Buenas noches, Pablo.", "Already? OK. Good night, Pablo."],
        ["Pablo", "Buenas noches. ¡Cuídate!", "Good night. Take care!"],
        ["Marta", "Igualmente. ¡Nos vemos!", "You too. See you!"],
    ]),
]
put_unit(u, st, en)
print("Saludos: rows", n1, "examples", n2, "fill", n3, "choice", n4, "translate", n5, "fix", n6, "conversations", len(u["dd"]))

# --- other A1 units: a conversation in context ---
OTHER = {
    "Números, fechas y hora": [dlg("At a bus terminal: the time, a timetable and a price.", [
        ["Turista", "Disculpe, ¿qué hora es?", "Excuse me, what time is it?"],
        ["Señor", "Son las tres y cuarto.", "It's a quarter past three."],
        ["Turista", "Gracias. ¿A qué hora sale el bus a David?", "Thanks. What time does the bus to David leave?"],
        ["Señor", "A las cuatro y media. El boleto cuesta quince dólares.", "At half past four. The ticket costs fifteen dollars."],
        ["Turista", "Perfecto. ¿Hoy es doce de marzo?", "Perfect. Is today the twelfth of March?"],
        ["Señor", "No, hoy es trece.", "No, today's the thirteenth."],
    ])],
    "La familia y las personas": [dlg("Showing a friend a family photo.", [
        ["Lucía", "Mira, esta es mi familia.", "Look, this is my family."],
        ["Ben", "¡Qué bonita foto! ¿Quién es este señor?", "What a lovely photo! Who's this man?"],
        ["Lucía", "Es mi padre. Se llama Jorge y tiene sesenta años.", "That's my father. His name is Jorge and he's sixty."],
        ["Ben", "¿Y la chica rubia?", "And the blonde girl?"],
        ["Lucía", "Es mi hermana menor, Paula. Es muy simpática.", "That's my younger sister, Paula. She's very nice."],
        ["Ben", "¿Tienes más hermanos?", "Do you have any other brothers or sisters?"],
        ["Lucía", "Sí, un hermano mayor. Vive en Canadá con su esposa.", "Yes, an older brother. He lives in Canada with his wife."],
    ])],
    "La casa y la ciudad": [dlg("Asking for directions in the street.", [
        ["Turista", "Perdón, ¿hay una farmacia por aquí?", "Excuse me, is there a pharmacy around here?"],
        ["Vecina", "Sí, hay una en la calle Sol.", "Yes, there's one on Calle Sol."],
        ["Turista", "¿Y dónde está la calle Sol?", "And where is Calle Sol?"],
        ["Vecina", "Está al lado del banco, enfrente del parque.", "It's next to the bank, opposite the park."],
        ["Turista", "¿Está lejos?", "Is it far?"],
        ["Vecina", "No, está a cinco minutos a pie.", "No, it's five minutes on foot."],
        ["Turista", "Muchas gracias.", "Thank you very much."],
        ["Vecina", "De nada.", "You're welcome."],
    ])],
    "Comida y compras": [dlg("Buying fruit and vegetables at the market.", [
        ["Vendedor", "Buenos días. ¿Qué le doy?", "Good morning. What can I get you?"],
        ["Clienta", "Un kilo de tomates y medio kilo de cebollas, por favor.", "A kilo of tomatoes and half a kilo of onions, please."],
        ["Vendedor", "Aquí tiene. ¿Algo más?", "Here you are. Anything else?"],
        ["Clienta", "Sí, una piña. ¿Cuánto es todo?", "Yes, a pineapple. How much is it all?"],
        ["Vendedor", "Son cuatro dólares con cincuenta.", "That's four dollars fifty."],
        ["Clienta", "Tome. Gracias.", "Here you go. Thanks."],
        ["Vendedor", "A usted. ¡Que le vaya bien!", "Thank you. Have a good day!"],
    ])],
    "Tiempo libre y planes": [dlg("Talking about free time with a new colleague.", [
        ["Marco", "¿Qué te gusta hacer en tu tiempo libre?", "What do you like doing in your free time?"],
        ["Elena", "Me gusta mucho leer y nadar. ¿Y a ti?", "I really like reading and swimming. And you?"],
        ["Marco", "A mí me encanta el fútbol. Juego los domingos.", "I love football. I play on Sundays."],
        ["Elena", "¡Qué bien! ¿Juegas en un equipo?", "That's great! Do you play on a team?"],
        ["Marco", "Sí, con unos amigos del trabajo.", "Yes, with some friends from work."],
        ["Elena", "A mí no me gusta mucho el fútbol, pero me gusta verlo en la tele.", "I don't really like football, but I like watching it on TV."],
    ])],
}
for t, dd in OTHER.items():
    u, st, en = unit_at(t)
    u["dd"] = dd
    put_unit(u, st, en)
    print(t, "conversations", len(dd))
open(P, "w", encoding="utf-8").write(s)
