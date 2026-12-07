# Sentence patterns 51–100: obligation and advice, plans, requests and offers, questions, place and existence.
P = [
("obligacion", "a1", "Tengo que + infinitive", "I have to …", "Personal obligation. No tengo que = I don't have to.", [
 ("pres", "Tengo que trabajar el sábado.", "I have to work on Saturday."),
 ("impf", "Tenía que estudiar, pero salí.", "I had to study, but I went out."),
 ("pret", "Tuve que esperar una hora.", "I had to wait an hour."),
 ("fut", "Vas a tener que hablar con él.", "You're going to have to talk to him.")]),
("obligacion", "a1", "Hay que + infinitive", "You have to / One must …", "Hay que states a general rule for everyone, nobody in particular: Hay que llegar temprano. For a person's own obligation, use tener que.", [
 ("pres", "Hay que llegar temprano.", "You have to arrive early."),
 ("impf", "Había que esperar mucho.", "You had to wait a long time."),
 ("pret", "Hubo que cancelar el viaje.", "The trip had to be cancelled."),
 ("fut", "Habrá que pensarlo.", "We'll have to think about it.")]),
("obligacion", "a2", "Debo / Debería + infinitive", "I must / I should …", "Debo is a duty; debería, the conditional, is softer advice: Deberías descansar (You should rest).", [
 ("pres", "Debes descansar más.", "You must rest more."),
 ("cond", "Deberías ir al médico.", "You should go to the doctor."),
 ("impf", "Debía pagar el alquiler ayer.", "I was supposed to pay the rent yesterday."),
 ("cond", "No deberías haber dicho eso.", "You shouldn't have said that.")]),
("obligacion", "a2", "Es necesario / importante + infinitive / que + subjunctive", "It's necessary / important to …", "With a person after que, the verb goes into the subjunctive: Es importante que vengas. With no one in particular, use the infinitive: Es importante descansar.", [
 ("pres", "Es importante beber mucha agua.", "It's important to drink plenty of water."),
 ("subj", "Es necesario que traigas tu pasaporte.", "You need to bring your passport."),
 ("impsub", "Era importante que llegaras a tiempo.", "It was important for you to arrive on time."),
 ("fut", "Será necesario cambiar el plan.", "It will be necessary to change the plan.")]),
("obligacion", "a2", "No hace falta + infinitive / que + subjunctive", "There's no need to …", "Polite way to turn down help: no hace falta, gracias.", [
 ("pres", "No hace falta reservar.", "There's no need to book."),
 ("subj", "No hace falta que vengas.", "You don't need to come."),
 ("impf", "No hacía falta traer nada.", "There was no need to bring anything."),
 ("pret", "No hizo falta llamar a nadie.", "There was no need to call anyone.")]),
("obligacion", "a2", "Te aconsejo que + subjunctive", "I advise you to …", "Also: te recomiendo que, te sugiero que + subjunctive.", [
 ("subj", "Te aconsejo que hables con tu jefe.", "I advise you to talk to your boss."),
 ("subj", "Te recomiendo que pruebes el sancocho.", "I recommend you try the sancocho."),
 ("impsub", "Me aconsejó que descansara.", "She advised me to rest."),
 ("impsub", "Nos recomendaron que fuéramos temprano.", "They recommended we go early.")]),
("obligacion", "b1", "Si yo fuera tú, + conditional", "If I were you, …", "Also: yo que tú + conditional, yo en tu lugar + conditional.", [
 ("cond", "Si yo fuera tú, aceptaría la oferta.", "If I were you, I'd accept the offer."),
 ("cond", "Yo que tú, no diría nada.", "If I were you, I wouldn't say anything."),
 ("cond", "Yo en tu lugar, buscaría otro apartamento.", "In your place, I'd look for another apartment."),
 ("cond", "Yo que tú, lo habría hecho antes.", "If I were you, I'd have done it earlier.")]),
("obligacion", "a2", "Lo mejor es + infinitive / que + subjunctive", "The best thing is to …", "Great for giving advice and in DELE oral tasks.", [
 ("pres", "Lo mejor es esperar.", "The best thing is to wait."),
 ("subj", "Lo mejor es que se lo digas pronto.", "The best thing is for you to tell him soon."),
 ("pret", "Lo mejor fue no decir nada.", "The best thing was not to say anything."),
 ("cond", "Lo mejor sería salir temprano.", "The best thing would be to leave early.")]),
("obligacion", "a2", "No es necesario / No tienes que + infinitive", "You don't have to …", "No tener que = no obligation (not 'must not').", [
 ("pres", "No tienes que pagar nada.", "You don't have to pay anything."),
 ("impf", "No teníamos que llevar uniforme.", "We didn't have to wear a uniform."),
 ("fut", "No vas a tener que esperar.", "You won't have to wait."),
 ("pres", "No es necesario traer comida.", "It's not necessary to bring food.")]),
("obligacion", "b1", "Más vale + infinitive / que + subjunctive", "You'd better …", "Más vale prevenir que curar = better safe than sorry.", [
 ("pres", "Más vale llevar paraguas.", "You'd better take an umbrella."),
 ("subj", "Más vale que te des prisa.", "You'd better hurry."),
 ("impsub", "Más valdría que lo pensaras bien.", "You'd better think it over."),
 ("pres", "Más vale tarde que nunca.", "Better late than never.")]),
("planes", "a1", "Voy a + infinitive", "I'm going to …", "The most common way to talk about the future in conversation.", [
 ("fut", "Voy a visitar a mis padres este fin de semana.", "I'm going to visit my parents this weekend."),
 ("impf", "Iba a llamarte, pero se me olvidó.", "I was going to call you, but I forgot."),
 ("fut", "¿Qué vas a hacer esta noche?", "What are you going to do tonight?"),
 ("fut", "No vamos a llegar a tiempo.", "We're not going to make it on time.")]),
("planes", "a2", "Pienso + infinitive", "I'm thinking of … / I plan to …", "Pensar + infinitive means to intend to, to be planning to: Pienso viajar en diciembre.", [
 ("pres", "Pienso estudiar en el extranjero.", "I'm planning to study abroad."),
 ("impf", "Pensaba ir, pero llovió.", "I was planning to go, but it rained."),
 ("pres", "¿Piensas venir a la boda?", "Are you planning to come to the wedding?"),
 ("pres", "No pienso volver a ese restaurante.", "I'm not going back to that restaurant.")]),
("planes", "a2", "Tengo pensado + infinitive", "I've got it in mind to …", "Tener pensado presents a plan you've already thought through: Tengo pensado mudarme en enero (I'm planning to move in January).", [
 ("pres", "Tengo pensado mudarme en enero.", "I'm planning to move in January."),
 ("impf", "Tenía pensado llamarte hoy.", "I was planning to call you today."),
 ("pres", "¿Qué tienes pensado hacer en vacaciones?", "What have you got planned for the holidays?"),
 ("pres", "Tenemos pensado abrir un negocio.", "We're planning to open a business.")]),
("planes", "a1", "Este fin de semana + future / present", "This weekend I …", "The present often works for fixed plans: este sábado juego al fútbol.", [
 ("pres", "Este sábado juego al fútbol con mis amigos.", "This Saturday I'm playing football with my friends."),
 ("fut", "Este fin de semana voy a descansar.", "This weekend I'm going to rest."),
 ("fut", "El próximo año viajaré a Perú.", "Next year I'll travel to Peru."),
 ("pret", "El fin de semana pasado fui a la playa.", "Last weekend I went to the beach.")]),
("planes", "a2", "¿Nos vemos en / a …? · Quedamos en …", "Shall we meet …? · We agreed to …", "Nos vemos for meeting up; quedar en = to agree on (quedar con alguien, 'meet up', is mainly Spain).", [
 ("pres", "¿Nos vemos a las siete en la plaza?", "Shall we meet at seven in the square?"),
 ("pret", "Quedamos en vernos el lunes.", "We agreed to meet on Monday."),
 ("pret", "Ayer salí con unos amigos.", "Yesterday I went out with some friends."),
 ("fut", "Vamos a vernos para cenar.", "We're going to meet for dinner.")]),
("planes", "a1", "¿Por qué no + present?", "Why don't we …?", "A friendly suggestion: ¿por qué no vamos al cine?", [
 ("pres", "¿Por qué no vamos al cine?", "Why don't we go to the cinema?"),
 ("pres", "¿Por qué no le preguntas a tu jefe?", "Why don't you ask your boss?"),
 ("impsub", "¿Y si fuéramos mañana?", "What if we went tomorrow?"),
 ("pres", "¿Qué tal si cenamos fuera?", "How about we eat out?")]),
("planes", "a1", "Vamos a + infinitive", "Let's …", "Vamos a + infinitive = let's (also 'we're going to').", [
 ("fut", "¡Vamos a bailar!", "Let's dance!"),
 ("imp", "¡Vámonos, que es tarde!", "Let's go, it's late!"),
 ("fut", "Vamos a ver qué pasa.", "Let's see what happens."),
 ("imp", "Hagamos una pausa.", "Let's take a break.")]),
("planes", "a2", "Estoy a punto de + infinitive", "I'm about to …", "It means something is about to happen any second: Estoy a punto de salir (I'm just about to leave).", [
 ("pres", "Estoy a punto de salir.", "I'm about to leave."),
 ("impf", "Estaba a punto de llamarte.", "I was just about to call you."),
 ("pret", "Estuve a punto de perder el avión.", "I almost missed the plane."),
 ("pres", "La película está a punto de empezar.", "The film is about to start.")]),
("planes", "a2", "Cuando + subjunctive, + future", "When I …, I'll …", "A future moment after cuando takes the subjunctive, because it hasn't happened yet: Cuando llegues, te llamaré. Never “cuando llegarás”.", [
 ("subj", "Cuando llegue, te llamo.", "When I arrive, I'll call you."),
 ("subj", "Cuando tenga dinero, me compraré un carro.", "When I have money, I'll buy a car."),
 ("pres", "Cuando llego a casa, me ducho.", "When I get home, I shower. (habit)"),
 ("pret", "Cuando llegué, ya se habían ido.", "When I arrived, they had already left.")]),
("planes", "b1", "Antes de + infinitive / que + subjunctive", "Before …", "Same subject: antes de salir; different subject: antes de que salgas.", [
 ("imp", "Lávate las manos antes de comer.", "Wash your hands before eating."),
 ("subj", "Llámame antes de que salgas.", "Call me before you leave."),
 ("pret", "Antes de irme, cerré todas las ventanas.", "Before leaving, I closed all the windows."),
 ("impsub", "Se fue antes de que yo llegara.", "He left before I arrived.")]),
("pedir", "a1", "¿Me das + noun?", "Can I have …? / Give me …", "Asking in the present is normal and friendly: ¿Me das un vaso? Use ¿me da…? with usted.", [
 ("pres", "¿Me das un vaso de agua?", "Can I have a glass of water?"),
 ("pres", "¿Me da la cuenta, por favor?", "Can I have the bill, please?"),
 ("cond", "¿Me darías tu número?", "Would you give me your number?"),
 ("imp", "Dame un minuto.", "Give me a minute.")]),
("pedir", "a1", "¿Me pasas + noun?", "Can you pass me …?", "The everyday way to ask at the table: ¿Me pasas la sal? (Can you pass me the salt?)", [
 ("pres", "¿Me pasas la sal?", "Can you pass me the salt?"),
 ("imp", "Pásame el control, por favor.", "Pass me the remote, please."),
 ("pres", "¿Me pasa el pan, por favor?", "Could you pass me the bread, please? (formal)"),
 ("pret", "¿Me pasaste el archivo?", "Did you send me the file?")]),
("pedir", "a1", "Quisiera + noun / infinitive", "I would like …", "Quisiera is a softened form of querer, more polite than quiero: Quisiera un café, por favor. Use it in shops, restaurants and offices.", [
 ("cond", "Quisiera una habitación doble.", "I'd like a double room."),
 ("cond", "Quisiera hablar con el señor Pérez.", "I'd like to speak to Mr Pérez."),
 ("cond", "Quisiera saber el precio.", "I'd like to know the price."),
 ("cond", "Quisiéramos hacer una reserva.", "We'd like to make a reservation.")]),
("pedir", "a2", "¿Te importa si + present?", "Do you mind if I …?", "It asks “Do you mind if…?”: ¿Te importa si abro la ventana? With usted: ¿Le importa…? The polite answer is No, para nada (Not at all).", [
 ("pres", "¿Te importa si abro la ventana?", "Do you mind if I open the window?"),
 ("pres", "¿Le importa si me siento aquí?", "Do you mind if I sit here? (formal)"),
 ("cond", "¿Te importaría esperar un momento?", "Would you mind waiting a moment?"),
 ("pres", "No, para nada. Siéntate.", "No, not at all. Sit down.")]),
("pedir", "a2", "¿Me haces un favor?", "Can you do me a favour?", "Then the request: ¿me haces un favor? ¿me cuidas el perro?", [
 ("pres", "¿Me haces un favor? ¿Me cuidas la maleta?", "Can you do me a favour? Can you watch my suitcase?"),
 ("cond", "¿Me harías un favor?", "Would you do me a favour?"),
 ("pret", "Me hizo un gran favor.", "He did me a big favour."),
 ("fut", "Te voy a pedir un favor.", "I'm going to ask you a favour.")]),
("pedir", "a1", "¿Quieres + noun / infinitive?", "Do you want …? / Would you like …?", "The simplest way to offer something or invite someone: ¿Quieres un café? ¿Quieres venir?", [
 ("pres", "¿Quieres un café?", "Would you like a coffee?"),
 ("pres", "¿Quieres venir con nosotros?", "Do you want to come with us?"),
 ("impf", "¿Querías algo más?", "Did you want anything else?"),
 ("cond", "¿Querrías ayudarme?", "Would you be willing to help me?")]),
("pedir", "a2", "Te invito a + noun / infinitive", "I'm inviting you to … / It's on me", "Te invito = I'm paying. Invitar a alguien a algo.", [
 ("pres", "Te invito a un café.", "I'll buy you a coffee."),
 ("pres", "Hoy invito yo.", "Today it's on me."),
 ("pret", "Me invitó a su cumpleaños.", "She invited me to her birthday."),
 ("fut", "Te voy a invitar a cenar.", "I'm going to take you out to dinner.")]),
("pedir", "a2", "Te pido que + subjunctive", "I'm asking you to …", "Pedir (ask for) + que + subjunctive; preguntar is for questions.", [
 ("subj", "Te pido que me escuches.", "I'm asking you to listen to me."),
 ("impsub", "Me pidió que la llamara.", "She asked me to call her."),
 ("subj", "Les pido que apaguen el celular.", "I ask you all to switch off your phones."),
 ("impsub", "Nos pidieron que esperáramos afuera.", "They asked us to wait outside.")]),
("pedir", "a1", "¿Puedo + infinitive?", "May I …? / Can I …?", "Poder in the present asks for permission: ¿Puedo pasar? (May I come in?) ¿Podría…? is even more polite.", [
 ("pres", "¿Puedo pasar?", "May I come in?"),
 ("pres", "¿Puedo probarme esta camisa?", "Can I try on this shirt?"),
 ("cond", "¿Podría usar el baño?", "Could I use the bathroom?"),
 ("pres", "¿Se puede fumar aquí?", "Can you smoke here?")]),
("pedir", "a2", "¿Te ayudo con + noun?", "Shall I help you with …?", "Offering help with the present tense: ¿te ayudo? ¿te llevo?", [
 ("pres", "¿Te ayudo con las bolsas?", "Shall I help you with the bags?"),
 ("pres", "¿Te llevo a tu casa?", "Shall I give you a ride home?"),
 ("subj", "¿Quieres que te ayude?", "Do you want me to help you?"),
 ("fut", "Ahora te ayudo, espera un momento.", "I'll help you in a moment, wait a sec.")]),
("preguntas", "a1", "¿Dónde está + noun?", "Where is …?", "Location always takes estar: ¿Dónde está el banco? To ask whether one exists at all, use hay: ¿Hay un banco por aquí?", [
 ("pres", "¿Dónde está la parada del autobús?", "Where's the bus stop?"),
 ("impf", "¿Dónde estabas anoche?", "Where were you last night?"),
 ("pret", "¿Dónde estuviste de vacaciones?", "Where were you on holiday?"),
 ("fut", "¿Dónde vas a estar mañana?", "Where are you going to be tomorrow?")]),
("preguntas", "a1", "¿Cuánto cuesta + noun?", "How much is …?", "The verb agrees with what you're buying: ¿Cuánto cuesta el libro? (one thing), ¿Cuánto cuestan los libros? (several).", [
 ("pres", "¿Cuánto cuesta esta camisa?", "How much is this shirt?"),
 ("pres", "¿Cuánto cuestan los zapatos?", "How much are the shoes?"),
 ("pret", "¿Cuánto te costó el viaje?", "How much did the trip cost you?"),
 ("fut", "¿Cuánto va a costar la reparación?", "How much is the repair going to cost?")]),
("preguntas", "a1", "¿A qué hora + verb?", "What time …?", "Answer with a la / a las: a la una, a las ocho.", [
 ("pres", "¿A qué hora abre el banco?", "What time does the bank open?"),
 ("pret", "¿A qué hora llegaste?", "What time did you arrive?"),
 ("fut", "¿A qué hora vas a salir?", "What time are you going to leave?"),
 ("impf", "¿A qué hora cerraban antes?", "What time did they use to close?")]),
("preguntas", "a1", "¿Qué hora es?", "What time is it?", "Only one o'clock is singular: Es la una. From two onward it's plural, because you're counting hours: Son las dos, son las tres.", [
 ("pres", "¿Qué hora es? —Son las tres y media.", "What time is it? —It's half past three."),
 ("impf", "Eran las diez cuando llegué.", "It was ten o'clock when I arrived."),
 ("pres", "¿Tienes hora?", "Have you got the time?"),
 ("fut", "Serán las nueve más o menos.", "It must be about nine.")]),
("preguntas", "a1", "¿Por qué + verb? — Porque …", "Why …? — Because …", "Por qué (two words, tilde) asks; porque (one word) answers.", [
 ("pres", "¿Por qué no vienes? —Porque estoy cansado.", "Why aren't you coming? —Because I'm tired."),
 ("pret", "¿Por qué te fuiste tan temprano?", "Why did you leave so early?"),
 ("impf", "¿Por qué estabas triste?", "Why were you sad?"),
 ("fut", "¿Por qué no vas a ir?", "Why aren't you going to go?")]),
("preguntas", "a1", "¿Cuándo + verb?", "When …?", "Cuándo with a tilde in questions; cuando without it in statements.", [
 ("pres", "¿Cuándo empiezas el trabajo nuevo?", "When do you start the new job?"),
 ("pret", "¿Cuándo llegaste a Panamá?", "When did you get to Panama?"),
 ("fut", "¿Cuándo vas a volver?", "When are you going to come back?"),
 ("pres", "¿Cuándo es tu cumpleaños?", "When's your birthday?")]),
("preguntas", "a1", "¿Cómo se dice + word + en español?", "How do you say … in Spanish?", "Use it to ask for a word you don't know: ¿Cómo se dice “key” en español? To ask what a word means: ¿Qué significa…?", [
 ("pres", "¿Cómo se dice «window» en español?", "How do you say 'window' in Spanish?"),
 ("pres", "¿Qué significa «chévere»?", "What does 'chévere' mean?"),
 ("pres", "¿Cómo se escribe tu apellido?", "How do you spell your surname?"),
 ("pres", "¿Cómo se pronuncia esta palabra?", "How do you pronounce this word?")]),
("preguntas", "a1", "¿Qué + verb?", "What …?", "Qué asks for a definition or thing: ¿qué haces? ¿qué quieres?", [
 ("pres", "¿Qué haces este fin de semana?", "What are you doing this weekend?"),
 ("pret", "¿Qué hiciste ayer?", "What did you do yesterday?"),
 ("perf", "¿Qué ha pasado?", "What's happened?"),
 ("fut", "¿Qué vas a comer?", "What are you going to eat?")]),
("preguntas", "a1", "¿Cuál es + noun?", "What / Which is …?", "Cuál for choosing among options: ¿cuál es tu número?", [
 ("pres", "¿Cuál es tu número de teléfono?", "What's your phone number?"),
 ("pres", "¿Cuál prefieres, el rojo o el azul?", "Which do you prefer, the red or the blue?"),
 ("pret", "¿Cuál fue el mejor momento del viaje?", "What was the best moment of the trip?"),
 ("impf", "¿Cuál era tu comida favorita de niño?", "What was your favourite food as a child?")]),
("preguntas", "a1", "¿Quién + verb?", "Who …?", "Quién agrees in number: ¿Quién viene? (one person), ¿Quiénes vienen? (several).", [
 ("pres", "¿Quién es esa chica?", "Who's that girl?"),
 ("pret", "¿Quién llamó?", "Who called?"),
 ("perf", "¿Quién ha dejado esto aquí?", "Who left this here?"),
 ("fut", "¿Quiénes van a venir a la fiesta?", "Who's going to come to the party?")]),
("preguntas", "a1", "¿Cuánto tiempo + verb?", "How long …?", "¿Cuánto tiempo hace que…? = How long has it been since…?", [
 ("pres", "¿Cuánto tiempo tarda el viaje?", "How long does the trip take?"),
 ("pret", "¿Cuánto tiempo estuviste en México?", "How long were you in Mexico?"),
 ("pres", "¿Cuánto tiempo hace que vives aquí?", "How long have you lived here?"),
 ("fut", "¿Cuánto tiempo te vas a quedar?", "How long are you going to stay?")]),
("preguntas", "a2", "¿Sabes si + verb?", "Do you know if …?", "An indirect yes/no question uses si, without a tilde, like English “whether”: ¿Sabes si abre hoy? (Do you know if it's open today?)", [
 ("pres", "¿Sabes si la farmacia está abierta?", "Do you know if the pharmacy is open?"),
 ("pret", "¿Sabes si llegó el paquete?", "Do you know if the parcel arrived?"),
 ("fut", "¿Sabes si va a llover?", "Do you know if it's going to rain?"),
 ("cond", "¿Me podrías decir si hay mesa libre?", "Could you tell me if there's a free table?")]),
("ubicacion", "a1", "Hay + noun", "There is / There are …", "Hay for existence; está for where a specific thing is.", [
 ("pres", "Hay un supermercado cerca de aquí.", "There's a supermarket near here."),
 ("impf", "Había mucha gente en la playa.", "There were a lot of people at the beach."),
 ("pret", "Hubo un accidente en la autopista.", "There was an accident on the motorway."),
 ("fut", "Va a haber una fiesta el sábado.", "There's going to be a party on Saturday.")]),
("ubicacion", "a1", "¿Hay + noun + por aquí?", "Is there … around here?", "Hay asks whether something exists nearby: ¿Hay una farmacia por aquí? (Is there a pharmacy around here?) — perfect for asking directions.", [
 ("pres", "¿Hay un cajero por aquí?", "Is there an ATM around here?"),
 ("pres", "¿Hay wifi en el hotel?", "Is there wifi in the hotel?"),
 ("impf", "¿Había algo interesante?", "Was there anything interesting?"),
 ("perf", "¿Ha habido algún problema?", "Has there been any problem?")]),
("ubicacion", "a1", "Está + location", "It's (located) …", "Estar for where things and people are: está al lado de…", [
 ("pres", "El banco está al lado de la farmacia.", "The bank is next to the pharmacy."),
 ("impf", "Las llaves estaban en la mesa.", "The keys were on the table."),
 ("pret", "Estuvimos en Panamá tres días.", "We were in Panama for three days."),
 ("fut", "Estaré en la oficina toda la tarde.", "I'll be at the office all afternoon.")]),
("ubicacion", "a1", "Está cerca de / lejos de + place", "It's near / far from …", "Cerca de, lejos de, al lado de, enfrente de, detrás de.", [
 ("pres", "Mi casa está cerca del metro.", "My house is near the metro."),
 ("pres", "El aeropuerto está lejos del centro.", "The airport is far from the centre."),
 ("impf", "El colegio estaba enfrente de mi casa.", "The school was opposite my house."),
 ("pres", "¿Está muy lejos de aquí?", "Is it very far from here?")]),
("ubicacion", "a2", "Queda + location", "It's (located) …", "Very common in Latin America for places: ¿dónde queda el hotel?", [
 ("pres", "¿Dónde queda el hospital?", "Where's the hospital?"),
 ("pres", "Queda a dos cuadras de aquí.", "It's two blocks from here."),
 ("impf", "La tienda quedaba en la esquina.", "The shop was on the corner."),
 ("pres", "Me queda muy lejos.", "It's very far for me.")]),
("ubicacion", "a2", "Se encuentra + location", "It's located …", "Encontrarse means “to be located”, more formal than estar: La oficina se encuentra en el segundo piso.", [
 ("pres", "El museo se encuentra en el casco antiguo.", "The museum is located in the old town."),
 ("pres", "La oficina se encuentra en el tercer piso.", "The office is on the third floor."),
 ("impf", "El edificio se encontraba en mal estado.", "The building was in poor condition."),
 ("pres", "¿Dónde se encuentra la salida?", "Where's the exit?")]),
("ubicacion", "a1", "Aquí / Ahí / Allí + verb", "Here / There …", "Aquí (near me), ahí (near you), allí (far from both).", [
 ("pres", "Aquí tienes tu café.", "Here's your coffee."),
 ("pres", "Ahí está el baño.", "The bathroom is there."),
 ("pret", "Allí conocí a mi esposa.", "That's where I met my wife."),
 ("fut", "Te espero aquí.", "I'll wait for you here.")]),
]
