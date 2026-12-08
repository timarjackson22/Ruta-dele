"""v379: date explanations name the day of the week and the day of the month (re-runnable)."""
import sys, os
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html")
F = {
  '"Day + de + month; both lowercase."': '"Day of the week, then the day of the month + de + month; all lowercase."',
  '"Day + de + month."': '"Day of the month + de + month: 3 de marzo."',
  '"Day + de + month, and months are lowercase."': '"Day of the month + de + month (el primero de diciembre); months are lowercase."',
}
s = open(p, encoding="utf-8").read(); n = 0
for a, b in F.items():
    if a in s: n += s.count(a); s = s.replace(a, b)
open(p, "w", encoding="utf-8").write(s); print("date notes", n)
