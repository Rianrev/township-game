// Do the shelves of eggs and milk stay empty? (27 Dec 2026, owner: "rak dagangnya kosong terus" and "jangan mengetes dengan situasi ideal saja")
// Farms that are not upgraded evenly; the player does nothing. After 30 s: laku = sold a second, kosong = how much of the time the shelf is empty,
// menunggu = buyers with an incomplete order, minta = the average order.   node preview/uji_rak.js <case> [seconds]   (PORT)
const BASE = {"milluser": {"field2": 14, "farm": 4, "bag": 6, "coop": 1, "up_rice": 7, "kasir": 1, "more_hen": 32, "shoes": 3, "worker_field": 1, "fert": 7, "worker_coop": 1, "lanes": 2, "hen_feed": 7, "up_egg": 7, "wup_field": 5, "wup_coop": 3, "kasir_spd": 3, "cow": 1, "coop_lv": 2, "more_cow": 9, "worker_cow": 1, "wup_cow": 2, "barn_lv": 1, "crew_field": 2, "up_milk": 4, "cow_feed": 4, "truck": 1, "mill": 1, "mill_lv": 1, "mill_spd": 4, "worker_mill": 1, "wup_mill": 2}, "creamery5": {"field2": 18, "farm": 6, "bag": 9, "coop": 1, "up_rice": 18, "kasir": 1, "more_hen": 69, "shoes": 3, "worker_field": 1, "fert": 18, "worker_coop": 1, "lanes": 3, "hen_feed": 17, "up_egg": 16, "wup_field": 9, "wup_coop": 8, "kasir_spd": 5, "cow": 1, "coop_lv": 3, "more_cow": 47, "worker_cow": 1, "wup_cow": 7, "barn_lv": 3, "crew_field": 2, "up_milk": 15, "cow_feed": 15, "truck": 1, "mill": 1, "mill_spd": 7, "worker_mill": 1, "wup_mill": 4, "worker_truck": 1, "wup_truck": 3, "mill_lv": 2, "creamery": 1, "creamery_spd": 3, "worker_creamery": 1, "wup_creamery": 2, "creamery_lv": 1, "up_keju": 11}};
const CASES = {
  pemilik: ['milluser', {}], // the owner's farm (Farm Lv5)
  pegawai1: ['milluser', { wup_coop: 0, wup_cow: 0 }], // workers never upgraded
  timpang: ['milluser', { wup_coop: 0, wup_cow: 0, coop_lv: 3, more_hen: 80, hen_feed: 16, barn_lv: 2, more_cow: 22, cow_feed: 12, up_egg: 12, up_milk: 10 }], // big barns and stalls, slow workers
  ternakSedikit: ['milluser', { more_hen: 3, hen_feed: 0, more_cow: 0, cow_feed: 0, coop_lv: 0, barn_lv: 0, up_egg: 7, up_milk: 6 }], // big stalls, hardly any animals
  awal: ['milluser', { farm: 3, mill: 0, mill_lv: 0, mill_spd: 0, worker_mill: 0, wup_coop: 0, wup_cow: 0, more_hen: 10, hen_feed: 2, coop_lv: 1, more_cow: 2, cow_feed: 1, barn_lv: 0, up_egg: 3, up_milk: 1, up_rice: 4 }],
  keju: ['creamery5', { wup_cow: 2, wup_coop: 3 }], // the factory takes half the milk
  akhir: [9, { wup_cow: 6, wup_coop: 6 }], // Farm Lv9, workers left behind
  akhirPenuh: [9, {}],
};
const { chromium } = require('playwright');const fs=require('fs');
(async()=>{ const [key,secs='110']=process.argv.slice(2);let L;
 {const src=fs.readFileSync(__dirname+'/uji_pembeli.js','utf8');const mk=n=>{const L=new Function('N','mode',src.slice(src.indexOf('const L = {'),src.indexOf('  if (mode ==='))+' return L;')(n,'normal');for(const k of ['field','coop','cow','mill','creamery','bakery'])if(L['worker_'+k])L['wup_'+k]=2*n;return L};
 const [from,ch]=CASES[key];L=Object.assign(typeof from==='number'?mk(from):{...BASE[from]},ch);}
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:160,height:160}});p.on('pageerror',e=>console.log(e.message));
 await p.addInitScript(s=>localStorage.setItem('panen-jaya-v1',s),JSON.stringify({money:0,levels:L,paid:{},tables:{},stack:[],pos:[-1,2.2],hero:'Nara',seenIntro:true,seenShop:true,layout:11}));
 await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html?debug');await p.waitForFunction(()=>window.PJ&&document.querySelector('#loading.gone'),null,{timeout:60000});
 const r=await p.evaluate(S=>new Promise(done=>{PJ.renderer.render=()=>{};PJ.steps=12;const R={};for(const k of ['egg','milk']){const s=PJ.stalls[k];if(!s)continue;const o=R[k]={sold:0,empty:0,wait:0,want:0,wn:0};const tt=s.table.takeTop.bind(s.table);s.table.takeTop=()=>{o.sold++;return tt()};}
 let warm=0,t=0,last=0,n=0,cash=0;const seen=new Set(),paid=new Set();const f=now=>{const dt=last?Math.min(.05,(now-last)/1000)*12:0;t+=dt;last=now;if(t>30&&!warm){warm=1;n=0;cash=0;paid.clear();for(const k in R)Object.assign(R[k],{sold:0,empty:0,wait:0,want:0,wn:0});}n++;
 for(const c of PJ.customers){if(!seen.has(c)){seen.add(c);for(const e of c.list){const o=R[e.stall.item];if(o){o.want+=e.want;o.wn++}}}if(c.state==='leave'&&!paid.has(c)){paid.add(c);cash+=c.value}}
 for(const k in R){const s=PJ.stalls[k],o=R[k];if(!s.table.count)o.empty++;o.wait+=PJ.customers.filter(c=>c.state==='shop'&&c.list.some(e=>e.stall===s&&e.got<e.want)).length;}
 if(t<S)return requestAnimationFrame(f);const out={uang:Math.round(cash/(t-30)),pulang:paid.size};for(const k in R){const o=R[k];out[k]={hasil:+PJ.PRODUCERS[k]().phys.toFixed(1),laku:+(o.sold/(t-30)).toFixed(2),kosong:Math.round(o.empty/n*100)+'%',menunggu:+(o.wait/n).toFixed(1),minta:+(o.want/o.wn).toFixed(1),lvPegawai:1+(PJ.state.levels['wup_'+(k==='egg'?'coop':'cow')]||0)}}done(out)};requestAnimationFrame(f)}),+secs);
 console.log(key,JSON.stringify(r));await b.close()})().catch(e=>console.error(String(e).slice(0,400)));
