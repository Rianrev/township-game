// Buyers wait at an empty shelf until their number is full (27 Dec 2026): nobody walks on to another stall or to the checkout before that.
// usage: node preview/uji_tunggu.js   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); let bad=0;
 await Promise.all([[4,{farm:3,field2:6,up_rice:4,coop:1,up_egg:4,cow:1,up_milk:4,kasir:1,lanes:3},{rice:40,egg:0,milk:20}],[7,{farm:6,field2:6,up_rice:4,coop:1,up_egg:4,cow:1,up_milk:4,kasir:1,lanes:3,worker_field:1,worker_coop:1,worker_cow:1,mill:1,creamery:1,bakery:1},{}]].map(async([n,levels,tables])=>{
 const c=await b.newContext({viewport:{width:200,height:200}}),p=await c.newPage(); p.on('pageerror',e=>{bad++;console.log(e.message)});
 await p.addInitScript(s=>localStorage.setItem('panen-jaya-v1',s),JSON.stringify({money:0,levels,paid:{},tables,stack:[],pos:[-1,2.2],hero:'Nara',seenIntro:true,seenShop:true,layout:11}));
 await p.goto('http://localhost:8765/index.html?debug'); await p.waitForFunction(()=>window.PJ&&document.querySelector('#loading.gone'),null,{timeout:60000});
 const r=await p.evaluate(()=>new Promise(done=>{ PJ.renderer.render=()=>{}; PJ.steps=24; let t=0,last=0,early=0,moved=0,paid=0; const at=new Map(),seen=new Set();
  const f=now=>{ if(last)t+=Math.min(.05,(now-last)/1000)*24; last=now;
   for(const c of PJ.customers){ const e=c.list[c.li]; if(c.state==='shop'){ const o=at.get(c); if(o&&o.stall.shoppers!==e.stall.shoppers&&o.got<o.want)moved++; at.set(c,e);} else if((c.state==='queue'||c.state==='leave')&&!seen.has(c)){ seen.add(c); if(c.list.some(o=>o.got<o.want))early++; } if(c.state==='leave')paid++; }
   if(t<240)return requestAnimationFrame(f); done({toCheckout:seen.size,early,moved}); }; requestAnimationFrame(f); }));
 console.log('Lv'+n,JSON.stringify(r)); if(r.early||r.moved||!r.toCheckout)bad++; }));
 await b.close(); console.log(bad?'SALAH':'semua benar'); })();
