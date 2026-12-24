#!/usr/bin/env python3
"""v450: embed tools/keep.js (saves survive the app being closed) as the first app script. Re-runnable."""
import re, sys
p = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(p, encoding="utf-8").read(); src = open("tools/keep.js", encoding="utf-8").read().rstrip("\n")
blk = '<script id="keep-js">\n' + src + "\n</script>\n"
if '<script id="keep-js">' in s:
    n = re.sub(r'<script id="keep-js">\n.*?\n</script>\n', lambda m: blk, s, count=1, flags=re.S)
else:
    a = "<script>\n/* v242 storage guard."; assert s.count(a) == 1; n = s.replace(a, blk + a)
if n != s: open(p, "w", encoding="utf-8").write(n)
print("keep:", "updated" if n != s else "no change")
