// Buys everything that changes the gardens while the game runs, Farm Lv1 to Lv9: do the right gardens come and go, do no
// colliders stay behind, and does anybody walk through one? `.glb` files are blocked, as in the online version.
// usage: node preview/uji_hiasan.js [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const port = process.argv[2] || 8765;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*.glb', (r) => r.abort());
  p.on('console', (m) => { if (/not loaded|not shown/.test(m.text())) errs.push(m.text()); });
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 0, levels: { field2: 1, up_rice: 4 }, paid: {}, tables: {}, stack: [], pos: [-9.5, -8], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  const open = async () => { await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 60000 }); };
  const look = () => p.evaluate(() => {
    const box = [...PJ.gardens.values()].flatMap((g) => g.boxes), n = box.filter((q) => !PJ.colliders.includes(q)).length;
    const o = PJ.player.pos, stuck = box.some((q) => o.x > q.x0 && o.x < q.x1 && o.z > q.z0 && o.z < q.z1), k = [...PJ.gardens.keys()];
    return { taman: k.filter((x) => !/^sawah|^calon|^bekas|^lahan/.test(x)).length, sementara: k.filter((x) => /^calon|^bekas|^lahan/.test(x)).join(' '), sawah: k.filter((x) => /^sawah/.test(x)).length, petak: PJ.plots.length, pergi: PJ.decoLeaving.length, penghalang: PJ.colliders.length, tanpaPenghalang: n, tersangkut: stuck };
  });
  await open(); await p.evaluate(() => { PJ.steps = 8; PJ.renderer.render = () => {}; });
  const show = async (t) => console.log(t.padEnd(26), JSON.stringify(await look()));
  await show('mulai');
  const buy = async (ids, wait = 1500) => { await p.evaluate((l) => { for (const [id, n] of l) PJ.completeUnlock(PJ.DEFS.find((d) => d.id === id), n); }, ids); await p.waitForTimeout(wait); await show(ids.map(([i, n]) => i + (n > 1 ? '+' + n : '')).join(' ')); };
  await buy([['farm', 1]], 2500); await buy([['field2', 1]]); await buy([['field2', 1], ['field2', 2]]);
  await buy([['farm', 1]], 2500); await buy([['field2', 6]]); await buy([['coop', 1], ['kasir', 1], ['lanes', 3], ['worker_field', 1], ['worker_coop', 1]]);
  await buy([['farm', 1]], 2500); await buy([['field2', 1]]); await buy([['cow', 1], ['worker_cow', 1], ['truck', 1], ['worker_truck', 1]]);
  await buy([['farm', 1]], 2500); await buy([['mill', 1], ['field2', 3]]); await buy([['worker_mill', 1], ['field2', 3]]);
  await buy([['farm', 1]], 2500); await buy([['creamery', 1], ['worker_creamery', 1], ['cow2', 1]]);
  await buy([['farm', 1]], 2500); await buy([['bakery', 1], ['worker_bakery', 1], ['coop2', 1]]);
  // who walks through a garden (feet inside a box), over 100 s of the game
  const walk = await p.evaluate(() => new Promise((done) => {
    const hit = {}; let n = 0; const t0 = performance.now();
    const f = () => {
      n++;
      for (const [k, g] of PJ.gardens) for (const q of g.boxes) for (const [who, l] of [['pembeli', PJ.customers], ['pegawai', PJ.workers]]) for (const c of l) { const o = c.pos || c.person?.position; if (o && (o.y || 0) < 1 && o.x > q.x0 && o.x < q.x1 && o.z > q.z0 && o.z < q.z1) hit[who + ' di ' + k] = (hit[who + ' di ' + k] || 0) + 1; }
      if (performance.now() - t0 < 12000) requestAnimationFrame(f); else done({ contoh: n, pembeli: PJ.customers.length, hit });
    };
    f();
  }));
  console.log('berjalan', JSON.stringify(walk));
  await buy([['farm', 1]], 3000); await buy([['farm', 1]], 3000);
  await open(); await show('muat ulang');
  console.log('error:', errs.length ? errs : 'tidak ada'); await b.close();
})();
