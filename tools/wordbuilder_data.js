  /* ==WORDBUILDER-DATA== Word Builder lists (v336). Source of truth for Library › Word Builder and Profe › Word Builder.
     g: "en" = English → Spanish patterns, "es" = Spanish word families. mode: "ff" = false friends (the learner says the English meaning).
     Each entry line: source | Spanish word | English meaning | example (es) | example (en) | usage note (optional)
     [brackets] mark the part that changes; a source may carry its meaning in parentheses: «casa (house)». Keep each family's entries
     next to each other. Edit here, then: python3 tools/patch_wordbuilder.py index.html */
  const WB_DATA = [
  { g: "en", id: "cion", pts: ["r|Stress on the end, so always a tilde: *información*", "s|-ction → -cción: *acción, dirección*", "g|Always feminine: *la información*", "w|question → *pregunta*"], t: "-tion → -ción", ex: ["information", "información"], lv: "a1", use: "in a short sentence about your day or your plans",
    how: "Most English nouns ending in -tion end in -ción in Spanish, and -sion becomes -sión. The stress always falls on the last syllable, so these words carry a tilde: información, decisión.",
    lim: "Not every -tion word follows it: question is «pregunta» («cuestión» means a matter or issue). Some Spanish words differ by region: reservation is «reserva» in Spain and «reservación» in much of Latin America.",
    sp: "-ction often becomes -cción (two c's): acción, dirección, protección. All these nouns are feminine: la información. The tilde goes in the plural: informaciones, decisiones.",
    e: `informa[tion] | informa[ción] | information | ¿Dónde puedo pedir información? | Where can I ask for information?
educa[tion] | educa[ción] | education | La educación pública es gratuita. | State education is free.
situa[tion] | situa[ción] | situation | La situación es complicada. | The situation is complicated.
conversa[tion] | conversa[ción] | conversation | Tuvimos una conversación muy larga. | We had a very long conversation.
solu[tion] | solu[ción] | solution | Para todo hay una solución. | There's a solution for everything.
na[tion] | na[ción] | nation | Las Naciones Unidas tienen su sede en Nueva York. | The United Nations has its headquarters in New York.
a[ction] | a[cción] | action | Me gustan las películas de acción. | I like action films.
dire[ction] | dire[cción] | direction; address | ¿Cuál es tu dirección? | What's your address? | «Dirección» also means a postal address.
prote[ction] | prote[cción] | protection | Usa protección solar en la playa. | Use sun protection at the beach.
televi[sion] | televi[sión] | television | Casi no veo televisión. | I hardly watch television.
deci[sion] | deci[sión] | decision | Fue una decisión difícil. | It was a difficult decision.
reserva[tion] | reserva[ción] | reservation | Tengo una reservación para dos. | I have a reservation for two. | Latin America. In Spain people say «una reserva».` },
  { g: "en", id: "idad", pts: ["r|Also -dad / -tad: *variedad, libertad*", "s|Double letters go: *comunidad, dificultad*", "g|Always feminine: *la universidad*", "w|*en realidad* = actually"], t: "-ity → -idad", ex: ["curiosity", "curiosidad"], lv: "a2", use: "in a short sentence about yourself or your town",
    how: "English -ity usually becomes -idad in Spanish. A few words take -dad or -tad instead: variety → variedad, liberty → libertad.",
    lim: "Some -ity words have a different Spanish word: city is «ciudad», but security is «seguridad», not «securidad». «En realidad» means «actually», not «in reality» only.",
    sp: "All these nouns are feminine: la universidad. Double consonants are simplified: community → comunidad, difficulty → dificultad.",
    e: `curios[ity] | curios[idad] | curiosity | Los niños tienen mucha curiosidad. | Children are very curious.
universi[ty] | universi[dad] | university | Estudio Derecho en la universidad. | I study law at university.
activ[ity] | activ[idad] | activity | Hay muchas actividades para niños. | There are lots of activities for children.
oportun[ity] | oportun[idad] | opportunity | Es una gran oportunidad. | It's a great opportunity.
real[ity] | real[idad] | reality | En realidad, no me gusta el café. | Actually, I don't like coffee. | «En realidad» = actually.
electric[ity] | electric[idad] | electricity | Anoche se fue la electricidad. | The electricity went off last night. | In Latin America people also say «se fue la luz».
commun[ity] | comun[idad] | community | La comunidad organizó una fiesta. | The community organised a party.
capac[ity] | capac[idad] | capacity | El estadio tiene capacidad para treinta mil personas. | The stadium holds thirty thousand people.
prior[ity] | prior[idad] | priority | La salud es mi prioridad. | Health is my priority.
vari[ety] | vari[edad] | variety | En el mercado hay mucha variedad de frutas. | There's a great variety of fruit at the market.
liber[ty] | liber[tad] | freedom, liberty | La libertad de expresión es importante. | Freedom of speech is important.
difficul[ty] | dificul[tad] | difficulty | Tengo dificultad para dormir. | I have trouble sleeping.` },
  { g: "en", id: "oso", pts: ["r|It agrees: *famoso · famosa · famosos · famosas*", "s|-ious keeps the i: *nervioso, delicioso*", "s|y → i, t → c: *misterioso, ambicioso*", "w|dangerous → *peligroso* · *precioso* = lovely"], t: "-ous → -oso / -osa", ex: ["famous", "famoso / famosa"], lv: "a2", adj: 1, use: "to describe something or someone you know",
    how: "English adjectives in -ous usually end in -oso in Spanish. They agree with the noun: famoso, famosa, famosos, famosas.",
    lim: "It doesn't always work: dangerous is «peligroso», not «dangeroso». «Precioso» usually means beautiful or lovely, not precious.",
    sp: "-ious often keeps the i: nervous → nervioso, delicious → delicioso. Watch the spelling: mysterious → misterioso (i, not y), ambitious → ambicioso (c, not t).",
    e: `fam[ous] | fam[oso] | famous | Es un cantante muy famoso. | He's a very famous singer.
curi[ous] | curi[oso] | curious | Mi gato es muy curioso. | My cat is very curious.
delici[ous] | delici[oso] | delicious | La comida está deliciosa. | The food is delicious.
nerv[ous] | nerv[ioso] | nervous | Estoy nervioso antes del examen. | I'm nervous before the exam.
gener[ous] | gener[oso] | generous | Mi abuela es muy generosa. | My grandmother is very generous.
religi[ous] | religi[oso] | religious | Es una familia muy religiosa. | It's a very religious family.
mysteri[ous] | misteri[oso] | mysterious | Recibí una llamada misteriosa. | I got a mysterious phone call.
ambiti[ous] | ambici[oso] | ambitious | Es un proyecto muy ambicioso. | It's a very ambitious project.
numer[ous] | numer[oso] | numerous | Hubo numerosos problemas. | There were numerous problems.
marvell[ous] | maravill[oso] | marvellous, wonderful | Pasamos un día maravilloso. | We had a wonderful day.
preci[ous] | preci[oso] | lovely, beautiful | ¡Qué vestido tan precioso! | What a lovely dress! | Usually means beautiful or lovely; «valioso» is closer to valuable.` },
  { g: "en", id: "ico", pts: ["r|-ical too: *típico, político*", "s|Tilde three syllables from the end: *básico, público*", "r|It agrees: *básico · básica*", "w|*económico* also = cheap · music → *la música*"], t: "-ic → -ico / -ica", ex: ["basic", "básico / básica"], lv: "a2", adj: 1, use: "to describe a place, a thing or an experience",
    how: "English -ic (and -ical) usually becomes -ico in Spanish, which agrees with the noun: básico, básica.",
    lim: "Some change meaning: «económico» also means cheap or affordable. The noun is different from the adjective: music is «la música», and «el músico» is a musician.",
    sp: "Almost all of these words carry a tilde on the third-to-last syllable: básico, público, histórico. sc- loses the s: scientific → científico.",
    e: `bas[ic] | bás[ico] | basic | Hablo un español básico. | I speak basic Spanish.
publ[ic] | públ[ico] | public | El transporte público es barato. | Public transport is cheap.
fantast[ic] | fantást[ico] | fantastic | ¡Fue un viaje fantástico! | It was a fantastic trip!
histor[ic] | histór[ico] | historic | El Casco Viejo es un barrio histórico. | The Casco Viejo is a historic district.
romant[ic] | románt[ico] | romantic | Fue una cena muy romántica. | It was a very romantic dinner.
electr[ic] | eléctr[ico] | electric | Quiero comprar un carro eléctrico. | I want to buy an electric car.
typ[ical] | típ[ico] | typical | El sancocho es un plato típico de Panamá. | Sancocho is a typical Panamanian dish.
polit[ical] | polít[ico] | political | La situación política es tensa. | The political situation is tense.
econom[ic] | económ[ico] | economic; affordable | Este hotel es muy económico. | This hotel is very affordable. | Often means cheap or good value.
scientif[ic] | científ[ico] | scientific | Es un estudio científico. | It's a scientific study.
mus[ic] | mús[ica] | music | ¿Qué música te gusta? | What music do you like? | «El músico» / «la música» is also the musician.` },
  { g: "en", id: "ismo", pts: ["r|-ist → -ista: *turista, artista*", "g|*el turismo* · *el / la turista*", "w|journalism → *periodismo*"], t: "-ism → -ismo · -ist → -ista", ex: ["optimism", "optimismo"], lv: "b1", use: "in a short sentence about society, travel or work",
    how: "English -ism becomes -ismo, and the person who believes in it or does it, -ist, becomes -ista: optimismo, optimista.",
    lim: "Not every word follows: journalism is «periodismo» and a journalist «periodista».",
    sp: "-ismo nouns are masculine: el turismo. -ista words are the same for men and women: el turista, la turista. Spelling is simplified: tourism → turismo, pessimism → pesimismo.",
    e: `optim[ism] | optim[ismo] | optimism | Miro el futuro con optimismo. | I look to the future with optimism.
pessim[ism] | pesim[ismo] | pessimism | El pesimismo no ayuda. | Pessimism doesn't help.
tour[ism] | tur[ismo] | tourism | El turismo es importante para Panamá. | Tourism is important for Panama.
real[ism] | real[ismo] | realism | La película tiene mucho realismo. | The film is very realistic.
rac[ism] | rac[ismo] | racism | Hay que luchar contra el racismo. | We have to fight racism.
optim[ist] | optim[ista] | optimist; optimistic | Soy muy optimista. | I'm very optimistic. | Also an adjective: «una persona optimista».
tour[ist] | tur[ista] | tourist | Hay muchos turistas en el Casco Viejo. | There are lots of tourists in the Casco Viejo.
art[ist] | art[ista] | artist | Mi hermana es artista. | My sister is an artist.
dent[ist] | dent[ista] | dentist | Mañana tengo cita con el dentista. | I have a dentist's appointment tomorrow.` },
  { g: "en", id: "prefijos", pts: ["r|anti- against · pre- before · re- again", "s|Joined, no hyphen: *antivirus, prepago*", "t|For «again», *volver a leer* is more common than *releer*"], t: "Common prefixes: anti-, pre-, re-", ex: ["recycle", "reciclar"], lv: "b1", use: "to say what you do, did or will do",
    how: "Spanish uses the same prefixes as English: anti- (against), pre- (before) and re- (again). Add them to a Spanish word and the meaning changes the same way.",
    lim: "For «again», Spanish speakers very often say «volver a» + infinitive instead of re-: «volver a leer» is more common than «releer».",
    sp: "Prefixes are written joined to the word, without a hyphen: antivirus, prepago, reabrir. Use a hyphen only before a capital letter or a number: anti-OTAN, sub-21.",
    e: `[anti]virus | [anti]virus | antivirus | Instala un buen antivirus. | Install a good antivirus.
[anti]biotic | [anti]biótico | antibiotic | El médico me recetó antibióticos. | The doctor prescribed me antibiotics.
[pre]heat | [pre]calentar | to preheat | Precalienta el horno a 180 grados. | Preheat the oven to 180 degrees.
[pre]paid | [pre]pago | prepaid | Tengo un celular prepago. | I have a prepaid phone. | In Spain: «un móvil de prepago».
[pre]history | [pre]historia | prehistory | Estudiamos la prehistoria en el colegio. | We studied prehistory at school.
[re]read | [re]leer | to reread | Tengo que releer el capítulo. | I have to reread the chapter.
[re]cycle | [re]ciclar | to recycle | En casa reciclamos el plástico. | At home we recycle plastic.
[re]build | [re]construir | to rebuild | Van a reconstruir el puente. | They're going to rebuild the bridge.
[re]heat | [re]calentar | to reheat | Recalienta la sopa en el microondas. | Reheat the soup in the microwave.
[re]open | [re]abrir | to reopen | La tienda reabre el lunes. | The shop reopens on Monday.` },
  { g: "en", id: "falsos", pts: ["x|library ≠ *librería* (bookshop)", "x|exit ≠ *éxito* (success)", "x|carpet ≠ *carpeta* (folder)", "w|Learn each one as a pair"], t: "False friends and exceptions", ex: ["actual", "current"], lv: "a2", mode: "ff", use: "in a short sentence with its real meaning",
    how: "Some Spanish words look like English words but mean something else. Learn them as pairs: what the word looks like, and what it really means.",
    lim: "Patterns don't always hold either: question is «pregunta», dangerous is «peligroso».",
    sp: "Say the Spanish word with its own stress and spelling: éxito (tilde), librería (tilde on the í).",
    e: `actual | actual | current, present-day | La situación actual es buena. | The current situation is good. | English «actual» = «real, verdadero»; «actually» = «en realidad».
actually | actualmente | currently, nowadays | Actualmente vivo en Panamá. | I currently live in Panama. | «Actually» = «en realidad».
embarrassed | embarazada | pregnant | Mi hermana está embarazada. | My sister is pregnant. | «Embarrassed» = «avergonzado/a»; «me da vergüenza» = I'm embarrassed.
library | librería | bookshop | Compré el libro en una librería. | I bought the book in a bookshop. | Library = «biblioteca».
exit | éxito | success | La fiesta fue un éxito. | The party was a success. | Exit = «salida».
realise | realizar | to carry out | Realizamos una encuesta. | We carried out a survey. | To realise = «darse cuenta».
carpet | carpeta | folder | Guarda los papeles en esta carpeta. | Keep the papers in this folder. | Carpet = «alfombra».
sensible | sensible | sensitive | Tengo la piel muy sensible. | I have very sensitive skin. | Sensible = «sensato/a».
assist | asistir | to attend | Asistí a la reunión. | I attended the meeting. | To assist = «ayudar».
record | recordar | to remember | No recuerdo su nombre. | I can't remember his name. | To record = «grabar».
pretend | pretender | to intend, to try | Pretendo terminar hoy. | I intend to finish today. | To pretend = «fingir».
molest | molestar | to bother | ¿Te molesta la música? | Does the music bother you? | English «molest» is «acosar» or «abusar de»: a serious word.
constipated | constipado | having a cold (Spain) | Estoy constipado. | I've got a cold. | Constipated = «estreñido». In Latin America «resfriado» is more usual.
question | pregunta | question | ¿Puedo hacer una pregunta? | Can I ask a question? | «Cuestión» means a matter or issue: «es cuestión de tiempo».
dangerous | peligroso | dangerous | Esta calle es peligrosa de noche. | This street is dangerous at night. | Not «dangeroso»: the -ous pattern doesn't work here.` },
  { g: "es", id: "diminutivos", pts: ["r|Smaller, or more affectionate: *abuelita*", "r|After -e, -n, -r: -cito: *cafecito*", "s|c → qu, g → gu, z → c: *poquito, amiguito, tacita*", "w|*ahorita* = now… or later!"], t: "Diminutives: -ito / -ita", ex: ["casa", "casita"], lv: "a2", use: "to talk about something or someone close to you",
    how: "-ito / -ita makes a word smaller, and very often more affectionate: casa → casita, abuela → abuelita. Words ending in -e, -n or -r usually take -cito: café → cafecito.",
    lim: "Diminutives can change the meaning: «ventanilla» is a ticket window or a car window, and in Mexico and Central America «ahorita» can mean right now or in a little while. In Spain -illo is also common.",
    sp: "Spelling changes keep the sound: c → qu (poco → poquito), g → gu (amigo → amiguito), z → c (taza → tacita).",
    e: `casa (house) | cas[ita] | little house, cottage | Tienen una casita en la playa. | They have a little house at the beach.
perro (dog) | perr[ito] | puppy, little dog | ¡Qué perrito tan lindo! | What a cute little dog!
abuela (grandmother) | abuel[ita] | granny | Mi abuelita cocina muy bien. | My granny cooks really well. | Affection, not size.
café (coffee) | cafe[cito] | a little coffee | ¿Nos tomamos un cafecito? | Shall we have a little coffee?
momento (moment) | moment[ito] | just a moment | Un momentito, por favor. | Just a moment, please.
ahora (now) | ahor[ita] | right now; in a bit | Ahorita vengo. | I'll be right back. | Mexico and Central America: it can mean «now» or «later».
poco (a little) | poqu[ito] | a little bit | Hablo un poquito de inglés. | I speak a little bit of English.
cerca (near) | cerqu[ita] | very near | Vivo cerquita de aquí. | I live really close to here.
amigo (friend) | amigu[ito] | little friend | Vino con un amiguito del colegio. | He came with a little friend from school.
taza (cup) | tac[ita] | small cup | ¿Quieres una tacita de té? | Would you like a little cup of tea?
ventana (window) | ventan[illa] | ticket window; car window | Pague en la ventanilla dos. | Pay at window two. | -illa changes the meaning here.` },
  { g: "es", id: "superlativos", pts: ["r|= very, really: *caro → carísimo*", "s|c → qu, g → gu: *riquísimo, larguísimo*", "s|-ble → -bilísimo: *amabilísimo*", "x|Never *muy carísimo*"], t: "Superlatives: -ísimo", ex: ["caro", "carísimo"], lv: "a2", adj: 1, use: "to describe something or someone with feeling",
    how: "-ísimo means «very, really»: caro → carísimo (really expensive). Drop the final vowel and add -ísimo; it agrees like any adjective: carísima, carísimos.",
    lim: "Never with «muy»: «muy carísimo» is wrong. Some formal forms are irregular (antiguo → antiquísimo), and everyday speech also uses the regular one (fuerte → fuertísimo).",
    sp: "c → qu (rico → riquísimo), g → gu (largo → larguísimo), -ble → -bilísimo (amable → amabilísimo), and the old tilde disappears (fácil → facilísimo).",
    e: `caro (expensive) | car[ísimo] | really expensive | Ese restaurante es carísimo. | That restaurant is really expensive.
bueno (good) | buen[ísimo] | really good | La película está buenísima. | The film is really good.
rico (tasty) | riqu[ísimo] | delicious | El ceviche está riquísimo. | The ceviche is delicious. | «Rico» means tasty when you talk about food.
mucho (a lot) | much[ísimo] | very much | Muchísimas gracias. | Thank you very much.
largo (long) | largu[ísimo] | very long | Fue un día larguísimo. | It was a really long day.
fácil (easy) | facil[ísimo] | really easy | El examen fue facilísimo. | The exam was really easy.
cansado (tired) | cansad[ísimo] | exhausted | Estoy cansadísimo. | I'm exhausted.
limpio (clean) | limp[ísimo] | spotless | La playa está limpísima. | The beach is spotless. | -io words drop the -io: limpísimo.
amable (kind) | amabil[ísimo] | extremely kind | La recepcionista fue amabilísima. | The receptionist was extremely kind.
poco (little) | poqu[ísimo] | very little | Queda poquísimo tiempo. | There's very little time left.` },
  { g: "es", id: "aumentativos", pts: ["r|Bigger or stronger: *grandote, casona*", "r|-azo = a blow: *portazo*", "g|Gender can change: *la silla → el sillón*", "w|Informal, can sound rude"], t: "Augmentatives: -ón, -ote, -azo", ex: ["grande", "grandote"], lv: "b1", use: "in a short, informal sentence",
    how: "-ón / -ona, -ote / -ota and -azo make a word bigger or stronger: grande → grandote. -azo can also mean a blow: puerta → portazo (a slammed door).",
    lim: "They are informal and can sound rude or funny. Many have their own meaning and even change gender: la silla → el sillón (armchair), la caja → el cajón (drawer).",
    sp: "Some stems change: puerta → portazo (ue → o). Feminine forms exist for people and adjectives: grandote, grandota.",
    e: `grande (big) | grand[ote] | huge | Tienen un perro grandote. | They have a huge dog. | Informal.
casa (house) | cas[ona] | big old house | Viven en una casona colonial. | They live in a big old colonial house.
palabra (word) | palabr[ota] | swear word | No digas palabrotas. | Don't swear.
cabeza (head) | cabez[ón] | stubborn (person) | ¡No seas cabezón! | Don't be so stubborn! | Informal; literally «big-headed».
silla (chair) | sill[ón] | armchair | Se durmió en el sillón. | He fell asleep in the armchair. | Masculine: el sillón.
caja (box) | caj[ón] | drawer | Las llaves están en el cajón. | The keys are in the drawer. | Masculine: el cajón.
cuchara (spoon) | cuchar[ón] | ladle | Sirve la sopa con el cucharón. | Serve the soup with the ladle. | Masculine: el cucharón.
puerta (door) | port[azo] | door slam | Salió y dio un portazo. | He went out and slammed the door.
golpe (blow) | golp[azo] | heavy blow | Se dio un golpazo contra la mesa. | He banged himself hard against the table.
soltero (single) | solter[ón] | confirmed bachelor | Mi tío es un solterón. | My uncle is a confirmed bachelor. | Can sound unkind.` },
  { g: "es", id: "negativos", pts: ["r|*posible → imposible* · *conocido → desconocido*", "s|im- before p, b · i- before l, r: *ilegal, irregular*", "s|in + n → nn: *innecesario*", "w|*inflamable* = flammable, not the opposite"], t: "Negative prefixes: in-, im-, i-, des-", ex: ["posible", "imposible"], lv: "b1", adj: 1, use: "to describe a situation or a person",
    how: "in- / im- / i- and des- turn a word into its opposite: posible → imposible, conocido → desconocido.",
    lim: "Not every in- word is negative: «inflamable» means flammable, the same as «flamable».",
    sp: "im- before p and b (imposible, imbatible); i- before l and r, and the r doubles: ilegal, irregular, irresponsable. in- + n gives nn: innecesario.",
    e: `posible (possible) | [im]posible | impossible | Es imposible llegar a tiempo. | It's impossible to get there on time.
paciente (patient) | [im]paciente | impatient | No seas impaciente. | Don't be impatient.
útil (useful) | [in]útil | useless | Este aparato es inútil. | This gadget is useless.
cómodo (comfortable) | [in]cómodo | uncomfortable | Esta silla es muy incómoda. | This chair is very uncomfortable.
necesario (necessary) | [in]necesario | unnecessary | Es innecesario gastar tanto. | There's no need to spend so much.
formal (formal) | [in]formal | informal | La cena es informal. | The dinner is informal.
legal (legal) | [i]legal | illegal | Es ilegal estacionar aquí. | It's illegal to park here.
regular (regular) | [ir]regular | irregular | «Ser» es un verbo irregular. | «Ser» is an irregular verb.
responsable (responsible) | [ir]responsable | irresponsible | Fue una decisión irresponsable. | It was an irresponsible decision.
conocido (known) | [des]conocido | unknown, stranger | Me llamó un número desconocido. | An unknown number called me.
honesto (honest) | [des]honesto | dishonest | Es un negocio deshonesto. | It's a dishonest business.
flamable (flammable) | [in]flamable | flammable | Cuidado: es un producto inflamable. | Careful: it's a flammable product. | Not negative: «inflamable» = flammable.` },
  { g: "es", id: "des", pts: ["r|Undoes the action: *hacer → deshacer*", "s|Keeps the irregular forms: *deshecho, descubierto*", "w|Not always a reversal: *despertar, desayunar*"], t: "Reversal with des-", ex: ["hacer", "deshacer"], lv: "b1", use: "to say what you need to do or did",
    how: "des- added to a verb undoes the action: hacer → deshacer (to undo), conectar → desconectar (to disconnect).",
    lim: "Not every des- verb is a reversal: «despertar» (to wake up) and «desayunar» (to have breakfast, literally to break the fast) are not opposites of anything you use.",
    sp: "des- stays the same before a vowel or h: desatar, deshacer. The verb keeps its irregular forms: deshacer → deshecho, descubrir → descubierto.",
    e: `hacer (to do) | [des]hacer | to undo, to unpack | Todavía no he deshecho la maleta. | I still haven't unpacked my suitcase. | Participle: deshecho.
conectar (to connect) | [des]conectar | to disconnect | Desconecta el cargador. | Unplug the charger.
enchufar (to plug in) | [des]enchufar | to unplug | Desenchufa la plancha. | Unplug the iron.
activar (to activate) | [des]activar | to turn off, deactivate | Desactiva las notificaciones. | Turn off the notifications.
congelar (to freeze) | [des]congelar | to defrost | Descongela el pollo antes de cocinarlo. | Defrost the chicken before cooking it.
aparecer (to appear) | [des]aparecer | to disappear | Mis llaves desaparecieron. | My keys disappeared.
atar (to tie) | [des]atar | to untie | Desátate los zapatos. | Untie your shoes.
vestirse (to get dressed) | [des]vestirse | to get undressed | El niño ya sabe desvestirse solo. | The boy can already get undressed by himself.
obedecer (to obey) | [des]obedecer | to disobey | Mi perro desobedece siempre. | My dog always disobeys.
confiar (to trust) | [des]confiar | to distrust | Desconfío de esas ofertas. | I don't trust those offers.
cubrir (to cover) | [des]cubrir | to discover, to uncover | Descubrí un restaurante nuevo. | I discovered a new restaurant. | Usually «discover». Participle: descubierto.` },
  { g: "es", id: "oficios", pts: ["r|-ero / -era = the person: *panadero*", "r|-ería = the shop: *panadería*", "s|Some stems change: *carnicero, peluquero*", "w|hardware shop → *ferretería*"], t: "People and places: -ero, -ería", ex: ["pan", "panadero → panadería"], lv: "a2", use: "in a short sentence about your neighbourhood or your errands",
    how: "-ero / -era is often the person who makes or sells something, and -ería the shop: pan → panadero → panadería.",
    lim: "Not every shop works like this: a clothes shop is «una tienda de ropa». Some words come from older forms: hierro (iron) → ferretería (hardware shop).",
    sp: "Some stems change: carne → carnicero, carnicería; pelo → peluquero, peluquería; pescado → pescadero, pescadería.",
    e: `pan (bread) | pan[adero] | baker | El panadero empieza a las cuatro de la mañana. | The baker starts at four in the morning.
pan (bread) | pan[adería] | bakery | Compro pan en la panadería de la esquina. | I buy bread at the bakery on the corner.
zapato (shoe) | zapat[ero] | shoe repairer | Llevé las botas al zapatero. | I took the boots to the shoe repairer.
zapato (shoe) | zapat[ería] | shoe shop | Abrieron una zapatería en el centro. | They opened a shoe shop in the centre.
carne (meat) | carni[cero] | butcher | El carnicero me recomendó este corte. | The butcher recommended this cut.
carne (meat) | carni[cería] | butcher's shop | La carnicería cierra a las seis. | The butcher's closes at six.
pelo (hair) | pelu[quero] | hairdresser | Mi peluquera es muy buena. | My hairdresser is very good.
pelo (hair) | pelu[quería] | hairdresser's | Tengo cita en la peluquería. | I have an appointment at the hairdresser's.
pescado (fish) | pesca[dero] | fishmonger | El pescadero limpia el pescado. | The fishmonger cleans the fish.
pescado (fish) | pesca[dería] | fishmonger's | Compré el pescado en la pescadería. | I bought the fish at the fishmonger's.
libro (book) | libr[ero] | bookseller | El librero me recomendó una novela. | The bookseller recommended a novel to me.
libro (book) | libr[ería] | bookshop | La librería del centro tiene libros en inglés. | The bookshop in the centre has books in English.
joya (jewel) | joy[ero] | jeweller | El joyero arregló mi reloj. | The jeweller fixed my watch.
joya (jewel) | joy[ería] | jeweller's | Compramos los anillos en una joyería. | We bought the rings at a jeweller's.
helado (ice cream) | helad[ería] | ice-cream shop | Vamos a la heladería. | Let's go to the ice-cream shop.
hierro (iron) | [ferretería] | hardware shop | Compré tornillos en la ferretería. | I bought screws at the hardware shop. | From «hierro» through the Latin «ferrum».` },
  { g: "es", id: "verbos", pts: ["r|-ción: *organizar → organización*", "r|-miento: *mover → movimiento*", "r|-ada / -ida: *llamar → llamada*", "r|Short: *pagar → pago · viajar → viaje*", "w|You can't predict which: learn the pairs"], t: "Verbs and related nouns", ex: ["organizar", "organización"], lv: "b1", use: "in a short sentence about your work or your plans",
    how: "Many nouns come from verbs. The most common endings: -ción (organizar → organización), -miento (mover → movimiento), -ada / -ida (llamar → llamada, salir → salida), and short forms in -o, -a, -e (pagar → pago, ayudar → ayuda, viajar → viaje).",
    lim: "You can't predict which ending a verb takes, so learn the pairs. Some nouns change meaning: «entrada» is an entrance and also a ticket.",
    sp: "-ción and -ada / -ida nouns are feminine; -miento, -o and -e nouns are usually masculine: el pago, el viaje. Some change the stem: decidir → decisión.",
    e: `organiz[ar] (to organise) | organiz[ación] | organisation | Trabajo en una organización internacional. | I work for an international organisation.
comunic[ar] (to communicate) | comunic[ación] | communication | La comunicación es la clave. | Communication is the key.
prepar[ar] (to prepare) | prepar[ación] | preparation | La preparación del plato es fácil. | Preparing the dish is easy.
decid[ir] (to decide) | deci[sión] | decision | Tomé una decisión importante. | I made an important decision.
mov[er] (to move) | mov[imiento] | movement | Haz movimientos lentos. | Make slow movements.
conoc[er] (to know) | conoc[imiento] | knowledge | Tiene buenos conocimientos de inglés. | She has a good knowledge of English.
pens[ar] (to think) | pens[amiento] | thought | Tenía la mente llena de pensamientos. | My mind was full of thoughts.
llam[ar] (to call) | llam[ada] | call | Tengo una llamada perdida. | I have a missed call.
entr[ar] (to enter) | entr[ada] | entrance; ticket | La entrada es gratis. | Entry is free. | Also «a ticket»: «compré dos entradas».
sal[ir] (to leave) | sal[ida] | exit | ¿Dónde está la salida? | Where's the exit?
pag[ar] (to pay) | pag[o] | payment | El pago se hace en efectivo. | Payment is made in cash.
trabaj[ar] (to work) | trabaj[o] | work, job | Busco trabajo. | I'm looking for work.
ayud[ar] (to help) | ayud[a] | help | Gracias por tu ayuda. | Thanks for your help.
viaj[ar] (to travel) | viaj[e] | trip | ¡Buen viaje! | Have a good trip!` },
  ];
  /* ==/WORDBUILDER-DATA== */
