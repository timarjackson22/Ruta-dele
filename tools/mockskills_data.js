/* v345: short DELE-style skills tasks for each level's mock test (tools/mockskills.js draws them).
   One sample per prueba, modelled on the real exam's task at that level (Instituto Cervantes specifications:
   A1/A2/B1/B2 2020 — four pruebas; C1/C2 2024 — integrated pruebas). Short versions: fewer questions, fewer words.
   p   = index of the prueba in L.exam.tests (its official name is shown from there)
   k   = "read" | "listen" | "write" | "speak"
   like = which real task it is modelled on (shown in small)
   ins = instruction in Spanish (as on the exam); en = English help (A1–B1 only)
   text = reading text (paragraphs joined by \n); audio = [[speaker, line]…] (two voices); q = [question, [options], correct]
   write: words [min, max], pts = content points [label, regex], model = a model answer
   speak: secs = suggested speaking time, cues = what to cover, pts as above, model */
const MOCK_SK = {
  a1: [
    { p: 0, k: "read", like: "Tarea 1 · a short personal message", ins: "Lea el correo de Marta y conteste a las preguntas.", en: "Read Marta's email and answer the questions.",
      text: "¡Hola, Laura!\nYa estoy en Panamá. Vivo con una familia muy simpática en el barrio de El Cangrejo. Por las mañanas tengo clases de español de nueve a una. Por las tardes voy a la playa o al Casco Viejo con mis compañeros.\nEl sábado es el cumpleaños de Ana, la hija de la familia. ¿Qué le puedo regalar? Le gustan mucho los libros y la música.\nUn beso,\nMarta",
      q: [["¿Dónde vive Marta?", ["En un hotel", "Con una familia", "Sola en un piso"], 1],
          ["¿Cuándo tiene clases?", ["Por la mañana", "Por la tarde", "Por la noche"], 0],
          ["¿Qué le gusta a Ana?", ["La playa", "Los libros", "El cine"], 1]] },
    { p: 1, k: "listen", like: "Tarea 1 · short everyday conversations", ins: "Escuche las conversaciones y conteste a las preguntas.", en: "Listen to the conversations and answer the questions.",
      audio: [["A", "Perdone, ¿a qué hora sale el autobús para David?"], ["B", "A las tres y media, de la terminal de Albrook."], ["A", "¿Y cuánto cuesta el billete?"], ["B", "Dieciocho dólares."]],
      q: [["¿A qué hora sale el autobús?", ["A las 3:00", "A las 3:30", "A las 4:30"], 1], ["¿Cuánto cuesta el billete?", ["8 dólares", "18 dólares", "80 dólares"], 1]] },
    { p: 1, k: "listen", like: "Tarea 3 · a message on the phone", ins: "Escuche el mensaje y conteste.", en: "Listen to the message and answer.",
      audio: [["A", "Hola, Pedro, soy Lucía. Mañana no puedo ir al cine, tengo que trabajar. ¿Vamos el domingo por la tarde? Llámame, por favor."]],
      q: [["¿Qué quiere hacer Lucía?", ["Ir al cine el domingo", "Trabajar el domingo", "Ir al cine mañana"], 0]] },
    { p: 2, k: "write", like: "Tarea 2 · a short message (20–30 words)", ins: "Escriba un mensaje a un amigo: preséntese, diga dónde vive y qué le gusta hacer.", en: "Write a message to a friend: introduce yourself, say where you live and what you like doing.",
      words: [20, 35], pts: [["Greeting", /\b(hola|querid[oa]|buen[oa]s)\b/i], ["Who you are", /\b(me llamo|soy|mi nombre)\b/i], ["Where you live", /\b(vivo|mi casa|mi ciudad)\b/i], ["What you like", /\b(me gusta|me encanta|me gustan)\b/i], ["Goodbye", /\b(un abrazo|un beso|saludos|hasta pronto|chao|adiós)\b/i]],
      model: "¡Hola, Carlos! Me llamo Tom y soy de Canadá. Vivo en Ciudad de Panamá con mi familia. Me gusta mucho nadar y leer. ¿Y a ti? Un abrazo, Tom." },
    { p: 3, k: "speak", like: "Tarea 1 · presenting yourself", ins: "Preséntese: hable de los temas de la lista.", en: "Introduce yourself, covering the points in the list.",
      secs: 45, cues: ["nombre", "edad", "nacionalidad", "profesión", "lenguas que habla"],
      pts: [["Name", /\b(me llamo|soy|mi nombre)\b/i], ["Age", /\b(tengo \S+ años|años)\b/i], ["Nationality", /\b(soy de|soy [a-záéíóúñ]+(ano|ana|és|esa|ense|eño|eña|ino|ina))\b/i], ["Job", /\b(trabajo|soy (profesor|estudiante|médic|ingenier|enfermer|abogad)|estudio)\b/i], ["Languages", /\b(hablo|inglés|español|francés)\b/i]],
      model: "Hola, me llamo Ana. Tengo treinta años y soy canadiense. Soy enfermera y trabajo en un hospital. Hablo inglés, francés y un poco de español." }
  ],
  a2: [
    { p: 0, k: "read", like: "Tarea 2 · notices and short ads", ins: "Lea los anuncios y conteste a las preguntas.", en: "Read the notices and answer the questions.",
      text: "PISCINA MUNICIPAL. Horario de verano: de lunes a sábado, de 9:00 a 20:00. Los domingos, cerrado. Niños menores de 12 años, entrada gratis.\nSE ALQUILA HABITACIÓN en piso compartido, cerca de la universidad. 250 dólares al mes con agua y luz incluidas. Solo estudiantes. Llamar por la tarde.",
      q: [["¿Cuándo está cerrada la piscina?", ["El sábado", "El domingo", "El lunes"], 1],
          ["¿Quién no paga en la piscina?", ["Los estudiantes", "Los niños pequeños", "Los mayores"], 1],
          ["La habitación…", ["es para estudiantes", "no incluye la luz", "está lejos de la universidad"], 0]] },
    { p: 1, k: "listen", like: "Tarea 2 · announcements", ins: "Escuche el anuncio y conteste.", en: "Listen to the announcement and answer.",
      audio: [["A", "Atención, señores pasajeros: el vuelo 405 con destino a Bogotá sale con retraso. La nueva hora de salida es las once y cuarto, por la puerta doce. Gracias."]],
      q: [["¿Qué pasa con el vuelo?", ["Está cancelado", "Sale tarde", "Sale antes"], 1], ["¿Por qué puerta sale?", ["La 2", "La 12", "La 15"], 1]] },
    { p: 1, k: "listen", like: "Tarea 4 · a conversation", ins: "Escuche la conversación y conteste.", en: "Listen to the conversation and answer.",
      audio: [["A", "¿Qué tal el fin de semana?"], ["B", "Muy bien. Fui a Boquete con mi hermana. Hizo un poco de frío, pero subimos al volcán Barú."], ["A", "¡Qué bien! ¿Y volvisteis el domingo?"], ["B", "No, el lunes por la mañana, en autobús."]],
      q: [["¿Con quién fue a Boquete?", ["Con su hermana", "Con su madre", "Sola"], 0], ["¿Cuándo volvió?", ["El domingo", "El lunes", "El sábado"], 1]] },
    { p: 2, k: "write", like: "Tarea 1 · answer a message (short version)", ins: "Su amiga le escribe: “¿Qué hiciste el fin de semana?”. Contéstele: dónde fue, con quién y qué hizo.", en: "Your friend asks what you did at the weekend. Reply: where you went, who with, what you did.",
      words: [40, 70], pts: [["Greeting", /\b(hola|querid[oa])\b/i], ["Where (past)", /\b(fui|fuimos|estuve|estuvimos|visité|viajé)\b/i], ["Who with", /\bcon (mi|mis|un|una|unos|unas)\b/i], ["What you did (past)", /\b[a-záéíóúñ]+(é|ó|amos|imos|aron|ieron)\b/i], ["Goodbye", /\b(un abrazo|un beso|saludos|hasta pronto|besos)\b/i]],
      model: "¡Hola, Marta! El fin de semana fui a la playa con mis primos. El sábado nadamos y comimos pescado en un restaurante pequeño. El domingo descansé en casa y vi una película. Fue un fin de semana muy tranquilo. ¿Y tú, qué hiciste? Un abrazo." },
    { p: 3, k: "speak", like: "Tarea 2 · describe a photo", ins: "Describa la foto: dónde están, qué hacen y cómo son las personas.", en: "Describe the photo: where they are, what they are doing, what the people are like.",
      scene: "📷 Una familia en un mercado: una mujer mayor compra fruta, un niño lleva una bolsa, un hombre paga. Hace sol.",
      secs: 60, cues: ["dónde están", "qué hacen (estar + gerundio)", "cómo son", "qué tiempo hace"],
      pts: [["Where", /\b(en un|en el|en una|están en|hay)\b/i], ["Actions (estar + -ndo)", /\b(está|están) \S+(ando|iendo)\b/i], ["Description", /\b(es|son|lleva|tiene) \S+/i], ["Weather", /\b(hace sol|hace calor|llueve|hace buen tiempo)\b/i]],
      model: "En la foto hay una familia en un mercado. Una mujer mayor está comprando fruta y un niño está llevando una bolsa. El hombre está pagando. La mujer es mayor y lleva un sombrero. Parecen contentos. Hace sol y calor." }
  ],
  b1: [
    { p: 0, k: "read", like: "Tarea 2 · a longer text with questions", ins: "Lea el texto y elija la respuesta correcta.", en: "Read the text and choose the right answer.",
      text: "Hace cinco años, Rosa dejó su trabajo en un banco de Bogotá para abrir una pequeña cafetería en su pueblo. “Al principio fue muy difícil: trabajaba catorce horas al día y no ganaba casi nada”, recuerda. Ahora la cafetería es famosa por sus postres caseros y tiene cuatro empleados. Rosa dice que no volvería a la ciudad: “Aquí tengo menos dinero, pero mucha más calidad de vida”.",
      q: [["¿Por qué fue difícil el principio?", ["Porque no tenía clientes extranjeros", "Porque trabajaba mucho y ganaba poco", "Porque no sabía cocinar"], 1],
          ["Hoy la cafetería…", ["tiene problemas económicos", "es conocida por sus dulces", "va a cerrar"], 1],
          ["Según Rosa, en el pueblo…", ["vive mejor que en la ciudad", "gana más que en el banco", "quiere volver a Bogotá"], 0]] },
    { p: 1, k: "listen", like: "Tarea 3 · a radio item", ins: "Escuche la noticia y conteste.", en: "Listen to the news item and answer.",
      audio: [["A", "El ayuntamiento ha anunciado que, a partir del próximo mes, el centro histórico será peatonal los fines de semana. Los coches solo podrán entrar de lunes a viernes, y los vecinos tendrán un permiso especial."]],
      q: [["¿Qué cambia?", ["No habrá coches en el centro el fin de semana", "El centro cierra los lunes", "Los vecinos no podrán entrar"], 0]] },
    { p: 1, k: "listen", like: "Tarea 5 · a conversation between friends", ins: "Escuche la conversación y conteste.", en: "Listen and answer.",
      audio: [["A", "Oye, ¿al final aceptaste el trabajo en Medellín?"], ["B", "Todavía no. Me pagan más, pero tendría que mudarme y mi pareja no quiere dejar su trabajo aquí."], ["A", "Entiendo. ¿Y cuándo tienes que contestar?"], ["B", "Antes del viernes. Si fuera solo por mí, ya habría dicho que sí."]],
      q: [["¿Por qué duda?", ["El sueldo es bajo", "Su pareja no quiere mudarse", "No le gusta Medellín"], 1], ["¿Cuándo tiene que decidir?", ["Hoy", "Antes del viernes", "El mes que viene"], 1]] },
    { p: 2, k: "write", like: "Tarea 1 · an email (short version)", ins: "Escriba un correo a un amigo para recomendarle un lugar que visitó: cuándo fue, qué le gustó y por qué debería ir.", en: "Write an email recommending a place you visited: when, what you liked, why your friend should go.",
      words: [60, 100], pts: [["Greeting", /\b(hola|querid[oa])\b/i], ["When you went (past)", /\b(fui|estuve|visité|el año pasado|hace \S+|el verano pasado)\b/i], ["What you liked", /\b(me gustó|me encantó|me gustaron|lo mejor)\b/i], ["Recommendation", /\b(te recomiendo|deberías|tienes que|vale la pena)\b/i], ["Linking words", /\b(porque|además|sin embargo|aunque|por eso)\b/i], ["Goodbye", /\b(un abrazo|saludos|besos|hasta pronto)\b/i]],
      model: "¡Hola, Javier! El verano pasado estuve en Cartagena y me encantó. Lo mejor fue pasear por la ciudad amurallada por la noche, porque hace menos calor y hay música en todas partes. Además, la comida es buenísima y no es cara. Te recomiendo ir en marzo, cuando no hay tantos turistas. Si vas, tienes que probar las arepas de huevo. Un abrazo, Sam." },
    { p: 3, k: "speak", like: "Tarea 1 · a short presentation on a topic", ins: "Hable sobre este tema: “Una persona importante en mi vida”. Diga quién es, cómo la conoció y por qué es importante.", en: "Talk about an important person in your life: who, how you met, why they matter.",
      secs: 75, cues: ["quién es", "cómo y cuándo la conoció (pasado)", "cómo es", "por qué es importante"],
      pts: [["Who", /\b(es mi|se llama|mi (madre|padre|abuel|amig|herman|profesor))/i], ["Past (how you met)", /\b(conocí|nos conocimos|cuando era|hace \S+ años)\b/i], ["Description", /\b(es (muy )?\S+|tiene|siempre)\b/i], ["Why (reasons)", /\b(porque|ya que|por eso|me enseñó|me ayudó)\b/i]],
      model: "Una persona muy importante en mi vida es mi abuela Carmen. La conocí, claro, cuando era pequeño, pero nos hicimos muy amigos cuando viví con ella en la universidad. Es una mujer muy tranquila y generosa. Es importante para mí porque me enseñó a cocinar y a no rendirme nunca." }
  ],
  b2: [
    { p: 0, k: "read", like: "Tarea 3 · put the missing sentences back", ins: "Lea el texto y elija el fragmento que falta en cada hueco.",
      text: "El teletrabajo llegó para quedarse. (1) ___ Sin embargo, muchos empleados reconocen que echan de menos el contacto con sus compañeros. (2) ___ Por eso, cada vez más empresas apuestan por un modelo híbrido.",
      q: [["Hueco 1", ["Según una encuesta reciente, el 60 % de los trabajadores prefiere trabajar desde casa al menos dos días.", "Por eso nadie quiere volver a la oficina.", "Las oficinas, en cambio, están más llenas que nunca."], 0],
          ["Hueco 2", ["Además, las reuniones por vídeo duran menos.", "La soledad y la falta de separación entre vida y trabajo son las quejas más frecuentes.", "En resumen, el modelo presencial ha desaparecido."], 1]] },
    { p: 1, k: "listen", like: "Tarea 4 · an interview", ins: "Escuche la entrevista y elija la opción correcta.",
      audio: [["A", "Usted dejó la abogacía para dedicarse a la cerámica. ¿No le dio miedo?"], ["B", "Muchísimo. Pero llevaba años sintiendo que mi trabajo no tenía sentido. Lo que más me costó no fue el dinero, sino explicárselo a mi familia."], ["A", "¿Y se arrepiente?"], ["B", "En absoluto. Gano la mitad, pero duermo el doble."]],
      q: [["¿Qué le resultó más difícil?", ["Ganar menos dinero", "Contárselo a su familia", "Aprender el oficio"], 1], ["¿Cómo se siente ahora?", ["Arrepentida", "Satisfecha con su decisión", "Preocupada por el dinero"], 1]] },
    { p: 2, k: "write", like: "Tarea 2 · an opinion text (short version)", ins: "Escriba un texto de opinión: “¿Deberían prohibirse los móviles en los colegios?”. Dé su opinión, argumentos a favor y en contra, y una conclusión.",
      words: [90, 130], pts: [["Your opinion", /\b(en mi opinión|creo que|considero que|desde mi punto de vista|pienso que)\b/i], ["Argument for", /\b(por un lado|en primer lugar|una ventaja|a favor)\b/i], ["Argument against", /\b(por otro lado|sin embargo|no obstante|en cambio|en contra)\b/i], ["Subjunctive", /\b(que (se )?\S+(e|en|a|an)\b|no creo que|es importante que|es necesario que)/i], ["Conclusion", /\b(en conclusión|para concluir|en resumen|en definitiva)\b/i]],
      model: "En mi opinión, prohibir por completo los móviles en los colegios no es la mejor solución. Por un lado, es cierto que distraen a los alumnos y favorecen el acoso en redes. Por otro lado, bien utilizados, pueden ser una herramienta de aprendizaje muy útil. Por eso, creo que es necesario que cada centro establezca normas claras: que los móviles se guarden durante las clases y que solo se usen cuando el profesor lo pida. En definitiva, la clave no está en prohibir, sino en educar a los jóvenes para un uso responsable." },
    { p: 3, k: "speak", like: "Tarea 1 · weigh up proposals", ins: "Su ciudad quiere reducir el tráfico. Valore estas propuestas, diga cuál le parece mejor y por qué: más carriles bici · peajes para entrar al centro · transporte público gratis.",
      secs: 90, cues: ["ventajas e inconvenientes", "la mejor propuesta y por qué", "expresiones de opinión (me parece que, no creo que…)"],
      pts: [["Pros and cons", /\b(ventajas?|inconvenientes?|desventajas?|problemas?|beneficios?)\b/i], ["Opinion", /\b(me parece|creo que|no creo que|considero|en mi opinión)\b/i], ["Hypothesis / condition", /\b(si \S+|sería|podría|habría)\b/i], ["Choice", /\b(la mejor|me quedo con|prefiero|lo más eficaz)\b/i]],
      model: "Me parece que las tres propuestas tienen ventajas. Los carriles bici son baratos, pero no todo el mundo puede ir en bici con este calor. Los peajes reducirían el tráfico, aunque no creo que sean justos para quien no tiene alternativa. Yo me quedo con el transporte público gratis: si fuera gratuito y frecuente, mucha gente dejaría el coche en casa." }
  ],
  c1: [
    { p: 0, k: "read", like: "Tarea 4 · gaps: use of language", ins: "Elija la opción correcta para cada hueco.",
      text: "El informe, (1) ___ conclusiones se publicaron ayer, advierte que el consumo de agua seguirá aumentando (2) ___ no se adopten medidas urgentes. Los expertos insisten en que, (3) ___ la situación no es todavía crítica, conviene actuar cuanto antes.",
      q: [["Hueco 1", ["cuyas", "las que", "cuales"], 0], ["Hueco 2", ["puesto que", "a menos que", "en caso de que"], 2], ["Hueco 3", ["si bien", "dado que", "puesto que"], 0]] },
    { p: 1, k: "listen", like: "Tarea 1 · part of a talk", ins: "Escuche el fragmento de la conferencia y conteste.",
      audio: [["A", "Contrariamente a lo que se suele pensar, el aprendizaje de una segunda lengua en la edad adulta no está condenado al fracaso. Lo que los estudios señalan es que el adulto aprende de otra manera: compensa una peor pronunciación con una mayor capacidad para reflexionar sobre la gramática y para organizar su propio estudio."]],
      q: [["Según la conferenciante, los adultos…", ["no pueden aprender bien una lengua", "aprenden de otra manera, no peor", "pronuncian mejor que los niños"], 1], ["¿Qué ventaja tiene el adulto?", ["Mejor pronunciación", "Más tiempo libre", "Capacidad de reflexión y organización"], 2]] },
    { p: 2, k: "write", from: 1, like: "Tarea 1 · write from a talk you heard (short version)", ins: "A partir de la conferencia que acaba de escuchar, escriba un breve artículo para la revista de su escuela de idiomas: resuma la idea principal y dé su opinión, con ejemplos.",
      words: [100, 150], pts: [["Summary of the talk", /\b(según|la conferenciante|el estudio|los estudios|se afirma|se señala)\b/i], ["Your view", /\b(a mi juicio|en mi opinión|considero|desde mi punto de vista|coincido)\b/i], ["Example", /\b(por ejemplo|así|como es el caso|en mi caso)\b/i], ["Connectors", /\b(si bien|no obstante|por consiguiente|de ahí que|en cambio|asimismo)\b/i], ["Register (formal)", /\b(cabe|conviene|resulta|cabría)\b/i]],
      model: "¿Es demasiado tarde para aprender idiomas de adulto? Según la conferencia que se celebró en nuestra escuela, en absoluto: el adulto no aprende peor, sino de otra manera. Si bien su pronunciación rara vez llega a ser nativa, compensa esa limitación con una mayor capacidad de reflexión y de organización. Coincido plenamente con esta idea. En mi caso, empecé a estudiar español a los cuarenta años y fue precisamente mi método —listas, horarios y mucha lectura— lo que me permitió avanzar. Cabe recordar, no obstante, que sin práctica oral constante la teoría sirve de poco: la conversación sigue siendo insustituible." },
    { p: 3, k: "speak", like: "Tarea 1 · present a text and discuss it", ins: "Lea el texto y, en un minuto y medio, exponga sus ideas principales y dé su opinión: “Cada vez más ciudades limitan los pisos turísticos para frenar la subida de los alquileres. Los propietarios hablan de un ataque a la libertad; los vecinos, de supervivencia”.",
      secs: 90, cues: ["resumir el tema", "presentar las dos posturas", "dar y justificar su opinión", "conectores y registro formal"],
      pts: [["Summary", /\b(el texto|se trata de|plantea|trata sobre)\b/i], ["Both sides", /\b(por un lado|por otro|propietarios|vecinos|en cambio)\b/i], ["Opinion", /\b(a mi juicio|considero|en mi opinión|me parece|estoy de acuerdo)\b/i], ["Connectors", /\b(si bien|no obstante|de ahí que|por consiguiente|siempre y cuando)\b/i]],
      model: "El texto plantea el conflicto que generan los pisos turísticos en muchas ciudades. Por un lado, los propietarios consideran que limitarlos atenta contra su libertad; por otro, los vecinos denuncian que les expulsa de sus barrios. A mi juicio, la regulación es necesaria, si bien debería aplicarse de forma gradual y siempre y cuando se ofrezcan alternativas a los pequeños propietarios." }
  ],
  c2: [
    { p: 0, k: "read", like: "Tarea 1 · gaps: use of language and reading", ins: "Elija la opción adecuada para cada hueco.",
      text: "La propuesta fue recibida con (1) ___ escepticismo por parte de la oposición, que la calificó de “parche”. El ministro, (2) ___ de las críticas, defendió que se trataba de un primer paso, (3) ___ reconoció que harían falta reformas de mayor calado.",
      q: [["Hueco 1", ["no poco", "nada menos", "sin más"], 0], ["Hueco 2", ["haciendo caso omiso", "en lugar", "pese"], 0], ["Hueco 3", ["si bien", "por lo tanto", "con tal de que"], 0]] },
    { p: 0, k: "listen", like: "Tarea 5 · a short spoken extract", ins: "Escuche el fragmento y conteste.",
      audio: [["A", "Mira, yo no digo que no haya que modernizar el sistema, faltaría más. Lo que digo es que no se puede empezar la casa por el tejado: primero, formación para los profesores; luego, ya hablaremos de pantallas en las aulas."]],
      q: [["¿Qué opina el hablante?", ["Que no hay que modernizar la educación", "Que antes de la tecnología hay que formar a los docentes", "Que las pantallas son lo más urgente"], 1]] },
    { p: 1, k: "write", from: 1, like: "Tarea 1 · integrate a text and a talk (short version)", ins: "Lea la nota y tenga en cuenta el fragmento que acaba de escuchar. Escriba un texto de opinión para un periódico digital sobre la tecnología en las aulas, integrando ambas fuentes sin copiarlas.",
      text: "Nota de prensa: “El Gobierno destinará 300 millones a dotar de tabletas a todos los alumnos de primaria antes de 2027.”",
      words: [120, 170], pts: [["Uses the text", /\b(300 millones|tabletas|el gobierno|la medida|la iniciativa)\b/i], ["Uses the talk", /\b(formación|profesor|docentes|empezar la casa por el tejado)\b/i], ["Clear position", /\b(a mi juicio|considero|me temo|resulta evidente|no cabe duda)\b/i], ["Nuanced connectors", /\b(si bien|aun así|no es menos cierto|en aras de|habida cuenta de|por más que)\b/i], ["Reformulates (no copying)", /\b(dicho de otro modo|es decir|en otras palabras|o sea)\b/i]],
      model: "Trescientos millones para tabletas: la cifra impresiona, pero la medida suscita más dudas que certezas. No cabe duda de que la escuela debe adaptarse a su tiempo; aun así, como señalaba recientemente un experto, no se puede empezar la casa por el tejado. Dicho de otro modo, de poco servirán los dispositivos si los docentes no reciben antes una formación sólida. Habida cuenta de la experiencia de otros países, donde las pantallas acabaron cogiendo polvo en los armarios, convendría invertir primero en las personas y, solo después, en los aparatos. Por más que la tecnología avance, el buen maestro sigue siendo la pieza clave del aprendizaje: sin él, cualquier tableta no es más que una pantalla cara y, en el peor de los casos, una distracción más en el aula." },
    { p: 2, k: "speak", like: "Tarea 1 · present information and argue", ins: "Lea los datos y exponga durante unos dos minutos qué muestran, qué causas pueden explicarlos y qué medidas propondría: “El 40 % de los jóvenes de 25 a 29 años vive todavía con sus padres; hace veinte años era el 25 %”.",
      secs: 120, cues: ["interpretar los datos", "posibles causas (probabilidad: será, habrá…)", "propuestas", "matizar y concluir"],
      pts: [["Reads the data", /\b(40|cuarenta|25|veinticinco|por ciento|%|los datos|las cifras)\b/i], ["Causes", /\b(se debe a|a causa de|debido a|habrá|será|probablemente)\b/i], ["Proposals", /\b(propondría|habría que|sería conveniente|convendría|deberían)\b/i], ["Nuance", /\b(si bien|ahora bien|no es menos cierto|en cierta medida|matizar)\b/i]],
      model: "Los datos muestran que hoy el cuarenta por ciento de los jóvenes de veinticinco a veintinueve años sigue en casa de sus padres, quince puntos más que hace dos décadas. Ello se debe, probablemente, a la precariedad laboral y al precio de la vivienda. Ahora bien, también habrá factores culturales. Yo propondría ayudas al alquiler vinculadas al empleo; si bien no resolverían el problema de raíz, sí aliviarían la situación." }
  ]
};
