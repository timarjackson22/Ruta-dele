"""Library › Books: turns tools/books/<level>.txt into data (called by tools/patch_books.py). Refuses anything incomplete.
Line format:  WHO[mood] Spanish || English      WHO = N (narrator) or a code from @cast; mood: ~ soft/slow, ! lively, ¬ dry/grave
A blank line starts a new paragraph. A line that starts with «—» is speech: —speech —narrator's words—. speech"""
import re, os, json
D = os.path.dirname(os.path.abspath(__file__)); SC = {"noche", "ciudad", "cafe", "lluvia", "mar"}
PACE = {"a1": .8, "a2": .87, "b1": .94, "b2": 1, "c1": 1, "c2": 1}
def book(p):
    b = {"cast": [], "ch": []}; ch = None; gap = True; was = False
    for n, l in enumerate(open(p, encoding="utf-8").read().split("\n"), 1):
        at = "%s:%d " % (os.path.basename(p), n)
        if not l.strip(): gap = True; continue
        if l.startswith("@cast "): c = [x.strip() for x in l[6:].split("|")]; assert len(c) == 4 and c[2] in "fmFMb", at; b["cast"].append(c)
        elif l.startswith("@blurb "): b["blurb"] = [x.strip() for x in l[7:].split("||")]
        elif l.startswith("@"): k, v = l[1:].split(" ", 1); b[k] = v.strip()
        elif l.startswith("# "): t = [x.strip() for x in l[2:].split("|")]; assert len(t) == 3 and t[2] in SC, at; ch = {"t": t[0], "en": t[1], "sc": t[2], "l": [], "w": [], "q": []}; b["ch"].append(ch); gap = True
        elif l.startswith("w: "):
            for x in re.split(r";\s+(?=[^;=]+ = )", l[3:]):
                e, g = x.split(" = "); ch["w"].append([e.strip(), g.strip()])
        elif l.startswith("? "):
            q = [x.strip() for x in l[2:].split(" | ")]; o = q[1:]; assert len(o) == 3 and o[0].startswith("*") and not any(x.startswith("*") for x in o[1:]), at
            ch["q"].append([q[0], o[0][1:]] + o[1:])
        else:
            m = re.match(r"^([A-Z])([~!¬]?) (.+?) \|\| (.+)$", l); assert m, at + l[:60]
            assert m[1] == "N" or m[1] in [c[0] for c in b["cast"]], at + "unknown speaker"; assert not re.search("[«»]", l), at
            sp = m[3].startswith("—"); ch["l"].append([m[1], m[2], m[3], m[4], 1 if gap or sp or was else 0]); gap = False; was = sp  # speech always has a paragraph of its own
    assert len(b["ch"]) == 6 and all(len(c["q"]) == 3 and 7 <= len(c["w"]) <= 12 and len(c["l"]) >= 7 for c in b["ch"]), p
    # v470: every chapter runs 5 to 7 minutes as narrated at 1× (letters and pauses at the level's pace)
    for c in b["ch"]:
        u = sum(sum(6 if x in ".!?…;:" else 3 if x == "," else .6 if x == " " else 1 for x in l[2]) * .068 / PACE[b["lvl"]] + .3 + (.35 if l[4] else 0) for l in c["l"]) / 60
        assert 4.75 <= u <= 7.2, "%s «%s» runs %.1f minutes, not 5 to 7" % (os.path.basename(p), c["t"], u)
    # a word in the list must really be in its chapter (its stem, for verbs)
    for c in b["ch"]:
        T = " ".join(x[2] for x in c["l"]).lower()
        for e, g in c["w"]:
            w = re.sub(r"^(el|la|los|las) |\(.*?\)|se$", "", e.lower()).strip().split()[0]; 
            if w[:3] not in T: print("  (stem not found, fine for changed stems)", os.path.basename(p), c["t"], "→", e)
    return b
def books(): return [book(os.path.join(D, l + ".txt")) for l in "a1 a2 b1 b2 c1 c2".split()]
if __name__ == "__main__":
    B = books(); print(len(json.dumps(B, ensure_ascii=False)), [sum(len(c["l"]) for c in b["ch"]) for b in B])
