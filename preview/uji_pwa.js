// The app version (sw.js, js/pwa.js) as Netlify builds it, in a copy with a server of its own: can it be installed, does everything work without internet (a finished farm with the
// festival), and does a new version load only what changed and take over with "Perbarui", with the save kept.
// usage: node preview/uji_pwa.js [folder for pictures]   needs Playwright
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
(async () => {
  const repo = path.join(__dirname, '..'), root = fs.mkdtempSync(path.join(os.tmpdir(), 'panen-pwa-')), shots = process.argv[2]; let bad = 0, online = true, hits = [];
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  for (const f of ['index.html', 'style.css', 'manifest.webmanifest', 'sw.js', 'js', 'lib', 'assets', 'pwa']) fs.cpSync(path.join(repo, f), path.join(root, f), { recursive: true });
  const build = () => execFileSync('node', [path.join(root, 'pwa/buat_sw.js')]).toString().trim(); console.log(build());
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png' };
  const srv = http.createServer((q, r) => {
    if (!online) return q.socket.destroy();
    let p = decodeURIComponent(q.url.split('?')[0]); hits.push(p);
    if (p === '/index.html') { r.writeHead(301, { location: '/' }); return r.end(); } // like Netlify's pretty URLs
    if (p === '/') p = '/index.html'; const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const st = fs.statSync(f), tag = `"${st.size}-${st.mtimeMs}"`, h = { etag: tag, 'cache-control': 'public, max-age=0, must-revalidate', 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' };
    if (q.headers['if-none-match'] === tag) { hits.pop(); r.writeHead(304, h); return r.end(); }
    r.writeHead(200, h); fs.createReadStream(f).pipe(r);
  }); await new Promise((d) => srv.listen(0, d));
  const url = `http://localhost:${srv.address().port}/?pwa&debug`, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), errs = [], failed = []; p.on('pageerror', (e) => errs.push(e.message));
  p.on('response', (r) => r.status() >= 400 && failed.push(r.url())); p.on('requestfailed', (r) => failed.push(r.url()));
  const L = { farm: 8, field2: 18, up_rice: 8, bag: 6, shoes: 3, coop: 1, up_egg: 7, kasir: 1, kasir_spd: 4, lanes: 3, worker_field: 1, crew_field: 2, worker_coop: 1, more_hen: 150, coop_lv: 4, cow: 1, up_milk: 7, more_cow: 70, barn_lv: 4, worker_cow: 1, truck: 1, worker_truck: 1,
    mill: 1, mill_lv: 4, worker_mill: 1, creamery: 1, creamery_lv: 4, up_keju: 7, worker_creamery: 1, bakery: 1, bakery_lv: 4, up_kue: 8, worker_bakery: 1, crew_coop: 1, wup_field: 18, wup_coop: 12, wup_cow: 9, wup_mill: 6, wup_creamery: 3 };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 5e6, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 12, fest: { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true, done: true, house: 4 } }));
  const ready = () => p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  await p.goto(url); await ready();
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated', null, { timeout: 60000 });
  ok('pemasangan pertama tanpa bilah versi baru', await p.evaluate(() => !document.querySelector('#update')));
  const cdp = await c.newCDPSession(p), man = await cdp.send('Page.getAppManifest'), inst = await cdp.send('Page.getInstallabilityErrors');
  ok('bisa dipasang', !man.errors.length && !inst.installabilityErrors.filter((e) => e.errorId !== 'in-incognito').length, JSON.stringify([man.errors, inst.installabilityErrors]));
  // the menu with the install button, as Chrome on Android shows it
  await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => { window.asked = true; }; dispatchEvent(e); document.querySelector('#btnMenu').click(); });
  if (shots) await p.screenshot({ path: path.join(shots, 'pwa_menu.png') });
  await p.click('#btnInstall'); ok('tombol Pasang di HP bertanya', await p.evaluate(() => window.asked && document.querySelector('#btnInstall').hidden)); await p.click('#btnResume');

  online = false; failed.length = 0; hits = []; await p.reload(); await ready(); await p.waitForTimeout(6000);
  ok('main tanpa internet, Farm Lv9 lengkap', !failed.length && !hits.length, failed.slice(0, 5).join(' '));
  const all = await p.evaluate(async () => { const s = await (await caches.open('panen-jaya')).keys(); return s.length; }); console.log('     berkas di HP:', all);

  online = true; hits = []; failed.length = 0; fs.appendFileSync(path.join(root, 'js/main.js'), '\nwindow.VERSI = 2;\n'); build();
  await p.evaluate(() => { PJ.state.money = 7777777; }); await p.reload(); await ready();
  ok('versi lama tetap jalan selama yang baru diunduh', await p.evaluate(() => !window.VERSI));
  await p.waitForSelector('#update', { timeout: 60000 }); if (shots) await p.screenshot({ path: path.join(shots, 'pwa_baru.png') });
  ok('hanya berkas yang berubah diunduh', hits.filter((h) => h !== '/sw.js').join() === '/js/main.js', hits.join(' '));
  await Promise.all([p.waitForEvent('load'), p.click('#update .now')]); await ready();
  ok('Perbarui memakai versi baru, progres tetap', await p.evaluate(() => window.VERSI === 2 && PJ.state.money >= 7777777 && !document.querySelector('#update')));
  await p.waitForTimeout(500); ok('versi lama dihapus dari HP', (await p.evaluate(async () => (await (await caches.open('panen-jaya')).keys()).length)) === all);
  online = false; await p.reload(); await ready(); ok('versi baru juga jalan tanpa internet', await p.evaluate(() => window.VERSI === 2)); ok('tanpa error', !errs.length, errs.join(' '));
  await b.close(); srv.close(); fs.rmSync(root, { recursive: true }); console.log(bad ? 'ADA YANG SALAH' : 'semua benar'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
