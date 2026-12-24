# Review of the voice lesson of 23 December 2026 (about 45 sentences, B1)

The learner asked Claude to go back through the lesson and use it to improve Profe. Every answer was replayed through Profe (v448) and compared with what happened in the lesson.

## What helped the learner
- One rule at a time, as a whole sentence with an example («moving takes «a», staying takes «en»»). He asked for it again by name later.
- Saying the words on their own, then in short sentences, then in a quiz (visto, hecho, dicho, puesto, vuelto, abierto).
- Several right ways of saying the same thing, side by side (llevo una hora esperándote / te he esperado / te he estado esperando).
- Being allowed to correct himself («deci… that's not right… me dijo») and being believed («no, I said nació»).

## What did not help
- A trick that was a slogan: «first, then former» needed three more explanations.
- Moving to the next sentence while he was still asking about the last one.
- Too many words read quickly.

## Where Profe was worse than the lesson, and the fix (v449)
| Class | Example | Fix |
|---|---|---|
| Right answers marked wrong | he vivido aquí por 3 años; te he esperado una hora; tenía que / tuve que; estaba demasiado cara; mi antigua profesora | families of alternatives in adaptive.js |
| Wrong answer passed | mi profesor antiguo (= ancient) | rule «antiguo» |
| Reasons that were missing or false | «comido, the present of comedir»; «hoping» for waiting; «Leave out yo»; no reason at all | glosses, `lsSubj`, `lsRest` |
| Rules with no trick | have / had, participles, eran las dos, personal «a», a / en, no … nada, eso, me duele la cabeza, dejar de, llevo… | 22 more rules in tricks.js |
| Requests not understood | «I said nació», «what's the difference», «other ways of saying this», «give me the forms», «in short sentences», «what level is this», «I'm coming» | `mrTurn` |

## The learner's patterns to keep working on
«había» for «he»; after «haber» the plain verb or «-a»; «en» for «a» with movement; «-ran» for «-ron»; «mi» with a body part; «fue» for the time.
