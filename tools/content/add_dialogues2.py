"""v335: conversations in context and example exchanges for A2–C2 (after v334 did A1; S24: «Did you make similar changes
… for topics beyond A1? — Please proceed»).

Every A2–C2 unit gets one conversation (`dd`) built on that unit's own grammar and vocabulary — everyday situations at
A2/B1, register-appropriate ones from B2 (meetings, interviews, formal calls, debates, academic editing) — and three short
exchanges appended to its examples (`e`), so the point is seen in use, not only in single sentences.
Re-runnable: examples already present are skipped; `dd` is replaced. Usage: python3 tools/content/add_dialogues2.py index.html
"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
dec = json.JSONDecoder()

def L(text):
    """'Who | Spanish | English' lines → [who, es, en]"""
    out = []
    for ln in text.strip().splitlines():
        w, es, en = [x.strip() for x in ln.split("|")]
        out.append([w, es, en])
    return out

def E(text):
    out = []
    for ln in text.strip().splitlines():
        es, en = [x.strip() for x in ln.split("|")]
        out.append([es, en])
    return out

U = {}
# ---------------------------------------------------------------- A2
U["El pretérito indefinido"] = ("A friend tells you about her weekend in Boquete.", L("""
Carlos | ¿Qué tal el fin de semana? ¿Adónde fuiste? | How was the weekend? Where did you go?
Marta | Fui a Boquete con mi hermana. Salimos el viernes por la noche. | I went to Boquete with my sister. We left on Friday night.
Carlos | ¡Qué bien! ¿Y qué hicieron? | Great! And what did you do?
Marta | El sábado subimos al volcán Barú y vimos el amanecer desde arriba. | On Saturday we climbed Volcán Barú and watched the sunrise from the top.
Carlos | ¿Llegaron hasta la cima? | Did you make it to the summit?
Marta | Sí, pero tardamos seis horas. Después comimos trucha en el pueblo. | Yes, but it took us six hours. Afterwards we ate trout in the town.
Carlos | ¿Y cuándo volvieron? | And when did you come back?
Marta | Volvimos el domingo. Llegué a casa muy cansada, pero feliz. | We came back on Sunday. I got home very tired, but happy.
"""), E("""
—¿Qué hiciste anoche? —Cené con unos amigos y luego vi una película. | What did you do last night? — I had dinner with some friends and then watched a film.
—¿Cuándo llegaste a Panamá? —Llegué en marzo de 2019. | When did you arrive in Panama? — I arrived in March 2019.
—¿Te gustó el concierto? —Sí, me encantó. Cantaron todas las canciones del disco nuevo. | Did you like the concert? — Yes, I loved it. They sang every song from the new album.
"""))
U["El pretérito imperfecto"] = ("A granddaughter asks her grandmother about her childhood.", L("""
Nieta | Abuela, ¿dónde vivías cuando eras pequeña? | Grandma, where did you live when you were little?
Abuela | Vivíamos en una finca cerca de Chitré. No había luz eléctrica. | We lived on a farm near Chitré. There was no electricity.
Nieta | ¿Y qué hacías por las tardes? | And what did you do in the afternoons?
Abuela | Ayudaba a mi madre en la cocina y luego jugaba con mis hermanos en el río. | I helped my mother in the kitchen and then played with my brothers and sisters in the river.
Nieta | ¿Ibas a la escuela? | Did you go to school?
Abuela | Sí, caminaba una hora todos los días. Un día llovió tanto que no pude volver a casa. | Yes, I walked for an hour every day. One day it rained so much that I couldn't get home.
Nieta | ¿Y qué hiciste? | And what did you do?
Abuela | Dormí en casa de la maestra. ¡Era muy simpática! | I slept at the teacher's house. She was very kind!
"""), E("""
—¿Qué querías ser de niño? —Quería ser piloto; me encantaban los aviones. | What did you want to be as a child? — I wanted to be a pilot; I loved planes.
—¿Por qué no contestaste? —Estaba en la ducha cuando llamaste. | Why didn't you answer? — I was in the shower when you called.
—¿Cómo era tu primer apartamento? —Era pequeño y oscuro, pero tenía una vista preciosa. | What was your first flat like? — It was small and dark, but it had a beautiful view.
"""))
U["El pretérito perfecto"] = ("A job interview: talking about experience (usted).", L("""
Entrevistadora | ¿Ha trabajado alguna vez en atención al cliente? | Have you ever worked in customer service?
Daniel | Sí, he trabajado dos años en un hotel de la ciudad. | Yes, I've worked for two years in a hotel in the city.
Entrevistadora | ¿Ha vivido en el extranjero? | Have you lived abroad?
Daniel | No, nunca he vivido fuera, pero he viajado mucho por Centroamérica. | No, I've never lived abroad, but I've travelled a lot around Central America.
Entrevistadora | Muy bien. ¿Y qué ha hecho este año para mejorar su inglés? | Very good. And what have you done this year to improve your English?
Daniel | He hecho un curso en línea y he leído muchos libros en inglés. | I've done an online course and I've read a lot of books in English.
Entrevistadora | Perfecto. Hoy ya hemos visto a cinco candidatos; le escribiremos el viernes. | Perfect. We've already seen five candidates today; we'll write to you on Friday.
Daniel | Muchas gracias por su tiempo. | Thank you very much for your time.
"""), E("""
—¿Has probado el sancocho? —Sí, lo he probado varias veces; me encanta. | Have you tried sancocho? — Yes, I've tried it several times; I love it.
—¿Ya has terminado el informe? —Todavía no; esta mañana he tenido muchas reuniones. | Have you finished the report yet? — Not yet; I've had lots of meetings this morning.
—¿Has estado alguna vez en México? —Sí, estuve en Oaxaca en 2022. | Have you ever been to Mexico? — Yes, I was in Oaxaca in 2022. (a date → indefinido)
"""))
U["Ropa y comparaciones"] = ("Buying a shirt for a wedding.", L("""
Dependiente | Hola, ¿le puedo ayudar en algo? | Hello, can I help you with anything?
Cliente | Sí, busco una camisa para una boda. ¿Tiene esta en azul? | Yes, I'm looking for a shirt for a wedding. Do you have this one in blue?
Dependiente | Sí, aquí la tiene. ¿Qué talla usa? | Yes, here it is. What size do you wear?
Cliente | La M. ¿Me la puedo probar? | Medium. Can I try it on?
Dependiente | Claro, el probador está al fondo. | Of course, the fitting room is at the back.
Cliente | Me queda un poco grande. ¿Tiene una más pequeña? | It's a bit big on me. Do you have a smaller one?
Dependiente | Esta es la S. Es más estrecha que la otra, pero igual de cómoda. | This is the small. It's narrower than the other one, but just as comfortable.
Cliente | Esta me queda mejor. Me la llevo. | This one fits me better. I'll take it.
"""), E("""
—¿Qué te parecen estos zapatos? —Son bonitos, pero los negros son más cómodos. | What do you think of these shoes? — They're nice, but the black ones are more comfortable.
—¿Dónde compraste esa chaqueta? —La compré en el centro comercial; era la más barata de la tienda. | Where did you buy that jacket? — I bought it at the mall; it was the cheapest in the shop.
—Este vestido es carísimo. —Sí, pero es el más elegante de todos. | This dress is really expensive. — Yes, but it's the most elegant of all.
"""))
U["La salud"] = ("At the doctor's (usted).", L("""
Doctora | Buenos días. ¿Qué le pasa? | Good morning. What's the matter?
Paciente | Me duele mucho la garganta y tengo fiebre desde ayer. | My throat really hurts and I've had a fever since yesterday.
Doctora | Abra la boca, por favor. Diga «a». | Open your mouth, please. Say "ah".
Paciente | Aaa… ¿Es grave? | Ahh… Is it serious?
Doctora | No, es una infección leve. Tome este jarabe tres veces al día. | No, it's a mild infection. Take this syrup three times a day.
Paciente | ¿Tengo que quedarme en casa? | Do I have to stay at home?
Doctora | Sí, descanse dos días y beba mucha agua. No vaya a trabajar. | Yes, rest for two days and drink plenty of water. Don't go to work.
Paciente | De acuerdo. Muchas gracias, doctora. | All right. Thank you very much, doctor.
"""), E("""
—Me duelen los pies. —Siéntate un rato y quítate los zapatos. | My feet hurt. — Sit down for a bit and take your shoes off.
—Tengo tos desde hace una semana. —Deberías ir al médico; no esperes más. | I've had a cough for a week. — You should go to the doctor; don't wait any longer.
—¿Qué le pasa a tu hermano? —Le duele el estómago; comió demasiado anoche. | What's wrong with your brother? — His stomach hurts; he ate too much last night.
"""))
U["Viajes y transporte"] = ("A phone call from the airport: the flight is delayed.", L("""
Laura | ¿Aló, Pedro? Estoy esperando el vuelo para Bogotá. | Hello, Pedro? I'm waiting for the flight to Bogotá.
Pedro | ¿Todavía estás en el aeropuerto? ¿Qué está pasando? | Are you still at the airport? What's going on?
Laura | El vuelo tiene retraso por la lluvia. Están limpiando la pista. | The flight is delayed because of the rain. They're clearing the runway.
Pedro | ¡Qué lata! ¿Y qué estás haciendo mientras tanto? | What a pain! And what are you doing in the meantime?
Laura | Estoy tomando un café y leyendo. Compré un libro para el viaje. | I'm having a coffee and reading. I bought a book for the trip.
Pedro | ¿A qué hora llegas entonces? | What time do you arrive, then?
Laura | Por la noche, sobre las diez. ¿Puedes pasar por mí? | In the evening, around ten. Can you pick me up?
Pedro | Claro. Te espero en la salida de llegadas. | Of course. I'll wait for you at the arrivals exit.
"""), E("""
—¿Qué estás haciendo? —Estoy haciendo la maleta; mañana salgo para Cartagena. | What are you doing? — I'm packing my suitcase; tomorrow I leave for Cartagena.
—¿Cuánto pagaste por el boleto? —Pagué ochenta dólares por ida y vuelta. | How much did you pay for the ticket? — I paid eighty dollars for a return.
—¿Por dónde vamos? —Vamos por la carretera de la costa; es más bonita. | Which way are we going? — We're going along the coast road; it's prettier.
"""))
U["El trabajo y el futuro"] = ("Two friends talk about plans after university.", L("""
Sofía | Ya casi terminas la carrera. ¿Qué harás el año que viene? | You're nearly finishing your degree. What will you do next year?
Andrés | Buscaré trabajo en una empresa de logística. Hay muchas en Panamá. | I'll look for a job in a logistics company. There are lots in Panama.
Sofía | ¿Te quedarás en la ciudad? | Will you stay in the city?
Andrés | Sí, al principio. Si me ofrecen un buen puesto en Colón, me mudaré. | Yes, at first. If they offer me a good position in Colón, I'll move.
Sofía | ¿Y no piensas hacer una maestría? | And you're not thinking of doing a master's?
Andrés | Quizás más adelante. Primero voy a ganar algo de experiencia. | Maybe later on. First I'm going to get some experience.
Sofía | Me parece bien. ¡Seguro que encontrarás algo pronto! | Sounds good. I'm sure you'll find something soon!
Andrés | Eso espero. Mañana enviaré mi currículum a tres empresas. | I hope so. Tomorrow I'll send my CV to three companies.
"""), E("""
—¿Vendrás a la reunión del lunes? —Sí, pero llegaré un poco tarde. | Will you come to Monday's meeting? — Yes, but I'll arrive a bit late.
—¿Qué pasará si no apruebo? —Si no apruebas, tendrás otra oportunidad en junio. | What will happen if I don't pass? — If you don't pass, you'll have another chance in June.
—¿Cuándo empiezas en el trabajo nuevo? —Voy a empezar el primero de mes. | When do you start the new job? — I'm going to start on the first of the month.
"""))
# ---------------------------------------------------------------- B1
U["Narrar en pasado"] = ("Telling a friend about falling asleep on the bus.", L("""
Ana | ¿Sabes qué me pasó ayer en el metrobús? | Do you know what happened to me on the bus yesterday?
Luis | No, cuéntame. | No, tell me.
Ana | Volvía del trabajo y estaba muy cansada, así que me quedé dormida. | I was coming back from work and I was very tired, so I fell asleep.
Luis | ¡No me digas! ¿Y te pasaste de parada? | No way! And you missed your stop?
Ana | Sí. Cuando me desperté, ya habíamos llegado a la última parada. | Yes. When I woke up, we had already reached the last stop.
Luis | ¿Y qué hiciste? | And what did you do?
Ana | Me bajé, pero no conocía la zona y el celular no tenía batería. | I got off, but I didn't know the area and my phone had no battery.
Luis | ¡Qué susto! ¿Cómo volviste? | What a fright! How did you get back?
Ana | Le pregunté a una señora que esperaba el bus y me lo explicó todo. Llegué a casa a las diez. | I asked a woman who was waiting for the bus and she explained everything. I got home at ten.
"""), E("""
—¿Por qué no fuiste a la fiesta? —Porque cuando terminé de trabajar, ya se había ido todo el mundo. | Why didn't you go to the party? — Because when I finished work, everyone had already left.
—¿Cómo se conocieron tus padres? —Trabajaban en el mismo banco y un día coincidieron en el ascensor. | How did your parents meet? — They worked at the same bank and one day they ran into each other in the lift.
—¿Viste el partido? —No, cuando llegué a casa, ya había terminado. | Did you watch the match? — No, when I got home, it had already finished.
"""))
U["El presente de subjuntivo"] = ("A friend is nervous before starting a new job.", L("""
Elena | Mañana empiezo en el trabajo nuevo y estoy nerviosa. | I start the new job tomorrow and I'm nervous.
Javier | ¡Qué emoción! Espero que te vaya muy bien. | How exciting! I hope it goes really well for you.
Elena | Gracias. Ojalá que mis compañeros sean simpáticos. | Thanks. I hope my colleagues are nice.
Javier | Seguro que sí. Te recomiendo que llegues un poco antes el primer día. | I'm sure they are. I recommend you arrive a bit early on the first day.
Elena | Sí, quiero que vean que soy puntual. | Yes, I want them to see that I'm punctual.
Javier | Y no te preocupes si no entiendes todo al principio. Es normal. | And don't worry if you don't understand everything at first. It's normal.
Elena | Tienes razón. ¿Me llamas mañana por la noche? | You're right. Will you call me tomorrow night?
Javier | Claro. Quiero que me lo cuentes todo. | Of course. I want you to tell me everything.
"""), E("""
—Mañana tengo el examen. —¡Que tengas suerte! | I've got the exam tomorrow. — Good luck!
—Me duele la espalda. —Te aconsejo que vayas al fisioterapeuta. | My back hurts. — I advise you to go to the physiotherapist.
—¿Quieres que te ayude con la mudanza? —Sí, gracias. Necesito que alguien me preste un carro. | Do you want me to help you with the move? — Yes, thanks. I need someone to lend me a car.
"""))
U["Opinar, dudar, sentir"] = ("A radio debate: is working from home better?", L("""
Moderadora | ¿Creen que el teletrabajo es mejor que la oficina? | Do you think working from home is better than the office?
Raúl | Yo creo que sí. Ahorramos tiempo y dinero en transporte. | I think so. We save time and money on transport.
Inés | No creo que sea siempre mejor. Muchas personas se sienten solas en casa. | I don't think it's always better. Many people feel lonely at home.
Raúl | Es verdad que algunos lo pasan mal, pero la mayoría prefiere trabajar desde casa. | It's true that some people have a hard time, but most prefer working from home.
Inés | Dudo que la mayoría lo prefiera. Depende mucho del trabajo. | I doubt that most people prefer it. It depends a lot on the job.
Moderadora | ¿Y qué opinan de un modelo mixto? | And what do you think of a hybrid model?
Raúl | Me parece una buena idea que la gente pueda elegir. | I think it's a good idea for people to be able to choose.
Inés | Estoy de acuerdo. Es importante que haya flexibilidad. | I agree. It's important that there's flexibility.
"""), E("""
—¿Crees que lloverá? —No creo que llueva; el cielo está despejado. | Do you think it'll rain? — I don't think it'll rain; the sky is clear.
—Me molesta que la gente hable por teléfono en el cine. —A mí también. | It annoys me when people talk on the phone in the cinema. — Me too.
—¿Vendrá Marta? —Quizás venga más tarde; todavía está en una reunión. | Will Marta come? — Maybe she'll come later; she's still in a meeting.
"""))
U["El imperativo"] = ("A flatmate in Madrid gives instructions before a trip (Spain).", L("""
Clara | Me voy de viaje una semana. ¿Me haces unos favores? | I'm going away for a week. Will you do me a few favours?
Tomás | Claro, dime. | Sure, tell me.
Clara | Riega las plantas el martes y el viernes. No les eches demasiada agua. | Water the plants on Tuesday and Friday. Don't give them too much water.
Tomás | Vale. ¿Y el gato? | OK. And the cat?
Clara | Dale de comer dos veces al día y cámbiale el agua. Ah, y no lo dejes salir al balcón. | Feed him twice a day and change his water. Oh, and don't let him out onto the balcony.
Tomás | Entendido. ¿Algo más? | Got it. Anything else?
Clara | Sí, si llega un paquete, recógelo y ponlo en mi cuarto. | Yes, if a parcel arrives, pick it up and put it in my room.
Tomás | Tranquila. Vete sin preocupaciones y pásalo bien. | Don't worry. Go without a care and have a good time.
"""), E("""
—¿Dónde dejo las llaves? —Déjalas encima de la mesa, por favor. | Where shall I leave the keys? — Leave them on the table, please.
—¿Puedo usar tu computadora? —Sí, pero no la apagues; estoy descargando algo. | Can I use your computer? — Yes, but don't turn it off; I'm downloading something.
—No encuentro la dirección. —Abre el mapa y escríbela otra vez. | I can't find the address. — Open the map and type it in again.
"""))
U["El condicional"] = ("A polite complaint at a hotel reception (usted).", L("""
Huésped | Buenas noches. Perdone, ¿podría cambiarme de habitación? | Good evening. Excuse me, could you move me to another room?
Recepcionista | ¿Hay algún problema? | Is there a problem?
Huésped | El aire acondicionado no funciona y hace mucho calor. Así no podría dormir. | The air conditioning doesn't work and it's very hot. I couldn't sleep like this.
Recepcionista | Lo siento mucho. Ahora mismo no tenemos habitaciones libres. ¿Le importaría esperar al técnico? | I'm very sorry. We don't have any free rooms right now. Would you mind waiting for the technician?
Huésped | Preferiría cambiarme. Mañana tengo una reunión temprano. | I'd prefer to move. I have an early meeting tomorrow.
Recepcionista | Entiendo. Podría darle una suite en el último piso, sin costo adicional. | I understand. I could give you a suite on the top floor, at no extra cost.
Huésped | Sería perfecto. Muchas gracias. | That would be perfect. Thank you very much.
Recepcionista | A usted. Y disculpe las molestias. | Thank you. And sorry for the inconvenience.
"""), E("""
—No sé si aceptar el trabajo. —Yo que tú, lo aceptaría; es una gran oportunidad. | I don't know whether to accept the job. — If I were you, I'd accept it; it's a great opportunity.
—¿Me podrías prestar tu cargador? —Claro, tómalo. | Could you lend me your charger? — Sure, take it.
—¿Por qué no vino Pedro? —No sé, estaría cansado. | Why didn't Pedro come? — I don't know, he was probably tired.
"""))
U["Medio ambiente y conectores"] = ("A neighbourhood meeting about recycling.", L("""
Presidenta | Como ya saben, el barrio produce demasiada basura. Por eso proponemos reciclar. | As you already know, the neighbourhood produces too much rubbish. That's why we're proposing recycling.
Vecino | Me parece bien, pero no hay contenedores de reciclaje cerca. | Sounds good, but there are no recycling bins nearby.
Presidenta | Es cierto. Sin embargo, el municipio pondrá tres el mes que viene. | That's true. However, the council will put three in next month.
Vecina | Además, podríamos hacer compost con los restos de comida. | Also, we could make compost from food scraps.
Vecino | ¿Y eso no huele mal? | And doesn't that smell bad?
Vecina | No, si se hace bien. Por un lado, reduces la basura y, por otro, tienes abono para las plantas. | Not if it's done properly. On the one hand, you reduce rubbish and, on the other, you get fertiliser for the plants.
Presidenta | En resumen: contenedores, compost y menos plástico. ¿Están de acuerdo? | In short: bins, compost and less plastic. Do you agree?
Vecino | Sí, aunque necesitaremos información para hacerlo bien. | Yes, although we'll need information to do it properly.
"""), E("""
—¿Por qué hay tanta agua en la calle? —Porque llovió toda la noche; por lo tanto, el tráfico va lento. | Why is there so much water in the street? — Because it rained all night; so the traffic is slow.
—¿Vas a comprar un carro eléctrico? —Me gustaría; sin embargo, todavía son muy caros. | Are you going to buy an electric car? — I'd like to; however, they're still very expensive.
—¿Por qué reciclas? —Porque así ahorramos recursos y, además, contaminamos menos. | Why do you recycle? — Because that way we save resources and, besides, we pollute less.
"""))
U["Estilo indirecto y relativos"] = ("Passing on a message from the boss.", L("""
Marta | ¿Qué te ha dicho el jefe? | What has the boss told you?
Pablo | Dice que la reunión de mañana se cancela y que la pasamos al jueves. | He says tomorrow's meeting is cancelled and we're moving it to Thursday.
Marta | ¿Y te ha preguntado por el informe? | And has he asked you about the report?
Pablo | Sí, me ha preguntado si ya lo hemos terminado. Le he dicho que nos falta la parte de ventas. | Yes, he's asked me if we've finished it yet. I've told him we still need the sales section.
Marta | ¿Algo más? | Anything else?
Pablo | Que le enviemos los datos antes del miércoles. | That we should send him the data before Wednesday.
Marta | De acuerdo. Lo que no entiendo es por qué cambia la fecha. | All right. What I don't understand is why the date is changing.
Pablo | Porque el cliente con quien teníamos la reunión está de viaje. | Because the client we had the meeting with is away.
"""), E("""
—¿Qué te dijo el médico? —Me dijo que tenía que descansar una semana. | What did the doctor tell you? — He told me I had to rest for a week.
—¿Es este el restaurante del que me hablaste? —Sí, es donde celebramos mi cumpleaños. | Is this the restaurant you told me about? — Yes, it's where we celebrated my birthday.
—¿Entendiste lo que explicó la profesora? —Lo que no entendí fue la última parte. | Did you understand what the teacher explained? — What I didn't understand was the last part.
"""))
# ---------------------------------------------------------------- B2
U["Imperfecto de subjuntivo"] = ("Two colleagues after a meeting with the director.", L("""
Lucía | ¿Qué tal la reunión con la directora? | How was the meeting with the director?
Marcos | Bien. Me pidió que me encargara del proyecto nuevo. | Good. She asked me to take charge of the new project.
Lucía | ¡Enhorabuena! ¿Y hablaron del sueldo? | Congratulations! And did you talk about pay?
Marcos | Sí. Le dije que me gustaría que revisaran mi salario. | Yes. I told her I'd like them to review my salary.
Lucía | ¿Y qué te contestó? | And what did she say?
Marcos | Que no creía que fuera posible este año, pero que lo propondría en enero. | That she didn't think it would be possible this year, but that she'd propose it in January.
Lucía | Bueno, algo es algo. Yo en tu lugar, le pediría que lo pusiera por escrito. | Well, it's something. In your place, I'd ask her to put it in writing.
Marcos | Tienes razón. Si tuviera su respuesta por escrito, estaría más tranquilo. | You're right. If I had her answer in writing, I'd feel calmer.
"""), E("""
—¿Qué te dijo el casero? —Me pidió que pagara el alquiler antes del día cinco. | What did the landlord say? — He asked me to pay the rent before the fifth.
—¿Te gustaría trabajar desde casa? —Me encantaría que me dejaran hacerlo dos días por semana. | Would you like to work from home? — I'd love them to let me do it two days a week.
—¿Por qué no lo llamaste? —Porque me dijeron que no lo molestara hasta el lunes. | Why didn't you call him? — Because they told me not to bother him until Monday.
"""))
U["Oraciones condicionales"] = ("Two friends talk about a fake news story.", L("""
Irene | ¿Viste la noticia de que van a cerrar el Canal una semana? | Did you see the news that they're going to close the Canal for a week?
Sergio | Sí, pero es falsa. Si hubieras leído la fuente, te habrías dado cuenta. | Yes, but it's fake. If you'd read the source, you'd have realised.
Irene | ¡Pues yo la compartí en el grupo de la familia! | Well, I shared it in the family group!
Sergio | Si yo fuera tú, la borraría y avisaría de que es una noticia falsa. | If I were you, I'd delete it and let them know it's fake news.
Irene | Tienes razón. Si la hubiera comprobado antes, no habría pasado esto. | You're right. If I'd checked it first, this wouldn't have happened.
Sergio | No pasa nada. Si ves un titular tan alarmista, busca la noticia en un medio serio. | Never mind. If you see such an alarmist headline, look for the story in a reliable outlet.
Irene | A partir de ahora lo haré, siempre que tenga tiempo. | From now on I'll do that, as long as I have time.
Sergio | Y en caso de que dudes, pregúntame a mí. | And if you're in doubt, ask me.
"""), E("""
—¿Vienes a la playa? —Si no llueve, voy. | Are you coming to the beach? — If it doesn't rain, I'll go.
—¿Qué harías si te tocara la lotería? —Dejaría de trabajar y viajaría por el mundo. | What would you do if you won the lottery? — I'd stop working and travel the world.
—Perdí el tren. —Si hubieras salido antes, lo habrías alcanzado. | I missed the train. — If you'd left earlier, you'd have caught it.
"""))
U["Tiempo, finalidad y concesión"] = ("A patient and a physiotherapist (tú).", L("""
Fisioterapeuta | ¿Cómo va la rodilla? | How's the knee?
Paciente | Mejor, aunque todavía me duele cuando subo escaleras. | Better, although it still hurts when I go up stairs.
Fisioterapeuta | Es normal. Cuando termines las sesiones, notarás la diferencia. | That's normal. When you finish the sessions, you'll notice the difference.
Paciente | ¿Puedo volver a correr? | Can I start running again?
Fisioterapeuta | Todavía no. Te doy estos ejercicios para que fortalezcas el músculo. | Not yet. I'm giving you these exercises so that you strengthen the muscle.
Paciente | ¿Y si me duele mientras los hago? | And if it hurts while I'm doing them?
Fisioterapeuta | Aunque te duela un poco, sigue; pero en cuanto notes un dolor fuerte, para. | Even if it hurts a little, keep going; but as soon as you feel a sharp pain, stop.
Paciente | De acuerdo. Te llamo antes de que termine la semana para contarte. | All right. I'll call you before the end of the week to let you know.
"""), E("""
—¿Cuándo me llamas? —En cuanto salga de la reunión. | When will you call me? — As soon as I come out of the meeting.
—¿Para qué guardas las facturas? —Para que el seguro me devuelva el dinero. | What do you keep the receipts for? — So that the insurance pays me back.
—¿Vas a ir al gimnasio? —Sí, aunque esté cansado; si no voy hoy, no voy en toda la semana. | Are you going to the gym? — Yes, even if I'm tired; if I don't go today, I won't go all week.
"""))
U["Oraciones de relativo"] = ("Looking for an apartment with an estate agent (usted).", L("""
Agente | Cuénteme, ¿qué tipo de apartamento busca? | Tell me, what kind of apartment are you looking for?
Cliente | Busco uno que tenga dos habitaciones y que esté cerca del metro. | I'm looking for one that has two bedrooms and is near the metro.
Agente | Tengo uno en El Cangrejo cuyo dueño acaba de reformarlo. | I have one in El Cangrejo whose owner has just renovated it.
Cliente | ¿Tiene balcón? Necesito un sitio donde pueda trabajar al aire libre. | Does it have a balcony? I need somewhere I can work outdoors.
Agente | Sí, tiene una terraza desde la que se ve el mar. | Yes, it has a terrace from which you can see the sea.
Cliente | Suena bien. Lo que más me preocupa es el precio. | Sounds good. What worries me most is the price.
Agente | Son novecientos dólares, lo cual incluye el mantenimiento. | It's nine hundred dollars, which includes maintenance.
Cliente | Me gustaría verlo. ¿Hay alguien que pueda enseñármelo esta tarde? | I'd like to see it. Is there someone who can show it to me this afternoon?
"""), E("""
—¿Conoces a alguien que hable japonés? —No, no conozco a nadie que lo hable. | Do you know anyone who speaks Japanese? — No, I don't know anyone who speaks it.
—¿Quién es ese señor? —Es el vecino cuya hija trabaja con mi hermano. | Who's that man? — He's the neighbour whose daughter works with my brother.
—Se olvidó de mi cumpleaños. —Lo que más me molesta es que ni siquiera llamó. | He forgot my birthday. — What annoys me most is that he didn't even call.
"""))
U["Pasiva e impersonalidad"] = ("Two colleagues talk about a data leak at a bank.", L("""
Diana | ¿Te enteraste? Dicen que robaron los datos de miles de clientes del banco. | Did you hear? They say the data of thousands of the bank's customers was stolen.
Óscar | Sí, lo leí. Al parecer, la información fue robada a través de un correo falso. | Yes, I read it. Apparently the information was stolen through a fake email.
Diana | ¡Qué miedo! ¿Y ya se sabe quién fue? | How scary! And do they know who it was yet?
Óscar | Todavía no. Se está investigando, pero se cree que fue un grupo extranjero. | Not yet. It's being investigated, but it's thought to have been a foreign group.
Diana | Yo voy a cambiar todas mis contraseñas hoy mismo. | I'm going to change all my passwords today.
Óscar | Buena idea. Se recomienda usar contraseñas largas y activar la verificación en dos pasos. | Good idea. It's recommended to use long passwords and turn on two-step verification.
Diana | ¿Y cómo se activa eso? | And how do you turn that on?
Óscar | Se hace desde la aplicación, en «Seguridad». Es muy fácil. | You do it from the app, under "Security". It's very easy.
"""), E("""
—¿Cuándo se construyó el Puente de las Américas? —Fue inaugurado en 1962. | When was the Bridge of the Americas built? — It was opened in 1962.
—¿Dónde se venden estas fundas? —Se venden en cualquier tienda de electrónica. | Where are these cases sold? — They're sold in any electronics shop.
—¿Es verdad que van a subir los precios? —Eso dicen, pero no se ha confirmado. | Is it true prices are going up? — That's what they say, but it hasn't been confirmed.
"""))
U["Perífrasis y argumentación"] = ("A radio interview with a volunteer who works with young people.", L("""
Locutora | Lleva usted diez años trabajando con jóvenes. ¿Qué ha cambiado? | You've been working with young people for ten years. What has changed?
Voluntario | Para empezar, cada vez más jóvenes dejan de estudiar antes de tiempo. | To begin with, more and more young people stop studying early.
Locutora | ¿A qué se debe? | Why is that?
Voluntario | Por una parte, muchos tienen que ponerse a trabajar para ayudar en casa. Por otra, no ven futuro en los estudios. | On the one hand, many have to start working to help at home. On the other, they see no future in studying.
Locutora | ¿Y qué se puede hacer? | And what can be done?
Voluntario | En mi opinión, hay que volver a invertir en formación técnica. De hecho, nuestros programas están dando resultados. | In my opinion, we need to invest in technical training again. In fact, our programmes are getting results.
Locutora | ¿Puede darnos un ejemplo? | Can you give us an example?
Voluntario | Claro. Este año, el setenta por ciento de los participantes ha acabado encontrando empleo. | Of course. This year, seventy per cent of the participants have ended up finding work.
"""), E("""
—¿Sigues viviendo en Colón? —No, dejé de vivir allí hace dos años. | Are you still living in Colón? — No, I stopped living there two years ago.
—¿Cuánto tiempo llevas estudiando español? —Llevo un año y medio estudiándolo. | How long have you been studying Spanish? — I've been studying it for a year and a half.
—¿Todavía fumas? —No, dejé de fumar en enero y, de hecho, he vuelto a correr. | Do you still smoke? — No, I stopped smoking in January and, in fact, I've started running again.
"""))
U["Estilo indirecto en pasado"] = ("Telling a flatmate what the landlord said.", L("""
Rosa | ¿Hablaste con el dueño del apartamento? | Did you talk to the owner of the apartment?
Iván | Sí. Me dijo que el lunes vendría un plomero a arreglar la ducha. | Yes. He told me a plumber would come on Monday to fix the shower.
Rosa | ¿Y lo de la humedad? | And what about the damp?
Iván | Le pregunté si iba a pintar la pared y me contestó que lo haría el mes siguiente. | I asked him if he was going to paint the wall and he answered that he would do it the following month.
Rosa | ¿Te pidió algo? | Did he ask you for anything?
Iván | Me pidió que le enviara fotos de los daños y que no tocara nada hasta entonces. | He asked me to send him photos of the damage and not to touch anything until then.
Rosa | ¿Y te creíste lo que te dijo? | And did you believe what he told you?
Iván | Bueno, me aseguró que ya había hablado con el pintor. Ya veremos. | Well, he assured me he had already spoken to the painter. We'll see.
"""), E("""
—¿Qué te dijo Ana? —Que estaba muy ocupada y que me llamaría al día siguiente. | What did Ana tell you? — That she was very busy and would call me the next day.
—¿Qué te preguntaron en la entrevista? —Me preguntaron por qué quería cambiar de trabajo. | What did they ask you in the interview? — They asked me why I wanted to change jobs.
—¿Qué les pidió el profesor? —Nos pidió que entregáramos el trabajo antes del viernes. | What did the teacher ask you to do? — He asked us to hand in the assignment before Friday.
"""))
# ---------------------------------------------------------------- C1
U["Subjuntivo avanzado"] = ("A friend can't decide whether to take a job abroad.", L("""
Paula | Me han ofrecido un puesto en Madrid y no sé qué hacer. | I've been offered a job in Madrid and I don't know what to do.
Gonzalo | Hagas lo que hagas, te apoyaré. | Whatever you do, I'll support you.
Paula | Gracias. El hecho de que esté lejos de mi familia me frena. | Thanks. The fact that it's far from my family holds me back.
Gonzalo | Lo entiendo, pero quieras o no, es una oportunidad única. | I understand, but like it or not, it's a unique opportunity.
Paula | Ya. Y el sueldo es mucho mejor, de ahí que me lo esté pensando tanto. | I know. And the salary is much better, which is why I'm thinking about it so much.
Gonzalo | Además, el contrato es de dos años. Por mucho que nos eches de menos, no es para siempre. | Besides, the contract is for two years. However much you miss us, it's not for ever.
Paula | Es verdad. Como no me decida pronto, se lo darán a otra persona. | That's true. If I don't decide soon, they'll give it to someone else.
Gonzalo | Pues decídete. Y vengas o no en Navidad, te llamaré todas las semanas. | Then make up your mind. And whether or not you come at Christmas, I'll call you every week.
"""), E("""
—¿Vas a ir a la boda? —Llueva o truene, allí estaré. | Are you going to the wedding? — Come rain or shine, I'll be there.
—No contesta los mensajes. —El hecho de que no conteste no significa que esté enfadado. | He isn't answering messages. — The fact that he isn't answering doesn't mean he's angry.
—¿Por qué han subido tanto los alquileres? —Hay muy pocos apartamentos libres; de ahí que los precios no paren de subir. | Why have rents gone up so much? — There are very few free apartments; hence prices keep rising.
"""))
U["Conectores y cohesión"] = ("A television interview with an economist.", L("""
Periodista | ¿Cree que la economía panameña va por buen camino? | Do you think Panama's economy is on the right track?
Economista | Si bien el crecimiento ha sido notable, no ha llegado a todos por igual. | Although growth has been remarkable, it hasn't reached everyone equally.
Periodista | ¿A qué se refiere exactamente? | What exactly do you mean?
Economista | Dado que buena parte del empleo es informal, muchos trabajadores carecen de protección social. | Given that much employment is informal, many workers lack social protection.
Periodista | ¿Y qué propone el Gobierno? | And what is the government proposing?
Economista | Una reforma fiscal, siempre y cuando se negocie con los sectores afectados. | A tax reform, provided it is negotiated with the sectors affected.
Periodista | Hay quien dice que eso frenará la inversión. | Some say that will slow down investment.
Economista | No necesariamente. Es más, a largo plazo podría atraerla, puesto que daría estabilidad. | Not necessarily. What's more, in the long term it could attract it, since it would bring stability.
"""), E("""
—¿Firmarás el contrato? —Siempre y cuando incluyan la cláusula que pedí. | Will you sign the contract? — As long as they include the clause I asked for.
—¿Por qué se retrasó el proyecto? —Dado que faltaba financiación, se aplazó hasta el año próximo. | Why was the project delayed? — Since funding was lacking, it was postponed until next year.
—¿Qué te pareció el discurso? —Si bien fue largo, planteó propuestas concretas. | What did you think of the speech? — Although it was long, it put forward concrete proposals.
"""))
U["Expresiones idiomáticas"] = ("Two friends talk after an awkward dinner.", L("""
Celia | ¡Qué vergüenza! Anoche metí la pata hasta el fondo. | How embarrassing! Last night I really put my foot in it.
Hugo | ¿Qué pasó? | What happened?
Celia | Le pregunté a Raquel por su novio y resulta que lo habían dejado hace un mes. | I asked Raquel about her boyfriend and it turns out they broke up a month ago.
Hugo | Uf… ¿Y cómo reaccionó? | Ouch… And how did she react?
Celia | Se quedó de piedra, pero luego se lo tomó con humor. | She was stunned, but then she took it with good humour.
Hugo | Bueno, no le des más vueltas. No fue con mala intención. | Well, stop going over it. You didn't mean any harm.
Celia | Ya, pero me sentí fatal. A partir de ahora voy a ir con pies de plomo. | I know, but I felt awful. From now on I'm going to tread carefully.
Hugo | Tampoco es para tanto. Mañana ni se acordará. | It's not that big a deal. Tomorrow she won't even remember.
"""), E("""
—¿Aprobaste? —Por los pelos; tengo que ponerme las pilas para el próximo examen. | Did you pass? — By the skin of my teeth; I need to get my act together for the next exam.
—¿Le dijiste lo que pensabas? —No, me eché atrás en el último momento. | Did you tell him what you thought? — No, I backed out at the last minute.
—Subieron el sueldo a todo el equipo menos a él. —Normal que esté que echa chispas. | They gave the whole team a pay rise except him. — No wonder he's fuming.
"""))
U["Registro formal"] = ("A formal phone call to complain about a late delivery (usted).", L("""
Operadora | Servicio de atención al cliente, le atiende Marta. ¿En qué puedo ayudarle? | Customer service, Marta speaking. How can I help you?
Cliente | Buenos días. Le llamo en relación con el pedido número 4582, que aún no he recibido. | Good morning. I'm calling regarding order number 4582, which I still haven't received.
Operadora | Permítame un momento, que lo compruebo. Efectivamente, consta un retraso en la entrega. | Allow me a moment while I check. Indeed, there is a delay recorded for the delivery.
Cliente | Le agradecería que me indicara una fecha concreta, ya que lo necesito para el lunes. | I would be grateful if you could give me a specific date, as I need it for Monday.
Operadora | Lamentamos las molestias. Le garantizamos la entrega antes del viernes. | We apologise for the inconvenience. We guarantee delivery before Friday.
Cliente | En caso de que no sea así, solicitaré la devolución del importe. | Should that not be the case, I will request a refund.
Operadora | Por supuesto, está en su derecho. Le enviaremos la confirmación por correo electrónico. | Of course, you are entitled to do so. We will send you confirmation by email.
Cliente | Muy amable. Quedo a la espera de su confirmación. | That's very kind. I look forward to your confirmation.
"""), E("""
Le agradecería que me remitiera la factura a la mayor brevedad. | I would be grateful if you could send me the invoice as soon as possible.
—¿Cómo empiezo la carta? —Pon «Estimado señor:» y luego «Me dirijo a usted con el fin de…». | How do I start the letter? — Put "Dear Sir:" and then "I am writing to you in order to…".
En lugar de «arreglamos la avería», el informe dice «se procedió a la reparación de la avería». | Instead of "we fixed the fault", the report says "the repair of the fault was carried out".
"""))
U["Régimen preposicional"] = ("Two friends leaving the theatre.", L("""
Sara | ¿Qué te pareció la obra? | What did you think of the play?
Nico | Me encantó. Trata de una familia que sueña con emigrar. | I loved it. It's about a family that dreams of emigrating.
Sara | A mí me costó entender el final. ¿Te fijaste en la última escena? | I found the ending hard to understand. Did you notice the last scene?
Nico | Sí. Creo que el padre por fin se atreve a contar la verdad. | Yes. I think the father finally dares to tell the truth.
Sara | Puede ser. Depende de cómo lo interprete cada uno. | Maybe. It depends on how each person interprets it.
Nico | Por cierto, el actor principal me recordó a mi abuelo. | By the way, the lead actor reminded me of my grandfather.
Sara | ¿En serio? Pues tienes que invitarlo a venir; seguro que disfruta de la obra. | Really? Then you must invite him to come; I'm sure he'd enjoy the play.
Nico | Buena idea. Voy a tardar en olvidarme de esta función. | Good idea. It'll take me a while to forget this performance.
"""), E("""
—¿Ya te acostumbraste al calor? —Todavía no; tardo mucho en adaptarme a los cambios. | Have you got used to the heat yet? — Not yet; it takes me a long time to adapt to changes.
—¿De qué depende el precio? —Depende de la temporada. | What does the price depend on? — It depends on the season.
—¿Con qué soñabas de niño? —Soñaba con ser astronauta. | What did you dream of as a child? — I dreamed of being an astronaut.
"""))
U["Verbos de cambio"] = ("Two former classmates meet after many years.", L("""
Alba | ¡Cuánto tiempo! Te has vuelto muy serio. | It's been ages! You've become very serious.
Mateo | Ja, ja. Es que me hice profesor de física. ¿Y tú? | Ha ha. Well, I became a physics teacher. And you?
Alba | Yo me quedé en el laboratorio de la universidad y acabé siendo investigadora. | I stayed on at the university lab and ended up becoming a researcher.
Mateo | ¡Qué bien! ¿Y en qué trabajas? | Great! And what do you work on?
Alba | En vacunas. Cuando nos dieron la financiación, me puse a llorar de alegría. | Vaccines. When they gave us the funding, I burst into tears of joy.
Mateo | Me lo imagino. ¿Y Diego? Se quedó sin trabajo, ¿no? | I can imagine. And Diego? He lost his job, didn't he?
Alba | Sí, pero luego montó una empresa y se ha hecho rico. | Yes, but then he set up a company and he's become rich.
Mateo | ¡Quién lo diría! En clase siempre se ponía nervioso en los exámenes. | Who'd have thought it! In class he always got nervous in exams.
"""), E("""
—¿Qué le pasó a tu jefe? —Se puso rojo cuando le hicieron la pregunta. | What happened to your boss? — He went red when they asked him the question.
—¿Sigue siendo tan tímido? —No, se ha vuelto muy sociable desde que vive solo. | Is he still so shy? — No, he's become very sociable since he's been living alone.
—¿Cómo reaccionó cuando se lo dijiste? —Se quedó helado. | How did he react when you told him? — He was stunned.
"""))
# ---------------------------------------------------------------- C2
U["Precisión léxica"] = ("An editor gives a junior writer feedback on word choice.", L("""
Editora | Tu artículo está bien, pero abusas de «hacer» y «tener». | Your article is good, but you overuse "hacer" and "tener".
Redactor | ¿Por ejemplo? | For example?
Editora | En lugar de «hacer una pregunta», puedes «plantear» o «formular» una pregunta. | Instead of "hacer una pregunta", you can "plantear" or "formular" a question.
Redactor | Entiendo. ¿Y aquí, donde digo «tener un problema»? | I see. And here, where I say "tener un problema"?
Editora | Depende del matiz: «afrontar» un problema, «padecer» una enfermedad, «sufrir» un accidente. | It depends on the nuance: to face a problem, to suffer from an illness, to have an accident.
Redactor | ¿Y «decir una opinión»? | And "decir una opinión"?
Editora | Mejor «expresar» o «manifestar» una opinión. Y una norma no se «pone»: se «establece». | Better "expresar" or "manifestar" an opinion. And a rule isn't "put": it's "established".
Redactor | Gracias. Lo reviso y te lo entrego mañana a primera hora. | Thanks. I'll revise it and hand it in first thing tomorrow.
"""), E("""
—¿Qué tal la conferencia? —El ponente expuso sus ideas con claridad y suscitó un debate interesante. | How was the lecture? — The speaker set out his ideas clearly and sparked an interesting debate.
—¿Diste tu opinión en la reunión? —Sí, la manifesté, pero nadie la tuvo en cuenta. | Did you give your opinion in the meeting? — Yes, I expressed it, but nobody took it into account.
—¿Cómo va la obra? —Han surgido varios contratiempos, así que se ha demorado la entrega. | How's the building work going? — Several setbacks have come up, so the handover has been delayed.
"""))
U["Refranes y registro coloquial"] = ("Two friends in Spain, very informal: one has lost her job.", L("""
Nuria | Tía, me han echado del curro. | Girl, I've been fired from my job.
Álex | ¿En serio? ¡Qué palo! ¿Y qué vas a hacer? | Seriously? What a blow! And what are you going to do?
Nuria | Pues no sé. Ahora mismo estoy de bajón. | Well, I don't know. Right now I'm feeling down.
Álex | Venga, no te rayes. No hay mal que por bien no venga. | Come on, don't stress. Every cloud has a silver lining.
Nuria | Ya, pero a perro flaco todo son pulgas: este mes también se me ha roto el coche. | I know, but it never rains but it pours: my car broke down this month too.
Álex | Mira, a lo hecho, pecho. Ahora tienes tiempo para buscar algo que te guste de verdad. | Look, what's done is done. Now you've got time to look for something you really like.
Nuria | Tienes razón. Quien no arriesga no gana: igual monto algo por mi cuenta. | You're right. Nothing ventured, nothing gained: maybe I'll set something up on my own.
Álex | ¡Eso! Y si necesitas una mano, aquí me tienes. | That's it! And if you need a hand, I'm here.
"""), E("""
—Prometió que dejaría de fumar en enero. —Del dicho al hecho hay mucho trecho. | He promised he'd stop smoking in January. — Easier said than done.
—Ya lo hago mañana. —No dejes para mañana lo que puedas hacer hoy. | I'll do it tomorrow. — Don't put off until tomorrow what you can do today.
—¿Qué tal el piso nuevo? —Guay, pero el casero es un pesado. | How's the new flat? — Great, but the landlord is a pain. (Spain, colloquial)
"""))
U["Probabilidad y usos de “se”"] = ("Two flatmates wonder where a third one is.", L("""
Eva | Son las doce y Jorge no ha llegado. ¿Dónde estará? | It's twelve and Jorge isn't back. Where can he be?
Iker | Estará con sus compañeros del trabajo; los viernes suelen salir. | He'll be with his work colleagues; they usually go out on Fridays.
Eva | Ya, pero le escribí a las diez y no contestó. | I know, but I messaged him at ten and he didn't answer.
Iker | Se le habrá acabado la batería. Le pasa siempre. | His battery has probably run out. It always happens to him.
Eva | ¿Y si le ha pasado algo? | And what if something has happened to him?
Iker | Tranquila. Habrá perdido el último metro y vendrá en taxi. | Don't worry. He'll have missed the last metro and he'll come by taxi.
Eva | Por cierto, esta mañana se me cayó tu taza y se rompió. Lo siento mucho. | By the way, this morning I dropped your mug and it broke. I'm really sorry.
Iker | No te preocupes. Ya me compraré otra. | Don't worry. I'll buy myself another one.
"""), E("""
—¿Qué hora será? —Serán las tres, más o menos. | I wonder what time it is. — It must be about three.
—¿Por qué no vino Laura? —Se le olvidaría; últimamente anda muy despistada. | Why didn't Laura come? — She must have forgotten; she's been very absent-minded lately.
—¿Y tus lentes? —Se me rompieron ayer en el gimnasio. | And your glasses? — They got broken at the gym yesterday.
"""))
U["Mediación y reformulación"] = ("A colleague summarises a report for someone who only skimmed it.", L("""
Raquel | ¿Leíste el informe sobre la crisis del agua? | Did you read the report on the water crisis?
Tomás | Por encima. ¿Me lo resumes? | I skimmed it. Can you summarise it for me?
Raquel | En pocas palabras, la autora sostiene que la sequía no es la única causa del problema. | In a nutshell, the author argues that the drought isn't the only cause of the problem.
Tomás | ¿Qué otras causas menciona? | What other causes does she mention?
Raquel | Apunta a la falta de inversión en infraestructuras y al crecimiento urbano sin planificación. | She points to the lack of investment in infrastructure and unplanned urban growth.
Tomás | ¿Y propone alguna solución? | And does she propose any solution?
Raquel | Sí, aunque matiza que no hay soluciones rápidas: plantea construir nuevos embalses y reducir las pérdidas en la red. | Yes, although she stresses there are no quick fixes: she suggests building new reservoirs and reducing losses in the network.
Tomás | O sea, que el problema es más de gestión que de lluvia. | So the problem is more about management than rain.
Raquel | Por decirlo de algún modo, sí. Aunque ella lo formula con más cautela. | So to speak, yes. Although she puts it more cautiously.
"""), E("""
—¿Qué dice el estudio? —Viene a decir que el teletrabajo aumenta la productividad, si bien con matices. | What does the study say? — It basically says remote work increases productivity, albeit with nuances.
—¿Lo dijo así? —No exactamente; lo que dio a entender es que no habría más recortes. | Did she say it like that? — Not exactly; what she implied was that there would be no more cuts.
—No entiendo esta cláusula. —Dicho de otro modo: si cancelas antes de un año, pagas una penalización. | I don't understand this clause. — In other words: if you cancel within a year, you pay a penalty.
"""))
U["Variedades del español"] = ("An Argentine, a Panamanian and a Spaniard meet at a conference.", L("""
Martín | ¿Vos sos de acá, de Panamá? | Are you from here, from Panama? (Argentina: vos)
Yeni | Sí, de la capital. ¿Y tú de dónde eres? | Yes, from the capital. And where are you from?
Martín | De Buenos Aires. Che, ¿dónde puedo tomar un colectivo al centro? | From Buenos Aires. Hey, where can I catch a bus to the centre?
Yeni | Aquí decimos «bus». Puedes tomar el metrobús en la esquina. | Here we say "bus". You can catch the metrobús at the corner.
Carmen | En Madrid diríamos «coger el autobús». | In Madrid we'd say "coger el autobús".
Martín | ¡Ojo! En Argentina no usamos «coger» así; decimos «tomar». | Careful! In Argentina we don't use "coger" like that; we say "tomar".
Carmen | Ya me lo habían advertido. ¿Vosotros vais a la cena de esta noche? | I'd been warned. Are you all going to tonight's dinner? (Spain: vosotros)
Yeni | Sí. Vengan con nosotros, que conozco un sitio buenísimo en el Casco Viejo. | Yes. Come with us, I know a great place in the Casco Viejo. (Latin America: ustedes)
"""), E("""
—¿Querés un mate? —Dale, gracias. | Do you want a mate? — Sure, thanks. (Argentina)
¿Dónde aparco el coche? · ¿Dónde parqueo el carro? | Where do I park the car? (Spain · Panama and Colombia)
¿Vosotros venís mañana? · ¿Ustedes vienen mañana? | Are you all coming tomorrow? (Spain · Latin America)
"""))
U["Escritura académica"] = ("Two researchers revise the abstract of a paper.", L("""
Investigadora | El resumen tiene un tono demasiado coloquial. Fíjate en «por culpa de la sequía». | The abstract sounds too colloquial. Look at "because of the drought".
Colaborador | ¿Mejor «a raíz de la sequía»? | Would "as a result of the drought" be better?
Investigadora | Sí, o «habida cuenta de la sequía», si queremos subrayar que es un factor que se tuvo en cuenta. | Yes, or "in view of the drought", if we want to stress that it's a factor that was taken into account.
Colaborador | ¿Y la frase final, «para que todo sea más transparente»? | And the final sentence, "so that everything is more transparent"?
Investigadora | Podemos decir «en aras de una mayor transparencia». | We can say "for the sake of greater transparency".
Colaborador | De acuerdo. ¿Y cito el informe así: «según dice el ministerio»? | All right. And do I cite the report like this: "as the ministry says"?
Investigadora | Mejor «de acuerdo con el informe del ministerio» o «a tenor de lo expuesto por el ministerio». | Better "according to the ministry's report" or "in the light of what the ministry sets out".
Colaborador | Perfecto. Con estos cambios, el texto gana en precisión y rigor. | Perfect. With these changes, the text gains in precision and rigour.
"""), E("""
—¿Cómo justifico el tamaño de la muestra? —Escribe: «Habida cuenta de las limitaciones presupuestarias, se optó por una muestra reducida». | How do I justify the sample size? — Write: "In view of budget constraints, a small sample was chosen."
En aras de la claridad, los resultados se presentan agrupados por región. | For the sake of clarity, the results are presented grouped by region.
A tenor de los datos obtenidos, cabe afirmar que se confirma la hipótesis inicial. | In the light of the data obtained, it can be stated that the initial hypothesis is confirmed.
"""))

n_d = n_e = 0
for t, (c, lines, ex) in U.items():
    k = s.find('"t":' + json.dumps(t, ensure_ascii=False) + ',"intro"')
    assert k > 0, "unit not found: " + t
    st = s.rfind("{", 0, k)
    u, en = dec.raw_decode(s, st)
    seen = {x[0] for x in u.get("e", [])}
    add = [x for x in ex if x[0] not in seen]
    u["e"] = u.get("e", []) + add
    u["dd"] = [{"c": c, "l": lines}]
    n_d += 1; n_e += len(add)
    s = s[:st] + json.dumps(u, ensure_ascii=False, separators=(",", ":")) + s[en:]
open(P, "w", encoding="utf-8").write(s)
print("units", len(U), "conversations", n_d, "examples added", n_e)
