// A save from before prices went down (27 Dec 2026), with more paid into a building's pad and into upgrades than they cost now: the money comes back, the building can
// still be bought by standing on its pad, less than the new price stays paid, and a reload changes nothing.
// usage: node preview/uji_simpanan_harga.js [port]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } }), errs = []; let bad = 0;
  p.on('pageerror', (e) => errs.push(e.message)); const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 1000, levels: { farm: 4, field2: 9, up_rice: 5, coop: 1, more_hen: 3, up_egg: 4, kasir: 1, worker_field: 1, worker_coop: 1, cow: 1, more_cow: 2, worker_cow: 1 }, paid: { mill: 12000, farm: 45000, coop_lv: 100, wup_coop: 100 }, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 }));
  const open = async () => { await p.goto(`http://localhost:${process.argv[2] || 8765}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 }); };
  await open(); await p.evaluate(() => { PJ.renderer.render = () => {}; PJ.steps = 4; });
  const s = await p.evaluate(() => ({ money: PJ.state.money, paid: PJ.state.paid }));
  ok('cicilan yang berlebih kembali', s.money >= 58000 && s.money < 59500 && !s.paid.mill && !s.paid.farm, JSON.stringify(s)); ok('cicilan yang masih kurang tetap', s.paid.coop_lv === 100 && s.paid.wup_coop === 100);
  await p.evaluate(() => { const q = PJ.buyPads.get('mill'); PJ.player.pos.set(q.x, 0, q.z); }); await p.waitForFunction(() => PJ.state.levels.mill === 1, null, { timeout: 30000 }).catch(() => {});
  ok('Penggilingan bisa dibeli', await p.evaluate(() => PJ.state.levels.mill === 1)); await p.waitForTimeout(4500);
  await open(); ok('sama setelah dimuat ulang', await p.evaluate(() => PJ.state.levels.mill === 1 && !PJ.state.paid.farm && PJ.state.money > 49000)); ok('tanpa error', !errs.length, errs.join(' '));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
