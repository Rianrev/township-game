// The game played the way a person plays it, not an ideal farm (owner, 27 Dec 2026: "lakukan real tes bukan tes dengan kondisi ideal").
//   node preview/uji_nyata.js beli                  a phone with touch, drawn on screen: walk to the Papan Upgrade with the finger, buy Pengantar Susu in the
//                                                   Keju tab, see it work, close the page and open it again (screenshots in the folder $OUT)
//   node preview/uji_nyata.js acak <seed> [minutes] [without]   a careless player: starts from a lopsided Farm Lv6 farm, walks about, picks things up and
//                                                   drops them anywhere, buys something random now and then, the phone stutters. The Pengantar Susu is bought at the first chance, `without` = never
// Needs `python3 -m http.server 8765` in the repo root and Playwright. PORT for another version, FARM=kue: Farm Lv7.
const { chromium } = require('playwright'), fs = require('fs');
const BASE = JSON.parse(fs.readFileSync(__dirname + '/uji_rak.js', 'utf8').match(/^const BASE = (.*);$/m)[1]);
const [mode, seed = '1', mins = '8', without] = process.argv.slice(2), URL = `http://localhost:${process.env.PORT || 8765}/index.html?debug`;
const save = (L, more) => JSON.stringify({ money: 0, levels: L, paid: {}, tables: {}, stack: [], pos: [-1, 2.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 12, ...more });
const ready = (p) => p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 90000 });
let bad = 0; const ok = (c, t, x = '') => { console.log(c ? 'ok   ' : 'SALAH', t, x === '' ? '' : JSON.stringify(x)); if (!c) bad++; };
const launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function beli() {
  const b = await launch(), errs = [], out = process.env.OUT || '/tmp';
  const ctx = await b.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  // left in a mess: things on the shelves and in the bag, half paid upgrades
  const L = { ...BASE.creamery5, wup_cow: 2, wup_coop: 3, wup_creamery: 1 };
  await p.goto(URL.replace('index.html?debug', 'manifest.webmanifest'));
  await p.evaluate((s) => localStorage.setItem('panen-jaya-v1', s), save(L, { money: 1.9e5, tables: { egg: 3, milk: 0, rice: 11 }, stack: ['milk', 'milk', 'egg'], paid: { creamery_lv: 3e5 } }));
  await p.goto(URL); await ready(p);
  const cdp = await ctx.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  // walk with the finger: down in the middle, pulled towards the place, let go when there
  const walk = async (x, z, r = 0.45) => {
    await touch('touchStart', 206, 560);
    for (const t0 = Date.now(); Date.now() - t0 < 20000;) {
      const q = await p.evaluate(() => [PJ.player.pos.x, PJ.player.pos.z]), dx = x - q[0], dz = z - q[1], d = Math.hypot(dx, dz);
      if (d < r) break;
      await touch('touchMove', 206 + 60 * dx / d, 560 + 60 * dz / d); await p.waitForTimeout(60);
    }
    await touch('touchEnd');
    return p.evaluate(([x, z]) => Math.hypot(PJ.player.pos.x - x, PJ.player.pos.z - z), [x, z]);
  };
  await walk(-6.2, 2.4); let far = await walk(-7.75, 0.1); if (far > 0.6) far = await walk(-7.75, 0.1, 0.3); // (few frames a second here: the first try may walk past it)
  ok(await p.evaluate(() => PJ.upg.pad.contains(PJ.player.pos)), 'berjalan dengan jari sampai ke petak Papan Upgrade', +far.toFixed(2));
  await p.waitForFunction(() => PJ.upg.open, null, { timeout: 40000 }).catch(() => {});
  ok(await p.evaluate(() => PJ.upg.open), 'papan terbuka sendiri');
  await p.tap('#upgradeTabs button[data-t="keju"]'); await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/nyata_papan.png` });
  const row = await p.evaluate(() => { const r = PJ.upg.rows.get('crew_cow'); return r && { text: r.el.innerText, h: Math.round(r.el.querySelector('button')?.getBoundingClientRect().height || r.el.getBoundingClientRect().height) }; });
  ok(row && /Pengantar Susu/.test(row.text) && /Pabrik Keju/.test(row.text), 'Pengantar Susu ada di tab Keju', row);
  const at = await p.evaluateHandle(() => PJ.upg.rows.get('crew_cow').el.querySelector('button') || PJ.upg.rows.get('crew_cow').el);
  const m0 = await p.evaluate(() => PJ.state.money); await at.asElement().tap(); await p.waitForTimeout(600);
  const s = await p.evaluate(() => ({ lv: PJ.state.levels.crew_cow, money: PJ.state.money, n: PJ.workers.filter((w) => w.kind === 'cow').length, still: PJ.listed(PJ.DEFS.find((d) => d.id === 'crew_cow')) }));
  ok(s.lv === 1 && s.n === 2 && !s.still && s.money < m0 - 1e5, 'sekali ketuk membeli satu, lalu hilang dari papan', s);
  await p.tap('#upgradeClose');
  // a while on the farm with everything drawn; the player stands in the way, at the milk crate
  await walk(-5, 3.2); await walk(8, 5.6);
  const seen = await p.evaluate((S) => new Promise((done) => {
    const draw = PJ.renderer.render.bind(PJ.renderer); let fr = 0; PJ.renderer.render = (...a) => { if (fr++ % 8 === 0) draw(...a); }; // drawing takes this machine 0.2 s
    PJ.steps = 8; let t = 0, last = 0; const to = { olah: 0, meja: 0 }, h = []; const was = new Map();
    const f = (now) => {
      if (last) t += Math.min(0.05, (now - last) / 1000) * 8; last = now;
      for (const w of PJ.workers) if (w.kind === 'cow') { const k = w.state + w.toPlant; if (was.get(w) !== k && w.state === 'deliver') to[w.toPlant ? 'olah' : 'meja']++; was.set(w, k); }
      h.push(PJ.creamery.hopper.count);
      t < S ? requestAnimationFrame(f) : (PJ.steps = 1, PJ.renderer.render = draw, done({ detik: Math.round(t), ...to, susuDiPabrikMaks: Math.max(...h), frame: h.length }));
    }; requestAnimationFrame(f);
  }), 40);
  ok(seen.olah >= 2 && seen.meja >= 1, 'satu mengantar ke pabrik, satu ke meja', seen);
  await p.screenshot({ path: `${out}/nyata_main.png` });
  // closed and opened again
  await p.waitForTimeout(500); const m1 = await p.evaluate(() => { dispatchEvent(new Event('pagehide')); document.dispatchEvent(new Event('visibilitychange')); return PJ.state.money; });
  await p.waitForTimeout(5500); await p.reload(); await ready(p);
  const r = await p.evaluate(() => ({ lv: PJ.state.levels.crew_cow, n: PJ.workers.filter((w) => w.kind === 'cow').length, money: PJ.state.money }));
  ok(r.lv === 1 && r.n === 2 && r.money >= m1 * 0.9, 'ditutup lalu dibuka lagi: pegawai dan uang masih ada', r);
  ok(!errs.length, 'tanpa error', errs); await b.close();
}

async function acak() {
  const b = await launch(), errs = [], p = await b.newPage({ viewport: { width: 160, height: 160 } }); p.on('pageerror', (e) => { errs.push(e.message); console.log('SALAH', e.stack.slice(0, 400)); process.exit(1); });
  const L = process.env.FARM === 'kue' ? { ...BASE.bakery5, crew_coop: 0, wup_cow: 3, wup_coop: 3, wup_creamery: 1, wup_bakery: 0, bakery_lv: 0, bakery_spd: 0 } // Farm Lv7, the bakery just opened
    : { ...BASE.creamery5, wup_cow: 2, wup_coop: 3, wup_creamery: 1, wup_mill: 1, creamery_lv: 0, creamery_spd: 1 };
  await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), save(L, { money: process.env.FARM ? 2e6 : 2e5, tables: { egg: 3, rice: 11 }, stack: ['milk', 'egg'] }));
  await p.goto(URL); await ready(p);
  const r = await p.evaluate(([seed, T, without]) => new Promise((done) => {
    let q = seed * 7919 + 1; const rnd = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646, pick = (a) => a[Math.floor(rnd() * a.length)];
    PJ.renderer.render = () => {}; const R = {}, bought = [], key = (c, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c }));
    let t = 0, last = 0, n = 0, goal = null, wait = 0, buyT = 20, cash = 0, stuck = 0, prev = null; const paid = new Set();
    const watch = () => { for (const k of ['beras', 'egg', 'milk', 'keju', 'kue']) { const s = Object.values(PJ.stalls).find((s) => s.item === k); if (!s || R[k]?.s === s) continue; const o = R[k] = { s, sold: 0, empty: 0, n: 0, t0: t, dry: 0, dryMax: 0 }, tt = s.table.takeTop.bind(s.table); s.table.takeTop = () => { o.sold++; return tt(); }; } };
    // where the milk goes: per minute out of the crate, into the vat, and what a trip of the cow workers holds
    const M = { peti: 0, wadah: 0, palet: 0, trips: { olah: [0, 0], meja: [0, 0] }, nunggu: 0 }, st = new Map(); let vat0 = PJ.creamery.hopper.got || 0;
    const flow = () => { const c = PJ.barns.milk.stack, h = PJ.creamery.hopper, l = PJ.creamery.stack; M.peti += c.count / c.cap; M.wadah += h.count / h.cap; M.palet += l.count / l.cap;
      for (const w of PJ.workers) if (w.kind === 'cow') { if (st.get(w) !== w.state && w.state === 'deliver') { const o = M.trips[w.toPlant ? 'olah' : 'meja']; o[0]++; o[1] += w.stack.count + w.stack.incoming; } st.set(w, w.state); } };
    const places = () => [...Object.values(PJ.stalls).map((s) => s.sellPad), PJ.mill, PJ.creamery, PJ.bakery].filter(Boolean).flatMap((m) => (m.dropPad ? [m.dropPad, m.takeSpot] : [m])).concat([{ x: 3.4, z: 3.2 }, { x: 12, z: 3 }, { x: -5, z: 6 }]).map((o) => ({ x: o.x ?? o.group?.position.x, z: o.z ?? o.group?.position.z })).filter((o) => Number.isFinite(o.x + o.z));
    const f = (now) => {
      PJ.steps = 6 + Math.floor(rnd() * 10); // uneven frames, as on a phone that stutters
      const dt = last ? Math.min(0.05, (now - last) / 1000) * PJ.steps : 0; last = now; t += dt; n++; watch(); flow();
      // walks somewhere, stands there a while (or not), forgets to do anything for up to half a minute
      const P = PJ.player.pos;
      if (wait > 0) wait -= dt; else { if (!goal) { goal = pick(places()); stuck = 0; }
        const dx = goal.x - P.x, dz = goal.z - P.z, near = Math.hypot(dx, dz) < 0.6; stuck += dt;
        for (const [c, on] of [['ArrowRight', dx > 0.3], ['ArrowLeft', dx < -0.3], ['ArrowDown', dz > 0.3], ['ArrowUp', dz < -0.3]]) key(c, on && !near);
        if (near || stuck > 12) { for (const c of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) key(c, false); goal = null; wait = rnd() < 0.15 ? 30 * rnd() : 3 * rnd(); } }
      if ((buyT -= dt) <= 0) { buyT = 10 + 30 * rnd(); PJ.upg.mult = 1; const can = PJ.DEFS.filter((d) => PJ.listed(d) && d.id !== 'farm' && !(without && /^crew_co(w|op)$/.test(d.id)) && PJ.offerOf(d, 1).n && PJ.offerOf(d, 1).cost <= PJ.state.money); const d = can.find((d) => /^crew_co(w|op)$/.test(d.id)) || pick(can); if (d) { PJ.upg.tab = 'all'; PJ.drawUpgrades(true); PJ.buyUpgrade(d, true); bought.push(d.id); } }
      for (const c of PJ.customers) if (c.state === 'leave' && !paid.has(c)) { paid.add(c); cash += c.value; }
      for (const o of Object.values(R)) { o.n++; if (!o.s.table.count) { o.empty++; o.dry += dt; o.dryMax = Math.max(o.dryMax, o.dry); } else o.dry = 0; }
      if (t < T) return requestAnimationFrame(f);
      const out = { menit: +(t / 60).toFixed(1), pembeli: paid.size, uangPerDtk: Math.round(cash / t), beli: bought.length, pengantar: bought.filter((k) => /^crew_co(w|op)$/.test(k)).length };
      for (const [k, o] of Object.entries(R)) out[k] = { lakuPerMenit: Math.round(o.sold / (t - o.t0) * 60), kosong: Math.round(o.empty / o.n * 100) + '%', kosongTerlama: Math.round(o.dryMax) + ' dtk' };
      out.susu = { peti: Math.round(M.peti / n * 100) + '%', wadah: Math.round(M.wadah / n * 100) + '%', paletKeju: Math.round(M.palet / n * 100) + '%', ...Object.fromEntries(Object.entries(M.trips).map(([k, [a, c]]) => [k, `${(a / t * 60).toFixed(1)} jalan/menit, ${(c / (a || 1)).toFixed(1)} susu`])) };
      out.susuPegawai = 1 + PJ.state.levels.wup_cow; done(out);
    }; requestAnimationFrame(f);
  }), [+seed, +mins * 60, !!without]);
  console.log(`seed ${seed}${without ? ' tanpa pengantar' : ''}`, JSON.stringify(r)); ok(!errs.length, 'tanpa error', errs); await b.close();
}
(mode === 'beli' ? beli() : acak()).then(() => { console.log(bad ? 'SALAH' : 'semua benar'); }).catch((e) => { console.log('SALAH', String(e).slice(0, 500)); process.exit(1); });
