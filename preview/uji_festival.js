// Festival Panen Raya from the first look at the board to the end screen, with `.glb` blocked as in the online version: nothing is taken
// before the player chooses, stages wait for the player, goods and money are counted right, the building of each stage is shown (and can be skipped) and leaves the model as it was made, prices rise 10% a stage, the gardens go and
// come, Pegawai Truk helps only when allowed, the event ends and gives everything back, a reload keeps it all.
// bantu: Pegawai Truk for the festival, rumah0-4: the same for house 1-5
// lagu: the event at its real speed with its song (gong, fireworks and tumpeng on the beat, the farm's song away and back); lagumacet: the same on a phone of ±8 frames a second;
// bisu / gagal: with the sound off / with a song that cannot be loaded
// usage: node preview/uji_festival.js <part: bangun | bantu | rumah0-rumah4 | acara | lagu | lagumacet | bisu | gagal> [port] [folder for screenshots]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [part = 'bangun', port = 8765, dir] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +process.env.DSF || 1 }), errs = []; let bad = 0;
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/not loaded|not shown|error/i.test(m.text())) errs.push(m.text()); });
  await p.route('**/*.glb', (r) => r.abort());
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', (r) => r.fulfill({ path: `${__dirname}/../lib/` + r.request().url().split('three@0.187.0/')[1].replace('build/', '').replace('examples/jsm/', 'addons/'), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } })); // a copy of the online version
  const song = /^(lagu|lagumacet|bisu|gagal)$/.test(part);
  if (part === 'gagal') await p.route('**/Festival_*.mp3', (r) => r.abort());
  if (part === 'bisu') await p.addInitScript(() => localStorage.setItem('panen-jaya-v1-mute', '1'));
  const L = { farm: 8, field2: 9, up_rice: 8, up_egg: 8, up_milk: 8, up_keju: 8, up_kue: 8, coop: 1, cow: 1, coop_lv: 4, barn_lv: 4, more_hen: 30, more_cow: 20, kasir: 1, lanes: 3, mill: 1, creamery: 1, bakery: 1, truck: 1, bag: 9, shoes: 3,
    worker_field: 1, worker_coop: 1, worker_cow: 1, worker_mill: 1, worker_creamery: 1, worker_bakery: 1, worker_truck: 1 };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 2e11, levels: L, paid: {}, tables: {}, stack: [], pos: [22, -0.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11, ...(/^rumah/.test(part) ? { fest: { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true, done: true }, house: { lv: +part[5], open: true, cash: 0, got: {}, help: false, seen: true, told: true } } : part === 'bantu' ? { fest: { on: true, stage: 0, open: true, cash: 0, got: {}, help: false, told: true, seen: true } } : part === 'acara' || song ? { fest: { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true } } : {}) }));
  const open = async () => { await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 90000 }); };
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  const shot = async (n) => { if (dir) { await p.evaluate(() => { PJ.steps = 1; PJ.renderer.render = PJ._r || PJ.renderer.render; }); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/fest_${n}.png` }); } await fast(); };
  const fast = (n = 6) => p.evaluate((n) => { PJ._r ??= PJ.renderer.render; PJ.renderer.render = () => {}; PJ.steps = n; }, n);
  const g = (f, a) => p.evaluate(f, a);
  const stand = async (x, z) => { await g(([x, z]) => { PJ.player.pos.set(x, 0, z); }, [x, z]); await p.waitForTimeout(500); };
  const areas = () => g(() => [...PJ.gardens.keys()]);
  const click2 = (id) => g((id) => document.getElementById(id).click(), id);
  const click = (act) => p.locator(`#festBody [data-act="${act}"]`).click({ timeout: 5000 });
  await open(); await fast(); await p.waitForTimeout(1500);
  const price0 = await g(() => PJ.itemValue('kue'));
  if (part === 'bangun') {
  const m0 = await g(() => PJ.state.fest), a0 = await areas();
  ok('festival belum diadakan', !m0.on && m0.stage === 0, JSON.stringify(m0));
  ok('taman masih ada', ['Saung Teratai', 'Kebun Jeruk', 'lahan_produk_baru'].every((k) => a0.includes(k)));
  await shot('papan');
  await stand(23.76, -1.35); ok('daftar terbuka', await p.isVisible('#festival')); await shot('daftar');
  await click('later'); ok('Nanti dulu menutup dan tidak mengubah apa pun', !(await p.isVisible('#festival')) && !(await g(() => PJ.state.fest.on)));
  await stand(22, 0.6); await stand(23.76, -1.35); await click('hold'); await p.waitForTimeout(1800);
  const a1 = await areas(); ok('taman L hilang, tempat festival muncul', !a1.includes('Saung Teratai') && !a1.includes('Kebun Jeruk') && !a1.includes('lahan_produk_baru') && a1.includes('festival'));
  await shot('tahap1');
  const before = await g(() => PJ.state.money); await click('pay'); const paid = await g(() => PJ.state.fest.cash); ok('Bayar sedikit', paid === 1e7, `${paid} (uang ${before})`);
  await click('payall'); ok('Bayar sisanya', await g(() => PJ.state.fest.cash) === 1.5e8);
  // the player brings the rest: too much of it, only what is missing is taken
  for (let s = 0; s < 5; s++) {
    const st = await g(() => PJ.state.fest.stage);
    if (st !== s) { ok('tahap ' + (s + 1), false, 'stage ' + st); break; }
    if (s) { ok(`tahap ${s + 1} menunggu`, !(await g(() => PJ.state.fest.open))); await stand(22, 0.6); await stand(23.76, -1.35); if (s === 1) await shot('mulai2'); await click('stage'); await click('payall'); }
    for (const item of ['beras', 'egg', 'milk', 'keju', 'kue']) for (let k = 0; k < 40 && await g((i) => PJ.festival.need(i), item); k++) {
      await g((i) => { const st = PJ.player.stack; while (st.space > 0) st.place(PJ.makeItem(i)); PJ.player.pos.set(26.7, 0, 3.4); }, item); await p.waitForTimeout(700);
      if (s === 1 && item === 'milk' && !k) await shot('taruh');
      if (!(await g((i) => PJ.festival.need(i), item))) await g(() => { const st = PJ.player.stack; while (st.count) PJ.scene.remove(st.takeTop()); });
    }
    await p.waitForFunction(() => PJ.festival.works.job?.model, null, { timeout: 20000 });
    const mid = await g(() => { const j = PJ.festival.works.job; return { baru: j.list.length, busy: PJ.festival.busy, orang: j.actors.length }; });
    if (s === 1) await click2('festSkip'); else if (dir) { await g(() => { PJ.steps = 1; PJ.renderer.render = PJ._r; }); await p.waitForFunction(() => PJ.festival.works.job?.t > 4 || !PJ.festival.works.job, null, { timeout: 60000 }); await shot('bangun' + (s + 1)); }
    await p.waitForFunction(() => !PJ.festival.works.job, null, { timeout: 60000 }); await p.waitForTimeout(1200);
    const left = await g(() => ({ busy: PJ.festival.busy, kelas: document.body.className, palu: PJ.scene.children.filter((o) => o.isGroup && o.children.length === 2 && o.children[0].geometry?.type === 'CylinderGeometry' && o.children[1].geometry?.type === 'BoxGeometry' && o.children[1].geometry.parameters.depth === 0.28).length, asli: PJ.scene.getObjectByName('stage_' + PJ.state.fest.stage + '_mesh').geometry.attributes.position.usage === 35044 }));
    ok(`tahap ${s + 1}: cutscene pembangunan${s === 1 ? ', dilewati' : ''}`, mid.busy && mid.orang === 6 && mid.baru === [162, 135, 55, 111, 86][s] && !left.busy && !left.kelas && !left.palu && left.asli, JSON.stringify([mid, left]));
    const r = await g(() => ({ stage: PJ.state.fest.stage, open: PJ.state.fest.open, drop: PJ.itemValue('kue') }));
    ok(`tahap ${s + 1} selesai, harga ×${(r.drop / price0).toFixed(3)}`, r.stage === s + 1 && !r.open && Math.abs(r.drop / price0 - 1.1 ** (s + 1)) < 1e-6);
    await stand(29.5, -1.5); await shot('selesai' + (s + 1));
  }
  }
  if (part === 'bantu' || /^rumah/.test(part)) {
  const key = part === 'bantu' ? 'fest' : 'house';
  // the helper is off: nobody brings anything
  await stand(20, 0.6); await p.waitForTimeout(6000);
  ok('bantuan mati: tidak ada barang diantar', await g((k) => Object.keys(PJ.state[k].got).length, key) === 0);
  await stand(23.76, -1.35); await click('help'); await stand(20, 0.6);
  // up to 10 minutes of the game, looking all the time whether they walk through something on the way
  await fast(12);
  const { got, hit } = await g((key) => new Promise((done) => {
    const h = {}, t0 = performance.now(), sum = () => Object.values(PJ.state[key].got).reduce((a, v) => a + v, 0);
    const f = () => {
      for (const w of PJ.workers) if (w.kind === 'truck' && !w.fly) for (const q of PJ.colliders) if (w.pos.x > q.x0 && w.pos.x < q.x1 && w.pos.z > q.z0 && w.pos.z < q.z1) h[[q.x0, q.z0].map(Math.round)] = 1;
      if (sum() < 24 && performance.now() - t0 < 40000) requestAnimationFrame(f); else done({ got: sum(), hit: Object.keys(h) });
    };
    f();
  }), key);
  ok('bantuan nyala: Pegawai Truk mengantar', got > 0, `${got} barang, truk ${await g(() => PJ.truck?.phase)}`);
  ok('Pegawai Truk tidak menembus apa pun', !hit.length, hit.join(' '));
  }
  if (part === 'acara') {
  await g(() => { const st = PJ.player.stack; while (st.count) PJ.scene.remove(st.takeTop()); });
  const col0 = await g(() => PJ.colliders.length);
  await stand(22, 0.6); await stand(23.76, -1.35); await shot('siap'); await click('event');
  await fast(3);
  const till = async (t) => { await p.waitForFunction((t) => !PJ.festival.event || PJ.festival.event.t >= t, t, { timeout: 60000, polling: 30 }); };
  for (const [t, n] of [[6, 'senja'], [10.4, 'gong1'], [15, 'gong2'], [18.4, 'gong3'], [21, 'tirai'], [22.3, 'kembang'], [30, 'tema'], [38.4, 'tumpeng'], [43.5, 'puncak'], [57.7, 'terakhir']]) { await till(t); if (dir) await shot('acara_' + n); await fast(3); }
  await till(59.4); await p.waitForTimeout(300); ok('layar tamat', await p.isVisible('#festEnd'), (await p.innerText('#festStats')).replace(/\n+/g, ' ')); await shot('tamat');
  await p.click('#festEndOk'); await p.waitForFunction(() => !PJ.festival.event, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const e = await g(() => ({ y: PJ.player.person.root.position.y, col: PJ.colliders.length, bg: PJ.scene.background.getHexString(), done: PJ.state.fest.done, night: document.body.classList.contains('festnight') }));
  ok('kembali siang, pemain bebas', !e.night && e.done && e.col === col0 && e.bg === '9ad8ff' && Math.abs(e.y) < 0.01, JSON.stringify(e));
  await stand(22, 0.6); await stand(23.76, -1.35); ok('Festival Lagi (dari Papan Rumah)', /Festival Lagi/.test(await p.innerText('#festBody'))); await click('event'); await p.waitForTimeout(600);
  await g(() => document.getElementById('festSkip').click()); await p.waitForTimeout(500); ok('Lewati langsung ke tamat', await p.isVisible('#festEnd')); await p.click('#festEndOk'); await p.waitForFunction(() => !PJ.festival.event, null, { timeout: 30000 });
  await g(() => PJ.save?.()); await p.waitForTimeout(4500);
  const v = await g(() => JSON.stringify([PJ.state.fest.stage, PJ.state.fest.done, PJ.itemValue('kue')]));
  await open(); await fast(1); await p.waitForTimeout(2000);
  ok('sama setelah dimuat ulang', v === await g(() => JSON.stringify([PJ.state.fest.stage, PJ.state.fest.done, PJ.itemValue('kue')])), v);
  await shot('ulang');
  }
  if (song) {
  await p.mouse.click(195, 300); await fast(1); await stand(22, 0.6); await stand(23.76, -1.35); await p.waitForTimeout(3000);
  if (part !== 'bisu') ok('lagu farm berbunyi', await g(() => PJ.music?.gain.gain.value > 0.15));
  // every gong, rocket and tumpeng on the clock of the song that is heard (or of the event, without a song)
  await g((slow) => {
    const L = (window.LOG = { gong: [], fire: [], food: [], drift: [], farm: 1, fest: 0 }), at = () => (PJ.fest ? PJ.actx.currentTime - PJ.fest.at : PJ.festival.event?.t);
    if (PJ.actx) {
      const o = PJ.actx.createOscillator.bind(PJ.actx), b = PJ.actx.createBufferSource.bind(PJ.actx); let n = 0;
      PJ.actx.createOscillator = () => { const e = PJ.festival.event; if (e && e.struck > n) { n = e.struck; L.gong.push(at()); } const osc = o(), t = at(); queueMicrotask(() => { if (e && osc.frequency.value === 988) L.food.push(t); }); return osc; }; // 988 Hz: only in the chime of the tumpeng
      PJ.actx.createBufferSource = () => { if (PJ.festival.event && !PJ.festival.event.ended) L.fire.push(at()); return b(); };
    }
    const f = () => {
      const e = PJ.festival.event;
      if (e && !e.ended) { if (PJ.fest) { L.drift.push(e.t - at()); L.fest = Math.max(L.fest, PJ.fest.gain.gain.value); } if (e.t > 5) L.farm = Math.min(L.farm, PJ.music?.gain.gain.value ?? 0); }
      if (slow) { const t = performance.now(); while (performance.now() - t < 120); }
      requestAnimationFrame(f);
    };
    f();
  }, part === 'lagumacet');
  const t0 = Date.now(); await click('event');
  await p.waitForFunction(() => PJ.festival.event?.ended, null, { timeout: 150000, polling: 100 }); const sec = (Date.now() - t0) / 1000;
  const L = await g(() => window.LOG), T = await g(() => PJ.festival.T), late = part === 'lagumacet' ? 0.3 : 0.06;
  const beat = (t) => { const q = (t - 0.04) / 0.25; return Math.abs(q - Math.round(q)) * 0.25; }, mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], r2 = (a) => a.map((v) => v.toFixed(2)).join(' ');
  if (part !== 'bisu') {
    ok('gong pada waktunya', L.gong.length === 3 && L.gong.every((t, i) => Math.abs(t - T.gong[i]) < late), r2(L.gong));
    ok('tumpeng pada waktunya', L.food.length === 1 && Math.abs(L.food[0] - T.feast) < late, r2(L.food));
    ok('kembang api pertama dan terakhir', Math.abs(L.fire[0] - T.fire) < late && Math.abs(L.fire.at(-1) - T.last) < late, `${L.fire.length} kali, ${r2([L.fire[0], L.fire.at(-1)])}`);
    ok('tidak ada kembang api saat tumpeng', !L.fire.some((t) => t > T.feast && t < T.finale - 0.05));
    if (part !== 'lagumacet') ok('kembang api pada ketukan', mid(L.fire.map(beat)) < 0.04, `selisih tengah ${(mid(L.fire.map(beat)) * 1000).toFixed(0)} ms, terbesar ${(Math.max(...L.fire.map(beat)) * 1000).toFixed(0)} ms`);
  }
  if (/^lagu/.test(part)) {
    const d = L.drift.map(Math.abs).slice(5); ok('acara mengikuti lagu', mid(d) < (part === 'lagu' ? 0.04 : 0.2), `selisih tengah ${(mid(d) * 1000).toFixed(0)} ms, terbesar ${(Math.max(...d) * 1000).toFixed(0)} ms, ${L.drift.length} gambar`);
    ok('lagu festival berbunyi, lagu farm diam', L.fest > 0.29 && L.farm < 0.01, `${L.fest.toFixed(2)} ${L.farm.toFixed(3)}`);
  }
  if (part === 'gagal') ok('lagu farm tetap berbunyi', L.farm > 0.15, L.farm);
  if (part === 'bisu') ok('tanpa suara', await g(() => !PJ.music && !PJ.fest));
  if (part !== 'lagumacet') ok('lama acara', Math.abs(sec - T.end) < 5, sec.toFixed(1) + ' detik');
  await p.waitForTimeout(5000);
  if (part !== 'bisu') ok('lagu farm kembali', await g(() => PJ.music?.gain.gain.value > 0.15 && !PJ.fest && !PJ.FEST.buffer));
  }
  console.log('error', JSON.stringify(errs), bad ? bad + ' SALAH' : 'semua benar'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
