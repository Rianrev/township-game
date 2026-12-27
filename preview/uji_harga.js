// Prices of the festival and of Rumah Petani in the real game: with the upgrades the player has at that moment (levels.json from
// `LEVELS=levels.json node preview/sim_festival.js ...`), how much money comes in and how long the goods of a stage take to collect.
// usage: node preview/uji_harga.js <levels.json> <moment 0-10> <uang | bantu | pemain | sendiri> [game seconds] [goods as JSON]
//   moment 0-4: festival stage 1-5 is being built, 5-9: house 1-5, 10: after house 5
//   uang: income only. Goods: bantu = only Pegawai Truk, pemain = the player carries too (a bot that walks), sendiri = the player alone
// needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [file, m, mode = 'uang', secs = 900, goods] = process.argv.slice(2), i = +m, L = JSON.parse(require('fs').readFileSync(file))[i][2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const fest = i < 5 ? { on: true, stage: i, open: mode !== 'uang', cash: 0, got: {}, help: mode === 'bantu' || mode === 'pemain', told: true, seen: true } : { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true, done: true };
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [20, 0.6], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11, fest, ...(i > 4 ? { house: { lv: i - 5, seen: true, told: true, open: i < 10 && mode !== 'uang', cash: 0, got: {}, help: mode === 'bantu' || mode === 'pemain' } } : {}) }));
  await p.goto('http://localhost:8765/index.html?debug');
  await p.waitForFunction(() => window.PJ?.truck && document.querySelector('#loading.gone'), null, { timeout: 90000 });
  const r = await p.evaluate(([S, mode, goods]) => new Promise(async (done) => {
    const H = PJ.state.fest.done, book = () => (H ? PJ.state.house : PJ.state.fest);
    if (goods) Object.assign(H ? (await import('/js/house.js')).HOUSE_LEVELS[PJ.state.house.lv].goods : (await import('/js/festival.js')).FEST_STAGES[PJ.state.fest.stage].goods, goods);
    PJ.renderer.render = () => {}; PJ.steps = 60;
    const F = PJ.festival, own = F.update, bot = mode === 'pemain' || mode === 'sendiri', WARM = mode === 'uang' ? 120 : 60, items = ['beras', 'egg', 'milk', 'keju', 'kue'], full = {}, P = PJ.player;
    let t = 0, start = null, target = null, at = 'idle', item = null, wait = 0, trips = 0;
    const dump = () => { while (P.stack.count) PJ.scene.remove(P.stack.takeTop()); };
    // the bot: to the crate with the most of what is missing, take it, to TARUH; 6.6 m/s on ways 15% longer than a straight line
    const walk = (dt) => {
      if (at === 'idle') {
        let most = 0; for (const k of items) { const n = Math.min(F.need(k), PJ.TRUCK_GOODS[k].src().count); if (n > most) { most = n; item = k; } }
        if (most < 1) return; const s = PJ.TRUCK_GOODS[item].spot(); target = { x: s.x, z: s.z }; at = 'fetch'; wait = 0;
      }
      const dx = target.x - P.pos.x, dz = target.z - P.pos.z, d = Math.hypot(dx, dz), v = 6.6 / 1.15 * dt;
      if (d > 0.1 && !wait) { const k = Math.min(1, v / d); P.pos.x += dx * k; P.pos.z += dz * k; if (k < 1) return; }
      wait += dt;
      const have = P.stack.items.filter((o) => o.userData.type === item).length;
      if (at === 'fetch' && wait > 1 && (have >= F.need(item) || P.stack.space <= 0 || !PJ.TRUCK_GOODS[item].src().count || wait > 8)) { target = have ? { x: F.dropPad.x, z: F.dropPad.z } : null; at = have ? 'bring' : 'idle'; wait = 0; }
      else if (at === 'bring' && wait > 0.6 && (!F.need(item) || !have)) { trips++; dump(); at = 'idle'; wait = 0; }
    };
    F.update = (dt) => {
      t += dt; own(dt); if (t > 1 && F.open) document.getElementById('festClose').click();
      if (t < WARM) { if (F.need('egg') && mode !== 'uang') book().got = {}; return; }
      start ??= PJ.state.money; if (bot) walk(dt);
      for (const k of items) if (!F.need(k)) full[k] ??= Math.round(t - WARM);
    };
    const f = () => {
      const goodsDone = mode !== 'uang' && items.every((k) => k in full);
      if (t < S + WARM && !goodsDone) return requestAnimationFrame(f);
      done({ detik: Math.round(t - WARM), penghasilan: Math.round((PJ.state.money - start) / (t - WARM)), ...(mode === 'uang' ? {} : { lengkap: goodsDone, detikPerBarang: full, dapat: book().got, perjalanan: trips }) });
    };
    f();
  }), [+secs, mode, goods ? JSON.parse(goods) : null]);
  console.log(i, mode, JSON.stringify(r), errs.length ? errs : ''); await b.close();
})();
