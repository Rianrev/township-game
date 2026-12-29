// Is any worker pushing against something without getting on? (owner, 28 Dec 2026: "banyak robot pekerja yang nyangkut": the third robot's place was inside a pallet, and
// uji_rute.js only looks at the first worker of a kind). 90 s of the game with every kind hired; macetPersen must be 0. It also prints the metres each kind walks a trip.
// usage: node preview/uji_macet.js <farm level> <worker level 1-19> [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright'); const [farm, wup, port] = [...process.argv.slice(2), 8765].map(Number);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } });
 p.on('pageerror', (e) => console.log(e.message)); const L = { farm: farm - 1, field2: 12, up_rice: 5, up_egg: 5, up_milk: 5, coop: 1, more_hen: 60, hen_feed: 6, coop_lv: farm > 7 ? 4 : farm > 5 ? 3 : 1, kasir: 1, lanes: 3, kasir_spd: 4, cow: 1, more_cow: 25, barn_lv: farm > 7 ? 4 : farm > 5 ? 3 : 1, truck: 1, worker_truck: 1, wup_truck: wup, crew_field: 2 };
 const K = ['field', 'coop', 'cow']; if (farm > 4) { L.mill = 1; L.mill_lv = farm > 7 ? 4 : 1; K.push('mill'); } if (farm > 5) { L.creamery = 1; L.creamery_lv = farm > 7 ? 4 : 1; L.crew_cow = 1; L.cow2 = 1; L.more_cow2 = 40; L.barn2_lv = 2; K.push('creamery'); } if (farm > 6) { L.bakery = 1; L.bakery_lv = farm > 7 ? 4 : 1; L.crew_coop = 1; L.coop2 = 1; L.more_hen2 = 60; L.coop2_lv = 3; K.push('bakery'); }
 for (const k of K) { L['worker_' + k] = 1; L['wup_' + k] = wup; }
 await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.6], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
 await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 }); await p.waitForTimeout(2500);
 const r = await p.evaluate(() => new Promise((done) => { PJ.renderer.render = () => {}; PJ.steps = 6; let t = 0, last = 0; const S = {}, W = new Map();
  const f = (now) => { t += last ? Math.min(.05, (now - last) / 1000) * 6 : 0; last = now;
   for (const w of PJ.workers) if (!W.has(w)) { W.set(w, 1); const up = w.update.bind(w), sh = w.show.bind(w); let x, z, D;
     w.show = (r, dt) => { const m = Math.hypot(w.pos.x - x, w.pos.z - z), k = w.kind + (w.fly ? ' drone' : ' bentuk' + w.form), o = S[k] ??= { t: 0, jalan: 0, m: 0, macet: 0, trip: 0, di: {} }; o.t += dt; o.m += m; if (r.speed > 0) { o.jalan += dt; if (!w.fly && m < 0.35 * r.speed * dt) { o.macet += dt; const q = `${w.state}#${w.idx} ${w.pos.x.toFixed(0)},${w.pos.z.toFixed(0)}`; o.di[q] = (o.di[q] || 0) + dt; } } if (w._s !== w.state) { if (w.state === 'deliver') o.trip++; w._s = w.state; } sh(r, dt); };
     w.update = (dt) => { x = w.pos.x; z = w.pos.z; up(dt); }; }
   if (t < 90) return requestAnimationFrame(f);
   done(Object.fromEntries(Object.entries(S).map(([k, o]) => [k, { macetPersen: Math.round(100 * o.macet / o.t), meterPerJalan: +(o.m / Math.max(1, o.trip)).toFixed(1), di: Object.entries(o.di).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + '=' + v.toFixed(0) + 's') }]))); }; requestAnimationFrame(f); }));
 let s = `Lv${farm} pegawai ${wup}: `; for (const k in r) s += `\n   ${k} ${JSON.stringify(r[k])}`; console.log(s); await b.close(); process.exit(Object.values(r).some((o) => o.macetPersen > 0) ? 1 : 0); })();
