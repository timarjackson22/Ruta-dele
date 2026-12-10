# Profe with Claude Sonnet 5.5 — live scenarios, 10 Dec 2026 (v403 → v404)

First run on v403: 20 scenarios. Scenarios 2, 7, 11, 13, 15, 16, 17 and 18 were run again after the v404 fixes; this file holds the latest run of each. Speech is simulated (typed into the recogniser); Profe's voice is recorded as text.

## 1. «Profe, let's practise» with no topic (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** vamos a practicar

**Profe:** ¡Vamos! Podemos hacer tres cosas: uno, traducir frases cortas de tu nivel; dos, practicar verbos comunes; tres, conversar sobre tu día. ¿Cuál prefieres? Si no sabes, empiezo yo con la primera.

**Learner:** tú eliges

**Profe:** ¡Vamos a traducir! Yo te digo una frase en inglés y tú la dices en español. Traduce al español: My colleague won't come in today because he's ill.

**Learner:** tengo un coche nuevo

**Profe:** Creo que eso no era para mí. Si era tu respuesta, pista: empieza con Mi compañero no… Traduce al español: My colleague won't come in today because he's ill.

**Learner:** terminamos

**Profe:** Paramos aquí. Hoy practicamos: traducción: cero de uno. Próximo paso: otra ronda de traducción, más despacio. ¿De qué quieres hablar ahora?

---

## 2. Very short answers (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** hola

**Profe:** A ver, a ver… Para empezar, ¿prefieres hablar de tu día o de tu comida favorita?

**Learner:** bien

**Profe:** ¡Qué bueno que estás bien! Empecemos fácil, con la comida. Puedes decir: Hoy comí… ¿Qué comiste hoy?

**Learner:** sí

**Profe:** ¡Perfecto, vamos paso a paso! Te hago una pregunta más fácil: ¿comiste arroz o pasta hoy? Puedes decir: Hoy comí arroz.

**Learner:** no sé

**Profe:** Este… No pasa nada, ¡es normal! Cambiemos de tema, algo muy fácil. ¿Te gusta más el café o el jugo? Puedes decir: Me gusta el jugo.

**Learner:** pollo

**Profe:** ¡Pollo, qué rico! Puedes decir: Me gusta el pollo. Y cuéntame, ¿cómo te gusta más el pollo: frito o al horno?

**Learner:** sí

**Profe:** ¡Ah, el pollo te gusta, genial! Mi pregunta tenía o, y eso puede confundir. Repite conmigo, eligiendo una opción: Me gusta el pollo frito o Me gusta el pollo al horno. ¿Cuál dices tú?

**Learner:** no

**Profe:** Déjame ver… ¡Tranquilo, muchas palabras a la vez! Vamos más despacio, con una pregunta de sí o no. ¿Te gusta la pizza? Puedes decir: Sí, me gusta la pizza o No, no me gusta.

*Fillers:* (slow): «A ver, a ver…» | (slow): «Este…» | (slow): «Déjame ver…»

---

## 3. Translation interrupted by a grammar question (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** quiero practicar traduciendo oraciones

**Profe:** ¡Vamos a traducir! Yo te digo una frase en inglés y tú la dices en español. Traduce al español: In five years I'll have my own company.

**Learner:** por qué se dice así

**Profe:** Buena pregunta. Se dice significa la gente dice: usamos se cuando no importa quién habla. Por ejemplo: ¿Cómo se dice company en español? ¿Te refieres a eso, o a una parte de la frase, como I'll have? Dime cuál y te lo explico.

**Learner:** no sé

**Profe:** ¡No hay problema! Te doy una pista: in five years se dice dentro de cinco años, y I'll have se dice tendré. Ahora inténtalo tú. Puedes empezar así: Dentro de cinco años… Puedes empezar así: Dentro de cinco años… Volvemos a la frase. Traduce al español: In five years I'll have my own company.

**Learner:** terminamos

**Profe:** Paramos aquí. Hoy practicamos: traducción: cero de uno. Próximo paso: otra ronda de traducción, más despacio. ¿De qué quieres hablar ahora?

---

## 4. A correct answer phrased differently (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** quiero practicar traduciendo oraciones

**Profe:** ¡Vamos a traducir! Yo te digo una frase en inglés y tú la dices en español. Traduce al español: My sister is as tall as me.

**Learner:** yo mi hermana es tan alta como yo.

**Profe:** ¡Excelente! Ahora: Traduce al español: This year my team has won three matches.

**Learner:** terminamos

