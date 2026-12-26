const { chromium } = require('playwright'); const S = require('./saves.js'), fs = require('fs');
const N = +process.argv[2], POS = { 8: { c: [10.2, 9], p: [18.8, 12], m: [17.8, 1.6] }, 9: { c: [11.5, 15.2], p: [21.5, 15.5], m: [20.3, 4.6] } }[N];
const lv = Object.fromEntries(Object.entries(S.fullkue).filter(([k]) => !/^w(spd|bag)_/.test(k))); for (const k of ['field', 'coop', 'cow', 'mill', 'truck', 'creamery', 'bakery']) lv['wup_' + k] = 15; lv.farm = N - 1; if (N === 8) { lv.coop_lv = 3; lv.more_hen = 90; }
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await b.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1.5 }); p.on('pageerror', (e) => console.log('ERR', e.message));
 await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify(S.mk(lv, { pos: [2, 12] })));
 await p.route('**/js/main.js', async (r) => { let t = fs.readFileSync('/home/user/township-game/js/main.js', 'utf8'); const [cx, cz] = POS.c, [px, pz] = POS.p, [mx, mz] = POS.m;
  const f = (a, b) => { if (t.split(a).length !== 2) throw new Error('miss ' + a); t = t.replace(a, b); };
  f('dx: 1.2, dz: 0 }', `dx: ${cx - 1.2}, dz: ${cz - 4.6}, up: 2 }`); f('dx: 4.0, dz: 1.0 }', `dx: ${px - 10}, dz: ${pz - 4.6}, up: 1.3 }`);
  f('q.x += p.dx * d; q.z += p.dz * d;', 'q.x += p.dx * d; q.z += (p.dz + p.up) * d;');
  f("WUP.field, [-6.6, 13.6]", "WUP.field, [-1.2, 13.6]");
  // bigger buildings and pens
  let k = 0; t = t.replace(/return 0\.82 \+ 0\.18 \* clamp\(/g, (a) => (k++ ? "return ({ mill: 1.15, creamery: 1.35, bakery: 1.35 })[this.kind] * (0.82 + 0.18) * clamp(1 + 0 * " : "return 1.5 * (0.82 + 0.18) * clamp(1 + 0 * ")); if (k !== 2) throw new Error('scale ' + k);
  t = t.replace(/cap: (\d+), w: ([\d.]+), d: ([\d.]+), farm/g, (a, c, w, d) => { const q = +c === 5 || +c === 12 || (+w > 7.1) ? 1.35 : 1.4; return `cap: ${c}, w: ${(w * q).toFixed(2)}, d: ${(d * q).toFixed(2)}, farm`; });
  f("modelRot: Math.PI, yard: 1.5", "modelRot: Math.PI, yard: 1.7"); f("modelRot: Math.PI / 2, yard: 1.4", "modelRot: Math.PI / 2, yard: 1.8");
  // the cheese factory next to the cow pen
  f('const CREAMERY = { x: 18.6, z: -4.6, palletAt: 1.91, pad: { x: 21.0, z: -2.0, w: 1.4, d: 1.8 }, take: { x: 15.75, z: -4.6', `const CREAMERY = { x: ${mx}, z: ${mz}, palletAt: 1.91, pad: { x: ${mx + 2.8}, z: ${mz + 3.2}, w: 1.4, d: 1.8 }, take: { x: ${mx - 2.85}, z: ${mz}`);
  f('({ x: [19.2, 16.4, 13.6][i % 3], z: i < 3 ? -7.6 : -9.5', `({ x: [19.2, 16.4, 13.6][i % 3] + ${mx - 18.6}, z: (i < 3 ? -7.6 : -9.5) + ${mz + 4.6}`);
  f('[6, 17.6, -5.7, 14.8, 9.4]', `[6, ${mx - 1.0}, ${mz - 0.9}, 14.8, 10.2]`);
  f(', [6, 1.6, 3.9, 3.8, 1.8]', `, [6, ${cx - 0.8}, ${cz - 1.3}, 6.2, 3.4]`); f(', [6, 12.65, 4.6, 2.5, 4.0], [6, 9.6, 1.9, 7.4, 2.6]', `, [6, ${px - 1.35}, ${pz - 1.4}, 2.6, 6.4], [6, 9.6, 1.9, 7.4, 2.6]`);
  f(', [6, COOP.x + 1.2, 10.9, 9.6, 2.1]', `, [6, ${cx}, ${cz + 8.3}, 9.6, 2.1]`); f(', [6, -3.6, 13.55, 14.8, 2.1]', `, [6, -4.4, 13.55, 14.0, 2.1], [6, ${cx}, ${cz + 10.9}, 6.6, 2.1]`);
  f(', [6, 8.9, 7.6, 3.4, 9.2]', `, ${N === 8 ? '[6, 16.1, 13.0, 2.2, 13.0], [6, 5.6, 4.9, 4.4, 6.6], [6, 13.0, 5.0, 10.0, 3.4]' : '[6, 5.0, 8.0, 2.8, 13.5], [6, 12.6, 11.0, 17.0, 2.8], [6, 18.6, 17.4, 2.6, 12.0], [6, 18.6, 9.4, 3.2, 4.4]'}`);
  f(', [6, 15.4, 10.6, 14.0, 2.1]', `, [6, ${px + 1.4}, ${pz + 6.3}, 14.0, 2.1]`); f(', [6, PASTURE.x + 7.5, 13.1, 3.6, 2.1]', `, [6, ${px + 3.5}, ${pz + 8.8}, 3.6, 2.1]`);
  f('function decorate(fixed) {', 'function decorate(fixed) { return;'); f('function showFarmPlants(lv, animate) {', 'function showFarmPlants(lv, animate) { return;');
  r.fulfill({ contentType: 'text/javascript', body: t }); });
 await p.goto('http://localhost:8702/index.html?debug'); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 100000 }); await p.waitForTimeout(7000);
 const out = await p.evaluate((N) => { const T = PJ.THREE, R = PJ.R0 = PJ.renderer.render.bind(PJ.renderer), c = new T.PerspectiveCamera(30, 1.2, 1, 300); PJ.scene.fog = null; PJ.shop?.model?.scale.multiplyScalar(1.15);
  c.position.set(8.6, 68, 58); c.lookAt(8.6, 0, 7.4); c.updateMatrixWorld(); PJ.renderer.render = (s) => { for (const w of PJ.workers) w.root.visible = false; R(s, c); }; PJ.scene.traverse((o) => { o.frustumCulled = false; });
  for (const e of document.body.children) if (!e.contains(PJ.renderer.domElement)) e.style.visibility = 'hidden';
  const P = (x, z) => [+x.toFixed(2), +z.toFixed(2)];
  const W = Object.fromEntries(['field', 'coop', 'cow', 'mill', 'creamery', 'bakery'].map((k) => [k, PJ.workers.find((w) => w.kind === k)])), out = { lanes: [], wait: [] };
  const src = {}; for (const k of ['coop', 'cow', 'mill', 'creamery', 'bakery']) { const w = W[k], s = w.source(), pad = w.pickSpot(), a = s.anchor.getWorldPosition(new T.Vector3()), d = Math.hypot(pad.x - a.x, pad.z - a.z) || 1, u = [(pad.x - a.x) / d, (pad.z - a.z) / d]; src[k] = { pad, u }; }
  const shelf = (t) => PJ.stalls[t].dropSpot(0), pad = (m) => m.cfg.at.pad, F = { x: -8.7, z: 7.6 };

  const S0 = shelf('rice'), G = pad(PJ.mill), O = pad(PJ.creamery), A0 = pad(PJ.bakery), E = shelf('egg'), M = shelf('milk'), D = PJ.DOCK;
  // smooth line through the points, q to the right of it
  const lane = (pts, q) => { const cv = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), o = []; for (let i = 0; i <= 60; i++) { const t = i / 60, v = cv.getPointAt(t), g = cv.getTangentAt(t); o.push(P(v.x - g.z * q, v.z + g.x * q)); } return o; };
  const add = (k, pts) => { out.lanes.push([k, 'full', lane(pts, 0.55)], [k, 'empty', lane([...pts].reverse(), 0.55)]); };
  const near = (k, m) => [src[k].pad.x + src[k].u[0] * m, src[k].pad.z + src[k].u[1] * m];
  add('field', [[-7.2, 5.4], [-8.6, 2.6], [G.x + 1.3, G.z + 0.6]]);
  if (N === 8) { add('coop', [near('coop', 2.4), [4.6, 5.0], [E.x + 1.2, E.z + 0.8]]); add('coop', [near('coop', 2.4), [3.4, 10.6], [0.0, 14.0], [-2.4, 17.6], [A0.x + 1.3, A0.z - 0.4]]);
   add('cow', [near('cow', 2.4), [12.4, 5.2], [M.x + 1.5, M.z + 0.3]]); add('cow', [near('cow', 2.4), [O.x - 1.4, O.z + 1.6], [O.x - 0.2, O.z + 0.7]]); }
  else { add('coop', [near('coop', 2.4), [5.4, 9.0], [E.x + 1.0, E.z + 1.0]]); add('coop', [near('coop', 2.4), [3, 14.0], [-2.4, 17.0], [A0.x + 1.3, A0.z - 0.2]]);
   add('cow', [near('cow', 2.4), [14, 7.4], [M.x + 1.5, M.z + 0.4]]); add('cow', [near('cow', 2.4), [O.x - 1.4, O.z + 1.9], [O.x - 0.2, O.z + 0.7]]); }
  out.dist = { keju: Math.hypot(src.creamery.pad.x - S0.x, src.creamery.pad.z - S0.z), telur: Math.hypot(src.coop.pad.x - E.x, src.coop.pad.z - E.z), telurkue: Math.hypot(src.coop.pad.x - A0.x, src.coop.pad.z - A0.z), susu: Math.hypot(src.cow.pad.x - M.x, src.cow.pad.z - M.z), susukeju: Math.hypot(src.cow.pad.x - O.x, src.cow.pad.z - O.z) };
  const r2 = (v) => +v.toFixed(2), Z = out.zona = [], B = (nama, jenis, b, tinggi) => Z.push({ nama, jenis, kotak: b.map(r2), ...(tinggi ? { tinggi: r2(tinggi) } : {}) });
  const bx = (n, o) => { const b = new T.Box3().setFromObject(o); B(n, 'bangunan', [b.min.x, b.max.x, b.min.z, b.max.z], b.max.y); };
  bx('Toko Olahan', PJ.shop.model); bx('Penggilingan', PJ.mill.model); bx('Pabrik Keju', PJ.creamery.model); bx('Dapur Kue', PJ.bakery.model);
  for (const [n, k] of [['Kandang ayam', 'egg'], ['Kandang sapi', 'milk']]) { const b = PJ.barns[k], c = b.collider, q = b.crateCollider; B(n + ' (pagar)', 'kandang', [c.x0, c.x1, c.z0, c.z1]); bx(n + ' (bangunan)', b.model); B(n + ' (peti hasil dan ban)', 'barang', [q.x0, q.x1, q.z0, q.z1]); B('Petak ambil ' + (k === 'egg' ? 'telur' : 'susu'), 'petak', [b.pad.x - 0.9, b.pad.x + 0.9, b.pad.z - 0.9, b.pad.z + 0.9]); }
  for (const [n, m] of [['Penggilingan', PJ.mill], ['Pabrik Keju', PJ.creamery], ['Dapur Kue', PJ.bakery]]) { for (const [t, q] of [['taruh', m.cfg.at.pad], ['ambil', m.cfg.at.take]]) B('Petak ' + t + ' ' + n, 'petak', [q.x - q.w / 2, q.x + q.w / 2, q.z - q.d / 2, q.z + q.d / 2]); const b = m.worldBox(-0.83, 0.83, 0.2, m.cfg.palletAt + 0.39); B(n + ' (ban dan palet)', 'barang', [b.x0, b.x1, b.z0, b.z1]); }
  const fs = PJ.plots.length ? PJ.FIELD : PJ.FIELD, h = fs.pitch / 2, xs = [], zs = []; for (let k = 0; k < PJ.layout.FIELD_MAX; k++) { const [x, z] = PJ.layout.fieldSlot(k); xs.push(x); zs.push(z); } B('Sawah 9 x 9', 'sawah', [Math.min(...xs) - h, Math.max(...xs) + h, Math.min(...zs) - h, Math.max(...zs) + h]);
  B('Rak pasar dan tempat pembeli', 'pasar', [-6.3, 8.7, -2.9, 2.3]);
  for (const d of PJ.DEFS) if (!d.board && !d.buyerless && (d.prices || d.inf || d.base || d.crew) && (d.farm || 1) <= N) B('Petak upgrade ' + d.name, 'petak', [d.x - d.w / 2, d.x + d.w / 2, d.z - d.d / 2, d.z + d.d / 2]);
  PJ.layout.DIRT.forEach(([a, x, z, w, d, u]) => { if (a <= N && !(u && u <= N)) B('Jalan tanah', 'jalan', [x - w / 2, x + w / 2, z - d / 2, z + d / 2]); });
  const L = PJ.FARM_LEVELS[N - 1]; out.pagar = { x0: L.x0, x1: L.x1, z0: -11, z1: L.z1 }; out.lama = PJ.farmPlants.filter((p) => p.lv <= N).map((p) => ({ model: p.name, x: r2(p.x), z: r2(p.z), level: p.lv }));
  add('mill', [near('mill', 1.2), [-13.4, 3.6], [-13.0, 0.4], [S0.x - 1.3, S0.z + 0.6]]); add('creamery', [near('creamery', 2.4), N === 8 ? [8.6, -0.6] : [10, 0.2], [4, -3.2], [-3, -3.6], [S0.x + 1.6, S0.z]]);; add('bakery', [near('bakery', 2.2), [-12.6, 12.5], [-10.4, 6], [-10.0, 1.6], [S0.x + 0.4, S0.z + 1.5]]);
  const TW = { coop: [src.coop.pad.x - 0.2, src.coop.pad.z - 2.2], cow: [src.cow.pad.x - 2.6, src.cow.pad.z + 0.3], mill: [-13.1, 5.2], creamery: [15.6, -2.3], bakery: [-11.85, 14.9] };
  const TV = { mill: [-4.5, 0.3], bakery: [-4.4, 8] , coop: [7.4, -1.0], cow: [13, -2], creamery: [11.5, -5.4] };
  for (const k of Object.keys(src)) { const { pad: q, u } = src[k]; out.wait.push(['truck', ...P(...TW[k])]); out.lanes.push(['truck', 'full', lane([TW[k], TV[k], [D.x - 1.7, D.z + 0.8]], 0)]);
   for (const o of [-1.5, 0, 1.5]) out.wait.push([k, ...P(q.x + u[0] * 1.9 - u[1] * o, q.z + u[1] * 1.9 + u[0] * o)]); }
  out.src = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, [v.pad.x, v.pad.z, ...v.u]])); return out; }, N);
 await p.waitForTimeout(1500); await p.screenshot({ path: `kos${N}.png` });
 await p.evaluate(() => { const T = PJ.THREE, o = new T.OrthographicCamera(-29, 29, 21.5, -21.5, 1, 200); o.position.set(9, 80, 8.5); o.up.set(0, 0, -1); o.lookAt(9, 0, 8.5); o.updateMatrixWorld(); const R = Object.getPrototypeOf(PJ.renderer).render; const q = PJ.R0; PJ.renderer.render = (s) => { for (const w of PJ.workers) w.root.visible = false; PJ.player.root && (PJ.player.root.visible = false); q(s, o); }; });
 await p.setViewportSize({ width: 1160, height: 860 }); await p.waitForTimeout(1800); await p.screenshot({ path: `atas${N}.png` }); fs.writeFileSync(`zona${N}.json`, JSON.stringify(out)); console.log(N, JSON.stringify([out.dist, out.src])); await b.close(); })();
