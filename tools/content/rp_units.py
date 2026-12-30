"""v471: which lesson (unit) of its level does a role-play make the learner PRODUCE? Judged on the model answers.
U[level] = [(unit number, regex on the lower-case model answer with its accents)]. Used by add_roleplays.py (`u` of every
role-play: shown at the end of the scene, with a link to the lesson) and by the coverage check: every unit of every level must be
produced in at least MIN different role-plays. A new unit, or new role-plays: look at `python3 tools/content/add_roleplays.py index.html cover`."""
import re
W = r"[a-záéíóúüñ]+"
PRET = r"(?<!\w)(?:fui|fue|fuimos|fueron|hice|hizo|hicimos|hicieron|tuve|tuvo|estuve|estuvo|estuvimos|dije|dijo|dijeron|vine|vino|puse|puso|pude|pudo|quise|quiso|vi|vio|di|dio|traje|supe|hubo|%s(?:aste|iste|aron|ieron|ó))(?!\w)|(?<!\w)(?!caf|qu|porqu|aunqu|s[eé]\b|olé|t[eé]\b|d[eé]\b|pagar|ser|est[eé]|har|ir|bur)[a-zñü]{2,}(?:é|í)(?!\w)" % W
IMPF = r"(?<!\w)(?:era|eras|éramos|eran|iba|ibas|íbamos|iban|había|%s(?:aba|abas|ábamos|aban)|(?:ten|quer|pod|sab|hac|viv|sal|cre|ve|ven|dec|dorm|com|corr|segu|serv|sent|pens|debn|conoc|dol|reun|gust)(?:ía|ías|íamos|ían))(?!\w)" % W
PERF = r"(?<!\w)(?:he|has|ha|hemos|han)\s+(?:\w+\s+)?(?:%s(?:ado|ido|ído)|hecho|dicho|visto|puesto|roto|escrito|abierto|vuelto|muerto|traído)(?!\w)" % W
FUT = r"(?<!\w)%s(?:aré|aremos|ará|arás|arán|eré|erá|erás|erán|eremos|iré|irá|irás|irán|iremos|dré|drá|drás|drán|dremos|bré|brá|haré|hará|harán|haremos|diré|dirá)(?!\w)|(?<!\w)(?:iré|irá|será|haré|hará|estaré|diré)(?!\w)" % W
COND = r"(?<!\w)%s(?:aría|arías|aríamos|arían|ería|erías|eríamos|erían|iría|irías|iríamos|irían|dría|drías|dríamos|drían|bría|brían)(?!\w)|(?<!\w)(?:haría|harían|haríamos|diría|sería|serían|iría|querría)(?!\w)" % W
SUBJ = r"(?:que|cuando|ojalá|quizás?|para que|siempre que|como|donde|antes de que|hasta que|lo que|aunque|sin que)\s+(?:no\s+)?(?:(?:me|te|se|nos|lo|la|le|les|los|las|mi|tu|el|la|los|papá|usted|ella|él|todos|todo)\s+){0,3}(?:sea|seas|sean|esté|estén|tenga|tengan|haga|hagan|haya|hayan|vaya|vayan|venga|vengas|vengan|pueda|puedas|puedan|quiera|quieras|sepa|dé|diga|digas|salga|ponga|pongas|traiga|traigas|vuelva|empiece|llegue|encuentre|escuche|baje|cambie|duerma|duermas|estudie|conozca|sufra|use|ayude|respeten|\w{2,}(?:e|es|en|emos|a|as|an|amos))(?!\w)"
IMSUB = r"(?<!\w)%s(?:ara|aras|áramos|aran|iera|ieras|iéramos|ieran|era|eran|jera|jeran|uera|ueran|ase|iese)(?!\w)" % W
CMD = r"(?<!\w)(?:no\s+(?:\w+\s+)?\w+(?:es|as|en|an|e|a)(?!\w)|(?:pasa|pase|siéntate|siéntese|sient\w+|deja|déjal\w+|toma|tome|llama|llámal\w+|dile|dígal\w+|diga|escribe|escriba|busca|lava|pela|corta|lee|haz|ven|espera|mira|mire|pon|ponga|apaga|abra|abre|baje|siga|gira|tápe|tape|tenga|lea|vaya|prueba|pregúnta\w+|cómpr\w+|agrade\w+|imagín\w+|di|sube|quita|duerme|bebe|habla|hable|empiece|marque)(?!\w))"
NUM = r"(?<!\w)(?:uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veint\w+|treint\w+|cuarenta|cincuenta|cien|doscientos|\d+)(?!\w)"
U = {
"a1": [(1, r"se escribe|(?<!\w)(?:be|erre|zeta|uve)(?!\w)|(?<!\w)letra|verdad\?|¿puerta ocho|perdón, ¿cuánto"),
 (2, r"(?<!\w)(?:soy|me llamo|mucho gusto|encantad\w+|adiós|hasta luego|buenos días|buenas (?:tardes|noches)|es (?:profesora|enfermera|médico)|eres)(?!\w)"),
 (3, r"a las? (?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)|¿a qué hora|son las|(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)|" + NUM),
 (4, r"(?<!\w)(?:muy|mucho|mucha|muchos|muchas|poco|roj\w+|azul\w*|negr\w+|blanc\w+|verde|bonit\w+|grande|grandes|pequeñ\w+|car[oa]s?|barat\w+|buen\w*|viej\w+|nuev\w+)(?!\w)"),
 (5, r"¿(?:qué|cómo|cuándo|dónde|quién|cuál|por qué|cuánt\w+)|(?<!\w)(?:porque|trabajo|estudio|vivo|como|hablo|leo|escribo|compro|cocino|pero)(?!\w)"),
 (6, r"(?<!\w)(?:mi|mis|tu|tus|su|sus) \w+|herman\w|hij[oa]|esposa|abuel\w|familia|es (?:mi|un|una)"),
 (7, r"(?<!\w)hay(?!\w)|est[áa]n? (?:en|al|a|detrás|cerca|enfrente)|al lado|derecha|izquierda|enfrente|(?<!\w)recto|¿dónde"),
 (8, r"(?<!\w)(?:me (?:levanto|ducho|acuesto|cepillo|voy|quedo|duermo)|puedo|tengo que|hay que|quiero|prefiero|siempre|nunca|todos los días|veces|ducharme|duermo|salgo|vengo|traigo)(?!\w)"),
 (9, r"gusta|encanta|duele|¿cuánto|¿me da|la cuenta|por favor|este|esta|ese|esa"),
 (10, r"(?<!\w)(?:voy|vas|va|vamos|van) a \w+[aeiíáé]r|hace (?:mucho |un poco de )?(?:calor|frío|sol)|llueve|juego|jugamos|toco|¿vamos|fin de semana|el (?:lunes|viernes|sábado|domingo)")],
"a2": [(1, PRET), (2, IMPF), (3, PERF),
 (4, r"más \w+ que|menos \w+ que|más de|menos de|tan \w+ como|mejor|peor|el más|la más|lo más|ísim|camis|zapat|vestido|talla|(?<!\w)(?:lo|la|los|las) (?:veo|vi|tengo|quiero|compré|mando|mandé|doy|llamo|cambi\w+|llevo|terminé|olvidé|tomo|cierro|cerré|recojo|confirmo|ya)|\w+[aeiáéí]r(?:lo|la|los|las|le|les)(?!\w)|se las? doy|se lo"),
 (5, r"duele|dolía|fiebre|tos|alérgic|" + CMD + r"|tienes? que|tiene que|debes?|debemos|debería|pastilla|médico"),
 (6, r"(?<!\w)est(?:oy|ás|á|amos|án|aba|abas|aban)(?: \w+)? \w+(?:ando|iendo|yendo)|(?<!\w)para (?!llevar)|(?<!\w)por (?!favor)|¿(?:puedo|puede|puedes|me puede|me puedes|podría|podemos)"),
 (7, FUT + r"|(?<!\w)si \w+|trabaj|voy a \w+r|jef[ea]|turno|reunión")],
"b1": [(1, r"(?:había|habías|habían|habíamos) (?:\w+ )?\w+(?:ado|ido|ído|cho|to)|" + PRET + r"|acab[oéó]|volv[íi]|llev[oa] \w+|dejado de|dejar de|empezó a"),
 (2, r"(?:quiero|quiere|espero|ojalá|prefiero|necesito|me gusta|me alegra|recomiendo|para|mejor|siempre) que|ojalá|para que|" + SUBJ),
 (3, r"(?<!\w)(?:creo|no creo|pienso|dudo|me parece|quizás?|tal vez|me preocupa|estoy de acuerdo|puede que|seguro de que|no sé si)(?!\w)"),
 (4, CMD), (5, COND + r"|gustaría|debería"),
 (6, r"además|sin embargo|aunque|por eso|así que|ya que|por lo tanto|en cambio|sino|por ejemplo|en vez de|plástico|basura|árbol"),
 (7, r"(?:dij\w+|dice|dicen|me contó|preguntó|dile|dígal\w+) que|que (?:trabaja|vive|tenga|hace|está|sirva|dejó|compré|perdió|había)|el que|la que|los que|lo que|donde|a la que")],
"b2": [(1, IMSUB), (2, r"(?<!\w)si \w+|hubiera|habría|habrías|en caso de|de haber"),
 (3, r"cuando|en cuanto|hasta que|para que|aunque|antes de que|siempre que|con tal de que|mientras|sin que|a menos que"),
 (4, r"cuy[oa]s?|lo que|(?:alguien|algo|un\w*|lugar|persona|gente|los|el|la|nadie|otr\w+) (?:\w+ )?que|a quien|en el que|con (?:quien|el que)|quienes"),
 (5, r"(?:fue|ha sido|está siendo|será|han sido) \w+[ai]d[ao]s?|(?<!\w)se (?:ha|han|puede|pueden|debería|dice|hizo|encontró|gastó|adopta|concedan|haga|lo\s)|me (?:dijeron|han \w+|lo recomendó|ofrec\w+|grabaron)|dicen que|le han|nos dij"),
 (6, r"(?<!\w)(?:llev[oaá]\w* \w+|dej[oaéó]\w* de|sig[ou]\w* \w+ndo|acab[oaó] de|volver a|volvería a|debe de|tendría que|habría que|suele)|ventaja|por un lado|sin embargo|ahora bien|además|en definitiva|desventaja|en cambio|ya que|dado que|en parte"),
 (7, r"(?:dij\w+|contó|pidió|prometió|preguntó|respondió|me hizo prometer|decía) (?:que|si)|que (?:iba|vendría|serían|tendría|estaba|llevaban|habían|debería|no estaba)")],
"c1": [(1, r"el hecho de que|de ahí que|por (?:muy|más|mucho) \w+|(?:sea|pase|diga|digan|salga|sean) (?:lo que|como|quien|donde)|(?:diga|digan|pase|sea|dijera|salga|quiera) \w+ (?:que )?(?:diga|digan|pase|sea|dijera|salga|quiera)|como si|no es que"),
 (2, r"si bien|siempre y cuando|dado que|ahora bien|no obstante|puesto que|de modo que|de ahí|en definitiva|sin embargo|en suma|a fin de|por lo que|ante todo|en segundo lugar|en lugar de|por el contrario|al contrario|eso sí|aun así|es decir"),
 (3, r"la pata|piedra|cartas sobre la mesa|tripas corazón|brazos cruzados|costilla|vista gorda|hombro|no hay mal que|como ostras|ojos de lágrimas|nudo en la garganta|carne y hueso|a la vista está|de principio a fin|da la cara|daré la cara|dar la cara|des la cara|una furia|venirme abajo|me vengo|gato por liebre|farol|caer en|dejé caer|echar de menos|palabra por palabra|llevar por"),
 (4, r"le ruego|le agradezco|a su disposición|quisiera|le pido|en nombre de|se solicita|a la vista del|dispongo|hacer constar|haga constar|permita\w*|rogamos|consideramos|solicit\w+|conste|le sugiero|a mi juicio|propongo|les pedimos|estimad\w+|subsan\w+"),
 (5, r"(?:depend\w+ de|insist\w+ en|acostumbr\w+ a|consist\w+ en|empeñ\w+ en|confi\w+ en|me fío|arrepient\w+ de|arrepenti\w+ de|neg\w+ a|se trata\w* de|trataría de|preocup\w+ por|acord\w+ de|limit\w+ a|encarg\w+ de|encargo de|dispuesto a|soñ\w+ con|tard\w+ en|inclin\w+ (?:por|a)|quej\w+ de|renunci\w+ a|reduc\w+ a|comprometo a|atrev\w+ a|dedic\w+ a|deb\w+ a|conform\w+ con|particip\w+ en|convert\w+ en|equivale a|apoy\w+ en|opong\w+ a|asist\w+ (?:quien|a)|ced\w+ a|acab\w+ (?:por|\w+ndo))"),
 (6, r"(?<!\w)(?:me|se|te|nos) (?:\w+ )?(?:he |ha |has |había )?(?:puse|pone|puso|pongan|puesto|volv\w+|vuelto|hice|hizo|hecho|quedé|quedó|quedo|quedado|queda|convert\w+|convierta|convirtió)|convertir\w*|convertido|haciéndose|llegar a ser|volverse")],
"c2": [(1, r"subsan|concluir|esclarecer|matiz|carece|discrepo|sustituya|propici|albergar|desestim|plantear|aport\w+|distingu\w+|suscribo|abandon|preciosos|prosaic|conmueve|aprovechar|desmiente|atribuye|precisar|ascienden|declino|interpretar"),
 (2, r"refr|lo barato sale caro|a quien madruga|zapatero|al mal tiempo|manos de oro|está de muerte|en cristiano|en plata|el que calla|pata|ni hablar|balones fuera|qué remedio|terca como una mula|colgar el silbato|no se nos|con cuentagotas|al otro lado del charco|me has pillado|me ha pillado|farol|se me traba|ay|hoguera|donde duele"),
 (3, r"(?<!\w)(?:estará\w*|habrá\w*|será\w*|tendrá\w*|debe de|debió de|sabría\w*|callaría|supondrán|quizá|puede que|dará\w*|sería)(?!\w)|(?<!\w)se (?:me|te|le|nos) \w+"),
 (4, r"es decir|en otras palabras|si (?:lo|la) (?:he entendido|entiendo) bien|lo que (?:usted|le está)|recapitulemos|en suma|en resumen|yo diría|más bien|si no me equivoco|no confundamos|ahora bien|sin ánimo de|mal puede|por su parte|mientras que|teme|defiende|algo así como|puede leerse"),
 (5, r"carrizo|ahorita|guagua|bondi|camión|tranque|tinto|vos |sos |popote|sancocho|en panamá|ustedes|macarrones|charco|vosotros"),
 (6, r"habida cuenta|de ahí|en aras|a tenor|en suma|se recomienda|existe el riesgo|a condición de que|a beneficio de|en definitiva|cabe|cabría|a fin de|quienes firmamos|por consiguiente|luego pagan|muestra|hipótesis|en lugar de|siempre y cuando")],
}
RX = {l: [(n, re.compile(r)) for n, r in L] for l, L in U.items()}
def units(lvl, model):
    t = model.lower()
    return [n for n, r in RX[lvl] if r.search(t)]