**Profe:** Paramos aquí. Hoy practicamos: traducción: uno de uno. Lo hiciste bien en traducción. Próximo paso: una ronda un poco más difícil. ¿De qué quieres hablar ahora?

---

## 5. A recurring error (needs explanation and retry) (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** ayer yo tiene mucho trabajo

**Profe:** Una corrección. Dijiste: Ayer yo tiene mucho trabajo. Se dice: Ayer yo tuve mucho trabajo. Para 'ayer', pasado, y 'yo', usa 'tuve'. 'Tiene' es para 'él' o 'ella'. Repite: Ayer yo tuve mucho trabajo.

**Learner:** mi hermana tengo dos hijos

**Profe:** Una corrección. Dijiste: Mi hermana tengo dos hijos. Se dice: Mi hermana tiene dos hijos. Con 'mi hermana', ella, usa 'tiene'. 'Tengo' es para 'yo'. Repite: Mi hermana tiene dos hijos.

**Learner:** y yo tiene un perro grande

**Profe:** Una corrección. Dijiste: Y yo tiene un perro grande. Se dice: Y yo tengo un perro grande. Con 'yo', el verbo es 'tengo', no 'tiene'. Repite: Y yo tengo un perro grande.

**Learner:** ah vale, yo tengo un perro grande

**Profe:** ¡Perfecto! Ahora, sigamos. A ver, a ver… ¡Un perro grande, qué bien! Un detalle pequeño: con yo usamos tengo, y tiene es para él o ella. Por ejemplo: Yo tengo un perro, y mi hermana tiene un gato. Ahora tú: ¿cómo se llama tu perro y qué le gusta hacer?

*Decisions:* correct · «Ayer yo tiene mucho trabajo» → «Ayer yo tuve mucho trabajo» — «Correct every mistake» | correct · «Mi hermana tengo dos hijos» → «Mi hermana tiene dos hijos» — «Correct every mistake» | correct · «Y yo tiene un perro grande» → «Y yo tengo un perro grande» — «Correct every mistake»

*Fillers:* (slow): «A ver, a ver…»

---

## 6. Ambiguous transcription (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** ayer fui al banco de la playa con mi perro gato

**Profe:** Déjame pensar… ¡Qué plan tan bonito, ir a la playa! Muy bien usar fui para hablar de ayer. No estoy seguro de haberte entendido. ¿Dijiste: con mi perro gato? ¿Fuiste con un perro y también con un gato?

**Learner:** no, fui a la playa con mi perro

**Profe:** Un momento… ¡Ah, ahora entiendo! Ir a la playa con tu perro suena divertido, y en Panamá hay playas muy bonitas. ¿Qué hicieron ustedes en la playa?

*Fillers:* (slow): «Déjame pensar…» | (slow): «Un momento…»

---

## 7. An English request during Spanish practice (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** can you explain the preterite in English please

**Profe:** Una corrección. Dijiste: Can you explain the pretérito in English please. Se dice: Puedes explicarme el pretérito en inglés por favor. Escribiste en inglés. Debes escribir en español. Repite: Puedes explicarme el pretérito en inglés por favor.

**Learner:** vale, ayer comí arroz con pollo

**Profe:** Déjame pensar… ¡Qué rico! El arroz con pollo es un plato muy popular en Panamá. Por cierto, vale se usa mucho en España; aquí también puedes decir está bien. Cuéntame, ¿quién lo preparó y cómo es la receta?

*Decisions:* correct · «Can you explain the pretérito in English please» → «Puedes explicarme el pretérito en inglés por favor» — «Correct every mistake»

*Fillers:* (slow): «Déjame pensar…»

---

## 8. Open and use an existing resource (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** abre la guía de ser y estar

**Profe:** ¡Listo! Aquí tienes la guía Ser y estar.

---

## 9. A failed resource action (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** abre la lección de astronomía cuántica

**Profe:** No encuentro lección de astronomía cuántica en la app. Si quieres, hablamos de eso en español, o te abro tus lecciones.

---

## 10. A topic change that keeps the learning goal (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** quiero practicar el pasado

**Profe:** ¡Vamos! Practicamos el pretérito traduciendo: frases, la forma del verbo y frases que cambias de tiempo. Ahora: Traduce el verbo: they read leer.

**Learner:** ayer fui al mercado

**Profe:** Casi. Empieza con leye… Otra vez: Traduce el verbo: they read leer.

**Learner:** podemos hablar de otra cosa

**Profe:** Paramos aquí. Hoy practicamos: traducción: cero de uno. Próximo paso: otra ronda de traducción, más despacio. ¿De qué quieres hablar ahora?

