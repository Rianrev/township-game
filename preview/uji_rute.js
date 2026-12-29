// Do the workers' ways on foot run into the gardens (or anything else that stops people)? For one farm level, everything bought.
// usage: node preview/uji_rute.js <farm level 1-9> [port] [tanpagiling]   (tanpagiling: before the mill is bought)
// Also: which gardens there are, and which places the player cannot walk to (0.35 m round, from in front of the shelves). Needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [N = 9, port = 8765] = process.argv.slice(2).map(Number), noMill = process.argv[4] === 'tanpagiling';
  const L = { farm: N - 1, field2: [1, 6, 11, 18][Math.min(N, 4) - 1], up_rice: 5 };
  if (N >= 3) Object.assign(L, { coop: 1, up_egg: 5, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 1 });
  if (N >= 4) Object.assign(L, { cow: 1, up_milk: 5, more_cow: 1, worker_cow: 1, truck: 1, worker_truck: 1 });
  if (N >= 5 && !noMill) Object.assign(L, { mill: 1, worker_mill: 1 });
  if (N >= 6 && !noMill) Object.assign(L, { creamery: 1, up_keju: 5, worker_creamery: 1, crew_cow: 1, cow2: 1, more_cow2: 97, barn2_lv: N > 8 ? 4 : N > 7 ? 3 : 2 });
  if (N >= 7 && !noMill) Object.assign(L, { bakery: 1, up_kue: 5, worker_bakery: 1, crew_coop: 1, coop2: 1, more_hen2: 244, coop2_lv: N > 8 ? 4 : 3 });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 200, height: 200 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  await p.goto(`http://localhost:${port}/index.html?debug`);
  await p.waitForFunction(() => window.PJ && PJ.gardens.size, null, { timeout: 60000 });
  const out = await p.evaluate(() => {
    const boxes = [...PJ.gardens].flatMap(([k, g]) => g.boxes.map((q) => [k, q])), bad = [], R = 0.3;
    for (const [k, b] of Object.entries(PJ.barns)) { const c = b.collider; // the pens: nothing of the gardens inside, no way through them
      for (const [g, q] of boxes) if (q.x0 < c.x1 && q.x1 > c.x0 && q.z0 < c.z1 && q.z1 > c.z0) bad.push(`hiasan ${g} (${((q.x0 + q.x1) / 2).toFixed(1)}, ${((q.z0 + q.z1) / 2).toFixed(1)}) di dalam kandang ${k}`); }
    for (const [k, b] of Object.entries(PJ.barns)) boxes.push(['kandang ' + k, b.collider]);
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
      if (!w.pen) line(w.kind, [from, ...w.job.via, stall.dropSpot(w.off)]);
      if (w.extra) { const q = w.extra.cfg.at.pad; line(w.kind + (w.pen ? ' kandang pabrik' : '') + ' ke olahan', [from, ...w.extraVia, { x: q.x + w.off, z: q.z }]); }
    }
    // the player: a flood over a 0.1 m grid with everything that stops people
    const B = PJ.BOUNDS, S = 0.1, W = Math.floor((B.x1 - B.x0) / S), H = Math.floor((B.z1 - B.z0) / S), free = new Uint8Array(W * H).fill(1), seen = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { const x = B.x0 + (i % W) * S, z = B.z0 + Math.floor(i / W) * S; for (const q of PJ.colliders) if (Math.hypot(x - Math.max(q.x0, Math.min(q.x1, x)), z - Math.max(q.z0, Math.min(q.z1, z))) < 0.35) { free[i] = 0; break; } }
    const at = (x, z) => Math.round((z - B.z0) / S) * W + Math.round((x - B.x0) / S), todo = [at(-1, 2.2)]; seen[todo[0]] = 1;
    while (todo.length) { const i = todo.pop(), c = i % W; for (const j of [c && i - 1, c < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < W * H && free[j] && !seen[j]) { seen[j] = 1; todo.push(j); } }
    const near = (x, z, r) => { for (let dx = -r; dx <= r; dx += S) for (let dz = -r; dz <= r; dz += S) if (x + dx > B.x0 && x + dx < B.x1 && z + dz > B.z0 && z + dz < B.z1 && seen[at(x + dx, z + dz)]) return true; return false; };
    for (const [id, d] of PJ.buyPads) if (!near(d.group.position.x, d.group.position.z, 0.5)) bad.push('pemain tidak sampai ke petak ' + id);
    for (const q of PJ.plots) if (!near(q.x, q.z, 0.3)) bad.push('pemain tidak sampai ke sawah');
    for (const [k, g] of PJ.gardens) if (g.boxes.length && !g.boxes.some((q) => near((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, 1.5))) bad.push('pemain tidak sampai ke taman ' + k);
    let lost = 0; const spots = new Set(); // free land that is shut off by something
    for (let i = 0; i < W * H; i++) if (free[i] && !seen[i]) { lost++; spots.add(`${Math.round(B.x0 + (i % W) * S)} ${Math.round(B.z0 + Math.floor(i / W) * S)}`); }
    bad.unshift(`taman: ${[...PJ.gardens.keys()].join(', ')}; tempat terkurung ${(lost * S * S).toFixed(1)} m2 di (x z): ${[...spots].join(', ')}`);
    return [...new Set(bad)];
  });
  console.log(`Farm Lv${N}:`, noMill ? '(tanpa giling)' : '', out.length > 1 ? out : `semua rute bebas; ${out[0]}`, errs.join('|'));
  await b.close();
})();
