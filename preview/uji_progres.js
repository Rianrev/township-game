// Salin / Tempel Progres (js/progres.js): the code of one game goes into another one on another address, and wrong codes change nothing.
// usage: node preview/uji_progres.js [port] [folder for screenshots]; needs `python3 -m http.server 8765` in the repo root
const { chromium } = require('playwright');
(async () => {
  const [port = 8765, out] = process.argv.slice(2), errs = [], ok = (n, v) => { console.log(v ? 'ok   ' : 'SALAH', n); if (!v) errs.push(n); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const SAVE = { money: 1.26e8, levels: { farm: 7, field2: 40, coop: 1, cow: 1, more_hen: 60, more_cow: 25, mill: 1, creamery: 1, cow2: 1, more_cow2: 40, barn2_lv: 3 }, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11 };
  const start = async (host, save) => { const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => { if (s && !localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, save && JSON.stringify(save)); await p.goto(`http://${host}:${port}/index.html?debug`); await ready(p); return p; };
  const ready = async (p) => { await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 }); await p.evaluate(() => { PJ.renderer.render = () => {}; }); };
  const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
  const levels = (p) => p.evaluate(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage.getItem('panen-jaya-v1')); return { m: s.money, l: s.levels }; });
  const click = (p, id) => p.evaluate((i) => document.getElementById(i).click(), id), msg = (p) => p.evaluate(() => document.getElementById('progresMsg').textContent);
  const [A, B] = await Promise.all([start('localhost', SAVE), start('127.0.0.1', { money: 5, levels: {}, seenIntro: true, hero: 'Raka', layout: 11 })]);
  await click(A, 'btnMenu'); await shot(A, 'menu'); await click(A, 'btnCopy'); await shot(A, 'salin');
  const code = await A.inputValue('#progresCode'); ok(`kode ${code.length} huruf`, code.startsWith('PJ1.')); await click(A, 'progresGo'); await A.waitForTimeout(300); ok('ada kabar sesudah Salin: ' + await msg(A), /salin/i.test(await msg(A)));
  await click(B, 'btnMenu'); await click(B, 'btnPaste');
  for (const [n, t] of [['kosong', ''], ['terpotong', code.slice(0, -5)], ['bukan kode', 'halo'], ['uang bukan angka', 'x']]) {
    const v = n === 'uang bukan angka' ? await B.evaluate(async () => (await import('./js/progres.js')).pack({ money: '<b>1', levels: {} })) : t;
    await B.fill('#progresCode', v); await click(B, 'progresGo'); await click(B, 'progresGo'); ok(`${n} ditolak: ${await msg(B)}`, (await levels(B)).l.farm === undefined);
  }
  await B.fill('#progresCode', `ini kodenya:\n ${code.slice(0, 90)}\n${code.slice(90)}`); await click(B, 'progresGo'); await shot(B, 'tempel'); ok('ditanya dulu: ' + await msg(B), (await levels(B)).l.farm === undefined);
  await Promise.all([B.waitForNavigation(), click(B, 'progresGo')]); await ready(B); const r = await levels(B);
const a = await levels(A); // the game itself may have changed an old save while loading it, so not with SAVE
  ok(`uang ikut: ${Math.round(a.m)} dan ${Math.round(r.m)}`, Math.abs(r.m / a.m - 1) < 0.1); ok('level sama', JSON.stringify(Object.entries(r.l).sort()) === JSON.stringify(Object.entries(a.l).sort()) && r.l.more_cow2 === 40);
  console.log('error', errs, errs.length ? 'ADA YANG SALAH' : 'semua benar'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
