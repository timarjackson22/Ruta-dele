"""v349: DELE oral tasks for Profe (VOICE.speaking), one file per level, built by tools/content/add_oral.py.
Each task copies one tarea of that level's real Prueba de Expresión e interacción orales (Instituto Cervantes specifications):
its name, the candidate's material (lámina with guide points, photo, text, survey data, role card), preparation and speaking
time, and — where the real tarea is an interview, conversation, negotiation or role-play — the examiner's questions or lines."""

def T(t, n, topic, es, en, prep, secs, minw, pts, model, cues=None, photo=None, text=None, data=None, asks=None, role=None, must=0, mode="mono"):
    """t: «Tarea 2»; n: official name; topic: short title; es/en: instructions; prep: minutes; secs: [min, max] speaking seconds;
    minw: least words for the answer; pts: [(label, "kw1|kw2")] content points (accent-free substrings); model: a sample answer.
    mode: mono (monologue) · conv (examiner questions) · mono+conv (monologue then questions) · role (simulated situation)."""
    d = {"tarea": t, "name": n, "topic": topic, "es": es, "en": en, "prep": prep, "secs": list(secs), "minWords": minw,
         "points": [[a, [k.strip() for k in b.split("|") if k.strip()]] for a, b in pts], "model": model, "mode": mode}
    if cues: d["cues"] = cues
    if photo: d["photo"] = photo
    if text: d["text"] = text
    if data: d["data"] = data
    if asks: d["asks"] = asks
    if role: d["role"] = role
    if must: d["must"] = must
    return d
