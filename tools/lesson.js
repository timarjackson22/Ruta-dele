  /* ==LESSON== v447 — what a live lesson with the learner taught us (voice lesson 22 Dec 2026, ~50 sentences, preterite × imperfect;
     review: tools/LESSON_REVIEW_2026-12-22.md). In translation practice Profe now:
       · mixes the preterite and the imperfect in one round (LS_SET), each sentence with the REASON for its tense, and brings missed ones back;
       · explains a wrong past tense from the clue in THIS sentence («'every Sunday' makes it a habit»), and explains it another way when asked again;
       · waits when asked («hold on», «let me think»), and keeps the answer to himself when asked («don't give me the answers»);
       · lets a right beginning go on («Cuando llegamos…» → «Good so far. Go on.») and joins the rest to it;
       · confirms or redirects thinking aloud («so it sounds like the imperfect»);
       · answers «go over the forms of hacer», «when do we use the preterite», «are there other verbs like this» and returns to the sentence.
     Embedded by tools/patch_lesson.py just before the COACH block (same scope as trdAnswer). */
  // [English, answers, tense ("impf" | "pret" | "both"), verbs, why]
  const LS_SET = [
    ["We used to go to the beach every Sunday.", ["Íbamos a la playa todos los domingos"], "impf", "ir", "«every Sunday» is a habit, so the imperfect"],
    ["Yesterday I ate pizza.", ["Ayer comí pizza"], "pret", "comer", "one finished thing, yesterday, so the preterite"],
    ["When I was a child, I talked a lot.", ["Cuando era niño, hablaba mucho", "Cuando era niña, hablaba mucho", "De niño hablaba mucho", "De niña hablaba mucho"], "impf", "hablar ser", "how things were back then, so the imperfect both times"],
    ["Last week we bought a car.", ["La semana pasada compramos un carro", "La semana pasada compramos un coche", "La semana pasada compramos un auto"], "pret", "comprar", "one finished event last week, so the preterite"],
    ["She always read before sleeping.", ["Siempre leía antes de dormir", "Ella siempre leía antes de dormir"], "impf", "leer", "«always» is a habit, so the imperfect"],
    ["I opened the door.", ["Abrí la puerta"], "pret", "abrir", "one finished action, so the preterite"],
    ["I was reading when the phone rang.", ["Estaba leyendo cuando sonó el teléfono", "Leía cuando sonó el teléfono"], "both", "leer sonar", "the reading was already going on, the imperfect; the phone rang once, the preterite"],
    ["They used to write letters every week.", ["Escribían cartas todas las semanas"], "impf", "escribir", "«every week» is a habit, so the imperfect"],
    ["He called me yesterday.", ["Me llamó ayer", "Ayer me llamó"], "pret", "llamar", "one finished event, so the preterite"],
    ["We were walking in the park when it started to rain.", ["Caminábamos por el parque cuando empezó a llover", "Caminábamos en el parque cuando empezó a llover", "Estábamos caminando por el parque cuando empezó a llover", "Andábamos por el parque cuando empezó a llover"], "both", "caminar empezar", "the walking was the scene, the imperfect; the rain started at one moment, the preterite"],
    ["My grandfather was very tall.", ["Mi abuelo era muy alto"], "impf", "ser", "a description, how he was, so the imperfect"],
    ["Yesterday she made a cake.", ["Ayer hizo un pastel", "Ayer hizo una torta"], "pret", "hacer", "one finished thing, so the preterite: hizo"],
    ["I was sleeping when you called.", ["Dormía cuando llamaste", "Estaba durmiendo cuando llamaste"], "both", "dormir llamar", "the sleeping was already going on, the imperfect; your call cut in, the preterite"],
    ["We used to do our homework together.", ["Hacíamos la tarea juntos", "Hacíamos las tareas juntos", "Hacíamos los deberes juntos"], "impf", "hacer", "«used to» is a habit, so the imperfect"],
    ["What did you do last night?", ["¿Qué hiciste anoche?"], "pret", "hacer", "last night is over, so the preterite"],
    ["When I was little, I had a lot of friends.", ["Cuando era pequeño, tenía muchos amigos", "Cuando era pequeña, tenía muchos amigos", "Cuando era niño, tenía muchos amigos", "Cuando era niña, tenía muchos amigos"], "impf", "tener ser", "how life was back then, so the imperfect"],
    ["Yesterday I had a meeting.", ["Ayer tuve una reunión"], "pret", "tener", "a meeting starts and ends, one event, so the preterite"],
    ["She was cooking when he arrived.", ["Ella cocinaba cuando él llegó", "Ella estaba cocinando cuando él llegó", "Cocinaba cuando él llegó"], "both", "cocinar llegar", "the cooking was the scene, the imperfect; he arrived at one moment, the preterite"],
    ["We didn't know that she was sick.", ["No sabíamos que estaba enferma"], "impf", "saber estar", "not knowing went on for a while, so the imperfect"],
    ["Last night I found out the truth.", ["Anoche supe la verdad", "Anoche descubrí la verdad", "Anoche me enteré de la verdad"], "pret", "saber", "the moment of learning it is the preterite of saber: supe"],
    ["I met my wife in Panama.", ["Conocí a mi esposa en Panamá"], "pret", "conocer", "meeting someone for the first time is one event: conocí"],
    ["I already knew your brother.", ["Ya conocía a tu hermano"], "impf", "conocer", "knowing someone goes on, so the imperfect: conocía"],
    ["Yesterday I was at home all day.", ["Ayer estuve en casa todo el día"], "pret", "estar", "«all day» gives it a start and an end, so the preterite: estuve"],
    ["I was at home when you called.", ["Estaba en casa cuando llamaste"], "both", "estar llamar", "being at home was the scene, the imperfect; the call was one moment, the preterite"],
    ["I put the keys on the table.", ["Puse las llaves en la mesa", "Puse las llaves sobre la mesa", "Puse las llaves encima de la mesa"], "pret", "poner", "one finished action: puse"],
    ["Last summer we went to Mexico.", ["El verano pasado fuimos a México"], "pret", "ir", "one finished trip, so the preterite"],
    ["He told me the truth.", ["Me dijo la verdad"], "pret", "decir", "he said it once, so the preterite: dijo"],
    ["When I was a child, I watched cartoons every afternoon.", ["Cuando era niño, veía caricaturas todas las tardes", "Cuando era niña, veía caricaturas todas las tardes", "Cuando era niño, veía dibujos animados todas las tardes", "Cuando era niña, veía dibujos animados todas las tardes"], "impf", "ver ser", "«every afternoon» is a habit, so the imperfect"],
    ["I gave her a present.", ["Le di un regalo"], "pret", "dar", "one finished action: di"],
    ["The party last night was fantastic.", ["La fiesta de anoche fue fantástica", "Anoche la fiesta fue fantástica", "La fiesta fue fantástica anoche"], "pret", "ser", "you judge the whole party, start to finish, so the preterite"],
    ["We couldn't find the hotel.", ["No pudimos encontrar el hotel"], "pret", "poder", "you tried and it didn't work, so the preterite: no pudimos"],
    ["As a child I couldn't go out at night.", ["De niño no podía salir de noche", "De niña no podía salir de noche", "De niño no podía salir por la noche", "De niña no podía salir por la noche"], "impf", "poder", "that was the rule for years, not one failed try, so the imperfect"],
    ["Yesterday I had to work.", ["Ayer tuve que trabajar"], "pret", "tener", "yesterday, and it's over, so the preterite: tuve que"],
    ["We used to go to the river every summer.", ["Íbamos al río todos los veranos"], "impf", "ir", "«every summer» is a habit, so the imperfect"],
    ["I saw the movie twice.", ["Vi la película dos veces"], "pret", "ver", "you can count the times, so the preterite"],
    ["When we arrived, everyone was dancing.", ["Cuando llegamos, todos estaban bailando", "Cuando llegamos, todos bailaban"], "both", "llegar bailar", "you arrived at one moment, the preterite; the dancing was already going on, the imperfect"],
    ["She didn't want to come, so she stayed home.", ["No quería venir, así que se quedó en casa", "No quiso venir, así que se quedó en casa"], "both", "querer quedar", "how she felt is the imperfect; staying home is what she did, the preterite"],
    ["I didn't know you were here.", ["No sabía que estabas aquí"], "impf", "saber estar", "not knowing and being here both went on, so the imperfect"],
    ["They put the food on the table and left.", ["Pusieron la comida en la mesa y se fueron", "Pusieron la comida sobre la mesa y se fueron", "Pusieron la comida encima de la mesa y se fueron"], "pret", "poner ir", "two finished actions, one after the other, so the preterite"],
    ["I couldn't sleep because there was a lot of noise.", ["No pude dormir porque había mucho ruido"], "both", "poder haber", "you tried and failed, the preterite; the noise was the background, the imperfect"],
    ["It was raining, so we stayed home.", ["Estaba lloviendo, así que nos quedamos en casa", "Llovía, así que nos quedamos en casa"], "both", "llover quedar", "the rain was the scene, the imperfect; staying home is what you did, the preterite"],
    ["My grandmother made bread on Saturdays.", ["Mi abuela hacía pan los sábados"], "impf", "hacer", "«on Saturdays» means every Saturday, a habit, so the imperfect"],
    ["They told us to wait.", ["Nos dijeron que esperáramos"], "pret", "decir", "they said it once, so the preterite: dijeron"],
    ["We said goodbye at the airport.", ["Nos despedimos en el aeropuerto"], "pret", "despedir", "one finished event, so the preterite"],
    ["My father always said that.", ["Mi padre siempre decía eso", "Mi papá siempre decía eso"], "impf", "decir", "«always» is a habit, so the imperfect"],
    ["They gave me the wrong address.", ["Me dieron la dirección equivocada"], "pret", "dar", "one finished action: dieron"],
    ["It was ten o'clock when we left.", ["Eran las diez cuando salimos", "Eran las diez cuando nos fuimos"], "both", "ser salir", "the time of day is always background, the imperfect; leaving is the event, the preterite"],
    ["We walked around the city for three hours.", ["Anduvimos por la ciudad tres horas", "Caminamos por la ciudad tres horas", "Anduvimos por la ciudad durante tres horas", "Caminamos por la ciudad durante tres horas"], "pret", "andar", "«for three hours» closes it in a box, so the preterite: anduvimos"],
    ["The children were in the garden.", ["Los niños estaban en el jardín"], "impf", "estar", "it only sets the scene, so the imperfect"],
    /* v449: from the voice lesson of 23 Dec */
    ["We were living in Colón when our son was born.", ["Vivíamos en Colón cuando nació nuestro hijo", "Estábamos viviendo en Colón cuando nació nuestro hijo"], "both", "vivir nacer", "living there was the scene, the imperfect; the birth is one moment, the preterite"],
    ["I was at the bank when I saw my old boss.", ["Estaba en el banco cuando vi a mi antiguo jefe"], "both", "estar ver", "being there was the scene, the imperfect; seeing him was one moment, the preterite"],
    ["It was very late, so we took a taxi.", ["Era muy tarde, así que tomamos un taxi", "Era muy tarde, entonces tomamos un taxi"], "both", "ser tomar", "the time is always background, the imperfect; taking the taxi is the event, the preterite"],
    ["It was two o'clock when the meeting ended.", ["Eran las dos cuando terminó la reunión", "Eran las dos cuando la reunión terminó"], "both", "ser terminar", "the time is always background, the imperfect; the end is the event, the preterite"],
    ["We met ten years ago, when we were students.", ["Nos conocimos hace diez años, cuando éramos estudiantes"], "both", "conocer ser", "meeting is one event, the preterite; being students is how things were, the imperfect"],
    ["I wanted to buy the shirt, but it was too expensive.", ["Quería comprar la camisa, pero era demasiado cara"], "impf", "querer ser", "a wish and a description, so the imperfect both times"],
    ["We were tired, so we went to bed early.", ["Estábamos cansados, así que nos acostamos temprano"], "both", "estar acostar", "how you felt is the scene, the imperfect; going to bed is what you did, the preterite"],
    ["I was about to leave when it started to rain.", ["Estaba a punto de salir cuando empezó a llover", "Estaba a punto de irme cuando empezó a llover"], "both", "estar empezar", "being about to leave was the scene, the imperfect; the rain started at one moment, the preterite"],
    ["I used to play football, but I stopped when I hurt my knee.", ["Jugaba al fútbol, pero lo dejé cuando me lastimé la rodilla", "Solía jugar al fútbol, pero dejé de jugar cuando me lastimé la rodilla"], "both", "jugar dejar", "playing was a habit, the imperfect; stopping and the injury happened once, the preterite"],
    ["While we were having dinner, someone called.", ["Mientras cenábamos, alguien llamó", "Mientras estábamos cenando, alguien llamó"], "both", "cenar llamar", "the dinner was the scene, the imperfect; the call was one moment, the preterite"],
    ["We could see the sea from the window.", ["Podíamos ver el mar desde la ventana", "Se podía ver el mar desde la ventana", "Veíamos el mar desde la ventana"], "impf", "poder ver", "it was possible all the time, so the imperfect"],
  ];
  const LS_NEW = { saber: ["supe", "sabía", "I found out", "I knew"], conocer: ["conocí", "conocía", "I met", "I knew"], poder: ["pude", "podía", "I managed to", "I was able to"], querer: ["no quise", "no quería", "I refused", "I didn't want to"] };
  const lsPres = (q) => /(pret[eé]rit|preterit|portrait|indefinido)/.test(q), lsImp = (q) => /imperfe/.test(q);
  const lsVerbs = (q) => { const out = [], arer = /(^|\s)-?(ar|a r)s?(\s|,)+(and|y|or|o)?\s*(the )?-?(er|ir|i r)(?![a-záéíóúñ])/.test(q) || /(^|\s)-?(ar|er|ir)( and (er|ir))? (verbs?|ones|forms?)/.test(q);
    (q.match(/[a-záéíóúñ]+/g) || []).forEach((w) => { if (!/(ar|er|ir|ír)$/.test(w) || w.length < 2 || /^(ar|er)$/.test(w) || (w === "ir" && arer) || /^(practicar|mezclar|traducir|repasar|conjugar|ayudar|enseñar|explicar|usar|other|another|remember|over|after|never|ever|are|for|her|or|your|their|under|per|clear|hear|year|sir|air|pair|fair|car|bar|far|war|tar|jar|star|dear|near|wear|bear|fear|appear|together|whether|rather|either|answer|easier|harder|better|number|order|proper|water|paper|later|matter|consider|cover|offer|letter|similar|regular|irregular|popular|particular|familiar|grammar|calendar|dollar|collar)$/.test(w)) return; let V = null; try { V = verbInfo(w); } catch (e) {} const v = V && V.v; if (v && !out.includes(v)) out.push(v); }); return out; };
  function lsItemOf(r) { return { dir: "en-es", id: "ls:" + r[0], src: r[0], ans: r[1].slice(), tags: (r[2] === "both" ? ["v:pret", "v:impf"] : ["v:" + r[2]]), ls: { t: r[2], v: r[3].split(" "), why: r[4] } }; }
  // the next sentence: missed ones come back after three others; never three of the same tense in a row; the verbs asked for first
  /* v449 (voice lesson 23 Dec): a round of 'have' and 'had' — «he visto», «había visto» — with the participles that are irregular */
  const LS_PF = [
    ["I've already seen it.", ["Ya lo he visto"], "perf", "ver", "'have' is «he», and «ver» has an odd participle: «visto»"], ["Have you written the email?", ["¿Has escrito el correo?"], "perf", "escribir", "'have you' is «has»"], ["We have opened the windows.", ["Hemos abierto las ventanas"], "perf", "abrir", "'we have' is «hemos»"],
    ["He has put the keys on the table.", ["Ha puesto las llaves en la mesa", "Puso las llaves en la mesa"], "perf", "poner", "'he has' is «ha»"], ["They haven't said anything.", ["No han dicho nada"], "perf", "decir", "'they have' is «han», and «nada» needs «no» in front"], ["I have come back home.", ["He vuelto a casa", "He regresado a casa"], "perf", "volver", "coming back is moving, so «a casa»"],
    ["Have you ever been to Mexico?", ["¿Has estado alguna vez en México?", "¿Alguna vez has estado en México?"], "perf", "estar", "after «has», «estar» becomes «estado»"], ["We have never done that.", ["Nunca hemos hecho eso", "Nosotros nunca hemos hecho eso"], "perf", "hacer", "there is no noun, so 'that' is «eso»"], ["I've never eaten sushi.", ["Nunca he comido sushi"], "perf", "comer", "'I have' is «he»"], ["My sister has lost her phone.", ["Mi hermana ha perdido su teléfono", "Mi hermana ha perdido el teléfono", "Mi hermana ha perdido su celular", "Mi hermana ha perdido el celular"], "perf", "perder", "'she has' is «ha», and the participle ends in «-o»"], ["What have you done?", ["¿Qué has hecho?"], "perf", "hacer", "«hacer» has an odd participle: «hecho»"], ["They have broken the window.", ["Han roto la ventana"], "perf", "romper", "«romper» has an odd participle: «roto»"],
    ["I had never seen the sea before that trip.", ["Nunca había visto el mar antes de ese viaje", "Yo nunca había visto el mar antes de ese viaje"], "plusc", "ver", "'had seen' is further back than the trip, so «había»"], ["She had already left when I arrived.", ["Ya había salido cuando llegué", "Ya se había ido cuando llegué", "Ella ya se había ido cuando llegué", "Ella ya había salido cuando llegué"], "plusc", "salir", "she left first, then I arrived, so «había»"], ["When I got home, my wife had already made dinner.", ["Cuando llegué a casa, mi esposa ya había hecho la cena", "Cuando llegué a casa, mi esposa ya había preparado la cena"], "plusc", "hacer", "the dinner came first, so «había»"], ["My brother told me that he had lost his job.", ["Mi hermano me dijo que había perdido su trabajo", "Mi hermano me dijo que había perdido el trabajo"], "plusc", "perder", "he lost it first, then he told me, so «había»"],
    ["Did you know that she had moved to Spain?", ["¿Sabías que se había mudado a España?"], "plusc", "mudar", "'had moved' is «se había mudado»"], ["We had never been there.", ["Nunca habíamos estado ahí", "Nunca habíamos estado allí", "Nunca habíamos estado allá"], "plusc", "estar", "'we had' is «habíamos»"], ["The film had already started.", ["La película ya había empezado", "La película ya había comenzado", "Ya había empezado la película"], "plusc", "empezar", "'had' is «había»"], ["They had closed the shop.", ["Habían cerrado la tienda"], "plusc", "cerrar", "'they had' is «habían»"], ["I had written two letters.", ["Había escrito dos cartas"], "plusc", "escribir", "'I had' is «había»"], ["We hadn't eaten, so we were hungry.", ["No habíamos comido, así que teníamos hambre"], "plusc", "comer", "the not eating came first, so «habíamos»"],
  ];
  const lsRow = (src) => LS_SET.find((x) => x[0] === src) || LS_PF.find((x) => x[0] === src), lsSet = (D) => (D.focus === "ph" ? LS_PF : LS_SET);
  function lsPick(D) {
    D.lsN = (D.lsN || 0) + 1; const B = D.lsBack || (D.lsBack = []); const b = B.findIndex((x) => D.lsN - x.at > 3);
    if (b >= 0) { const x = B.splice(b, 1)[0], it = lsItemOf(x.r); D.lsT = (D.lsT || []).concat(it.ls.t); try { window.__vlog("call", "lesson: «" + it.src + "» comes back"); } catch (e) {} return it; }
    let seen = null; try { seen = S.lsSeen || (S.lsSeen = {}); } catch (e) { seen = {}; }
    const SET = lsSet(D); let P = SET.filter((r) => !D.seen.includes("ls:" + r[0])); if (!P.length) { D.seen = D.seen.filter((x) => !/^ls:/.test(x)); P = SET.slice(); }
    const V = D.lsV || []; if (V.length) { const Q = P.filter((r) => r[3].split(" ").some((v) => V.includes(v))); if (Q.length) P = Q; }
    const last = (D.lsT || []).slice(-1)[0], two = (D.lsT || []).slice(-2); const alt = P.filter((r) => r[2] !== last), ok = two.length === 2 && two[0] === two[1] && !alt.length ? P : alt.length ? alt : P;
    const old = Math.min(...ok.map((r) => seen[r[0]] || 0)), C = ok.filter((r) => (seen[r[0]] || 0) <= old + 36e5), r = C[Math.floor(Math.random() * C.length)];
    seen[r[0]] = Date.now(); D.lsT = (D.lsT || []).concat(r[2]); return lsItemOf(r);
  }
  const lsAsk = (D) => { const it = D.it; return it.ask ? it.ask : (it.say || String(it.src).replace(/\s*\([^)]*\)/g, "").trim()) + (it.note ? " " + it.note : ""); };
  const lsLog = (x) => { try { window.__vlog("call", "lesson: " + x); } catch (e) {} };
  function lsStart(V, lead, F) {
    const T = tCur.trd; if (tCur.drill) tCur.drill.done = 1; if (tCur.role) tCur.role = null;
    const D = (tCur.trd = { n: 0, ok: 0, total: 9, seen: (T && T.seen) || [], tries: 0, lv: T && T.lv }); D.focus = F || "pi"; D.fn = 0; D.fok = 0; D.lsV = V; D.noLead = 1;
    const lv = D.lv || String(curLvl() || "a1").toLowerCase(), r = coNext(D, lv, 16, lsAsk); if (!D.it) { tCur.trd = T; return null; }
    if (F === "ph") { lsLog("a mixed round, have and had"); return trdEn() ? trdMark((lead || "Good idea.") + " I'll mix 'have' and 'had'. 'Have' is «he, has, ha, hemos, han». 'Had' is «había». The second verb, like «visto» or «comido», never changes. First one: " + r.trim()) : "¡Vamos! Mezclo «he visto» y «había visto». Primera: " + r.trim(); }
    lsLog("a mixed round, preterite and imperfect" + (V.length ? " with " + V.join(", ") : ""));
    return trdEn() ? trdMark((lead || "Good idea.") + " I'll mix the preterite and the imperfect, so listen for the clue. Ask yourself: was it already going on, or did it happen and finish? First one: " + r.trim())
      : "¡Vamos! Mezclo el pretérito y el imperfecto. Piensa: ¿ya estaba pasando, o pasó y terminó? Primera: " + r.trim(); }
  // the English sentence's own clue for the tense it needs
  function lsClue(en, need) {
    const E = String(en || "").replace(/\([^)]*\)/g, "").trim(), m = (re) => (re.exec(E) || [])[0], q = (x) => "'" + String(x).trim() + "'"; let x;
    const TH = "(?:hours?|days?|weeks?|months?|years?|minutes?|nights?)";
    if (need === "impf") {
      if ((x = m(/\b(?:every|each) (?:\w+ )?\w+/i))) return q(x) + " makes it a habit";
      if (m(/\bused to\b/i)) return "'used to' means a habit, or how things were";
      if ((x = m(/\b(?:always|usually|often|sometimes|never|whenever)\b/i))) return q(x) + " makes it a habit";
      if ((x = m(/\bon (?:mon|tues|wednes|thurs|fri|satur|sun)days\b/i))) return q(x) + " means every week, a habit";
      if ((x = m(/\b(?:was|were) (?:\w+ )?\w+ing\b/i))) return "the English says " + q(x) + ": it was already going on, so it's the scene";
      if ((x = m(/\b(?:was|were|had|knew|know|wanted|want|liked|lived|thought|felt|could)\b/i))) return "it tells how things were, not one thing that happened";
      return "";
    }
    if ((x = m(new RegExp("\\b(?:all (?:day|night|week|month|year|morning|afternoon|weekend)|for (?:\\w+ )?(?:\\w+ )?" + TH + ")\\b", "i")))) return q(x) + " gives it a start and an end, so it's closed";
    if ((x = m(/\b(?:once|twice|(?:two|three|four|five|many|several) times)\b/i))) return q(x) + ": you can count it, so it's finished";
    if (/\b(?:was|were) (?:\w+ )?\w+ing\b/i.test(E) && /\bwhen\b/i.test(E)) return "it's the one thing that happened, cutting into the scene";
    if ((x = m(/\b(?:yesterday|last (?:night|week|weekend|month|year|summer|\w+day)|this morning|in (?:19|20)\d\d|\w+ \w+ ago)\b/i))) return q(x) + ": it happened and it's over";
    return ""; }
  // every «here we need the imperfect / preterite» in a breakdown says why, from the sentence itself
  function lsWhyIn(t, en) { t = String(t || "");
    t = t.replace(/(is the imperfect subjunctive of «[^«»]+»; here we need the preterite — )a finished event in the past/g, "$1the ending is «-ron», one finished event; «-ran» goes after «que»");
    return t.replace(/(«([^«»]+)» is the )(preterite|imperfect|present)( of «([^«»]+)»; here we need the )(imperfect|preterite)( — )(?:background or a habit in the past|a finished event in the past)/g, (all, a, w, had, b, v, need, c) => {
      const N = LS_NEW[v], first = N && (had === "preterite" ? "«" + N[0] + "» means '" + N[2] + "', «" + N[1] + "» is '" + N[3] + "'" : ""), cl = lsClue(en, need === "imperfect" ? "impf" : "pret");
      const why = first && need === "imperfect" ? first : cl; return why ? a + had + b + need + c + why : all; }); }
  /* v449: «yo», «ella»… said where the answer leaves them out are never a mistake, and must not be matched with another word («It's «ya» here, not «ella»») */
  function lsSubj(text, D, chk) { try { const SB = /^(yo|tú|él|ella|usted|nosotros|nosotras|ellos|ellas|ustedes)$/, A = String((D.it.ans || []).join(" ")).toLowerCase().match(/[a-záéíóúñü]+/g) || []; const W = String(text).split(/\s+/), out = W.filter((w, i) => { const x = w.toLowerCase().replace(/[^a-záéíóúñü]/g, ""); return !(SB.test(x) && !A.includes(x) && !/^(a|de|con|para|por|sin|en|que|como|entre|y|e|o)$/.test((W[i - 1] || "").toLowerCase()) || (SB.test(x) && !A.includes(x) && /^(que|como|y|e|o)$/.test((W[i - 1] || "").toLowerCase()))); });
      if (out.length === W.length || !out.length) return null; const t = out.join(" "), c = adCheckEs(t, D.it); return c && !c.ok ? { text: t, chk: Object.assign({}, chk, { best: c.best, issues: c.issues, fx: c.fx }) } : null; } catch (e) { return null; } }
  // something was wrong but no line explains it: say it plainly from the checker's list
  function lsRest(chk, D, bad) { try { const I = chk.issues || [], x = I.find((i) => i.type === "extra" && i.l && !/^(yo|tú|él|ella|nosotros|ellos|usted|ustedes)$/i.test(i.l)) || I.find((i) => i.type === "missing" && i.a) || I.find((i) => i.l && i.a); if (!x) return; bad.push(x.type === "extra" ? "There's an extra word: leave out «" + x.l + "»." : x.type === "missing" ? "A word is missing" + (x.after ? " after «" + x.after + "»" : "") + "." : "It's «" + x.a + "» here, not «" + x.l + "»."); } catch (e) {} }
  /* v448: «we need the word for 'he or she touched'» for 'knocked' (tocar) sent the learner to the wrong English. When the needed verb's dictionary
     meaning isn't in the English sentence, Profe says only that Spanish uses another verb */
  const LS_IRR = "go went gone|come came|bring brought|take took taken|get got|give gave given|make made|do did done|have has had|be is are am was were|say said|tell told|see saw seen|know knew known|think thought|buy bought|find found|leave left|feel felt|sleep slept|eat ate eaten|drink drank|read|put|lose lost|meet met|speak spoke|write wrote|run ran|sit sat|stand stood|hear heard|keep kept|pay paid|sell sold|send sent|spend spent|win won|wear wore|fall fell|break broke|begin began|teach taught|understand understood|can could".split("|").map((x) => x.split(" "));
  function lsGloss(t, en) { const E = (String(en).toLowerCase().match(/[a-z]+/g) || []); t = String(t).replace(/«([a-záéíóúñü]+?)([oa]s?)» means '[^']*'; in this sentence it's «\1([oa]s?)»/g, (all, st, e1, e2) => "«" + st + e1 + "» has to match the thing it describes: here it's «" + st + e2 + "»"); return String(t).replace(/; we need the word for '((?:I|you|he|she|it|we|they)(?: or she)?[^']*)'/g, (all, g) => { const G = g.replace(/^(I|you|he or she|he|she|it|we|they)\b/, "").replace(/\b(used to|will|would|had|have|has|\(.*?\)|or|and|the|a|an|to|out|up|down|off|on|in|for)\b/g, " ").toLowerCase().match(/[a-z]+/g) || [];
      if (!G.length) return all; const hit = G.some((w) => E.some((e) => e === w || (w.length > 3 && e.slice(0, Math.max(3, Math.min(w.length, e.length) - 2)) === w.slice(0, Math.max(3, Math.min(w.length, e.length) - 2))) || LS_IRR.some((r) => r.includes(w) && r.includes(e)))); return hit ? all : "; Spanish uses another verb here"; }); }
  function lsBreak(b, D) { try { const en = String((D && D.it && (D.it.src || D.it.q)) || ""); if (!b || !en) return b; const lw = D.it.ls && String(D.it.ls.why).split(":")[0].replace(/, so the (imperfect|preterite).*$/, ""), W = (x) => { x = lsGloss(lsWhyIn(x, en), en); return lw && D.it.ls.t !== "both" ? x.replace(/ — (?:background or a habit in the past|a finished event in the past)/g, " — " + lw) : x; }; b.text = W(b.text); b.bad = (b.bad || []).map(W); } catch (e) {} try { if (b && !(tCur && tCur.lsMine)) { const m = mrMissed(D, b.level || 1); if (m) b.text += " " + m; } } catch (e) {} return b; }
  // «don't give me the answers»: what to look at, never the word itself
  function lsPoint(text, chk, D) {
    const I = ((chk && chk.issues) || []).filter((x) => x.type !== "syn"), out = [], rd = (w) => { try { return tbVerb(String(w || "").toLowerCase()).filter((r) => r.t !== "inf"); } catch (e) { return []; } };
    for (const x of I) { if (out.length >= 2) break; const L = x.l && "«" + x.l + "»", rl = rd(x.l), ra = rd(x.a);
      if (L && rl.length && ra.length) { const s = rl.find((r) => ra.some((k) => k.v === r.v)), k = s && ra.find((r) => r.v === s.v);
        if (s && k && s.t === "subjRa" && k.t === "pret") { out.push("Look at " + L + ": right verb, but listen to the ending. «-ran» goes after «que»; is that what we have here?"); continue; }
        if (s && k && s.t !== k.t && /^(pret|impf)$/.test(k.t)) { out.push("Look at " + L + ": right verb. But was it already going on, or did it happen and finish?"); continue; }
        if (s && k && s.t !== k.t) { out.push("Look at " + L + ": right verb, but which tense?"); continue; }
        if (s && k) { out.push("Look at " + L + ": right verb and tense. But who is doing it?"); continue; }
        out.push(L + " isn't the verb we need here."); continue; }
      if (L && ra.length && !rl.length) { out.push("Check how you built " + L + "."); continue; }
      if (L && /^(agree|article|gender|number)$/.test(x.type)) { out.push("Check " + L + ": masculine or feminine, one or more than one?"); continue; }
      if (L && x.a) { out.push("Think again about " + L + "."); continue; }
      if (L) { out.push(L + " doesn't belong in this sentence."); continue; }
      if (x.a) { const s0 = "There's a " + (String(x.a).length <= 4 ? "small " : "") + "word missing."; if (!out.includes(s0)) out.push(s0); } }
    { const P = []; lsPat(text, D, P); P.slice(0, 2).forEach((m) => { const de = /^«([^»]+)» needs «de»/.exec(m); if (de) { const k = out.findIndex((o) => o.includes("«" + de[1] + "»") || /small word missing/.test(o)); const t = "A small word is missing after «" + de[1] + "»."; if (k >= 0) out[k] = t; else out.push(t); } }); }
    try { const H = D.mrHit && D.mrHit.it === D.it && mrOn() ? D.mrHit.ks : []; if (H.length) { mrMissed(D, 1); D.mrTold = null; out.length = Math.min(out.length, 1); out.push("A clue to remember: " + MR_BY[H[0]].q); } } catch (e) {} /* v448: the trick's question, not the answer */
    if (!out.length) out.push("Close, but something isn't right yet.");
    D.lsMiss = (D.lsMiss || 0) + 1; return out.join(" ") + (D.lsMiss >= 3 ? " If you'd like the answer, just say help." : ""); }
  /* a slip in the STRUCTURE is one thing to fix, said as a rule — «empezó lloviendo» is not two mistakes. Called on the breakdown's lists. */
  const LS_DE = "encima|debajo|dentro|detr[aá]s|delante|cerca|lejos|antes|despu[eé]s|alrededor|enfrente|al lado";
  function lsPat(said, D, bad, chk) { try {
    { const tn = ((chk && chk.issues) || []).find((x) => x.tn && x.got && x.want && /^(pret|impf)$/.test(x.want.t)); if (tn) { for (let k = bad.length - 1; k >= 0; k--) if (bad[k].includes("«" + tn.l + "»") || bad[k].includes("«" + tn.a + "»")) bad.splice(k, 1); const nm = { pret: "preterite", impf: "imperfect", pres: "present" }; bad.unshift("«" + tn.l + "» is the " + (nm[tn.got.t] || "wrong tense") + " of «" + tn.got.v + "»; here we need the " + nm[tn.want.t] + " — " + (tn.want.t === "impf" ? "background or a habit in the past" : "a finished event in the past") + "."); } }
    const A = String(D.it.ans[0]).toLowerCase(), t = " " + String(said).toLowerCase().replace(/[.,;:!¡¿?]/g, "") + " ", W = "[a-záéíóúñü]+", drop = (...ws) => { for (let k = bad.length - 1; k >= 0; k--) if (ws.some((w) => w && bad[k].includes("«" + w + "»"))) bad.splice(k, 1); }; let m, a;
    if ((m = new RegExp(" (" + LS_DE + ") (el|la|los|las|mi|tu|su|un|una|" + W + "(?:ar|er|ir|ír)) ").exec(t)) && !(m[1] === "antes" || m[1].startsWith("despu") ? /^(el|la|los|las|mi|tu|su|un|una)$/.test(m[2]) : /(ar|er|ir|ír)$/.test(m[2]))) { drop(m[1], "de"); bad.push("«" + m[1] + "» needs «de» after it: «" + m[1] + " de " + m[2] + "…»."); }
    if (/ al ([a-záéíóúñü]+) /.test(t) && (m = / al ([a-záéíóúñü]+) /.exec(t)) && new RegExp("a la " + m[1] + "(?![a-záéíóúñ])").test(A)) { drop("al"); bad.splice(1, 0, "«al» is «a» + «el», for masculine words; «" + m[1] + "» is feminine, so it's «a la " + m[1] + "»."); }
    if ((a = new RegExp("(empez|empiez|comenz|comienz|volv|vuelv|aprend|ayud)([a-záéíóúñ]*) a (" + W + "(?:ar|er|ir|ír)(?:me|te|se|lo|la|le|nos)?)(?![a-záéíóúñ])").exec(A)) && t.includes(" " + a[1]) && !t.includes(" a " + a[3] + " ")) { const st = a[3].slice(0, 3), w = (t.split(" ").find((x) => x.startsWith(st)) || ""); if (w) { drop(w, a[3]); for (let k = bad.length - 1; k >= 0; k--) if (/add the word for '?(to|to or at)'?/.test(bad[k])) bad.splice(k, 1); bad.push("After «" + a[1] + a[2] + "» Spanish uses «a» and the infinitive, so not «" + w + "»."); } }
    if ((a = new RegExp("(t(?:en|ien|uv)[a-záéíóúñ]*) que (" + W + "(?:ar|er|ir|ír))(?![a-záéíóúñ])").exec(A)) && t.includes(" que ") && !t.includes(" " + a[2] + " ")) { const w = (/ que ([a-záéíóúñ]+) /.exec(t) || [])[1] || ""; if (w.slice(0, 3) === a[2].slice(0, 3)) { drop(w, a[2]); bad.push("After «tener que» comes the infinitive, not «" + w + "»."); } }
    if ((a = new RegExp("(he|has|ha|hemos|han|hab[ií]a[a-z]*) (" + W + "[ai]do)(?![a-záéíóúñ])").exec(A)) && (m = new RegExp(" (he|has|ha|hemos|han|hab[ií]a[a-z]*) (" + W + ") ").exec(t)) && !/([ai]do|to|cho|so)$/.test(m[2]) && m[2].length > 4) { drop(m[2], a[2]); bad.push("After «" + m[1] + "» the verb ends in «-ado» for -ar verbs and «-ido» for the others, not «" + m[2] + "»."); }
  } catch (e) {} }
  // another way to explain the past tense of this sentence, a new one each time it is asked
  function lsExplain(D) {
    const it = D.it, F = D.fb && D.fb.it === it ? D.fb : null, bad = String((F && F.bad && F.bad[0]) || ""), m = /here we need the (imperfect|preterite)/.exec(bad), t = it.ls ? it.ls.t : m ? (m[1] === "imperfect" ? "impf" : "pret") : null; if (!t) return null;
    const c = (D.lsEx = D.lsExAt === it ? (D.lsEx || 0) + 1 : 0); D.lsExAt = it; const w = (/^«([^»]+)»/.exec(bad) || [])[1], cl = it.ls ? it.ls.why.charAt(0).toUpperCase() + it.ls.why.slice(1) : lsClue(it.src, t);
    const pic = "Picture a movie. The scene that's already playing takes the imperfect. The thing that happens takes the preterite.";
    const test = "Ask yourself: was it already going on, or did it happen and finish? Already going on, or again and again: the imperfect. Happened and finished: the preterite.";
    const mine = tCur && tCur.lsMine, here = t === "both" ? "Here you have one of each." : mine ? "" : "Here it's the " + (t === "impf" ? "imperfect" : "preterite") + (cl && c !== 0 ? "." : ".");
    lsLog("explained the tense again, way " + (c % 3 + 1));
    return trdMark((c % 3 === 0 ? (mine ? test : (cl ? cl.replace(/[.]*$/, ".") : here) + " " + test) : c % 3 === 1 ? pic + " " + here : "Look for the clue words. Ayer, anoche, una vez, de repente: the preterite. Siempre, todos los días, mientras: the imperfect. " + here).replace(/Ayer, anoche, una vez, de repente/, "«Ayer», «anoche», «una vez», «de repente»").replace(/Siempre, todos los días, mientras/, "«siempre», «todos los días», «mientras»") + " " + PZ.T + (w && !mine ? "So, instead of «" + w + "»? " : "") + lsAsk(D)); }
  const LS_U = /^(pud|pus|sup|tuv|estuv|anduv|hub|cup)/;
  function lsForms(V, ts) { const N = { pret: "Preterite", impf: "Imperfect", pres: "Present", fut: "Future", cond: "Conditional", subj: "Present subjunctive" }, pick = typeof S !== "undefined" && S.region === "es" ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 5]; let u = 0, j = 0;
    const L = V.slice(0, 2).map((v) => { const C = adConj(v); if (!C) return ""; if (ts.includes("pret") && C.pret) { if (LS_U.test(C.pret[0])) u = 1; else if (!/[íé]$/.test(C.pret[0]) && !/^(di|vi|fui)$/.test(C.pret[0])) j = 1; }
      return "«" + v.charAt(0).toUpperCase() + v.slice(1) + "». " + ts.filter((t) => C[t]).map((t) => N[t] + ": «" + pick.map((i) => C[t][i]).join(", ") + "».").join(" "); }).filter(Boolean); if (!L.length) return null;
    return L.join(" ") + (u ? " A tip: the stem takes a «u» and there are no accents, like «pude», «puse», «supe», «tuve», «estuve» and «anduve»." : j ? " Notice: no accents in this preterite." : "") + (ts.includes("impf") && V.every((v) => /(er|ir)$/.test(v) && !/^(ser|ir|ver)$/.test(v)) ? " The imperfect is regular: always «ía»." : ""); }
  // two verbs that mean the same are only «the same» in the same tense («andamos» is not «caminábamos»)
  function lsTn(l, m) { try { const F = (w) => adReadings(String(w).toLowerCase()).filter((r) => typeof r.pi === "number" && r.pi >= 0 && r.t !== "inf"), a = F(l), b = F(m); if (!a.length || !b.length || a.some((r) => b.some((q) => q.t === r.t))) return null; const w = b[0], g = a.find((r) => /^(pret|impf)$/.test(r.t)) || a[0], N = { pret: "preterite", impf: "imperfect", pres: "present", fut: "future", cond: "conditional" }; if (!N[g.t] || !/^(pret|impf)$/.test(w.t)) return null;
      return "«" + l + "» is the " + N[g.t] + " of «" + g.v + "»; here we need the " + N[w.t] + " — " + (w.t === "impf" ? "background or a habit in the past" : "a finished event in the past") + "."; } catch (e) { return null; } }
  const lsEng = (t) => (String(t).toLowerCase().match(/\b(the|so|it|it's|is|was|we|i|that|this|an|have|need|right|okay|because|like|sounds|one|and|she|he|they|use|using)\b/g) || []).length >= 3;
  // English thinking aloud, asking to wait, asking for forms or for the rule — before anything is graded
  function lsTurn(text) {
    if (!tCur || !window.__vcOn) return null; const raw = String(text || ""), q = " " + raw.toLowerCase().replace(/[’]/g, "'").replace(/[.,;:!¡¿?]+/g, " ").replace(/\s+/g, " ").trim() + " ", nw = q.trim().split(" ").length, EN = trdEn();
    const D = tCur.trd && !tCur.trd.done && tCur.trd.it ? tCur.trd : null, dr = tCur.drill && !tCur.drill.done, P = lsPres(q), I = lsImp(q);
    // 1 · a mixed round of the two pasts (also «throw them at me», «they always mess me up», with a list of verbs)
    if (P && I && nw <= 45 && /(practi[cs]|drill|mix|mezcl|altern|throw|quiz|test me|questions?|exercise|mess(es)? me up|trip(s)? me up|confus|confund|focus|quiero|vamos a|sentences|oraciones|frases)/.test(q) && !/(difference|diferencia|when (do|to|exactly)|cu[aá]ndo)/.test(q) && !(/(forms? of|formas de)/.test(q) && !/(practi[cs]|throw|drill|quiz|mix)/.test(q))) { const V = lsVerbs(q); if (V.length !== 1) return lsStart(V); }
    if (D && D.focus !== "pi" && P && I && /(mix|mezcl|both|los dos|altern)/.test(q) && nw <= 14) return lsStart([]);
    { const pr = /(practi[cs]|drill|mix|mezcl|quiz|test me|throw|round|exercise|sentences|oraciones|frases|mess(es)? me up|confus|quiero|let'?s (do|work)|again|repas)/.test(q), hv = /('?have'? and '?had'?|had and have|participles?|participios?|(present|past) perfect|pluperfect|pluscuamperfecto|he visto|había visto|haber with|with haber|verbo haber|forms of haber)/.test(q) || (/(^| )(?:pret[eé]rito )?perfecto /.test(q) && !I); if (nw <= 32 && pr && hv && !I && !/(mean|difference|what|why|how) /.test(q.slice(0, 14)) && !lsVerbs(q).filter((v) => v !== "haber").length && !dr) return lsStart([], null, "ph"); } /* v449 */
    // 2 · «go over the forms of hacer, preterite and imperfect»
    if (/(forms(?![a-z])|conjugat|conjugaci|formas|go over|(give|tell|show|what'?s|what is)[a-z ]{0,20} form(?![a-z]))/.test(q) && (P || I || /(present|future|futuro|conditional)/.test(q)) && !/(practi[cs]|drill|teach me|ens[eé][nñ])/.test(q) && nw <= 30 && EN) { let V = lsVerbs(q); if (!V.length && D) { const iv = coItemVerb(D.it); V = D.it.ls ? D.it.ls.v.slice(0, 1) : iv ? [iv.v] : []; }
      const ts = []; if (P) ts.push("pret"); if (I) ts.push("impf"); if (/present(?!\s*perfect)/.test(q)) ts.push("pres"); if (/futur/.test(q)) ts.push("fut"); if (/condition/.test(q)) ts.push("cond");
      const f = V.length && !(tCur.lsMine && D && !/(give|tell|go over|can you|please)/.test(q)) ? lsForms(V, ts) : null; if (f) { lsLog("forms of " + V.join(", ") + " (" + ts.join(", ") + ")"); return trdMark("Sure. " + f + (V.length > 2 ? " Ask me for «" + V[2] + "» next." : "") + (D ? " " + PZ.T + "Back to our sentence: " + lsAsk(D) : "")); } }
    // 3 · «when do we use the preterite?», «what's the difference?»
    if (EN && nw <= 26 && ((/(when|how|cu[aá]ndo|difference|diferencia|which one|the other (form|one))/.test(q) && (P || I) && /(use|usa|uso|know|difference|diferencia|between|entre)/.test(q)) || (D && (D.focus === "pi" || D.it.ls || /(v:pret|v:impf)/.test(String(D.it.tags || (coItemVerb(D.it) || {}).t || "").replace(/^(pret|impf)$/, "v:$1"))) && /when (do|would|should) (we|i|you) use (the )?(other|that|this)/.test(q)))) { lsLog("explained when to use the preterite and the imperfect");
      return trdMark("Use the preterite for something that happened and finished: one event, «ayer comí pizza»; a list, «llegué, cené y me dormí»; or a closed time, «estuve en casa todo el día». Use the imperfect for the scene, «llovía»; for habits, «íbamos todos los domingos»; and for how things were, «era alto»." + (D ? " " + PZ.T + "Back to our sentence: " + lsAsk(D) : " Shall we practise them mixed together?")); }
    // 4 · verbs that change their meaning
    if (EN && nw <= 20 && /(other|m[aá]s|otros) (words or (other )?)?(verbs?|verbos|words|ones)/.test(q) && /(like (this|that)|operate|work|same way|change|como (este|ese|saber))/.test(q) && D && (D.focus === "pi" || /(saber|conocer|poder|querer)/.test(((D.it.ls || {}).v || []).join(" ")) || /(sup|sab[ií]|conoc|pud|pod[ií]|quis|quer[ií])/.test(String(D.it.ans[0]).toLowerCase()))) { lsLog("the verbs that change meaning");
      return trdMark("Yes, a few. " + Object.values(LS_NEW).map((x) => "«" + x[1] + "» is '" + x[3] + "', but «" + x[0] + "» is '" + x[2] + "'.").join(" ") + " " + PZ.T + "Back to our sentence: " + lsAsk(D)); }
    // 4b · «can I use solíamos when I'm not sure?»
    if (EN && nw <= 26 && /(sol[ií]a\w*|soler|soleamos|soliamos)/.test(q) && /(can i|could i|when|switch|instead|uncertain|not sure|puedo|always|anything|everything)/.test(q)) { lsLog("when soler works");
      return trdMark("Yes, for habits: «solía» plus the infinitive always means 'used to', like «solíamos ir a la playa». It doesn't work for a description, «era alto», for the scene, «leía cuando sonó el teléfono», or for one event, «fui ayer»." + (D ? " " + PZ.T + "Back to our sentence: " + lsAsk(D) : "")); }
    // 4c · «why se and not le?»
    if (EN && D && nw <= 30 && /(^| )se /.test(q) && /(^| )les? /.test(q) && /(why|understand|difference|instead|not|when)/.test(q) && looksEnglish(raw)) { const m = /(^|\s)(se \p{L}+)/iu.exec(String(D.it.ans[0])); lsLog("se / le");
      return trdMark("Good question. «Le» is 'to him' or 'to her': someone else receives something, like «le di un regalo». «Se» goes back to the same person" + (m && !tCur.lsMine ? ", like «" + m[2].toLowerCase() + "»" : ", like «se levantó»") + ": nobody else is involved. The set is «me, te, se, nos, se». " + PZ.T + lsAsk(D)); }
    // 5 · «don't give me the answers, let me work it out»
    if (nw <= 26 && /((don'?t|do not|stop|avoid|without|no more|quit) (\w+ )?(give|giving|tell|telling|say|saying|answer|answering|show|showing)[a-z ]{0,14}(answers?|clues?|hints?|for me|it away)|(don'?t|do not|stop) answer|let me (try|work|figure|do|think)[a-z ]{0,12}(out|through|myself|on my own|it)|no me (des|digas|d[eé]s) (la|las|m[aá]s) (respuestas?|pistas?)|d[eé]jame (intentar|hacer|pensar)\w*( solo| sola)?)/.test(q) && (D || dr) && !/(let me think|d[eé]jame pensar) $/.test(q)) {
      tCur.lsMine = 1; try { const s = ssGet(); if (s) { s.style = s.style || {}; s.style.mine = "let them work answers out alone: say what to look at, never give the answer unless they ask"; } } catch (e) {} lsLog("no answers from now on, only what to look at");
      return D ? (EN ? trdMark("Got it. No answers from me, only what to look at. Just say help if you want one. " + PZ.T + lsAsk(D)) : "Vale, sin respuestas: solo te digo qué mirar. Si quieres ayuda, di «ayuda». " + lsAsk(D)) : "Vale, no te doy la respuesta. Tómate tu tiempo."; }
    if (tCur.lsMine && nw <= 14 && /(you can (give|tell) me|puedes darme|dame) (the |la |las |los )?(answers?|respuestas?|hints?|pistas?)( again| otra vez)/.test(q)) { tCur.lsMine = 0; try { delete ssGet().style.mine; } catch (e) {} return EN && D ? trdMark("Sure. " + PZ.T + lsAsk(D)) : "Vale."; }
    if (!D) return null;
    if (EN && nw <= 7 && /^ (ok |okay |please |just )*((tell|give) me (the )?answer|what'?s the answer|what is the answer|show me the answer)( please)? $/.test(q)) return trdAnswer("help");
    let near = false; try { const c0 = adCheckEs(raw, D.it); near = !!(c0 && (c0.ok || (c0.best && c0.best.d <= Math.ceil((c0.best.M || []).length / 2)))); } catch (e) {} if (near) return null;
    // 6 · «hold on», «let me think»: nothing is graded, the sentence stays
    if (nw <= 9 && /^ ((ok|okay|alright|all right|um|so|no|bueno|vale|s[ií]|profe|sorry) )*(hold on|hang on|wait|one (moment|second|sec|minute)|give me (a|one) (moment|second|sec|minute)|just a (moment|second|sec|minute)|let me (think|see)|i'?m thinking|un (momento|momentito|segundo|minuto)|espera(me|te)?|d[eé]jame (pensar|ver)|a ver|dame un (momento|segundo|minuto)|estoy pensando)( (hold on|hang on|wait|un (momento|segundo|momentito)|a (moment|second|minute)|please|por favor|profe|about it|okay|ok|now))* $/.test(q)) { lsLog("asked for time: nothing graded"); D.lsWait = Date.now(); try { if (window.__vc && window.__vc.st) window.__vc.st.patient = Date.now() + 45000; } catch (e) {}
      return EN ? trdMark("Take your time.") : "Tómate tu tiempo."; }
    // 7 · «I don't understand», «repeat the explanation», «why?» after a correction about a past tense: another way of saying it
    if (EN && D.fb && D.fb.it === D.it && nw <= 22 && /(don'?t (understand|get)|didn'?t (understand|get)|repeat (the|their|that|your) (explanation|reason)|(explain|go over|say) (it|that|this|to me)?( to me)? ?again|missed (the|that|your)( \w+)? ?(reason|point|explanation|why|part)?|why (is|was|do|did|not|the|you)|(as to|understand) why|no entiendo|por qu[eé]|not clear|what do you mean)/.test(q)) { const r = lsExplain(D); if (r) return r; }
    // 8 · thinking aloud in English about the tense
    if (EN && nw >= 4 && lsEng(raw) && (P || I || /(one.time|ongoing|on.?going|background|habit|finished|already going on|repeated)/.test(q)) && !/(what|when|which|how|why|can you|could you|do we|do i) /.test(q.slice(0, 40)) && !/\?\s*$/.test(raw)) {
      const it = D.it, need = it.ls ? it.ls.t : (() => { const r = (String(it.ans[0]).toLowerCase().match(/[a-záéíóúñü]+/g) || []).flatMap((w) => { try { return adReadings(w).map((x) => x.t); } catch (e) { return []; } }), p = r.includes("pret"), i = r.includes("impf"); return p && i ? "both" : p ? "pret" : i ? "impf" : null; })();
      const said = (I || /(ongoing|on.?going|background|habit|already going on|repeated)/.test(q)) && !(P && !I) ? "impf" : "pret"; if (need && !(P && I)) { lsLog("thinking aloud: " + said + " (needs " + need + ")"); const cl = it.ls ? it.ls.why : lsClue(it.src, need);
        if (need === "both") return trdMark("You're halfway there. There are two parts here: one is the scene, and one is what happened. Which is which? " + PZ.T + lsAsk(D));
        if (need === said) return trdMark("Exactly, that's the right thinking." + (cl ? " " + cl.charAt(0).toUpperCase() + cl.slice(1) + "." : "") + " " + PZ.T + "Now say it in Spanish.");
        return trdMark("Not quite. " + (tCur.lsMine ? "Think about it: was it already going on, or did it happen and finish? " : cl ? cl.charAt(0).toUpperCase() + cl.slice(1) + ". " : "Here it's the " + (need === "impf" ? "imperfect" : "preterite") + ". ") + PZ.T + "Now say it in Spanish."); } }
    // 9 · «this one is tough»: make it smaller
    if (EN && nw <= 16 && /(tough|tricky)( |$)/.test(q) || (EN && nw >= 4 && nw <= 16 && /this (one|sentence) is (really |very |so )?(hard|difficult)/.test(q))) { const m = /^(.{8,}?),? (when|because|so|and|but) (.+)$/i.exec(lsAsk(D).replace(/[.?!]+$/, "")); lsLog("tough → in two halves");
      return trdMark("It is a tricky one, so let's cut it in two. " + PZ.T + (m ? "Just the first part: " + m[1] + "." : "Start with the verb: who does it, and when? " + lsAsk(D))); }
    return null; }
  // fillers are not part of an answer («um fuimos a la playa»)
  const lsClean = (t) => { const c = String(t).replace(/(^|\s)(u+m+|u+h+|er+m*|h+m+|m{2,}|uh.huh)(?=[\s,.!?]|$)/gi, " ").replace(/\s+/g, " ").replace(/^[\s,.]+/, "").trim(); return c || String(t); };
  // a right beginning: Profe lets the learner go on and joins what comes next («Cuando era niño…» «…hablaba mucho»)
  function lsPart(D, text) {
    if (window.__adSleepErr && window.__adSleepErr(text, D.it)) return { text };
    const w = (x) => (String(x).toLowerCase().normalize("NFD").replace(/(?!\u0303)[\u0300-\u036f]/g, "").normalize("NFC").match(/[a-zñ0-9]+/g) || []), H = w(text), ok = (t) => { try { return adCheckEs(t, D.it); } catch (e) { return null; } };
    if (D.lsPart && D.lsPart.it === D.it && Date.now() - D.lsPart.at < 90000) { const p = D.lsPart.t; D.lsPart = null; const a = ok(text), j = p + " " + text, b = ok(j); const da = a && a.best ? a.best.d : 99, db = b && b.best ? b.best.d : 99; if (b && !(a && a.ok) && (b.ok || db < da)) { lsLog("joined «" + p + "» + «" + text + "»"); return { text: j }; } return { text }; }
    if (!trdEn() || D.chunk || D.lsPartN === D.n || H.length < 2) return { text }; /* in Spanish the older «¡Bien empezado!… Termina la frase» does this */ const st = window.__vc && window.__vc.st; if (st && (st.cut || st.cutTail)) return { text };
    const sub = (a) => a.filter((x, i) => !(i === 0 && /^(yo|ella|el|nosotros|ellos|tu)$/.test(x))), Hs = sub(H);
    const fit = (D.it.ans || []).some((a) => { const A = sub(w(a)); return Hs.length >= 2 && A.length - Hs.length >= 2 && Hs.every((x, i) => x === A[i]); }); if (!fit) return { text };
    D.lsPartN = D.n; D.lsPart = { it: D.it, t: String(text).replace(/[.!?…]+$/, ""), at: Date.now() }; lsLog("a right beginning: «" + text + "» → go on"); return { wait: trdMark("Good so far. Go on.") }; }
  window.__adConjT = (v, t, i) => { try { return adConj(v)[t][i]; } catch (e) { return null; } };
  window.__ls = { perf: LS_PF, set: LS_SET, turn: lsTurn, clue: lsClue, why: lsWhyIn, verbs: lsVerbs, pick: lsPick, forms: lsForms, mine: () => !!(tCur && tCur.lsMine) };
  /* ==/LESSON== */