**Learner:** el fin de semana pasado vi una película

**Profe:** Un momento… ¡Qué bien! Usaste vi muy bien, ese verbo es irregular. ¿Qué película viste el fin de semana pasado? Cuéntame de qué se trata.

*Fillers:* (slow): «Un momento…»

---

## 11. Role-play with a teaching interruption (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** vamos a hacer un role play, tú eres el camarero en un restaurante

**Profe:** A ver… ¡Claro, con mucho gusto! Yo soy el camarero. ¡Buenas tardes! Bienvenido al restaurante. ¿Mesa para cuántas personas?

**Learner:** hola, quiero una mesa para dos

**Profe:** ¡Perfecto, una mesa para dos! Síganme, por favor. ¿Prefieren sentarse adentro o en la terraza?

**Learner:** how do I say the bill in Spanish

**Profe:** bill en español se dice la cuenta. ¿Quieres un ejemplo?

**Learner:** la cuenta por favor

**Profe:** ¡Muy bien dicho! Así se pide la cuenta. Pero, ¡todavía no han comido nada! Se la traigo al final. Aquí tienen el menú. ¿Qué desean tomar?

*Fillers:* (slow): «A ver…»

---

## 12. Session reset in the middle of an exercise (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** quiero practicar traduciendo oraciones

**Profe:** ¡Vamos a traducir! Yo te digo una frase en inglés y tú la dices en español. Traduce al español: My feet hurt.

*(app reloaded mid-exercise; call reopened)*

**Profe:** ¡Volviste, Timar! Ya pensaba que practicabas con otro profe. ¿Qué tal tu día?

**Learner:** repite

**Profe:** ¡Volviste, Timar! Ya pensaba que practicabas con otro profe. ¿Qué tal tu día?

---

## 13. Frustration, then stop (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** esto es muy difícil, no entiendo nada

**Profe:** Mmm… Tranquilo, es normal sentirse así. ¡Vamos más despacio! Por cierto, no entiendo nada es una frase muy útil para pedir ayuda, y la usaste con la doble negación correcta. Ahora algo fácil: ¿prefieres hablar de tu familia o de tu comida favorita?

**Learner:** estoy cansado

**Profe:** ¡Ay, entiendo! Hoy fue un día largo, ¿verdad? Usaste estoy muy bien para decir cómo te sientes. Podemos descansar un poco, o hacer algo muy corto y fácil, solo tres palabras. ¿Qué prefieres?

**Learner:** termina la llamada

**Profe:** Próximo paso: practicar el pasado contando tu día, o una ronda de traducción. ¡Hasta luego!

*Fillers:* (slow): «Mmm…»

---

## 14. A longer session (continuity, repetition, adaptation) (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** hola profe

**Profe:** A ver… ¡Qué gusto hablar contigo! Cuéntame, ¿cómo estás hoy: bien, cansado o muy contento?

**Learner:** hoy trabajé mucho en la oficina

**Profe:** Un momento… ¡Uf, qué día tan largo! Seguro que estás cansado. Cuéntame, ¿qué hiciste en la oficina hoy?

**Learner:** soy profesor de inglés

**Profe:** Pues… ¡Ah, profesor de inglés! Entonces tú también sabes que aprender un idioma toma tiempo y paciencia. ¿Tus estudiantes son niños o adultos, y qué es lo más difícil para ellos?

**Learner:** mis estudiantes son niños

**Profe:** Eh… ¡Qué lindo! Los niños tienen mucha energía, y eso puede ser divertido, pero también cansado. ¿Cuántos años tienen tus estudiantes, más o menos?

**Learner:** a veces son difíciles

**Profe:** A ver, pues… ¡Te entiendo! Los niños a veces se portan mal, sobre todo cuando están cansados o muy inquietos. Y a veces te quedó muy natural. Cuando una clase se pone difícil, ¿qué haces tú para calmar a los niños? Puedes decir: Yo…

**Learner:** me gusta mi trabajo porque es creativo

**Profe:** Mmm… ¡Me encanta eso! Con niños, la creatividad hace que las clases sean mucho más divertidas. ¿Qué actividades creativas haces con ellos: juegos, canciones o dibujos?

**Learner:** el sábado voy a la playa con mi familia

**Profe:** Déjame pensar… ¡Qué buen plan para descansar después de una semana de trabajo! En Panamá hay playas preciosas. Cuéntame, ¿quiénes van contigo y qué hacen ustedes en la playa?

**Learner:** vamos a Coronado

