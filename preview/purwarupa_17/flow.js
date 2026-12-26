const { chromium } = require('playwright');
(async()=>{const [spd,bag]=[+process.argv[2],+process.argv[3]];
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:300,height:300}});p.on('pageerror',e=>console.log('ERR',e.message));
 const mode=process.argv[4];const save={money:0,layout:8,hero:'Nara',seenIntro:true,paid:{},tables:{},stack:[],pos:[0,12],levels:{farm:6,field2:18,up_rice:9,coop:1,up_egg:7,kasir:1,kasir_spd:4,lanes:3,worker_field:1,fert:9,worker_coop:1,cow:1,up_milk:7,more_hen:44,hen_feed:9,coop_lv:2,more_cow:12,cow_feed:8,barn_lv:3,worker_cow:1,wspd_coop:spd,wbag_coop:bag,wspd_cow:3,wbag_cow:4,creamery:1,up_keju:7,worker_creamery:1,wspd_creamery:2,wbag_creamery:3,bakery:1,up_kue:7,worker_bakery:1,wspd_bakery:2,wbag_bakery:3}};
 if(mode==='tanpa')for(const k of Object.keys(save.levels))if(/bakery|kue/.test(k))delete save.levels[k];if(mode==='dua')save.levels.crew_coop=1;
 await p.addInitScript(s=>localStorage.setItem('panen-jaya-v1',JSON.stringify(s)),save);
 await p.goto('http://localhost:8777/index.html?debug');await p.waitForFunction(()=>window.PJ,null,{timeout:180000});
 await p.evaluate(()=>{const c=window.C={t:0,meja:0,adon:0,kue:0};const w=(o,k)=>{const f=o.catch.bind(o);o.catch=(...a)=>{c[k]++;return f(...a)}};w(PJ.stalls.egg.table,'meja');if(PJ.bakery){w(PJ.bakery.hopper,'adon');w(PJ.stalls.kue.table,'kue')}
  const u=PJ.workers[0].update.bind(PJ.workers[0]);PJ.workers[0].update=d=>{c.t+=d;u(d)};PJ.renderer.render=()=>{};PJ.steps=20});
 await p.waitForFunction(()=>C.t>180,null,{timeout:100000,polling:500});
 console.log(mode,spd,bag,await p.evaluate(()=>JSON.stringify({...C,t:Math.round(C.t),egg_s:PJ.PRODUCERS.egg().phys,sisaKeranjang:PJ.barns.egg.crate?.count??PJ.barns.egg.stack?.count,palet:PJ.bakery?.stack.count,mejaKue:PJ.stalls.kue?.table.count,mejaTelur:PJ.stalls.egg.table.count,uang:Math.round(PJ.state.money)})));
 await b.close()})();
