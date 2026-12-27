// Rumah Petani from the end of the festival to Rumah Mewah, with `.glb` blocked as in the online version: the board becomes the Papan
// Rumah, the stage stays until the player builds, money and prices are right, the gardens come back, nobody can get stuck in a yard,
// the door opens, a reload keeps it all. House 1 is built from the first bag to the last, of the others only the last bag of each good is carried.
// usage: node preview/uji_rumah.js [port] [folder for screenshots]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [port = 8765, dir] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +process.env.DSF || 1 }), errs = []; let bad = 0;
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/not loaded|not shown|not drawn|error/i.test(m.text()) && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  await p.route('**/*.glb', (r) => r.abort());
  const L = { farm: 8, field2: 9, up_rice: 8, up_egg: 8, up_milk: 8, up_keju: 8, up_kue: 8, coop: 1, cow: 1, coop_lv: 4, barn_lv: 4, more_hen: 30, more_cow: 20, kasir: 1, lanes: 3, mill: 1, creamery: 1, bakery: 1, truck: 1, bag: 9, shoes: 3,
    worker_field: 1, worker_coop: 1, worker_cow: 1, worker_mill: 1, worker_creamery: 1, worker_bakery: 1, worker_truck: 1 };
  await p.addInitScript((s) => { if (!localStorage.getItem('panen-jaya-v1')) localStorage.setItem('panen-jaya-v1', s); }, JSON.stringify({ money: 2e10, levels: L, paid: {}, tables: {}, stack: [], pos: [22, -0.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11,
    fest: { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true, done: false } }));
  const open = async () => { await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && PJ.gardens.size && document.querySelector('#loading.gone'), null, { timeout: 90000 }); };
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  const g = (f, a) => p.evaluate(f, a);
  const fast = (n = 6) => g((n) => { PJ._r ??= PJ.renderer.render; PJ.renderer.render = () => {}; PJ.steps = n; }, n);
  const shot = async (n) => { if (dir) { await g(() => { PJ.steps = 1; PJ.renderer.render = PJ._r || PJ.renderer.render; }); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/rumah_${n}.png` }); } await fast(); };
  const stand = async (x, z) => { await g(([x, z]) => { PJ.player.pos.set(x, 0, z); }, [x, z]); await p.waitForTimeout(600); };
  const click = (act) => p.locator(`#festBody [data-act="${act}"]`).click({ timeout: 5000 });
  const has = (...k) => g((k) => k.every((a) => PJ.gardens.has(a)), k);
  // the player's ways: a flood over a 0.1 m grid (0.35 m round) from the pad; which places in the yard cannot be reached (nor left)?
  const ways = () => g(() => {
    const R = 0.35, q = 0.1, B = PJ.BOUNDS, W = Math.round((B.x1 - B.x0) / q), D = Math.round((B.z1 - B.z0) / q), free = new Uint8Array(W * D), seen = new Uint8Array(W * D);
    for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const x = B.x0 + i * q, z = B.z0 + j * q; free[i + j * W] = PJ.colliders.some((c) => Math.hypot(x - Math.max(c.x0, Math.min(c.x1, x)), z - Math.max(c.z0, Math.min(c.z1, z))) < R - 1e-6) ? 0 : 1; }
    const at = (x, z) => Math.round((x - B.x0) / q) + Math.round((z - B.z0) / q) * W, todo = [at(23.76, -1.35)]; seen[todo[0]] = 1;
    while (todo.length) { const k = todo.pop(), i = k % W; for (const [n, okk] of [[k - 1, i > 0], [k + 1, i < W - 1], [k - W, k >= W], [k + W, k < W * (D - 1)]]) if (okk && free[n] && !seen[n]) { seen[n] = 1; todo.push(n); } }
    let shut = 0; for (let x = 25; x < 35.3; x += 0.1) for (let z = -9.9; z < 9.2; z += 0.1) { const k = at(x, z); if (free[k] && !seen[k]) shut++; }
    return { pintu: !!seen[at(30.2, -4.45)], selatan: !!seen[at(30.2, 9)], tertutup: shut };
  });
  await open(); await fast(); await p.waitForTimeout(1500);
  const price0 = await g(() => PJ.itemValue('kue')), col0 = await g(() => PJ.colliders.length);
  ok('sebelum acara: masih Papan Festival', /Festival/.test(await p.textContent('#festTitle')));
  await stand(22, 0.6); await stand(23.76, -1.35); await click('event'); await p.waitForTimeout(500); await g(() => document.getElementById('festSkip').click()); await p.waitForTimeout(500); await p.click('#festEndOk');
  await p.waitForFunction(() => !PJ.festival.event, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  ok('sesudah tamat: Papan Rumah, panggung masih ada', /Rumah Petani/.test(await p.textContent('#festTitle')) && await has('festival') && !(await g(() => PJ.state.house.lv)));
  await stand(22, 0.6); await shot('papan');
  await stand(23.76, -1.35); await shot('daftar_awal');
  ok('festival masih bisa diulang', await p.isVisible('#festBody [data-act="event"]')); await click('event'); await p.waitForTimeout(500);
  await g(() => document.getElementById('festSkip').click()); await p.waitForTimeout(500); await p.click('#festEndOk'); await p.waitForFunction(() => !PJ.festival.event, null, { timeout: 30000 });
  const items = ['beras', 'egg', 'milk', 'keju', 'kue'], need = (k) => g((k) => PJ.festival.need(k), k), pad = await g(() => ({ x: 26.3, z: -1.2 }));
  const prices = [2.5e10, 4e10, 6e10, 9e10, 1.4e11], gifts = [1.15, 1.2, 1.25, 1.3, 1.5]; let mult = 1;
  for (let i = 0; i < 5; i++) {
    await stand(22, 0.6); await g((v) => { PJ.state.money = v; }, prices[i] + 1e9); await stand(23.76, -1.35); if (i === 2) await shot('daftar3');
    await click('house'); await p.waitForTimeout(300); const goods = Object.fromEntries(await Promise.all(items.map(async (k) => [k, await need(k)])));
    ok(`rumah ${i + 1}: mulai, belum berdiri`, await g((i) => PJ.state.house.open && PJ.state.house.lv === i && PJ.festival.house.shown === i, i), JSON.stringify(goods));
    if (!i) {
      ok('panggung masih berdiri selama Rumah Kecil dibangun', await has('festival'));
      await g(() => { PJ.state.money = 100; }); await p.waitForTimeout(700); ok('uang kurang: Bayar mati', await p.isDisabled('#festBody [data-act="pay"]'));
      await g((v) => { PJ.state.money = v; }, prices[0] + 1e9); await p.waitForTimeout(700); await click('pay'); const c = await g(() => PJ.state.house.cash); ok('Bayar sedikit', c > 0 && c < prices[0], c);
    }
    await shot('bangun' + (i + 1));
    if (i) await g(([keys, left]) => { const got = PJ.state.house.got; for (const k of keys) got[k] = (got[k] || 0) + PJ.festival.need(k) - left; }, [items, 20]);
    for (const item of items) for (let k = 0; k < 40 && await need(item); k++) {
      await g(([item, q]) => { const st = PJ.player.stack; while (st.space > 0) st.place(PJ.makeItem(item)); PJ.player.pos.set(q.x, 0, q.z); }, [item, pad]); await p.waitForTimeout(700);
      if (!i && item === 'milk' && !k) await shot('taruh');
      if (!(await need(item))) await g(() => { const st = PJ.player.stack; while (st.count) PJ.scene.remove(st.takeTop()); });
      if (!i && item === 'milk' && !k) { // a reload in the middle
        const a = await g(() => { PJ.save?.(); return JSON.stringify([PJ.state.house.cash, PJ.state.house.got.beras, PJ.state.house.got.egg]); }); await p.waitForTimeout(4500); await open(); await fast(); await p.waitForTimeout(1500);
        const b = await g(() => JSON.stringify([PJ.state.house.cash, PJ.state.house.got.beras, PJ.state.house.got.egg])); ok('muat ulang di tengah pembangunan', a === b && await has('festival'), b);
      }
    }
    ok('barang lengkap, uang belum: belum jadi', await g((i) => PJ.state.house.lv === i && PJ.state.house.open, i), JSON.stringify(await g(() => PJ.state.house.got)));
    await stand(22, 0.6); const cash0 = await g(() => PJ.state.house.cash); await g((v) => { PJ.state.money = v; }, prices[i] - cash0 + 1e9); await stand(23.76, -1.35);
    const before = await g(() => PJ.state.money); await click('payall'); const paid = cash0 + before - await g(() => PJ.state.money);
    await p.waitForFunction((n) => PJ.festival.house.shown === n, i + 1, { timeout: 20000 }); mult *= gifts[i];
    if (dir) { await g(() => { PJ.steps = 1; PJ.renderer.render = PJ._r; }); await p.waitForTimeout(2600); await p.screenshot({ path: `${dir}/rumah_jadi${i + 1}.png` }); await fast(); }
    await p.waitForTimeout(1500);
    const v = await g(() => PJ.itemValue('kue')) / price0;
    ok(`rumah ${i + 1}: harga dan bonus`, Math.abs(paid - prices[i]) < 1e8 && Math.abs(v - mult) < 1e-6, `harga jual ×${v.toFixed(3)}`);
    if (!i) ok('panggung hilang, kolam kembali, kebun jeruk tidak', await has('Saung Teratai') && !(await has('festival')) && !(await has('Kebun Jeruk')) && !(await has('lahan_produk_baru')));
    const w = await ways(); ok('jalan ke pintu dan ke selatan bebas, sudut yang tidak bisa dimasuki paling banyak 1 m²', w.pintu && w.selatan && w.tertutup <= 100, JSON.stringify(w));
    await stand(30.2, -4.0); await p.waitForTimeout(500); ok('pintu terbuka', await g(() => PJ.festival.house.door.rotation.y) < -1.2); if (i === 4 || !i) await shot('pintu' + (i + 1));
    await stand(29, 1.0); await shot('halaman' + (i + 1)); ok('pintu tertutup lagi', await g(() => PJ.festival.house.door.rotation.y) > -0.1);
  }
  await stand(22, 0.6); await stand(23.76, -1.35); await shot('daftar_akhir');
  ok('tidak ada tingkat lagi, festival tidak bisa diulang', !(await p.locator('#festBody button').count())); await stand(22, 0.6);
  const col1 = await g(() => [PJ.colliders.length, PJ.festival.house.boxes.length]);
  ok('tidak ada penghalang ganda', await g(() => new Set(PJ.colliders).size === PJ.colliders.length), `${col0} → ${col1}`);
  await p.waitForTimeout(4500); const v = await g(() => [PJ.state.house.lv, PJ.itemValue('kue')].join()), c = col1[0];
  await open(); await fast(1); await p.waitForFunction(() => PJ.festival.house.shown === 5, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  ok('sama setelah dimuat ulang', v === await g(() => [PJ.state.house.lv, PJ.itemValue('kue')].join()) && c === await g(() => PJ.colliders.length), `${v}, penghalang ${await g(() => PJ.colliders.length)}`);
  await stand(30.2, 4); await shot('ulang');
  if (dir) { await g(() => { PJ.renderer.render = PJ._r; PJ.steps = 1; }); await p.waitForTimeout(500); console.log('draw call, segitiga di halaman:', JSON.stringify(await g(() => [PJ.renderer.info.render.calls, PJ.renderer.info.render.triangles]))); }
  console.log('error', JSON.stringify(errs), bad ? bad + ' SALAH' : 'semua benar'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
