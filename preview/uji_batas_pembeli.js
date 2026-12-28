// The fixed number of buyers (50, 27 Dec 2026): one full padi stall and nobody at the only checkout, so the line there stays at 6 and the others wait at the stall; once
// the player serves, everybody gets away. And no "🌾 ×N" label at any stall, however full it is.
// usage: node preview/uji_batas_pembeli.js [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = []; let bad = 0;
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  const open = async (levels, tables) => {
    const c = await b.newContext({ viewport: { width: 300, height: 600 } }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels, paid: {}, tables, stack: [], pos: [1, 5], hero: 'Nara', seenIntro: true, seenShop: true, layout: 12 }));
    await p.goto(`http://localhost:${process.argv[2] || 8765}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
    await p.evaluate(() => { PJ.renderer.render = () => {}; PJ.steps = 24; }); return p;
  };
  const run = (p, S) => p.evaluate((S) => new Promise((done) => {
    let t = 0, last = 0, line = 0, all = 0, z = 9; const gone = new Set();
    const f = (now) => {
      if (last) t += Math.min(0.05, (now - last) / 1000) * 24; last = now;
      const here = PJ.customers.filter((c) => c.state !== 'leave'); for (const c of PJ.customers) if (c.state === 'leave') gone.add(c);
      line = Math.max(line, ...PJ.lanes.map((l) => l.queue.length)); all = Math.max(all, here.length); for (const c of here) if (c.state === 'shop') z = Math.min(z, c.pos.z);
      if (t < S) return requestAnimationFrame(f);
      done({ line, all, z: +z.toFixed(1), gone: gone.size, now: here.length });
    }; requestAnimationFrame(f);
  }), S);
  const p = await open({ farm: 1, field2: 6, up_rice: 7 }, { rice: 250 });
  let r = await run(p, 150); ok('kasir tak dilayani: antrean kasir paling banyak 6', r.line === 6 && r.gone === 0, JSON.stringify(r)); ok('antrean di meja muat sebelum kasir', r.z > -5.5 && r.all <= 24);
  await p.evaluate(() => { const l = PJ.lanes[0].servePad; PJ.player.pos.set(l.x, 0, l.z); });
  r = await run(p, 60); ok('dilayani: pembeli pulang', r.gone > 12, JSON.stringify(r));
  const q = await open({ farm: 3, field2: 6, up_rice: 7, coop: 1, up_egg: 7, cow: 1, up_milk: 7, kasir: 1, worker_field: 1, worker_coop: 1 }, { rice: 250, egg: 250, milk: 250 }); await q.waitForTimeout(500);
  const l = await q.evaluate(() => ({ hidden: ['rice', 'egg', 'milk'].map((k) => PJ.stalls[k].table.hidden), labels: [...document.querySelectorAll('#labels > *')].filter((e) => e.style.display !== 'none' && /×/.test(e.textContent)).map((e) => e.textContent) }));
  ok('meja penuh tanpa label hitungan', l.hidden.every((n) => n > 0) && !l.labels.length, JSON.stringify(l)); ok('tanpa error', !errs.length, errs.join(' '));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
