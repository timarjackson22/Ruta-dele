"""v345: embed the mock test's DELE skills part (tools/mockskills_data.js + tools/mockskills.js) just before
function mock(L) in index.html, between /* ==MOCKSK-DATA== */ … markers. Re-runnable (replaces in place)."""
import sys, re
P = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(P, encoding="utf-8").read()
data = open("tools/mockskills_data.js", encoding="utf-8").read().strip()
code = open("tools/mockskills.js", encoding="utf-8").read().rstrip()
block = "  /* ==MOCKSK-DATA== */\n  " + data.replace("\n", "\n  ") + "\n  /* ==/MOCKSK-DATA== */\n" + code + "\n"
a, b = s.find("  /* ==MOCKSK-DATA== */"), s.find("  /* ==/MOCKSK== */")
if a >= 0 and b > a:
    new = s[:a] + block + s[b + len("  /* ==/MOCKSK== */") + 1:]
else:
    anchor = "  function mock(L) {"
    assert s.count(anchor) == 1
    new = s.replace(anchor, block + anchor)
if new != s:
    open(P, "w", encoding="utf-8").write(new); print("mock skills embedded")
else:
    print("mock skills: no change")
