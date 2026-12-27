// What the order truck brings next to the checkouts, in the real game with only the workers at work (the player stands still). Every order is
// counted with the reward before 26 Dec 2026 (2 × the price + 60 s of income) and with the one in ORDER.
// usage: node preview/uji_truk.js <farm level 4-9> <worker level 1-19> [game seconds]   needs `python3 -m http.server 8765` in the repo root
const { chromium } = require('playwright');
(async () => {
  const [N = 7, W = 10, S = 1000] = process.argv.slice(2).map(Number);
  const L = { farm: N - 1, field2: 18, up_rice: 8, bag: Math.min(9, N), shoes: 3, coop: 1, up_egg: 7, kasir: 1, kasir_spd: 4, lanes: 3, worker_field: 1, fert: 6, worker_coop: 1, more_hen: 60, hen_feed: 6, coop_lv: 2,
    crew_field: 2, cow: 1, up_milk: 7, more_cow: 25, cow_feed: 6, barn_lv: 2, worker_cow: 1, truck: 1, worker_truck: 1 };
  if (N >= 5) Object.assign(L, { mill: 1, mill_lv: 3, mill_spd: 8, worker_mill: 1 });
  if (N >= 6) Object.assign(L, { creamery: 1, creamery_lv: 3, creamery_spd: 7, up_keju: 7, worker_creamery: 1, coop_lv: 3, barn_lv: 3 });
  if (N >= 7) Object.assign(L, { bakery: 1, bakery_lv: 3, bakery_spd: 6, up_kue: 7, worker_bakery: 1, crew_coop: 1 });
  if (N >= 8) Object.assign(L, { coop_lv: 4, barn_lv: 4, more_hen: 150, more_cow: 70 });
  for (const k of ['field', 'coop', 'cow', 'mill', 'truck', 'creamery', 'bakery']) if (L['worker_' + k]) L['wup_' + k] = W - 1;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } });
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  await p.goto('http://localhost:8765/index.html?debug');
  await p.waitForFunction(() => window.PJ?.truck && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  const r = await p.evaluate((S) => new Promise((done) => {
    PJ.renderer.render = () => {}; PJ.steps = 24;
    const orders = [], paid = new Set(); let sales = 0, t = 0, last = 0, late = 0, wait = 0, frames = 0;
    const T = PJ.truck, finish = T.finish.bind(T), bonus = PJ.WORKER_LEVELS[PJ.layout.levelOf('wup_truck')][2] || 0;
    T.finish = (full) => { if (full) { const v = T.lines.reduce((a, l) => a + l.need * PJ.itemValue(l.item), 0), I = PJ.totalProduction(); orders.push([(1 + bonus) * (2 * v + 60 * I), T.reward()]); } else late++; finish(full); };
    const f = (now) => {
      if (last) t += Math.min(0.05, (now - last) / 1000) * 24; last = now; frames++;
      for (const c of PJ.customers) { if (c.state === 'paying' && !paid.has(c)) { paid.add(c); sales += c.value; } if (c.state === 'shop' && !c.list[c.li].stall.table.count) wait++; }
      if (t < S) return requestAnimationFrame(f);
      const sum = (i) => orders.reduce((a, o) => a + o[i], 0), per = (v) => Math.round(v / t);
      done({ detik: Math.round(t), pesanan: orders.length, terlambat: late, kasir: per(sales), trukLama: per(sum(0)), trukBaru: per(sum(1)), bagianLama: Math.round(100 * sum(0) / (sum(0) + sales)), bagianBaru: Math.round(100 * sum(1) / (sum(1) + sales)),
        satuPesananLama: Math.round(sum(0) / orders.length / (sales / t)), satuPesananBaru: Math.round(sum(1) / orders.length / (sales / t)), dayaProduksi: Math.round(PJ.totalProduction()), menungguRakKosong: +(wait / frames).toFixed(1) });
    };
    requestAnimationFrame(f);
  }), S);
  console.log(`Farm Lv${N}, pegawai Lv${W}:`, JSON.stringify(r)); await b.close();
})();
