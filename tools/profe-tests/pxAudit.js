const { chromium } = require("playwright"); const fs = require("fs");
const CHECK = fs.readFileSync(__dirname + "/pxCheck.js", "utf8");
(async () => { const routes = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); const outF = process.argv[3]; const paged = process.argv[4] !== "flow";
 const b = await chromium.launch(); const c = await b.newContext({viewport:{width:+(process.env.VW||412),height:+(process.env.VH||915)},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:"block"}); await c.addInitScript(CHECK); if (+process.env.TZ_PCT) await c.addInitScript((tz) => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{-webkit-text-size-adjust:" + tz + "% !important}"; document.head.appendChild(s); }); }, +process.env.TZ_PCT); /* v424: the phone's larger text setting */
 const p = await c.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message.slice(0,120)));
 await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
 const all=[];
 for (const h of routes) { errs.length=0;
   try { await p.evaluate(h=>{ location.hash=h; scrollTo(0,0); }, h); await p.waitForTimeout(3400);
     // flow view, top and a couple of scroll positions
     const H = await p.evaluate(()=>document.documentElement.scrollHeight);
     for (const y of [0, Math.min(H, 1800), Math.min(H, 4000)].filter((v,i,a)=>a.indexOf(v)===i)) { await p.evaluate(y=>scrollTo(0,y),y); await p.waitForTimeout(150); all.push(...(await p.evaluate(t=>__pxCheck(t), h+"@flow"+y)).filter(x=> y===0 || x[1]!=="under-control")); }
     if (paged) { const st = await p.evaluate(()=>window.__lf && __lf.state && __lf.state()); 
       if (st && st.n !== undefined && await p.evaluate(()=>!!document.querySelector("[data-act=pg-mode]"))) {
         const on = await p.evaluate(()=>{ try { if (!__lf.state().on) __lf.toggle(); return __lf.state(); } catch(e) { return null; } }); await p.waitForTimeout(1400);
         const s2 = await p.evaluate(()=>__lf.state());
         if (s2 && s2.on && s2.n > 1) { for (let i=0;i<s2.n;i++) { await p.evaluate(i=>__lf.go(i),i); await p.waitForTimeout(260); all.push(...await p.evaluate(t=>__pxCheck(t), h+"@page"+(i+1)+"/"+s2.n)); global.PG=(global.PG||0)+1; }
           await p.evaluate(()=>__lf.toggle()); await p.waitForTimeout(200); } }
     }
     errs.forEach(e=>all.push([h,"page-error",e,""]));
   } catch (e) { all.push([h,"run-error",String(e).slice(0,100),""]); }
 }
 fs.writeFileSync(outF, JSON.stringify(all)); console.log(routes.length, "routes,", global.PG||0, "pages,", all.length, "issues"); await b.close(); })();