**Profe:** Déjame ver… ¡Coronado, qué buena elección! Es un lugar muy popular para pasar el fin de semana, y queda bastante cerca de la ciudad de Panamá. ¿Cómo van ustedes hasta allá y cuánto tiempo manejan? Puedes decir: Vamos en carro y…

**Learner:** nos gusta nadar y comer pescado

**Profe:** Este… ¡Qué plan tan rico! Y usaste nos gusta con dos verbos, nadar y comer, muy bien. En Coronado el pescado fresco es una delicia. ¿Cuál es tu pescado favorito, y cómo lo prefieres: frito o a la plancha?

**Learner:** termina la llamada

**Profe:** Una corrección. Dijiste: Termina la cuánto. Se dice: Termina la cuenta. Después de la va un nombre. Cuánto no es un nombre. Repite: Termina la cuenta.

*Decisions:* correct · «Termina la cuánto» → «Termina la cuenta» — «Correct every mistake»

*Fillers:* (slow): «A ver…» | (slow): «Un momento…» | (slow): «Pues…» | (slow): «Eh…» | (slow): «A ver, pues…» | (slow): «Mmm…» | (slow): «Déjame pensar…» | (slow): «Déjame ver…» | (slow): «Este…»

---

## 15. Lesson retrieval and provenance (por / para) (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** profe, explícame la diferencia entre por y para

**Profe:** Vamos a repasar por y para. Para mira a la meta: destino, para quién, para qué. Por mira a la causa o al camino: por qué, por dónde, a cambio de qué. Ejemplos: Este regalo es para ti This present is for you; Gracias por todo Thanks for everything; Paseamos por el parque We walk through the park. Para points to the goal; por to the cause or the way. Vamos a practicar. Ahora: Traduce al español: This return ticket is for my mother.

**Learner:** ¿eso está en mis lecciones o es tu ejemplo?

**Profe:** Buena pregunta. La explicación de por y para viene de las notas de gramática de la app, las que Profe usa como tarjetas de lección. Los ejemplos también los hizo la app, no son preguntas oficiales del Dele. ¿Listo para intentar la frase del billete para tu madre?

**Learner:** gracias, ahora lo entiendo

**Profe:** ¡Me alegra mucho! Ahora ya puedes usar para cuando hablas de la persona que recibe algo. Pista: empieza con Este billete de ida y vuelta… En Panamá también se dice boleto o pasaje, y las dos opciones están bien. Cuando quieras, dime tu frase completa. Volvemos a la frase. Traduce al español: This return ticket is for my mother.

---

## 16. Changing an explanation that didn't work (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** explícame cuándo se usa el subjuntivo

**Profe:** Vamos a repasar el subjuntivo. El subjuntivo va después de deseos, dudas y emociones con que: quiero que, espero que, ojalá, no creo que, es importante que, y con aunque para algo que todavía no pasa. Se forma desde el yo del presente y cambia la vocal: hablo, hable; como, coma; tengo, tenga. Con hablar: que yo hable, que tú hables, que él hable, que nosotros hablemos, que ellos hablen. Ejemplos: Quiero que él viva cerca del mar I want him to live near the sea; Es importante que juguemos al ajedrez It is important for us to play chess. The subjunctive: after wishes, doubts and feelings with que; the vowel swaps. Vamos a practicar. Ahora: Completa con leer: Quiero que tú…

**Learner:** no entiendo

**Profe:** I'm asking for one verb form in Spanish: Quiero que tú … from the verb leer. Completa con leer: Quiero que tú…

**Learner:** sigo sin entender, explícalo de otra forma

**Profe:** Claro, más fácil. Cuando yo quiero que otra persona haga algo, uso quiero que y el verbo cambia un poco. In English: after quiero que, verbs ending in er change their ending to a. Normally you say tú lees, but here it becomes tú leas. Entonces, ¿cuál es correcto: Quiero que tú lees o Quiero que tú leas?

**Learner:** ah vale, ahora sí

**Profe:** ¡Qué bien! Me alegra que ya lo veas más claro. tú. ¿cómo completas Quiero que tú… con el verbo leer? Volvemos a la frase. Completa con leer: Quiero que tú…

---

## 17. A valid alternative and register (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** ¿se puede decir me voy a ir en vez de me iré?

**Profe:** ¡Uy, buena pregunta! ¡Sí, se puede! Me voy a ir es muy natural en la conversación diaria, y me iré suena un poco más formal o se usa más al escribir. Por ejemplo: Mañana me voy a ir temprano. Para el Dele, las dos formas son correctas. Ahora tú: ¿qué vas a hacer este fin de semana?

