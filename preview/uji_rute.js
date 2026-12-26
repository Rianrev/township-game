// Do the workers' ways on foot run into the gardens (or anything else that stops people)? For one farm level, everything bought.
// usage: node preview/uji_rute.js <farm level 3-9> [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [N = 9, port = 8765] = process.argv.slice(2).map(Number);
  const L = { farm: N - 1, field2: 18, up_rice: 5, coop: 1, up_egg: 5, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 1 };
  if (N >= 4) Object.assign(L, { cow: 1, up_milk: 5, more_cow: 1, worker_cow: 1, truck: 1, worker_truck: 1 });
  if (N >= 5) Object.assign(L, { mill: 1, worker_mill: 1 });
  if (N >= 6) Object.assign(L, { creamery: 1, up_keju: 5, worker_creamery: 1 });
  if (N >= 7) Object.assign(L, { bakery: 1, up_kue: 5, worker_bakery: 1, crew_coop: 1 });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 10 }));
  await p.goto(`http://localhost:${port}/index.html?debug`);
  await p.waitForFunction(() => window.PJ && PJ.gardens.size, null, { timeout: 60000 });
  const out = await p.evaluate(() => {
    const boxes = [...PJ.gardens].flatMap(([k, g]) => g.boxes.map((q) => [k, q])), bad = [], R = 0.3;
    const line = (name, pts) => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], c = pts[i], n = Math.ceil(Math.hypot(c.x - a.x, c.z - a.z) / 0.05), hit = new Set();
        for (let k = 0; k <= n; k++) {
          const x = a.x + (c.x - a.x) * k / n, z = a.z + (c.z - a.z) * k / n;
          for (const [g, q] of boxes) if (Math.hypot(x - Math.max(q.x0, Math.min(q.x1, x)), z - Math.max(q.z0, Math.min(q.z1, z))) < R) hit.add(`${g} (${((q.x0 + q.x1) / 2).toFixed(1)}, ${((q.z0 + q.z1) / 2).toFixed(1)})`);
        }
        if (hit.size) bad.push(`${name} ${i}: ${[...hit].join('; ')}`);
      }
    };
    for (const w of PJ.workers) {
      if (w.kind === 'truck') {
        for (const [k, g] of Object.entries(PJ.TRUCK_GOODS)) if (g.open()) line('truk ' + k, [g.spot(), ...PJ.goodVia(k), w.job.start]);
        continue;
      }
      if (w.kind === 'field') { const d = PJ.stalls.rice.dropSpot(w.off), t = PJ.mill ? PJ.mill.cfg.at.pad : d; for (const q of PJ.plots) line('sawah', [q, t]); continue; }
      const from = w.beside(w.pickSpot()), stall = PJ.stalls[w.job.stall || w.job.type];
      line(w.kind, [from, ...w.job.via, stall.dropSpot(w.off)]);
      if (w.extra) { const q = w.extra.cfg.at.pad; line(w.kind + ' ke olahan', [from, ...w.extraVia, { x: q.x + w.off, z: q.z }]); }
    }
    return [...new Set(bad)];
  });
  console.log(`Farm Lv${N}:`, out.length ? out : 'semua rute bebas');
  await b.close();
})();
