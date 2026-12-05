// v331 (S24: «mis padres viven en Jamaica» marked wrong): role-play accept groups that are open slots — any country, any number
// — accept any country / city name and any digits; every model answer still passes; reject lists still apply.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const er = [], R = []; p.on("pageerror", (e) => er.push(e.message)); const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || i == null ? "" : "  " + i)); };
  await p.goto(URL + "#practicar"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const A = window.__rpAll(), M = window.__rpMiss, sc = A.find((x) => x.id === "rp-a1-20"), st = sc.steps[3];
    const out = { jam: M(st, "Mis padres viven en Jamaica."), jamLo: M(st, "mis padres viven en jamaica"), city: M(st, "Mis padres viven en Kingston"), here: M(st, "Mis padres viven en Panamá"), vague: M(st, "mis padres viven bien") };
    const ages = sc.steps[2]; out.ages = M(ages, ages.model.replace(/[a-záéíóúñ]+ y [a-záéíóúñ]+ años|[a-záéíóúñ]+ años/i, "65 y 70 años"));
    // every model answer of every role-play still passes; every «where from / live» country slot takes Jamaica
    const CN = /(Inglaterra|Estados Unidos|Canadá|Alemania|Francia|España|México|Australia|Italia|Colombia|Reino Unido|Irlanda|Escocia)/;
    let models = 0, modelBad = [], slots = 0, slotBad = [];
    A.forEach((x) => x.steps.forEach((s, k) => { if (!s.accept || !s.model) return; models++; const m = M(s, s.model); if (m.miss || m.rej) modelBad.push(x.id + ":" + k);
      if (CN.test(s.model) && s.accept.some((g) => g.length >= 20)) { slots++; const j = M(s, s.model.replace(CN, "Jamaica")); if (j.miss || j.rej) slotBad.push(x.id + ":" + k + " " + s.model); } }));
    return Object.assign(out, { models, modelBad, slots, slotBad }); });
  rec("«Mis padres viven en Jamaica» completes the step (any country, typed in lower case too)", !r.jam.miss && !r.jam.rej && !r.jamLo.miss, JSON.stringify([r.jam, r.jamLo]));
  rec("A city name works too («en Kingston»)", !r.city.miss, JSON.stringify(r.city));
  rec("…but «en Panamá» is still turned down here (the task asks for your country) and «viven bien» names no place", r.here.rej && r.vague.miss > 0, JSON.stringify([r.here, r.vague]));
  rec("Ages said as digits («65 y 70 años») complete the ages step", !r.ages.miss, JSON.stringify(r.ages));
  rec("Every model answer of all " + r.models + " role-play steps still passes", !r.modelBad.length, r.modelBad.slice(0, 8).join(", "));
  rec("Every country step (" + r.slots + ") accepts its model with the country swapped for Jamaica", r.slots >= 4 && !r.slotBad.length, r.slotBad.slice(0, 6).join(" | "));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
