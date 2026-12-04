"""Embeds tools/hoy.css (today's session: quest map, Next card, pill, task progress bar, Profe's coach) as
<style id="hoy-css"> just before <style id="rl-frame"> (which must stay last). Re-runnable: replaces the block in place.
v304: the v303 rules were added inside <style id="wb-frame">, which patch_wbtopics.py rewrites — they vanished."""
import sys, os
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hoy.css"), encoding="utf-8").read()
blk = '<style id="hoy-css">\n' + css + "</style>\n"
if '<style id="hoy-css">' in s:
    a = s.index('<style id="hoy-css">'); b = s.index("</style>\n", a) + len("</style>\n"); s2 = s[:a] + blk + s[b:]
else:
    k = s.index('<style id="rl-frame">'); s2 = s[:k] + blk + s[k:]
if s2 != s:
    open(P, "w", encoding="utf-8").write(s2); print("hoy-css embedded")
else:
    print("hoy-css unchanged")
