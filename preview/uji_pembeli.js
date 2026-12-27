// How many buyers there are and what they pay, in the real game, when the player stands still.
// usage: node preview/uji_pembeli.js <farm level> <normal | nosusu | notelur | ditinggal> [port] [game seconds]
//   nosusu / notelur: nobody brings milk / eggs; ditinggal: no workers and no cashiers at all
// needs `python3 -m http.server 8765` in the repo root (another port: another version of the game to compare with)
const { chromium } = require('playwright');
(async () => {
  const [n, mode, port = 8765, secs = 300] = process.argv.slice(2), N = +n;
  const L = { farm: N - 1, field2: 18, up_rice: Math.min(8, 2 * N), bag: 6, shoes: 3 };
  if (N >= 3) Object.assign(L, { coop: 1, up_egg: 7, kasir: 1, kasir_spd: 4, lanes: 3, worker_field: 1, fert: 6, worker_coop: 1, more_hen: 60, hen_feed: 6, coop_lv: 2 });
  if (N >= 4) Object.assign(L, { crew_field: 2, cow: 1, up_milk: 7, more_cow: 25, cow_feed: 6, barn_lv: 2, worker_cow: 1 });
  if (N >= 5) Object.assign(L, { mill: 1, mill_lv: 3, mill_spd: 8, worker_mill: 1 });
  if (N >= 6) Object.assign(L, { creamery: 1, creamery_lv: 3, creamery_spd: 7, up_keju: 7, worker_creamery: 1, coop_lv: 3, barn_lv: 3 });
  if (N >= 7) Object.assign(L, { bakery: 1, bakery_lv: 3, bakery_spd: 6, up_kue: 7, worker_bakery: 1, crew_coop: 1 });
  if (N >= 8) Object.assign(L, { coop_lv: 4, barn_lv: 4, more_hen: 150, more_cow: 70 });
  if (mode === 'nosusu') delete L.worker_cow;
  if (mode === 'notelur') delete L.worker_coop;
  for (const k in L) if (mode === 'ditinggal' && (/^worker_/.test(k) || k === 'kasir')) delete L[k];
  for (const k of ['field', 'coop', 'cow', 'mill', 'creamery', 'bakery']) if (L['worker_' + k]) L['wup_' + k] = Math.min(18, 2 * N);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  await p.goto(`http://localhost:${port}/index.html?debug`);
  await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  const r = await p.evaluate((S) => new Promise((done) => {
    PJ.renderer.render = () => {}; PJ.steps = 24;
    const paid = new Set(), rest = {}; let t = 0, last = 0, n = 0, sum = 0, max = 0, line = 0, late = 0;
    const f = (now) => {
      if (last) t += Math.min(0.05, (now - last) / 1000) * 24; last = now; n++;
      const here = PJ.customers.filter((c) => c.state !== 'leave'), at = {};
      sum += here.length; max = Math.max(max, here.length);
      for (const c of PJ.customers) if (c.state === 'leave' && !paid.has(c)) { paid.add(c); late += c.value; } // they go home the moment they have paid
      for (const c of here) {
        if (c.state === 'shop' && !c.list[c.li].stall.table.count) { const k = c.list[c.li].stall.item; at[k] = (at[k] || 0) + 1; }
      }
      for (const k in at) { rest[k] = (rest[k] || 0) + at[k]; line = Math.max(line, at[k]); }
      if (t < S) return requestAnimationFrame(f);
      for (const k in rest) rest[k] = +(rest[k] / n).toFixed(1);
      done({ detik: Math.round(t), pembeliRata: +(sum / n).toFixed(1), pembeliMaks: max, terlayani: paid.size, kasirPerDetik: Math.round(late / t), menungguRakKosong: rest, antreKosongMaks: line });
    };
    requestAnimationFrame(f);
  }), +secs);
  console.log(`${port} Farm Lv${N} ${mode}`, JSON.stringify(r), errs.join('|')); await b.close();
})();
