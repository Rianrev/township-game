// What stands on Farm Lv1-9 now, with its size at the biggest building of that level, and a top view: for ChatGPT task 26 (a new map that grows with the farm).
// usage: node preview/denah_usulan/zona_26.js <farm level> <out dir>   needs `python3 -m http.server 8765` in the repo root
const { chromium } = require('playwright'), fs = require('fs');
const N = +process.argv[2], OUT = process.argv[3];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const src = fs.readFileSync(__dirname + '/../../js/main.js', 'utf8'), top = (name) => { const t = src.slice(src.indexOf(`const ${name} = [`)); return [...t.slice(0, t.indexOf('];')).matchAll(/farm: (\d+)/g)].map((m) => +m[1]).filter((f) => f <= N).length - 1; };
  const barn = (id) => { const t = src.slice(src.indexOf(`tierId: '${id}'`)); return [...t.slice(0, t.indexOf('],')).matchAll(/farm: (\d+)/g)].map((m) => +m[1]).filter((f) => f <= N).length - 1; };
  const L = { farm: N - 1, field2: 18, up_rice: 14 };
  if (N >= 3) Object.assign(L, { coop: 1, up_egg: 14, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 250, coop_lv: barn('coop_lv') });
  if (N >= 4) Object.assign(L, { cow: 1, up_milk: 14, more_cow: 100, worker_cow: 1, barn_lv: barn('barn_lv'), truck: 1, worker_truck: 1 });
  if (N >= 5) Object.assign(L, { mill: 1, mill_lv: top('MILL_TIERS'), worker_mill: 1 });
  if (N >= 6) Object.assign(L, { creamery: 1, creamery_lv: top('CREAMERY_TIERS'), up_keju: 14, worker_creamery: 1 });
  if (N >= 7) Object.assign(L, { bakery: 1, bakery_lv: top('BAKERY_TIERS'), up_kue: 14, worker_bakery: 1 });
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  await p.goto('http://localhost:8765/index.html?debug'); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 60000 }); await p.waitForTimeout(5000);
  const out = await p.evaluate((N) => {
    const T = PJ.THREE, F = PJ.FARM_LEVELS[N - 1], r2 = (v) => +v.toFixed(2), O = {}, add = (n, x0, x1, z0, z1) => { O[n] = [x0, x1, z0, z1].map(r2); }, mid = (n, q) => add(n, q.x - q.w / 2, q.x + q.w / 2, q.z - q.d / 2, q.z + q.d / 2), box = (n, o) => { if (!o) return; const q = new T.Box3().setFromObject(o); add(n, q.min.x, q.max.x, q.min.z, q.max.z); };
    const c = (n, k) => k && k.x0 < 1e5 && add(n, k.x0, k.x1, k.z0, k.z1);
    let x0 = 9e9, x1 = -9e9, z0 = 9e9, z1 = -9e9; const h = PJ.FIELD.pitch / 2, plots = [16, 36, 54][N - 1] || 81; for (let k = 0; k < plots; k++) { const [x, z] = PJ.layout.fieldSlot(k); x0 = Math.min(x0, x - h); x1 = Math.max(x1, x + h); z0 = Math.min(z0, z - h); z1 = Math.max(z1, z + h); } add('Sawah', x0, x1, z0, z1);
    for (const [k, n] of [['rice', 'Meja Padi'], ['egg', 'Stan Telur'], ['milk', 'Stan Susu']]) { const s = PJ.stalls[k]; if (!s || s.rack) continue; box(n, s.model || s.group); if (s.sellPad) mid('Petak taruh ' + n, { x: s.sellPad.x, z: s.sellPad.z, w: s.sellPad.w, d: s.sellPad.d }); }
    PJ.lanes.forEach((l, i) => box('Kasir ' + (i + 1), l.model || l.group));
    for (const [k, n, what] of [['egg', 'Kandang ayam', 'telur'], ['milk', 'Kandang sapi', 'susu']]) { const q = PJ.barns[k]; if (!q) continue; const { w, d } = q.penSize, [x, z] = [q.cfg.at.x, q.cfg.at.z]; if (k === 'egg') add(n, x - w / 2, x + w / 2, z, z + d); else add(n, x, x + d, z - w / 2, z + w / 2); mid('Petak ambil ' + what, q.pad); }
    for (const [m, n] of [[PJ.mill, 'Penggilingan'], [PJ.creamery, 'Pabrik Keju'], [PJ.bakery, 'Dapur Kue']]) if (m) { box(n, m.model); c(n + ' (ban dan palet)', m.palletCollider); mid('Petak taruh ' + n, m.cfg.at.pad); mid('Petak ambil ' + n, m.cfg.at.take); }
    if (PJ.shop) { box('Toko Olahan', PJ.shop.model); mid('Petak taruh Toko Olahan', PJ.shop.pad); }
    mid('Petak Papan Upgrade', PJ.upg.pad); if (PJ.truck) { mid('Petak ISI TRUK', PJ.DOCK.pad); }
    const T2 = PJ.truck ? Object.keys(PJ.truck).join() : '', C = PJ.colliders.filter((k) => k.x0 < 1e5 && k.x0 > 7 && k.x1 < 13 && k.z0 < -8).map((k) => [k.x0, k.x1, k.z0, k.z1].map(r2));
    for (const e of document.body.children) if (!e.contains(PJ.renderer.domElement)) e.style.visibility = 'hidden';
    const cx = (F.x0 + F.x1) / 2, cz = (-11 + F.z1) / 2, W = F.x1 - F.x0, H = F.z1 + 11; PJ.scene.fog = null;
    const top = new T.OrthographicCamera(-W / 2 - 1, W / 2 + 1, H / 2 + 1, -H / 2 - 1, 1, 200); top.position.set(cx, 80, cz); top.up.set(0, 0, -1); top.lookAt(cx, 0, cz); top.updateMatrixWorld();
    const R = PJ.renderer.render.bind(PJ.renderer); PJ.renderer.render = (sc) => { for (const w of PJ.workers) w.root.visible = false; for (const k of PJ.customers) k.person.root.visible = false; R(sc, top); };
    return { pagar: { x0: F.x0, x1: F.x1, z0: -11, z1: F.z1 }, petak_sawah: plots, benda: O, truk: [T2, C] };
  }, N);
  const k = 34, F = out.pagar; await p.setViewportSize({ width: Math.round((F.x1 - F.x0 + 2) * k), height: Math.round((F.z1 - F.z0 + 2) * k) }); await p.waitForTimeout(2000); await p.screenshot({ path: `${OUT}/atas${N}.png` });
  fs.writeFileSync(`${OUT}/z${N}.json`, JSON.stringify({ ...out, tingkat: L })); console.log(N, Object.keys(out.benda).length); await b.close();
})().catch((e) => { console.error(N, String(e).slice(0, 600)); process.exit(1); });