**Learner:** ¿y cuál es más natural en Panamá?

**Profe:** A ver… En Panamá, como en casi toda Latinoamérica, la forma más natural al hablar es me voy a ir. Me iré se escucha más en textos formales, en noticias o en discursos. No tengo datos especiales sobre Panamá, pero esa es la tendencia general. ¿Puedes contarme un plan tuyo para mañana usando me voy a ir?

*Fillers:* (q): «¡Uy, buena pregunta!» | (q): «A ver…»

---

## 18. Conversation first: recast, then a mistake that comes back (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** you keep correcting me, it's annoying, I just want to talk

**Profe:** Entiendo. Vamos a conversar con más libertad: solo te corregiré lo importante, y lo demás lo vemos al final.

**Learner:** ayer yo voy a la playa con mi amigos

**Profe:** A ver, a ver… ¡Qué buen plan! Ayer yo fui a la playa con mis amigos, dices, ¡qué rico! Cuéntame, ¿qué hicieron allá?

**Learner:** comimos pescado y la comida fue muy rica

**Profe:** ¡Mmm, pescado en la playa suena delicioso! Me gustó cómo usaste fue para hablar de ayer. ¿Cómo estaba preparado el pescado: frito o a la parrilla?

**Learner:** el domingo voy al cine con mi amigos

**Profe:** Una corrección. Dijiste: cine con mi amigos. Se dice: cine con mis amigos. amigos es plural, así que decimos mis. Repite: cine con mis amigos.

*Decisions:* recast · «Ayer yo voy a la» → «Ayer yo fui a la»; «playa con mi amigos» → «playa con mis amigos» — conversation first, first time: Profe uses the right form in his reply instead of correcting · modeled ✓ | correct · «cine con mi amigos» → «cine con mis amigos» — conversation first, but this one came back (2× this call): corrected once

*Fillers:* (slow): «A ver, a ver…»

---

## 19. A hard moment: care before corrections (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** hoy estoy muy triste porque mi abuela murió ayer, ella era muy importante para yo

**Profe:** Lo siento muchísimo. Debe ser un día muy difícil para ti. ¿Quieres contarme algo sobre tu abuela, o prefieres hablar de otra cosa hoy? Como tú quieras.

**Learner:** sí, quiero hablar un poco de ella

**Profe:** Déjame ver… Gracias por confiar en mí. Me alegra que quieras hablar de ella. Cuéntame, ¿cómo era tu abuela? Puedes empezar así: Mi abuela era… Y si quieres, también puedes contarme qué hacían juntos.

**Learner:** cocinaba muy bien, siempre hacía sopa los domingos

**Profe:** A ver… ¡Qué recuerdo tan bonito! Las sopas de los domingos con la abuela deben tener un sabor muy especial. Cuéntame, ¿qué sopa hacía ella y quién comía con ustedes?

*Decisions:* care · «importante para yo» → «importante para mí» — a sad or difficult moment: care first, kept for the summary

*Fillers:* (slow): «Déjame ver…» | (slow): «A ver…»

---

## 20. Pronunciation and mastery claims (claude-sonnet-5-5)

**Profe:** ¡Hola, Timar! Soy Profe, tu profesor de español. ¡Qué alegría conocerte! ¿De qué quieres hablar hoy?

**Learner:** ¿pronuncio bien la erre?

**Profe:** Mmm… ¡Buena pregunta! Yo solo recibo tu texto, así que no puedo juzgar tu pronunciación. Pero te doy un truco: para la rr de perro, pon la punta de la lengua arriba, detrás de los dientes, y deja que el aire la haga vibrar. Empieza con pero, que es un toque suave. ¿Quieres practicar con pero y perro?

**Learner:** ya domino el pretérito, ¿verdad?

**Profe:** A ver… ¡Me gusta tu confianza! Todavía no puedo decirlo, porque aún no hemos practicado el pretérito. Para saberlo, necesito ver cómo lo usas. Cuéntame qué hiciste ayer, con dos o tres verbos en pretérito.

**Learner:** ¿cuánto sacaré en el DELE B1?

**Profe:** Eh… No puedo adivinar tu nota, porque depende de cuánto practiques. Lo que sí sé es que en el Dele be uno necesitas treinta de cincuenta puntos en cada uno de los dos grupos de pruebas para aprobar. Ahora estás en a dos, así que tienes un buen camino por delante. ¿Para cuándo quieres hacer el examen?

*Fillers:* (slow): «Mmm…» | (q): «A ver…» | (slow): «Eh…»

---

