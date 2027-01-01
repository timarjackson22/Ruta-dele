"""v474 (learner 31 Dec 18:24: «preserve the style and format of the DELE oral exam as much as possible… at least 60 at each level, the topics and
themes tested in DELE»). Reads more/<level>.txt and returns tasks in the shape of common.T. One entry gives the linked tareas of the real exam:
A1 12.. 23 = Tarea 2 + the conversation about it (Tarea 3) · A2 23 = photo + the role-play set in it · B1 12 = presentation + conversation, 34 = photo +
role-play · C1, C2 12 = exposition + interview. Keys: c card points «label (kw|kw); …» · m model · t words of the topic · a examiner's questions ·
n model of the second tarea · p photo · s situation · r roles / situation · k points of the role-play · q its lines · x text · d data · o options."""
import os, re, unicodedata
from common import T
HERE = os.path.dirname(os.path.abspath(__file__))
na = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
sp = lambda s: [x.strip() for x in s.split(" / ") if x.strip()]
def pts(s):
    out = []
    for p in s.split("; "):
        m = re.match(r"^(.*?)\s*\(((?:[^()]*\|)*[^()]*)\)\s*$", p.strip()); assert m, "point: " + p
        out.append((m.group(1), "|".join(na(k.lower()) for k in m.group(2).split("|"))))
    return out
def load(lv):
    f = os.path.join(HERE, "more", lv + ".txt"); E = []
    for ln in open(f, encoding="utf-8").read().split("\n"):
        if ln.startswith("# "): E.append({"h": [x.strip() for x in ln[2:].split(" | ")]})
        elif ln.strip():
            k, v = ln.split(": ", 1); assert len(k) == 1 and k not in E[-1], (lv, ln[:80]); E[-1][k] = v.strip()
    return E
low = lambda s: s[0].lower() + s[1:]
OPEN = "Ya ha leído la situación y los dos titulares. ¿Cuál elegiría usted, y por qué?"

