// The effects of the menu Grafis (js/gfx.js): every switch changes the picture, going off and on again gives the same picture as at the start
// (a shader that three.js takes from its cache once lost its textures), the choice is kept after a reload, and no shader fails.
// usage: node preview/uji_grafis.js [port] [folder for screenshots]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [port = 8765, dir] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; let bad = 0;
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text().slice(0, 500)); });
  await p.route('**/*.glb', (r) => r.abort());
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 50, levels: {}, paid: {}, tables: {}, stack: [], pos: [0, 3], hero: 'Nara', seenIntro: true, layout: 11 }));
  const open = async () => { await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 90000 }); await p.waitForTimeout(3000); };
  // the game stands still and the same picture is drawn again: 96 x 208 pixels of it, and how far two of them are apart (0-255)
  const still = () => p.evaluate(() => { PJ._r ??= PJ.renderer.render; PJ.steps = -1; }); // 0 would count as 1
  const take = () => p.evaluate(() => { const G = PJ.gfx, c = PJ.camera; G.beforeRender({ x: c.position.x + 99, z: 0 }); G.beforeRender({ x: c.position.x, z: c.position.z - 14 }); PJ.renderer.render(PJ.scene, c); const k = document.createElement('canvas'); k.width = 96; k.height = 208; const g = k.getContext('2d'); g.drawImage(PJ.renderer.domElement, 0, 0, 96, 208); return [...g.getImageData(0, 0, 96, 208).data]; });
  const apart = (a, c) => a.reduce((n, v, i) => n + Math.abs(v - c[i]), 0) / a.length * 4 / 3;
  await open(); await still(); await p.waitForTimeout(500);
  const all = await take();
  for (const k of ['shadow', 'ao', 'grade', 'noise']) {
    await p.evaluate((k) => PJ.gfx.set(k, false), k); const off = await take(); if (dir) await p.screenshot({ path: `${dir}/grafis_tanpa_${k}.png` });
    await p.evaluate((k) => PJ.gfx.set(k, true), k); const again = await take();
    ok(`${k}: terlihat bedanya, dan kembali sama`, apart(all, off) > 0.3 && apart(all, again) < 0.15, `beda ${apart(all, off).toFixed(2)}, kembali ${apart(all, again).toFixed(2)}`);
  }
  await p.evaluate(() => { PJ.steps = 1; });
  await p.click('#btnMenu'); await p.click('#btnGfx'); await p.click('#gfxAll'); await p.waitForTimeout(600);
  ok('Matikan semua', await p.evaluate(() => ['shadow', 'ao', 'grade', 'noise', 'particles'].every((k) => !PJ.gfx.on[k]) && !PJ.sun.castShadow)); if (dir) await p.screenshot({ path: `${dir}/grafis_mati.png` });
  await p.click('[data-gfx="noise"]'); const v = await p.evaluate(() => JSON.stringify(PJ.gfx.on)); await open();
  ok('pilihan tersimpan setelah dimuat ulang', v === await p.evaluate(() => JSON.stringify(PJ.gfx.on)), v);
  await p.click('#btnMenu'); await p.click('#btnGfx'); await p.click('#gfxAll'); await p.waitForTimeout(600);
  ok('Nyalakan semua', await p.evaluate(() => ['shadow', 'ao', 'grade', 'noise', 'particles'].every((k) => PJ.gfx.on[k]))); if (dir) await p.screenshot({ path: `${dir}/grafis_nyala.png` });
  console.log('error', JSON.stringify(errs), bad ? bad + ' SALAH' : 'semua benar'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
