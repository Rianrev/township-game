// Zones, top views and camera pictures of Farm Lv1-9 without decoration, for ChatGPT tasks 22 and 23 (23 also needs Lv8-9).
// usage: node preview/denah_usulan/zona_22.js <farm level> <out dir>   needs `python3 -m http.server 8765` in the repo root
const { chromium } = require('playwright'), fs = require('fs');
const N = +process.argv[2], OUT = process.argv[3];
const L = { farm: N - 1, field2: 18, up_rice: 3 };
if (N >= 3) Object.assign(L, { coop: 1, up_egg: 3, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 6 });
if (N >= 4) Object.assign(L, { cow: 1, up_milk: 3, more_cow: 4, worker_cow: 1, truck: 1, worker_truck: 1 });
if (N >= 5) Object.assign(L, { mill: 1, mill_lv: 2, worker_mill: 1 });
if (N >= 6) Object.assign(L, { creamery: 1, creamery_lv: 2, up_keju: 3, worker_creamery: 1, coop_lv: 3, barn_lv: 3, more_hen: 30, more_cow: 20 });
if (N >= 7) Object.assign(L, { bakery: 1, bakery_lv: 2, up_kue: 3, worker_bakery: 1, crew_coop: 1 });
if (N >= 8) Object.assign(L, { mill_lv: 4, creamery_lv: 4, bakery_lv: 4, coop_lv: 4, barn_lv: 4 });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 10 }));
  await p.goto('http://localhost:8765/index.html?debug');
  await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  await p.waitForTimeout(2500);
  const out = await p.evaluate((N) => {
    const T = PJ.THREE, F = PJ.FARM_LEVELS[N - 1], r2 = (v) => +v.toFixed(2), Z = [], B = (nama, jenis, x0, x1, z0, z1, tinggi) => Z.push({ nama, jenis, kotak: [x0, x1, z0, z1].map(r2), ...(tinggi ? { tinggi: r2(tinggi) } : {}) });
    const M = (n, o) => { if (!o) return; const q = new T.Box3().setFromObject(o); B(n, 'bangunan', q.min.x, q.max.x, q.min.z, q.max.z, q.max.y); };
    const mid = (n, j, q) => B(n, j, q.x - q.w / 2, q.x + q.w / 2, q.z - q.d / 2, q.z + q.d / 2);
    M('Toko Olahan', PJ.shop?.model); M('Penggilingan', PJ.mill?.model); M('Pabrik Keju', PJ.creamery?.model); M('Dapur Kue', PJ.bakery?.model);
    const own = new Set([...PJ.gardens.values()].flatMap((g) => g.boxes));
    for (const c of PJ.colliders) if (!own.has(c) && c.x0 < 1e5 && c.z1 > -11) B('Benda padat', 'barang', c.x0, c.x1, c.z0, c.z1);
    for (const [n, m] of [['Penggilingan', PJ.mill], ['Pabrik Keju', PJ.creamery], ['Dapur Kue', PJ.bakery]]) if (m) { mid('Petak taruh ' + n, 'petak', m.cfg.at.pad); mid('Petak ambil ' + n, 'petak', m.cfg.at.take); }
    for (const [n, k] of [['telur', 'egg'], ['susu', 'milk']]) if (PJ.barns[k]) { const q = PJ.barns[k].padSpot; B('Petak ambil ' + n, 'petak', q.x - 0.9, q.x + 0.9, q.z - 0.9, q.z + 0.9); }
    mid('Petak Papan Upgrade', 'petak', PJ.upg.pad); if (PJ.truck) mid('Petak ISI TRUK', 'petak', PJ.DOCK.pad);
    const site = new Set(['coop', 'cow', 'mill', 'creamery', 'bakery', 'truck']);
    for (const d of PJ.DEFS) if ((d.farm || 1) <= N && d.x !== undefined && !d.lane) { if (site.has(d.id)) mid('Petak beli ' + d.name, 'petak', d); else mid('Cadangan petak ' + d.name, 'cadangan', d); }
    B('Rak pasar dan tempat pembeli', 'pasar', -6.3, 8.7, -2.9, 2.3);
    PJ.layout.DIRT.forEach(([a, x, z, w, d, u, when]) => { if (a <= N && !(u && u <= N) && !(when && !when())) B('Jalan tanah', 'jalan', x - w / 2, x + w / 2, z - d / 2, z + d / 2); });
    const sawah = []; for (let k = 0; k < ([16, 36, 54][N - 1] || 81); k++) { const [x, z] = PJ.layout.fieldSlot(k), h = PJ.FIELD.pitch / 2; sawah.push([k, x - h, x + h, z - h, z + h].map((v, i) => i ? r2(v) : v)); }
    const xs = sawah.flatMap((s) => [s[1], s[2]]), zs = sawah.flatMap((s) => [s[3], s[4]]); B('Sawah', 'sawah', Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs));
    const ways = [], way = (nama, pts) => ways.push({ nama, titik: pts.map((q) => [r2(q.x), r2(q.z)]) });
    for (const w of PJ.workers) {
      if (w.kind === 'truck') { for (const [k, g] of Object.entries(PJ.TRUCK_GOODS)) if (g.open()) way('Pegawai Truk, ' + k, [g.spot(), ...PJ.goodVia(k), w.job.start]); continue; }
      if (w.kind === 'field') { const t = PJ.mill ? PJ.mill.cfg.at.pad : PJ.stalls.rice.dropSpot(w.off); way('Pegawai Sawah', [{ x: PJ.FIELD.x - 2, z: PJ.FIELD.z }, t]); continue; }
      const from = w.beside(w.pickSpot()); way('Pegawai ' + w.kind, [from, ...w.job.via, PJ.stalls[w.job.stall || w.job.type].dropSpot(w.off)]);
      if (w.extra) { const q = w.extra.cfg.at.pad; way('Pegawai ' + w.kind + ' ke olahan', [from, ...w.extraVia, { x: q.x + w.off, z: q.z }]); }
    }
    for (const e of document.body.children) if (!e.contains(PJ.renderer.domElement)) e.style.visibility = 'hidden';
    const cx = (F.x0 + F.x1) / 2, cz = (-11 + F.z1) / 2, W = F.x1 - F.x0, H = F.z1 + 11; PJ.scene.fog = null;
    const top = new T.OrthographicCamera(-W / 2 - 1, W / 2 + 1, H / 2 + 1, -H / 2 - 1, 1, 200); top.position.set(cx, 80, cz); top.up.set(0, 0, -1); top.lookAt(cx, 0, cz); top.updateMatrixWorld();
    const s = Math.max(W, H * 1.25), cam = new T.PerspectiveCamera(30, 1.2, 1, 300); cam.position.set(cx, s * 1.62, cz + s * 1.22); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
    const R = PJ.renderer.render.bind(PJ.renderer); PJ.see = cam; PJ.top = top;
    PJ.renderer.render = (sc) => { for (const g of PJ.gardens.values()) g.group.visible = false; for (const w of PJ.workers) w.root.visible = false; for (const c of PJ.customers) c.person.root.visible = false; R(sc, PJ.see); };
    return { pagar: { x0: F.x0, x1: F.x1, z0: -11, z1: F.z1 }, zona: Z, petak_sawah: sawah, jalur_pegawai: ways };
  }, N);
  await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/farm_lv${N}_kosong.jpg`, quality: 86, type: 'jpeg' });
  const k = 34, F = out.pagar; await p.evaluate(() => { PJ.see = PJ.top; }); await p.setViewportSize({ width: Math.round((F.x1 - F.x0 + 2) * k), height: Math.round((F.z1 - F.z0 + 2) * k) });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/atas${N}.png` });
  fs.writeFileSync(`${OUT}/z${N}.json`, JSON.stringify(out)); console.log(N, out.zona.length, out.jalur_pegawai.length); await b.close();
})();