def extra(lv, m):
    """m = the level's module (its shared instructions and point templates)"""
    out = []; add = lambda g, *a, **k: out.append(dict(T(*a, **k), g=g))
    for e in load(lv):
        kind, es = e["h"][0], e["h"][1]; en = e["h"][2] if len(e["h"]) > 2 else ""; g = na(es.lower()); th = na(e.get("t", "").lower())
        if lv == "a1":
            c = pts(e["c"])
            if kind == "1":
                add(g, m.P1, m.N1, es, "Preséntese durante 1 o 2 minutos. Hable de los temas de la lámina.", "Introduce yourself for 1–2 minutes, covering the points on the card. " + en + ".", 10, [60, 120], 35, c, e["m"], cues=[x[0] for x in c]); continue
            add(g, m.P2, m.N2, es, "Hable durante 2 o 3 minutos sobre este tema: «" + es + "». Elija al menos tres preguntas de la lámina.", "Talk for 2–3 minutes about this topic: " + en + ". Choose at least three of the questions on the card.", 10, [120, 180], 40, c, e["m"], cues=[x[0] for x in c])
            add(g, m.P3, m.N3, "Conversación: " + low(es), "Conteste a las preguntas del entrevistador sobre su tema: «" + es + "». " + m.ASK2, "Answer the examiner's questions about your topic (" + en + "), then ask the examiner two questions.", 0, [180, 240], 30,
                [("respuestas sobre el tema", th), ("frases completas", "porque|me gusta|prefiero|quiero|tengo|es |hay |voy|no "), ("hablar de usted", "mi |mis |yo |me ")], e["n"], asks=sp(e["a"]), must=2, mode="conv")
        elif lv == "a2":
            if kind == "1":
                c = pts(e["c"]); add(g, m.P1, m.N1, es, "Hable durante 2 o 3 minutos sobre este tema: «" + es + "». Hable de todos los puntos de la lámina.", "Talk for 2–3 minutes about this topic: " + en + ". Cover all the points on the card.", 12, [120, 180], 55, c, e["m"], cues=[x[0] for x in c]); continue
            k = pts(e["k"]); s = e["s"].split(" | ")
            add(g, m.P2, m.N2, es, m.FOTO, m.FOTO_EN, 12, [120, 180], 50, m.PF, e["m"], photo=e["p"])
            add(g, m.P3, m.N3, es + " (situación simulada)", s[0], s[1], 0, [180, 240], 35, k, e["n"], role=e["r"], cues=[x[0] for x in k], asks=sp(e["a"]), mode="role")
        elif lv == "b1":
            if kind == "12":
                c = pts(e["c"]); s = e["i"].split(" | ")
                add(g, m.P1, m.N1, es, "Prepare una presentación de 2 o 3 minutos. " + s[0], "Present for 2–3 minutes. " + s[1], 15, [120, 180], 70, c, e["m"], cues=[x[0] for x in c] + m.GUIA)
                add(g, m.P2, m.N2, "Conversación: " + low(es), "Converse con el entrevistador sobre el tema de su presentación: «" + es + "». Conteste a sus preguntas y justifique sus opiniones.", "Discuss the topic of your presentation with the examiner (" + en + "), giving reasons.", 0, [180, 240], 50,
                    [("el tema", th), ("opinión justificada", "porque|creo que|me parece|en mi opinion|pienso que"), ("experiencia", "yo |en mi caso|cuando|conozco|una vez")], e["n"], asks=sp(e["a"]), mode="conv"); continue
            k = pts(e["k"]); s = e["s"].split(" | ")
            add(g, m.P3, m.N3, es, m.FOTO, m.FOTO_EN, 0, [120, 180], 60, m.PF, e["m"], photo=e["p"], asks=sp(e["a"]), mode="mono+conv")
            add(g, m.P4, m.N4, es + ": situación simulada", s[0], s[1], 0, [120, 180], 40, k, e["n"], role=e["r"], cues=[x[0] for x in k], asks=sp(e["q"]), mode="role")
        elif lv == "b2":
            if kind == "1": add(g, m.P1, m.N1, es, m.INS1, m.EN1, 20, [180, 240], 100, m.PV(na(e["k"].lower())), e["m"], cues=sp(e["o"]), text=e["x"], asks=sp(e["a"]), mode="mono+conv")
            elif kind == "2": add(g, m.P2, m.N2, es, m.INS2, m.EN2, 20, [150, 210], 90, m.PF, e["m"], photo=e["p"], asks=sp(e["a"]), mode="mono+conv")
            else: add(g, m.P3, m.N3, es, m.INS3, m.EN3, 0, [180, 240], 70, m.PE, e["m"], text=e["i"], data=sp(e["d"]), asks=sp(e["a"]), mode="conv")
        elif lv == "c1":
            if kind == "12":
                P = m.PX(th); P = P[:3] + [("valorar el texto", "argument|tono|claro|clara|convincent|ejemplo|razonamiento|me ha gustado|me gusta el|persuasiv|echo de menos|echo en falta|honesto|datos")] + P[3:]
                add(g, m.P1, m.N1, es, m.INS1, m.EN1, 20, [180, 300], 140, P, e["m"], text=e["x"])
                add(g, m.P2, m.N2, "Entrevista: " + low(es), m.INS2, m.EN2, 0, [240, 360], 55, m.PC(th), e["n"], asks=sp(e["a"]), mode="conv")
            else: add(g, m.P3, m.N3, es, m.INS3, m.EN3, 0, [240, 360], 55, m.PN(na(e["k"].lower())), e["n"], role=e["r"], data=sp(e["o"]), asks=sp(e["a"]), mode="role")
        elif lv == "c2":
            PI = [("el tema", th), ("matizar", "si bien|aunque|es cierto que|hasta cierto punto|no obstante|depende|con matices"), ("ejemplo concreto", "por ejemplo|en mi caso|conozco|he visto|en mi pais"), ("argumentar", "puesto que|ya que|porque|de ahi que|dado que|a mi juicio")]
            if kind == "12": add(g, m.P1, m.N1, es, m.INS1, m.EN1, 30, [300, 360], 150, m.PX(th), e["m"], text=e["x"], data=sp(e["d"]))
            if kind in ("12", "x"): add(g, m.P2, m.N2, "Entrevista: " + low(es), "Conteste a las preguntas del entrevistador sobre el tema de su exposición: «" + es + "». Argumente, matice sus opiniones y aporte ejemplos.", "Answer the examiner's questions about the topic of your talk: argue, qualify your views and give examples.", 0, [300, 360], 70, PI, e["n"], asks=sp(e["a"]), mode="conv")
            else: add(g, m.P3, m.N3, es, m.INS3, m.EN3, 0, [300, 360], 90, m.PD(th), e["m"], role=e["s"], data=sp(e["o"]), asks=[OPEN] + sp(e["a"]), mode="role")
    return out

