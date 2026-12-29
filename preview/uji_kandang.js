// The barns of the factories (cow2, coop2) in a running game: bought, upgraded and moved with the farm, saved and loaded again.
// Per moment: is there exactly one building of each, is its collider the only one, does it stand where PLACES says, and are the level of the old barn
// and the number of the old animals left alone? diLuar = animals walking about, diLuarPagar = of those outside the fence (must be 0).
// Starts at Farm Lv5, where the old pens are still big (SMALL). Then the stock of the crates before and after a reload.
// usage: node preview/uji_kandang.js [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const port = process.argv[2] || 8765;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const L = { farm: 4, field2: 18, up_rice: 5, coop: 1, up_egg: 5, kasir: 1, lanes: 3, worker_field: 1, worker_coop: 1, more_hen: 40, coop_lv: 2, cow: 1, up_milk: 5, more_cow: 20, barn_lv: 2, worker_cow: 1, truck: 1, mill: 1, worker_mill: 1 };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 1e13, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  const open = async () => { await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 60000 }); await p.evaluate(() => { PJ.renderer.render = () => {}; PJ.steps = 8; }); };
  const look = (t) => p.evaluate((t) => {
    const o = {};
    for (const [k, q] of Object.entries(PJ.barns)) {
      const c = q.collider, same = PJ.colliders.filter((x) => x === c).length;
      o[k] = { kotak: [c.x0, c.z0, c.x1, c.z1].map((v) => +v.toFixed(1)), penghalang: same, peti: q.stack.count, diLuar: q.animals.length, diLuarPagar: q.animals.filter((a) => Math.abs(a.pos.x) > q.penSize.w / 2 || a.pos.z > 0 || a.pos.z < -q.penSize.d).length, adaDiPeta: (() => { let g = q.group; while (g && g !== PJ.scene) g = g.parent; return !!g; })() };
    }
    const v = (id) => PJ.state.levels[id] || 0;
    return t.padEnd(16) + JSON.stringify({ lama: [v('more_hen'), v('coop_lv'), v('more_cow'), v('barn_lv')], baru: [v('more_hen2'), v('coop2_lv'), v('more_cow2'), v('barn2_lv')], ada: Object.keys(PJ.barns).join(' '), penghalang: PJ.colliders.length, objek: (() => { let n = 0; PJ.scene.traverse(() => n++); return n; })(), ...o });
  }, t);
  const show = async (t) => console.log(await look(t));
  // a building is paid on its board on the ground, everything else on the Papan Upgrade
  const buy = async (id, wait = 1500) => {
    const r = await p.evaluate((id) => {
      const d = PJ.DEFS.find((x) => x.id === id), m = PJ.state.levels[id] || 0;
      if (PJ.buyPads.has(id)) { PJ.completeUnlock(d); return ''; }
      if (!PJ.listed(d)) return 'tidak ada di papan';
      PJ.openUpgrades(); PJ.upg.mult = 1; PJ.drawUpgrades(true); PJ.buyUpgrade(d, true); PJ.closeUpgrades();
      return (PJ.state.levels[id] || 0) === m + 1 ? '' : 'tidak terbeli';
    }, id);
    await p.waitForTimeout(wait); if (r) console.log('  ' + id + ': ' + r);
  };
  await open(); console.log('cow2 sebelum pabrik:', await p.evaluate(() => PJ.buyPads.has('cow2')));
  await show('Lv5'); await buy('farm', 5000); await show('Lv6');
  await buy('creamery'); await buy('cow2', 3000); await show('Lv6 beli sapi');
  await buy('more_cow2'); await buy('barn2_lv', 2500); await buy('barn2_lv', 2500); await show('Lv6 tingkat 3');
  await buy('farm', 4000); await buy('bakery'); await buy('coop2', 3000); await buy('more_hen2'); await buy('coop2_lv', 2500); await show('Lv7 beli ayam');
  await buy('farm', 5000); await show('Lv8'); await buy('farm', 5000); await show('Lv9');
  const before = await p.evaluate(() => { PJ.steps = 0; dispatchEvent(new Event('pagehide')); document.dispatchEvent(new Event('visibilitychange')); const s = JSON.parse(localStorage.getItem('panen-jaya-v1')); return [s.tray2, s.crate2]; });
  await open(); await show('muat ulang'); console.log('tersimpan [telur, susu]:', before);
  console.log('error:', errs.length ? errs : 'tidak ada'); await b.close();
})();
