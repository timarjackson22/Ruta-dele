"""Clarity fixes to course text (v320): each entry replaces an old wording once; re-runnable (does nothing when done).
Usage: python3 tools/content/fix_wording.py index.html"""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
FIX = [
    # pronunciation guide intro: the tilde named once, plainly
    ("Stress follows simple rules, and the written accent (tilde) appears only when a word breaks those rules or needs to be told apart from a twin (tú/tu, sí/si).",
     "Stress follows simple rules. The written accent ´ (in Spanish, «la tilde») appears only when a word breaks those rules, or to tell apart two short words (tú/tu, sí/si)."),
    # A1 unit 1 · One sound, two spellings: «gee» reads as English «jee»
    ("is silent: queso = ‘keh-so’, guitarra = ‘gee-tah-rra’",
     "is silent: queso sounds like ‘KEH-so’, guitarra like ‘ghee-TAH-rra’ (hard g, as in «get»)"),
    # A1 unit 1 · syllables
    ("A tilde breaks a diphthong|dí-a, pa-ís, Ma-rí-a (two syllables where the tilde is)",
     "A tilde splits two vowels|In dí-a, pa-ís and Ma-rí-a the vowel with the tilde is a syllable of its own. Without it, i and a would be said together as one syllable."),
    # A1 unit 1 · common mistakes
    ("Silent h|«Hhotel» (English h) → «otel» (sound): h is never pronounced: hola, hotel, ahora.",
     "Silent h|saying the h of «hotel» as in English → say «otel»: Spanish h is never pronounced (hola, hotel, ahora)."),
    # A1 unit 1 · end-of-grammar box
    ("Remember that plurals can change: canción → canciones, joven → jóvenes.",
     "Plurals can gain or lose a tilde: canción → canciones, joven → jóvenes."),
]
n = 0
for a, b in FIX:
    if a in s: s = s.replace(a, b); n += 1
open(P, "w", encoding="utf-8").write(s)
print("wording fixes applied:", n)
