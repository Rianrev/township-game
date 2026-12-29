// What stands on Farm Lv6-9 (names, sizes, heights, everything that stops people), top views and the five sizes of the pens: for ChatGPT task 27 (a second coop and
// barn for the factories). usage: node preview/denah_usulan/zona_27.js <6|7|8|9|kandang|suasana7|suasana9> <out dir>   needs `python3 -m http.server 8765` in the repo root
const { chromium } = require('playwright'), fs = require('fs');
const [WHAT, OUT] = process.argv.slice(2), N = +(WHAT.match(/\d/) || [9])[0];
const TIERS = JSON.parse(fs.readFileSync(__dirname + '/../../prompt_chatgpt/27_kandang/tingkat_27.json', 'utf8'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const src = fs.readFileSync(__dirname + '/../../js/main.js', 'utf8'), upTo = (t) => [...t.matchAll(/farm: (\d+)/g)].filter((m) => +m[1] <= N).length - 1;
  const top = (name) => { const t = src.slice(src.indexOf(`const ${name} = [`)); return upTo(t.slice(0, t.indexOf('];'))); }, barn = (id) => { const t = src.slice(src.indexOf(`tierId: '${id}'`)); return upTo(t.slice(0, t.indexOf('],'))); };
  const L = { farm: N - 1, field2: 18, up_rice: 14, coop: 1, up_egg: 14, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 250, coop_lv: barn('coop_lv'), cow: 1, up_milk: 14, more_cow: 100, worker_cow: 1, barn_lv: barn('barn_lv'), truck: 1, worker_truck: 1,
    mill: 1, mill_lv: top('MILL_TIERS'), worker_mill: 1, creamery: 1, creamery_lv: top('CREAMERY_TIERS'), up_keju: 14, worker_creamery: 1 };
  if (N >= 7) Object.assign(L, { bakery: 1, bakery_lv: top('BAKERY_TIERS'), up_kue: 14, worker_bakery: 1 });
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  await p.route('**/js/main.js', (r) => r.fulfill({ contentType: 'text/javascript', body: src.replace('window.PJ = { festival,', 'window.PJ = { Barn, festival,') }));
  await p.goto('http://localhost:8765/index.html?debug'); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 60000 }); await p.waitForTimeout(4000);
  const out = await p.evaluate(({ N, WHAT, TIERS }) => {
    const P = PJ, T = P.THREE, F = P.FARM_LEVELS[N - 1], r2 = (v) => +v.toFixed(2), O = {}, H = {}, add = (n, x0, x1, z0, z1) => { O[n] = [x0, x1, z0, z1].map(r2); }, mid = (n, q) => add(n, q.x - q.w / 2, q.x + q.w / 2, q.z - q.d / 2, q.z + q.d / 2);
    const box = (n, o) => { const q = new T.Box3().setFromObject(o); add(n, q.min.x, q.max.x, q.min.z, q.max.z); H[n] = r2(q.max.y); };
    const h = P.FIELD.pitch / 2; add('Sawah', P.FIELD.x - 8 * P.FIELD.pitch - h, P.FIELD.x + h, P.FIELD.z - h, P.FIELD.z + 8 * P.FIELD.pitch + h);
    for (const [k, n] of [['egg', 'Stan Telur'], ['milk', 'Stan Susu']]) { const s = P.stalls[k]; box(n, s.model || s.group); mid('Petak taruh ' + n, s.sellPad); }
    P.lanes.forEach((l, i) => box('Kasir ' + (i + 1), l.model || l.group));
    for (const [k, n, what] of [['egg', 'Kandang ayam lama', 'telur'], ['milk', 'Kandang sapi lama', 'susu']]) { const q = P.barns[k], c = q.collider, e = q.crateCollider; box(n, q.model); add(n, c.x0, c.x1, c.z0, c.z1); add(`Peti ${what} lama`, e.x0, e.x1, e.z0, e.z1); mid(`Petak ambil ${what} lama`, q.pad); }
    for (const [m, n] of [[P.mill, 'Penggilingan'], [P.creamery, 'Pabrik Keju'], [P.bakery, 'Dapur Kue']]) if (m) { box(n, m.model); const k = m.palletCollider; add(n + ' (ban dan palet)', k.x0, k.x1, k.z0, k.z1); mid('Petak taruh ' + n, m.cfg.at.pad); mid('Petak ambil ' + n, m.cfg.at.take); }
    box('Toko Olahan', P.shop.model); mid('Petak taruh Toko Olahan', P.shop.pad); mid('Petak Papan Upgrade', P.upg.pad); mid('Petak ISI TRUK', P.DOCK.pad);
    const g = [...P.gardens.values()].flatMap((q) => q.boxes), solid = P.colliders.filter((k) => k.x0 < 1e3 && !g.includes(k) && k.x1 > F.x0 && k.x0 < F.x1 && k.z1 > -11 && k.z0 < F.z1).map((k) => [k.x0, k.x1, k.z0, k.z1].map(r2));
    for (const e of document.body.children) if (!e.contains(P.renderer.domElement)) e.style.visibility = 'hidden';
    const fog = P.scene.fog; let cam;
    if (WHAT === 'kandang') {
      const mk = (type, i, x, z) => { const t = TIERS[type === 'egg' ? 'ayam' : 'sapi'][i], [w, d] = type === 'egg' ? t.pagar : [t.pagar[1], t.pagar[0]], o = P.BARNS[type];
        P.BARNS[type] = { ...o, at: { x, z }, tiers: o.tiers.map((q) => ({ ...q, w, d })), yard: 1.25 }; const k = new P.Barn(type, false); P.BARNS[type] = o; k.setTier(i, false);
        Object.defineProperty(k, 'penSize', { get: () => ({ w, d }) }); Object.defineProperty(k, 'yard', { get: () => 1.25 }); k.moved(); k.buildPen(false); k.home.scale.setScalar(1); k.scaleNow = 1; k.conveyor.layout(k.beltStart(), k.beltEnd); for (const a of k.animals) a.obj.visible = false; };
      let x = 300; for (let i = 0; i < 5; i++) { mk('egg', i, x + 3.8, 0); mk('milk', i, x + 1.4, 11.5); x += 9.6; }
      const G = new T.Mesh(new T.PlaneGeometry(90, 60), new T.MeshLambertMaterial({ color: 0x8cc63f })); G.rotation.x = -Math.PI / 2; G.position.set(324, 0, 6); P.scene.add(G);
      cam = new T.PerspectiveCamera(16, 2.6, 1, 400); cam.position.set(324, 74, 62); cam.lookAt(324, 0, 6.4);
    } else if (/suasana/.test(WHAT)) { const [x, z] = N === 9 ? [11, 7] : [9, 5]; cam = new T.PerspectiveCamera(36, 1.35, 1, 300); cam.position.set(x, 36, z + 27); cam.lookAt(x, 0, z); }
    else { P.scene.fog = null; const W = F.x1 - F.x0, D = F.z1 + 11; cam = new T.OrthographicCamera(-W / 2, W / 2, D / 2, -D / 2, 1, 200); cam.position.set((F.x0 + F.x1) / 2, 80, (F.z1 - 11) / 2); cam.up.set(0, 0, -1); cam.lookAt((F.x0 + F.x1) / 2, 0, (F.z1 - 11) / 2); }
    cam.updateMatrixWorld(); const R = P.renderer.render.bind(P.renderer); P.renderer.render = (s) => { if (WHAT !== 'kandang' && !/suasana/.test(WHAT)) s.fog = null; else s.fog = null; for (const w of P.workers) w.root.visible = false; for (const c of P.customers) c.person.root.visible = false; R(s, cam); };
    return { pagar: { x0: F.x0, x1: F.x1, z0: -11, z1: F.z1 }, benda: O, tinggi: H, penghalang: solid };
  }, { N, WHAT, TIERS });
  const F = out.pagar, k = 30; await p.setViewportSize(WHAT === 'kandang' ? { width: 1820, height: 700 } : /suasana/.test(WHAT) ? { width: 1350, height: 1000 } : { width: Math.round((F.x1 - F.x0) * k), height: Math.round((F.z1 + 11) * k) });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/${WHAT}.png` }); if (/^\d$/.test(WHAT)) fs.writeFileSync(`${OUT}/z${N}.json`, JSON.stringify(out)); console.log(WHAT, Object.keys(out.benda).length, out.penghalang.length); await b.close();
})().catch((e) => { console.error(WHAT, String(e).slice(0, 600)); process.exit(1); });
