// The player goes first at a drop pad: while the bag holds an item, workers who bring the same item there wait; afterwards they go on.
// usage: node preview/uji_giliran.js <egg | milk | rice | shop | keju | kue | truk | festival> [port] [farm level]; needs `python3 -m http.server 8765` in the repo root
//   egg / milk: the shelf; rice: GILING; shop: keju in the shop (beras goes on meanwhile); keju: milk to OLAH; kue: eggs to ADON; truk: the order truck; festival: Pegawai Truk helps there
const { chromium } = require('playwright');
(async () => {
  const [part = 'egg', port = 8765, farm = 8] = process.argv.slice(2), errs = [];
  const L = { farm: farm - 1, field2: 18, up_rice: 4, up_egg: 4, up_milk: 4, up_keju: 4, up_kue: 4, coop: 1, cow: 1, coop_lv: 3, barn_lv: 3, more_hen: 80, more_cow: 40, kasir: 1, kasir_spd: 4, lanes: 3, fert: 6, mill: 1, mill_lv: 2, creamery: 1, creamery_lv: 2, bakery: 1, bakery_lv: 1,
    cow2: 1, barn2_lv: 2, more_cow2: 20, coop2: 1, coop2_lv: 2, more_hen2: 30, crew_cow: 1, crew_coop: 1, truck: 1, bag: 6, shoes: 3 }; if (part === 'festival') L.farm = 8;
  for (const k of ['field', 'coop', 'cow', 'mill', 'creamery', 'bakery', 'truck']) { L['worker_' + k] = 1; L['wup_' + k] = 8; }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 160, height: 160 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11, ...(part === 'festival' ? { fest: { on: true, open: true, stage: 0, cash: 0, got: {}, help: true } } : {}) }));
  await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  const r = await p.evaluate((part) => new Promise((done) => {
    PJ.renderer.render = () => {}; PJ.steps = 1;
    const st = PJ.player.stack, T = PJ.truck, spot = { egg: () => PJ.stalls.egg.sellPad, milk: () => PJ.stalls.milk.sellPad, rice: () => PJ.mill.dropPad, shop: () => PJ.stalls.keju.sellPad, keju: () => PJ.creamery.dropPad, kue: () => PJ.bakery.dropPad, truk: () => T.pad, festival: () => PJ.festival.dropPad }[part]();
    const dest = { egg: () => PJ.stalls.egg.table, milk: () => PJ.stalls.milk.table, rice: () => PJ.mill.hopper, shop: () => PJ.stalls.keju.table, keju: () => PJ.creamery.hopper, kue: () => PJ.bakery.hopper }[part]?.();
    const fixed = { egg: 'egg', milk: 'milk', rice: 'rice', shop: 'keju', keju: 'milk', kue: 'egg' }[part], out = { tasAda: 0, tasHabis: 0, dariTas: 0, barangLain: 0, pegawaiMenunggu: 0 };
    // every item that arrives: from the bag or from a worker?
    let from = null; const take = st.takeType.bind(st); st.takeType = (t) => { from = 'tas'; return take(t); };
    const watch = (d, item) => { const c = d.catch.bind(d); d.catch = (o, a) => { const me = from === 'tas'; from = null; if (me) out.dariTas++; else if (item && item !== want()) out.barangLain++; else if (st.has(want())) out.tasAda++; else out.tasHabis++; c(o, a); }; };
    const want = () => fixed || (part === 'festival' ? ['beras', 'egg', 'milk', 'keju', 'kue'].find((i) => PJ.festival.need(i) > 0) : T.lines?.find((l) => l.stack.space > 0)?.item);
    if (part === 'festival') { const give = PJ.festival.giveFrom; PJ.festival.giveFrom = (s, n) => { const w = want(), had = st.has(w), it = s.items[0]?.userData.type, k = give(s, n); if (s !== st) out[it !== w ? 'barangLain' : had ? 'tasAda' : 'tasHabis'] += k; return k; }; }
    if (dest) watch(dest); if (part === 'shop') watch(PJ.stalls.rice.table, 'beras');
    let n = 0, t = 0, seen = new Set(), last = performance.now(), end = last + 75000;
    const f = () => {
      const now = performance.now(); PJ.steps = 6; t += Math.min(0.05, (now - last) / 1000) * 6; last = now;
      if (part === 'festival') out.dariTas = Object.values(PJ.state.fest.got).reduce((a, v) => a + v, 0) - out.tasAda - out.tasHabis - out.barangLain; if (part === 'truk') for (const l of T.lines || []) if (!seen.has(l)) { seen.add(l); watch(l.stack, l.item); }
      PJ.player.pos.set(spot.x, 0, spot.z);
      const w = want(), full = Math.floor(t / 12) % 2 === 0; // 12 s with the bag filled up again and again, 12 s with nothing
      if (w && full) while (st.count < Math.min(st.cap, 12)) st.place(PJ.makeItem(w)); else if (!full) while (st.count) PJ.scene.remove(st.takeTop());
      if (w && st.has(w)) out.pegawaiMenunggu = Math.max(out.pegawaiMenunggu, PJ.workers.filter((q) => q.state === 'deliver' && !q.path.length && q.stack.has(w) && Math.hypot(q.pos.x - spot.x, q.pos.z - spot.z) < 3).length);
      if (now < end - 1 && t < 150) requestAnimationFrame(f); else done({ detik: Math.round(t), ...out });
    }; f();
  }), part);
  const good = !errs.length && !r.tasAda && r.dariTas > 0 && r.tasHabis > 0; console.log(part, `Lv${farm}`, good ? 'ok   ' : 'SALAH', JSON.stringify(r), errs); await b.close(); process.exit(good ? 0 : 1);
})();