A2G = {"En un restaurante": "en el restaurante", "En la estación de autobuses": "en la estacion", "Buscar un apartamento": "en la agencia"}
def official(lv, tasks):
    """the first 131 tasks brought to the official format (ids and scores keep their place)"""
    pair = {"a1": ("Tarea 2", "Tarea 3"), "b1": ("Tarea 1", "Tarea 2"), "c1": ("Tarea 1", "Tarea 2")}.get(lv)
    if pair:
        A, B = [[t for t in tasks if t["tarea"] == p] for p in pair]
        for a, b in zip(A, B): a["g"] = b["g"] = na(a["topic"].lower())
    if lv == "a2":
        for t in tasks:
            if t["tarea"] in ("Tarea 2", "Tarea 3"): t["g"] = re.sub(r" de casa$", "", A2G.get(t["topic"]) or na(t["topic"].lower()).replace(" (situacion simulada)", ""))
    if lv == "a1":
        for t in tasks:
            if t["tarea"] == "Tarea 2": t["es"] = re.sub(r"Use las (preguntas|ideas) de la lámina\.", r"Elija al menos tres \1 de la lámina.", t["es"]); t["en"] = re.sub(r", using the (questions|ideas) on the card\.", r". Choose at least three of the \1 on the card.", t["en"])
    if lv == "b2":
        P = dict(l.split(": ", 1) for l in open(os.path.join(HERE, "more", "b2_props.txt"), encoding="utf-8").read().strip().split("\n"))
        for t in tasks:
            if t["tarea"] == "Tarea 1" and t["topic"] in P: t["cues"] = sp(P[t["topic"]])
    # tareas the candidate sees for the first time in the exam room
    for t in tasks:
        if (lv, t["tarea"]) in (("b1", "Tarea 3"), ("b2", "Tarea 3"), ("c2", "Tarea 3")): t["prep"] = 0
        if lv == "c1" and t["tarea"] == "Tarea 2": t["topic"] = t["topic"].replace("Conversación:", "Entrevista:")
    if lv == "c2":
        for t in tasks:
            if t["tarea"] == "Tarea 1": t["g"] = na(t["topic"].lower()); t["mode"] = "mono"; t.pop("asks", None); t["secs"] = [300, 360]
            elif t["tarea"] == "Tarea 2": t.update(tarea="Práctica extra", name="Comentar un gráfico", extra=True, prep=5)
            elif t["tarea"] == "Tarea 3": t["prep"] = 0; t["data"] = t["data"][:2]; t["asks"] = [OPEN] + t["asks"]; t["mode"] = "role"; t["role"] = "Usted y el entrevistador preparan un debate para la radio. Elijan uno de los dos titulares, el que interese a un público más amplio, y conversen después sobre él."
    return tasks

def flags(lv, tasks):
    for t in tasks:
        if lv == "a1" and t["tarea"] == "Tarea 2": t["need"] = 3
        if t["prep"] and t["tarea"] != "Práctica extra" and not (lv == "a1" and t["tarea"] == "Tarea 1"): t["two"] = 1 # the candidate chooses one of two
    return tasks
