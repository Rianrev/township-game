// Festival Panen Raya (ChatGPT task 24, owner 27 Dec 2026): the end of the village's story, from Farm Lv9 on.
// Nothing starts by itself: the player opens the list at the Papan Festival, holds the festival, starts each of the five stages and,
// after the last one, the event. A stage takes money (paid in the list) and goods (put on the TARUH pad); each one raises all
// prices by 10% for good (GIFT, applied in stallMult of main.js). The land is the L of gardens round the cheese factory: they are gone
// while the festival is there (decoLists in main.js asks `land()`). After the event the board becomes the Papan Rumah (house.js);
// the stage stays, and the event can be held again, until the player builds the house.
//   state.fest = { on: held, stage: stages done 0-5, open: the next one has been started, cash, got: { item: n }, help, done: event seen }
//   state.stats = { time, rice, egg, milk, money, part: counted only since 27 Dec 2026 }
import * as THREE from 'three';
import { createHouse } from './house.js';
import { createFestBuild } from './festbuild.js';

export const GIFT = 1.1;
export const FEST_FARM = 9;
// tested in the game with preview/uji_harga.js (owner, 27 Dec 2026: more goods, a third of the money of before; 29 Dec: the goods set the pace now, not the money: about 1.7 × the eggs and milk, 1.3 × the beras, 4 × the keju and kue, for the factories have their own barns and 1 milk / egg makes one)
export const FEST_STAGES = [
  { name: 'Panggung kayu', price: 1.5e8, goods: { beras: 610, egg: 1010, milk: 760, keju: 530, kue: 660 } },
  { name: 'Atap dan tirai', price: 3e8, goods: { beras: 1220, egg: 2020, milk: 1520, keju: 1070, kue: 1330 } },
  { name: 'Lampu dan umbul-umbul', price: 6e8, goods: { beras: 1770, egg: 3040, milk: 2200, keju: 1550, kue: 1950 } },
  { name: 'Stan makanan dan gong', price: 1.2e9, goods: { beras: 2310, egg: 4050, milk: 2880, keju: 2030, kue: 2630 } },
  { name: 'Tumpeng raksasa', price: 2.4e9, goods: { beras: 2860, egg: 5060, milk: 3550, keju: 2520, kue: 3250 } },
];
const DIR = 'assets/models/tugas24/', S = 0.85, V3 = THREE.Vector3;
const AT = { x: 30.2, z: -6.0 }, FLOOR = 0.8 * S; // the middle of the stage's front edge; its floor
const BOARD = { x: 23.76, z: -2.8, pad: { x: 23.76, z: -1.35, w: 2.0, d: 1.3 } };
const VIA = [[9.4, -1.9], [21.6, -0.4], [24.9, 1.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)); // the way to the TARUH pad, on foot
const DROP = { x: 26.7, z: 3.4, w: 1.9, d: 1.5 }, DROP_HOUSE = { x: 26.3, z: -1.2, w: 1.9, d: 1.5 }; // the house's is on the way into the yard, which is free at every level
// the food stalls, in the order they come: [model, x, z, turn], and how many stand after each stage
const STALLS = [[1, 14.6, -9.7, 0], [2, 34.1, -1.8, -90], [3, 17.4, -9.7, 0], [1, 34.1, 1.1, -90], [2, 20.1, -9.7, 0], [3, 34.1, 4.0, -90], [1, 22.9, -9.7, 0], [3, 16.1, -4.8, 0], [2, 20.3, -4.8, 0]];
const STALLS_AT = [0, 0, 2, 4, 9, 9];
// what else stands on the land, as in the decoration maps: a marked-out plot before the first stage, then things along the edges
const deco = (list) => list.map(([model, x, z, rotasi = 0, skala = 1]) => ({ model, x, z, rotasi, skala, area: 'Festival' }));
const PLOT = deco([['banner_pole', 25.8, -10.1], ['banner_pole', 34.7, -10.1], ['banner_pole', 25.8, -5.6], ['banner_pole', 34.7, -5.6], ['hay', 28.4, -8.4, 12], ['hay', 29.7, -8.0, -8], ['fruit_crates', 32.3, -8.2, 6], ['cart', 15.4, -8.6, 14], ['bench', 19.6, -9.6]]);
const EDGE = deco([['flower_bed', 27.0, 8.7], ['flower_bed', 29.6, 8.7], ['flower_bed', 32.2, 8.7], ['bench', 28.3, 7.6, 180], ['bench', 31.0, 7.6, 180], ['fruit_crates', 25.8, 7.0, 8], ['lamp_post', 25.5, 8.8], ['lamp_post', 34.7, 8.8], ['lamp_post', 24.6, -9.9], ['lamp_post', 12.9, -9.9], ['flower_bed', 13.6, -3.0], ['fruit_crates', 18.2, -4.7, -10]]);

export function createFestival(G) {
  const { scene, state, $, fmt, colliders, clamp, rand } = G;
  document.body.insertAdjacentHTML('beforeend', `<div id="festival" class="hidden"><div class="sheet"><div class="head"><h2 id="festTitle">Festival Panen Raya</h2><button type="button" id="festClose" aria-label="Tutup">✕</button></div><div id="festBody"></div></div></div>
    <button type="button" id="festSkip">Lewati</button>
    <div id="festEnd" class="hidden"><div class="panel"><small>TAMAT</small><h2 id="festEndTitle"></h2><p>Dari sepetak sawah sampai pesta seluruh desa. Terima kasih sudah merawat farm ini!</p><ul id="festStats"></ul><p id="festPart" class="small">Dihitung sejak pembaruan festival.</p><button type="button" id="festEndOk" class="big">Lanjut Bermain</button></div></div>`);
  const house = createHouse(G);
  const F = () => (state.fest ??= { on: false, stage: 0, open: false, cash: 0, got: {}, help: true, done: false, told: false });
  const stage = () => state.fest?.stage || 0;
  const atHouse = () => !!state.fest?.done; // the board is about the house now
  const there = () => !!state.fest?.on && !house.lv(); // the festival is on the land
  // what is being built: a stage of the festival or a level of the house, and its book (open, cash, got, help)
  const now = () => (atHouse() ? house.next() : FEST_STAGES[stage()]);
  const book = () => (atHouse() ? house.H() : F());
  const ready = () => ['mill', 'creamery', 'bakery', 'coop', 'cow'].filter((id) => !G.levelOf(id));
  const running = () => (atHouse() ? !!state.house?.open && !!now() : !!state.fest?.on && state.fest.open && stage() < FEST_STAGES.length);
  const need = (item) => (running() ? Math.max(0, (now().goods[item] || 0) - (book().got[item] || 0)) : 0);
  if (running() && book().cash > now().price) { state.money += book().cash - now().price; book().cash = now().price; } // a save from before prices went down (28 Dec 2026)
  const share = () => { // how far the stage is, 0..1: half the money, half the goods
    const s = now(); if (!s || !running()) return 0;
    const g = Object.entries(s.goods);
    return 0.5 * book().cash / s.price + 0.5 * g.reduce((n, [k, v]) => n + Math.min(1, (book().got[k] || 0) / v), 0) / g.length;
  };

  // ----- models -----
  const loads = new Map();
  const load = (name) => {
    let p = loads.get(name);
    if (!p) loads.set(name, p = G.loadPack(`${DIR}GLB/${name}`).then((g) => {
      const root = g.scene.getObjectByName(name);
      root.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.name === 'Lamp') { o.material = lampMat; o.castShadow = false; } } });
      root.removeFromParent();
      return root;
    }).catch((e) => { loads.delete(name); throw e; }));
    return p;
  };
  const lampMat = new THREE.MeshLambertMaterial({ color: 0xffd57a, emissive: 0xffb648, emissiveIntensity: 0.12 });
  const root = new THREE.Group(); root.position.set(AT.x, 0, AT.z); root.scale.setScalar(S); scene.add(root);
  let model = null, shownStage = -1, grow = 1, stallsShown = 0, turn = 0;
  const parts = (n) => model?.getObjectByName(n);
  const boxes = []; // what of it stops people
  const solid = (x0, x1, z0, z1) => { const b = { x0, x1, z0, z1 }; boxes.push(b); colliders.push(b); };
  const stallGroup = new THREE.Group(); scene.add(stallGroup);
  // the stage as far as it is, the stalls and what stops people
  async function build(animate, scene = false) { // scene: the cutscene (festbuild.js) puts the new pieces together
    const n = there() ? stage() : 0, my = ++turn;
    if (n === shownStage) return;
    const got = n ? await load('stage_' + n).catch((e) => { console.warn('festival stage not loaded', e); return null; }) : null;
    const prev = scene && n > 1 ? await load('stage_' + (n - 1)).catch(() => null) : null; // what already stands
    const want = there() ? STALLS.slice(0, STALLS_AT[n]) : [], tpl = await Promise.all([1, 2, 3].map((k) => (want.length ? load('stall_' + k).catch(() => null) : null)));
    if (my !== turn) return;
    shownStage = n;
    if (model) root.remove(model);
    model = got;
    if (!want.length) { stallGroup.clear(); stallsShown = 0; }
    if (house.lv()) for (const [k, p] of loads) if (k !== 'festival_board') { loads.delete(k); p.then((m) => m.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); } })).catch(() => {}); } // it never comes back
    for (const b of boxes.splice(0)) { const i = colliders.indexOf(b); if (i >= 0) colliders.splice(i, 1); }
    if (model) {
      root.add(model);
      solid(AT.x - 5.0, AT.x + 5.0, AT.z - 4.6, AT.z); solid(AT.x - 1.4, AT.x + 1.4, AT.z, AT.z + 0.72);
      const area = parts('SignArea');
      if (area?.visible) {
        const { c, g, W, H } = G.boardCanvas(5 / 1.1, '#7a1f1c', '#FFE3A0');
        G.fitFont(g, 'PANEN RAYA', H * 0.62, W * 0.84); G.outlined(g, 'PANEN RAYA', W / 2, H * 0.53, '#FFF3C4', '#4a100e', H * 0.02);
        G.boardOn(area, 5, 1.1, G.boardMat(G.boardTexture(c)));
      }
    }
    want.forEach(([k, x, z, deg], i) => {
      const quarter = deg !== 0, hw = quarter ? 0.65 : 1.1, hd = quarter ? 1.1 : 0.65;
      solid(x - hw, x + hw, z - hd, z + hd);
      if (i < stallsShown || !tpl[k - 1]) return;
      const holder = new THREE.Group(), m = tpl[k - 1].clone();
      holder.position.set(x, 0, z); holder.rotation.y = deg * Math.PI / 180; m.scale.setScalar(S); holder.add(m); stallGroup.add(holder);
      if (animate) { const w = new THREE.Group(); holder.remove(m); w.add(m); holder.add(w); G.popIn(w, 0.6, (scene ? 3.4 : 0.5) + 0.2 * (i - stallsShown)); }
    });
    stallsShown = want.length;
    if (animate) { grow = scene ? 1 : 0; G.pushOut(G.player.pos); G.pushOut(G.player.pos); }
    if (n && n < 5) load('stage_' + (n + 1)).catch(() => {});
    return { model: got, prev };
  }

  // ----- the board, its pad and the TARUH pad -----
  let board = null, pad = null, drop = null, dropT = 0, face = null, faceKey = '', left = null, boardFor = '';
  function buildBoard(animate) {
    if (!board) { board = new THREE.Group(); board.position.set(BOARD.x, 0, BOARD.z); scene.add(board); colliders.push({ x0: BOARD.x - 1.34, x1: BOARD.x + 1.34, z0: BOARD.z - 0.3, z1: BOARD.z + 0.3 }); }
    const home = atHouse(), kind = boardFor = home ? 'house' : 'festival';
    (home ? house.load('house_board') : load('festival_board')).then((m) => {
      if (boardFor !== kind) return;
      board.clear(); m.scale.setScalar(S); board.add(m); if (animate) G.popIn(board, 0.6);
      face = m.getObjectByName('SignArea'); face.geometry = new THREE.PlaneGeometry(2.5, 1.3); face.castShadow = false; faceKey = ''; drawBoard();
    }).catch((e) => console.warn(kind + ' board not loaded', e));
    pad?.dispose();
    pad = new G.Pad({ ...BOARD.pad, icon: home ? 'farmhouse' : 'festival', text: home ? 'RUMAH' : 'FESTIVAL' });
    if (animate) G.popIn(pad.group, 0.5, 0.3);
    G.pushOut(G.player.pos);
    $('festTitle').textContent = home ? 'Rumah Petani' : 'Festival Panen Raya';
    if (home) house.preload();
    else if (F().on || G.levelOf('farm') >= FEST_FARM - 1) load('stage_' + Math.max(1, Math.min(5, stage() + 1))).catch(() => {});
  }
  function drawBoard() {
    if (!face) return;
    const f = F(), home = boardFor === 'house', pct = Math.floor(share() * 100), key = [f.on, f.stage, f.open, f.done, pct, house.lv(), home && house.H().open].join();
    if (key === faceKey) return;
    faceKey = key;
    if (home) {
      const { c, g, W, H } = G.boardCanvas(2.5 / 1.3, '#17695f', '#FFE3A0'), [a, b] = house.boardText(pct);
      G.fitFont(g, 'RUMAH PETANI', H * 0.23, W * 0.86); G.outlined(g, 'RUMAH PETANI', W / 2, H * 0.22, '#FFF3C4', '#0b3a34', H * 0.012);
      G.drawIcon(g, house.icon(), W * 0.24, H * 0.64, H * 0.54);
      G.fitFont(g, a, H * 0.18, W * 0.5); g.fillStyle = '#FFF9E7'; g.fillText(a, W * 0.66, H * 0.52);
      G.fitFont(g, b, H * 0.25, W * 0.5); g.fillStyle = '#FFD75E'; g.fillText(b, W * 0.66, H * 0.76);
      face.material.map?.dispose(); face.material.dispose(); face.material = G.boardMat(G.boardTexture(c));
      return;
    }
    const { c, g, W, H } = G.boardCanvas(2.5 / 1.3, '#7a1f1c', '#FFE3A0');
    G.fitFont(g, 'PANEN RAYA', H * 0.23, W * 0.86); G.outlined(g, 'PANEN RAYA', W / 2, H * 0.22, '#FFF3C4', '#4a100e', H * 0.012);
    G.drawIcon(g, f.stage >= 4 ? 'gong' : 'festival', W * 0.24, H * 0.64, H * 0.52);
    const [a, b] = !f.on ? ['Adakan', 'festival!'] : f.done ? ['Festival', 'selesai'] : f.stage >= 5 ? ['Siap', 'dimulai!'] : f.open ? [`Tahap ${f.stage + 1}`, pct + '%'] : ['Tahap', `${f.stage + 1} dari 5`];
    G.fitFont(g, a, H * 0.18, W * 0.5); g.fillStyle = '#FFF9E7'; g.fillText(a, W * 0.66, H * 0.52);
    G.fitFont(g, b, H * 0.25, W * 0.5); g.fillStyle = '#FFD75E'; g.fillText(b, W * 0.66, H * 0.76);
    face.material.map?.dispose(); face.material.dispose(); face.material = G.boardMat(G.boardTexture(c));
  }
  const dropAt = () => (atHouse() ? DROP_HOUSE : DROP);
  function syncDrop() {
    if (running() && !drop) { drop = new G.Pad({ ...dropAt(), icon: atHouse() ? 'farmhouse' : 'festival', text: 'TARUH' }); G.popIn(drop.group, 0.5); left = G.makeLabel('stock', ''); }
    else if (!running() && drop) { drop.dispose(); drop = null; left.remove(); left = null; }
  }

  // ----- goods and money -----
  const target = new V3(AT.x, 1.2, AT.z - 0.4), porch = new V3(house.DOOR.x, 0.9, house.DOOR.z), sinks = {};
  // for transferType(): takes what the stage still misses of one item (counted at once, the item only flies to the stage)
  const sink = (item) => (sinks[item] ??= {
    get space() { return need(item); },
    catch(o, opts = {}) { const f = book(), to = atHouse() ? porch : target; f.got[item] = (f.got[item] || 0) + 1; G.fly(o, () => to, { ...opts, dur: 0.55, arc: 2.2, onDone: (q) => scene.remove(q) }); },
  });
  const giveFrom = (stack, n) => { let k = 0; if (running()) for (const item of Object.keys(now().goods)) if (k < n) k += G.transferType(stack, sink(item), item, {}, n - k); return k; };
  function pay(n) {
    if (!running()) return;
    const f = book(), v = Math.min(n, state.money, now().price - f.cash);
    if (!(v > 0)) return;
    state.money -= v; f.cash += v; G.sfx('cash'); G.save(); draw();
  }
  function hold() { const f = F(); if (f.on || ready().length) return; Object.assign(f, { on: true, stage: 0, open: true, cash: 0, got: {} }); G.showDeco(true); G.sfx('unlock'); G.toast('Festival dimulai! Bangun panggungnya dulu 🎪', 3); G.save(); after(); }
  function openStage() { const f = F(); if (!f.on || f.open || f.stage >= 5) return; Object.assign(f, { open: true, cash: 0, got: {} }); G.sfx('unlock'); G.save(); after(); }
  function after() { syncDrop(); drawBoard(); draw(); }
  function finishStage() {
    if (atHouse()) { show(false); house.finish(() => build(false)); after(); return; }
    const f = F(), s = now();
    Object.assign(f, { stage: f.stage + 1, open: false, cash: 0, got: {} });
    show(false);
    works.start(build(true, true), () => {
      G.sfx('unlock'); G.shake(0.3);
      for (const dx of [-3, 0, 3]) G.burst(new V3(AT.x + dx, 2.5, AT.z - 1));
      G.toast(`${s.name} selesai! Semua harga jual +10% 🎉`, 3.6);
    });
    G.showDeco(true); G.save(); after();
  }

  // ----- the list at the board -----
  const el = $('festival'), body = $('festBody');
  let open = false, armed = false, drawT = 0, html = '', touched = false;
  const icon = (n) => G.iconImg(n), itemIcon = { beras: 'rice_sack', egg: 'egg', milk: 'milk', keju: 'cheese', kue: 'cake' };
  const NAMES = { beras: 'Beras', egg: 'Telur', milk: 'Susu', keju: 'Keju', kue: 'Kue' };
  const BUILDING = { mill: 'Penggilingan', creamery: 'Pabrik Keju', bakery: 'Dapur Kue', coop: 'Kandang Ayam', cow: 'Kandang Sapi' };
  const goodsRow = (g) => `<div class="goods">${Object.entries(g).map(([k, v]) => `<span>${icon(itemIcon[k])}${v}</span>`).join('')}</div>`;
  const bar = (ic, name, a, b, txt = (v) => fmt(v)) => `<div class="fbar${a >= b ? ' full' : ''}">${icon(ic)}<div><div class="t"><b>${name}</b><span>${txt(a)} / ${txt(b)}</span></div><i><u style="width:${(100 * clamp(a / b, 0, 1)).toFixed(1)}%"></u></i></div></div>`;
  const button = (act, text, off = false, cls = '') => `<button type="button" data-act="${act}" class="${cls}"${off ? ' disabled' : ''}>${text}</button>`;
  const stepOf = (s) => { const d = 10 ** Math.floor(Math.log10(s.price)); return s.price / d < 2 ? d / 10 : s.price / 10; };
  // money, goods and the help of Pegawai Truk for what is being built
  function project(note) {
    const f = book(), st = now();
    const step = Math.min(stepOf(st), st.price - f.cash), rest = st.price - f.cash, all = Math.min(state.money, rest);
    return bar('money', 'Uang', f.cash, st.price)
      + (rest > 0 ? `<div class="btns pay">${button('pay', `Bayar ${fmt(step)}`, state.money < step)}${button('payall', `Bayar ${all < rest ? 'semua uang' : 'sisanya'}<small>${fmt(all)}</small>`, all < 1, 'alt')}</div>` : '')
      + Object.entries(st.goods).map(([k, v]) => bar(itemIcon[k], NAMES[k], Math.min(v, f.got[k] || 0), v, String)).join('')
      + `<p class="note">${note}</p>`
      + (G.levelOf('worker_truck') ? `<button type="button" data-act="help" class="switch${f.help ? ' on' : ''}" role="switch" aria-checked="${f.help}"><span>Dibantu Pegawai Truk<small>Pesanan truk tetap didahulukan</small></span><i></i></button>` : '<p class="note">Pegawai Truk bisa membantu mengantar kalau sudah dipekerjakan.</p>');
  }
  function draw() {
    if (!open || touched) return; // a button that is being pressed stays
    if (boardFor === 'house') { const h = house.html({ button, goodsRow, project }, there()); if (h !== html) { html = h; body.innerHTML = h; } return; }
    const f = F(), miss = ready(), st = now();
    const list = FEST_STAGES.map((s, i) => `<li class="${i < f.stage ? 'done' : f.on && i === f.stage ? 'now' : ''}"><b>${i < f.stage ? '✓' : i + 1}</b><div><b>${s.name}</b>${i < f.stage ? '' : `<small>${fmt(s.price)}</small>${goodsRow(s.goods)}`}</div></li>`).join('');
    let h = '';
    if (!f.on) {
      h = `<p>Rayakan panenmu bersama seluruh desa. Bangun panggungnya dalam 5 tahap. Setiap tahap menaikkan <b>semua harga jual 10%</b> untuk seterusnya.</p><ol>${list}</ol>
        <p class="note">Kolam, saung, dan kebun jeruk di sini hilang sementara. Tidak ada batas waktu.</p>`
        + (miss.length ? `<p class="warn">Buka dulu: ${miss.map((id) => BUILDING[id]).join(', ')}</p>` : '')
        + `<div class="btns">${button('later', 'Nanti dulu', false, 'plain')}${button('hold', 'Adakan Festival', miss.length > 0)}</div>`;
    } else if (f.stage >= 5) {
      h = `<p>${f.done ? 'Festival Panen Raya sudah diadakan. Semua orang di desa masih membicarakannya!' : 'Panggung sudah siap dan warga sudah menunggu. Pukul gongnya!'}</p><ol>${list}</ol><p class="note">Bonus festival: semua harga jual <b>+${Math.round((GIFT ** 5 - 1) * 100)}%</b>.</p>
        <div class="btns">${button('event', f.done ? 'Adakan Lagi' : 'Mulai Acara')}</div>`;
    } else if (!f.open) {
      h = `<p>Berikutnya: <b>tahap ${f.stage + 1}, ${st.name}</b>. Mulai kapan saja kamu siap.</p><ol>${list}</ol><div class="btns">${button('later', 'Nanti dulu', false, 'plain')}${button('stage', `Mulai Tahap ${f.stage + 1}`)}</div>`;
    } else {
      h = `<p><b>Tahap ${f.stage + 1} dari 5: ${st.name}</b></p>` + project('Bawa barangnya ke petak <b>TARUH</b> di depan panggung. Hadiah tahap ini: semua harga jual +10%.');
    }
    if (h !== html) { html = h; body.innerHTML = h; }
  }
  function show(on) {
    if (open === on) return;
    open = on; el.classList.toggle('hidden', !on); document.body.classList.toggle('shopping', on);
    if (on) { F().seen = true; if (boardFor === 'house') house.H().seen = true; touched = false; html = ''; body.scrollTop = 0; draw(); G.sfx('pop'); if (stage() >= 5) G.festLoad(); }
  }
  body.addEventListener('pointerdown', () => { touched = true; });
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { touched = false; }, 60));
  $('festClose').addEventListener('click', () => show(false));
  body.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    touched = false;
    if (act === 'later') show(false);
    else if (act === 'hold') { hold(); }
    else if (act === 'stage') openStage();
    else if (act === 'pay') pay(stepOf(now()));
    else if (act === 'payall') pay(Infinity);
    else if (act === 'help') { const f = book(); f.help = !f.help; G.save(); draw(); }
    else if (act === 'event') startEvent();
    else if (act === 'house') { house.start(); after(); }
  });

  // ----- the event -----
  // Seconds, the same in the event and in its song (assets/audio/Festival_Under_The_Canopy.mp3): 120 beats a minute, the first at `FIRST`, a phrase every 4 s.
  // The gong opens three phrases of the quiet beginning, the third together with the drums; the fireworks come with the whole tune, the tumpeng
  // in the pause of the drums, the finale with the tune's return, `last` is its last beat.
  const FIRST = 0.04, BEAT = 0.5;
  const T = { dusk: 2.04, dark: 9.5, gong: [10.04, 14.04, 18.04], curtain: 20.04, fire: 22.04, feast: 38.04, finale: 42.04, last: 57.54, end: 59.2 };
  const POPS = [[T.feast, 0.16], [40.04, 0.07], [40.54, 0.07], [41.04, 0.09]]; // the tumpeng jumps with the drums: [when, how much]
  // when a rocket bursts, always on a beat: [time, how many, big]
  const SKY = [];
  for (let t = T.fire, i = 0; t < T.feast - 0.1; t += BEAT, i++) if (i % 4 !== 1) SKY.push([t, i ? 1 : 3, !i]); // three beats of every four
  for (let t = T.finale, i = 0; t < T.last - 0.4; t += i < 16 ? BEAT : BEAT / 2, i++) SKY.push([t, i ? 1 : 4, true]); // every beat, from the second half on twice
  SKY.push([T.last, 6, true]);
  let ev = null, night = 0;
  const floorAt = (x, z) => (Math.abs(x - AT.x) < 5 && z <= AT.z ? FLOOR : Math.abs(x - AT.x) < 1.4 && z < AT.z + 0.68 ? FLOOR * (1 - (z - AT.z) / 0.68) : 0);
  const place = (n, z = 0) => { const o = parts(n); return o ? new V3(AT.x + o.position.x * S, 0, AT.z + o.position.z * S + z) : new V3(AT.x, 0, AT.z - 0.6); };
  const beatOf = (t) => (t - FIRST) * Math.PI / BEAT;
  const STAIRS = [[AT.x, AT.z + 1.4], [AT.x, AT.z - 0.7]];
  function actor(person, from, path, face, speed = 2.6) {
    person.root.position.set(from[0], floorAt(...from), from[1]); scene.add(person.root);
    return { person, pos: new V3(from[0], 0, from[1]), path: path.map(([x, z]) => new V3(x, 0, z)), face, speed, hop: 0, phase: rand(-0.35, 0.35), late: rand(-0.3, 0.3), dance: rand(-1, 1) };
  }
  function moveActor(a, dt, cheer) {
    let sp = 0;
    if (a.path.length) {
      const r = G.moveTowards(a.pos, a.path[0], a.speed, dt);
      if (r.arrived) a.path.shift(); else { sp = a.speed; G.faceTowards(a.person.root, r.dx, r.dz, dt, 10); }
    } else G.faceTowards(a.person.root, a.face[0], a.face[1], dt, 6);
    a.hop += ((cheer && !a.path.length ? 1 : 0) - a.hop) * Math.min(1, dt * 5);
    a.phase = ev ? a.late + beatOf(ev.t) : a.phase + dt * Math.PI / BEAT; // one hop a beat, in the event down on the beat of the song
    const sway = Math.sin(a.phase / 2 + (a.dance > 0 ? Math.PI : 0)); // a step to the left, a step to the right, all on the beat
    a.person.root.position.set(a.pos.x + a.hop * 0.13 * sway, floorAt(a.pos.x, a.pos.z) + a.hop * 0.22 * Math.abs(Math.sin(a.phase)), a.pos.z);
    a.person.root.rotation.z = -0.09 * a.hop * sway;
    G.animatePerson(a.person, sp, dt);
  }
  const works = createFestBuild(G, { AT, S, actor, moveActor });
  function startEvent() {
    if (ev || works.job || !there() || stage() < 5 || !model || shownStage !== 5) return;
    show(false);
    document.body.classList.add('festnight');
    const p = G.player, gong = place('GongPoint'), actors = [];
    // the farm's own workers and two villagers on the stage, 18 villagers in front of it
    ['Pegawai_Sawah', 'Pegawai_Ayam', 'Pegawai_Sapi', null, null].forEach((n, i) => {
      const at = place('Stage_' + (i + 1));
      actors.push(actor(n ? G.makePerson(n) : G.makeBuyer(), [AT.x + (i - 2) * 0.9, 0.5 + Math.abs(i - 2) * 0.4], [...STAIRS, [at.x, at.z]], [0, 1], 2.4));
    });
    for (let i = 0; i < 18; i++) {
      const c = i % 6, r = Math.floor(i / 6), x = 27.0 + c * 1.12 + (r % 2) * 0.35, z = -4.0 + r * 1.25, west = i % 2;
      const from = west ? [12.6 + rand(0, 5), -7.0 + rand(-0.5, 0.5)] : [26 + rand(0, 6), 6.6 + rand(-0.6, 0.6)];
      actors.push(actor(G.makeBuyer(), from, west ? [[24.8, -7.0], [25.0, -4.6 + r * 1.25], [x, z]] : [[x, z + 1.6], [x, z]], [AT.x - x, -4], rand(2.8, 3.4)));
    }
    ev = { t: 0, actors, struck: 0, sky: 0, fire: 0, flow: 0, back: p.pos.clone(), path: [new V3(26.0, 0, -2.0), new V3(...[STAIRS[0][0], 0, STAIRS[0][1]]), new V3(STAIRS[1][0], 0, STAIRS[1][1]), gong], ended: false, out: 0, swing: 0, swingV: 0 };
    p.stack.anchor.visible = false;
    G.sfx('level');
  }
  const goto = (...pts) => { ev.path = pts.map(([x, z]) => new V3(x, 0, z)); };
  function gongSound() {
    const a = G.audio(); if (!a) return;
    const t = a.currentTime;
    for (const [f, v, d] of [[98, 0.3, 4], [147, 0.14, 3], [247, 0.1, 2.2], [391, 0.05, 1.2]]) {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.setValueAtTime(f * 1.03, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.05);
    }
  }
  function chime() { // the tumpeng: a chord of the song's own key (G)
    const a = G.audio(); if (!a) return;
    [784, 988, 1175, 1568].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * BEAT / 4;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.75);
    });
  }
  let noise = null;
  function boom() {
    const a = G.audio(); if (!a) return;
    if (!noise) { noise = a.createBuffer(1, a.sampleRate * 0.7, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
    const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = noise; src.playbackRate.value = rand(0.7, 1.2); lp.type = 'lowpass'; lp.frequency.value = rand(500, 1100); g.gain.value = 0.16;
    src.connect(lp).connect(g).connect(a.destination); src.start();
  }
  // fireworks: one cloud of points, `ROCKETS` shells of `SPARKS` each, used in turn
  const ROCKETS = 16, SPARKS = 80, N = ROCKETS * SPARKS;
  const fire = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3), vel: new Float32Array(N * 3), shells: Array.from({ length: ROCKETS }, () => ({ t: 99, rise: 0, from: new V3(), to: new V3(), color: new THREE.Color(), color2: new THREE.Color() })), next: 0, points: null };
  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  let glowTex = null, glows = null, glowMats = [];
  const HUES = [[0xffd84a, 0xff8a3c], [0xff5d6c, 0xffd1a0], [0x6bd1ff, 0xffffff], [0x8ce26b, 0xfff2a0], [0xd58bff, 0xff9ad5]];
  function shell(big, rise = rand(0.55, 0.8)) {
    const o = parts('Firework_' + (1 + Math.floor(Math.random() * 6))), from = o ? new V3(AT.x + o.position.x * S, o.position.y * S, AT.z + o.position.z * S) : new V3(AT.x, 5, AT.z - 3);
    const s = fire.shells[fire.next]; fire.next = (fire.next + 1) % ROCKETS;
    const [a, b] = HUES[Math.floor(Math.random() * HUES.length)];
    s.color.set(a); s.color2.set(b); s.from.copy(from); s.to.set(from.x * 0.5 + AT.x * 0.5 + rand(-4, 4), rand(9.5, 16), from.z - rand(0.5, 5)); s.t = 0; s.rise = rise; s.big = big ? 1.35 : 1; s.done = false;
  }
  function lightUp() { // the fireworks' points, and warm glows round the lamps (made once; no real lights: those would rebuild every shader)
    if (fire.points) return;
    glowTex = glowTexture();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(fire.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(fire.col, 3).setUsage(THREE.DynamicDrawUsage));
    fire.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.85, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    fire.points.frustumCulled = false; fire.points.renderOrder = 9; scene.add(fire.points);
    glows = new THREE.Group(); scene.add(glows);
    const warm = (op) => { const m = new THREE.SpriteMaterial({ map: glowTex, color: 0xffb050, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); m.userData.op = op; glowMats.push(m); return m; };
    const spot = warm(0.55), wide = warm(0.3), pool = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -20, polygonOffsetUnits: -40 });
    pool.userData.op = 0.42; glowMats.push(pool);
    const sprite = (m, x, y, z, s) => { const o = new THREE.Sprite(m); o.position.set(x, y, z); o.scale.setScalar(s); glows.add(o); };
    const flat = (x, y, z, w, d) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pool); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.renderOrder = 4; glows.add(o); };
    for (const k of [-1, 1]) sprite(spot, AT.x + k * 4.4, 3.0, AT.z - 1.1, 2.2);
    for (let i = 0; i < 9; i++) sprite(spot, AT.x + (i - 4) * 0.85, 2.75, AT.z - 1.9, 0.7);
    sprite(wide, AT.x, 2.6, AT.z - 1.4, 9);
    flat(AT.x, FLOOR + 0.03, AT.z - 1.9, 11, 6); flat(AT.x, 0.05, AT.z + 2.4, 13, 9);
    for (const [, x, z, deg] of STALLS) { const a = deg * Math.PI / 180, lx = 0.95 * S, c = Math.cos(a), n = Math.sin(a); sprite(spot, x + lx * c, 1.54 * S, z - lx * n, 1.5); flat(x + (deg ? -1.2 : 0), 0.05, z + (deg ? 0 : 1.2), 3.6, 3.6); }
  }
  function updateFire(dt) {
    if (!fire.points) return;
    const { pos, col, vel } = fire; let any = false;
    fire.shells.forEach((s, k) => {
      const i0 = k * SPARKS; s.t += dt;
      const age = s.t - s.rise;
      if (age > 1.9) { if (!s.done) { s.done = true; col.fill(0, i0 * 3, (i0 + SPARKS) * 3); any = true; } return; }
      any = true;
      if (age < 0) { // on its way up: a short trail
        const u = s.t / s.rise;
        for (let i = 0; i < SPARKS; i++) {
          const j = (i0 + i) * 3, q = Math.max(0, u - i * 0.012), on = i < 14 ? (1 - i / 14) * 0.8 : 0;
          pos[j] = s.from.x + (s.to.x - s.from.x) * q; pos[j + 1] = s.from.y + (s.to.y - s.from.y) * (1 - (1 - q) ** 2); pos[j + 2] = s.from.z + (s.to.z - s.from.z) * q;
          col[j] = on; col[j + 1] = on * 0.8; col[j + 2] = on * 0.5;
        }
        s.lit = false; return;
      }
      if (!s.lit) {
        s.lit = true; boom();
        for (let i = 0; i < SPARKS; i++) {
          const j = (i0 + i) * 3, y = 1 - 2 * (i + 0.5) / SPARKS, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = 4.6 * s.big * (i % 4 ? 1 : 0.55);
          vel[j] = Math.cos(a) * r * v; vel[j + 1] = y * v; vel[j + 2] = Math.sin(a) * r * v; pos[j] = s.to.x; pos[j + 1] = s.to.y; pos[j + 2] = s.to.z;
        }
      }
      const f = Math.max(0, 1 - age / 1.9), drag = Math.exp(-dt * 1.9);
      for (let i = 0; i < SPARKS; i++) {
        const j = (i0 + i) * 3, c = i % 4 ? s.color : s.color2, w = f * (age > 1 && (i + Math.floor(s.t * 16)) % 3 === 0 ? 0.25 : 1);
        for (let a = 0; a < 3; a++) { vel[j + a] *= drag; pos[j + a] += vel[j + a] * dt; }
        vel[j + 1] -= 2.4 * dt; col[j] = c.r * w; col[j + 1] = c.g * w; col[j + 2] = c.b * w;
      }
    });
    if (any) { fire.points.geometry.attributes.position.needsUpdate = true; fire.points.geometry.attributes.color.needsUpdate = true; }
  }
  const hms = (t) => { const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h ? `${h} jam ${m} menit` : `${m} menit`; };
  function ending() {
    ev.ended = true; document.body.classList.add('festended'); G.festMusicEnd();
    const f = F(), first = !f.done, s = state.stats || {}; f.done = true; G.save(); drawBoard();
    const crop = (s.rice || 0) + (s.egg || 0) + (s.milk || 0);
    $('festEndTitle').textContent = first ? 'Panen Raya!' : 'Panen Raya lagi!';
    $('festStats').innerHTML = [['festival', 'Waktu main', hms(s.time || 0)], ['rice', 'Total panen', `${fmt(crop)} barang`], ['money', 'Uang didapat', fmt(s.money || 0)], ...(state.orders ? [['truck', 'Pesanan truk', fmt(state.orders)]] : [])]
      .map(([ic, a, b]) => `<li>${icon(ic)}<span>${a}</span><b>${b}</b></li>`).join('');
    $('festPart').classList.toggle('hidden', !s.part);
    $('festEnd').classList.remove('hidden');
  }
  function skip() {
    if (works.job) { works.finish(); return; }
    if (!ev || ev.ended) return;
    ev.t = Math.max(ev.t, T.end); ev.struck = 3; ev.sky = SKY.length; night = 1;
    for (const a of ev.actors) if (a.path.length) { a.pos.copy(a.path.at(-1)); a.path.length = 0; }
    G.player.pos.set(AT.x + 1.6, 0, AT.z - 0.6); ev.path = [];
  }
  $('festSkip').addEventListener('click', skip);
  $('festEndOk').addEventListener('click', () => {
    $('festEnd').classList.add('hidden');
    if (ev && !ev.out) { ev.out = 1e-6; goto([AT.x, AT.z - 0.7], [AT.x, AT.z + 1.5]); for (const a of ev.actors) a.path = []; }
  });
  function updateEvent(dt) {
    const e = ev, p = G.player, before = e.t, now = e.t >= T.end ? null : G.festMusic(e.t);
    // the song leads: a slow phone cuts its frames short (`dt`), the song goes on. Small differences are smoothed, a big one is made up at once.
    const off = now === null ? 0 : now - before - dt;
    e.t = before + dt + (off > 0.15 ? off : Math.max(off * 0.1, -dt / 2));
    const t = e.t, past = (x) => before < x && t >= x;
    e.flow = t - before; dt = Math.min(0.2, e.flow);
    // the player walks to the gong, then in front of the tumpeng, and faces the villagers
    let sp = 0, face = [0, 1];
    if (e.path.length) { const r = G.moveTowards(p.pos, e.path[0], 3.6, dt); if (r.arrived) e.path.shift(); else { sp = 3.6; face = [r.dx, r.dz]; } }
    else if (t < T.gong[2] + 1 && !e.ended) face = [0, -1];
    G.faceTowards(p.person.root, face[0], face[1], dt, 9);
    const party = t > T.gong[2] && !e.out; // they dance as soon as the drums play
    p.person.root.position.set(p.pos.x, floorAt(p.pos.x, p.pos.z) + (party && !e.path.length ? 0.2 * Math.abs(Math.sin(beatOf(t))) : 0), p.pos.z);
    G.animatePerson(p.person, sp, dt);
    for (const a of e.actors) moveActor(a, dt, party || (e.struck > 0 && !e.out && t - T.gong[e.struck - 1] < 2 * BEAT));
    // gong
    if (e.struck < 3 && t >= T.gong[e.struck]) {
      e.struck++; e.swingV = -3.4; gongSound(); G.shake(0.12);
    }
    { const d = Math.min(0.05, dt); e.swingV += (-26 * e.swing - 1.6 * e.swingV) * d; e.swing += e.swingV * d; }
    const gong = parts('Gong'); if (gong) gong.rotation.x = clamp(e.swing, -0.6, 0.6);
    // curtains
    const cu = clamp((t - T.curtain) / 1.6, 0, 1) * (e.out ? Math.max(0, 1 - e.out / 1.5) : 1), cx = 1 - 0.87 * cu * cu * (3 - 2 * cu);
    for (const n of ['Curtain_L', 'Curtain_R']) { const o = parts(n); if (o) o.scale.x = cx; }
    // fireworks, the tumpeng, confetti
    if (!e.ended) while (e.sky < SKY.length && t >= SKY[e.sky][0] - 0.65) { // sent up early, so that it bursts on the beat
      const [at, n, big] = SKY[e.sky++];
      for (let i = 0; i < n; i++) shell(big, Math.max(0.05, at - t));
    }
    if (e.ended && !e.out && (e.fire -= dt) <= 0) { e.fire = 1.3; shell(false); }
    if (past(T.curtain)) goto([AT.x + 1.6, AT.z - 0.6]);
    if (past(T.feast)) { chime(); for (const dx of [-1.4, 0, 1.4]) G.burst(new V3(AT.x + dx, 3.2, AT.z - 1.4)); }
    const tu = parts('Tumpeng'); if (tu) { let k = 1; for (const [at, big] of POPS) { const q = t - at; if (q > 0 && q < 2) k += big * Math.exp(-2.2 * q) * Math.sin(14 * q); } tu.scale.set(2 - k, k, 2 - k); }
    if (t >= T.end && !e.ended) ending();
    if (e.out) {
      e.out += dt;
      for (const a of e.actors) a.person.root.scale.setScalar(clamp(1.6 - e.out, 0.001, 1));
      if (e.out > 2.6 && !e.path.length) {
        for (const a of e.actors) G.dropPerson(a.person);
        ev = null; p.pos.y = 0; p.stack.anchor.visible = true; document.body.classList.remove('festnight', 'festended'); G.pushOut(p.pos); G.save();
      }
    }
  }

  // ----- every frame -----
  let first = true;
  function update(dt) {
    const s = (state.stats ??= { time: 0, rice: 0, egg: 0, milk: 0, money: 0, part: Object.keys(state.levels).length > 0 });
    s.time += dt;
    if (G.farmShown() < FEST_FARM) { first = false; return; }
    if (!board && !G.moving()) {
      buildBoard(!first); build(false); house.build(false); syncDrop();
      if (!F().told) { F().told = true; setTimeout(() => G.toast('Papan Festival sudah dibuka! Lihat di dekat Pabrik Keju 🎪', 4), first ? 2500 : 3600); }
    }
    first = false;
    if (!board) return;
    house.update(dt);
    if (atHouse() && !ev) {
      if (boardFor !== 'house') buildBoard(true);
      if (!house.H().told) { house.H().told = true; setTimeout(() => G.toast('Papan Rumah sudah dibuka! Bangun rumahmu sendiri 🏡', 4), 1500); }
    }
    // the night comes and goes
    const want = !ev ? 0 : ev.out ? 0 : ev.ended ? 1 : clamp((ev.t - T.dusk) / (T.dark - T.dusk), 0, 1);
    if (night !== want) {
      night += clamp(want - night, -dt / 2, dt / 1.5);
      if (night > 0) lightUp();
      const lit = ev && !ev.struck ? 0 : 1, n = night;
      G.setNight(n);
      lampMat.emissiveIntensity = 0.12 + 1.5 * n * (0.35 + 0.65 * lit);
    }
    if (glows) { const k = night * (ev && !ev.struck ? 0.25 : 1); glows.visible = night > 0; for (const m of glowMats) m.opacity = m.userData.op * k * (0.94 + 0.06 * Math.sin(s.time * 5)); }
    if (night > 0 && ev?.struck) lampMat.emissiveIntensity += (0.12 + 1.5 * night - lampMat.emissiveIntensity) * Math.min(1, dt * 6);
    updateFire(ev ? ev.flow || dt : dt);
    if (model && grow < 1) { grow = Math.min(1, grow + dt / 0.7); const q = grow, k = stage() === 1 ? q * q * (3 - 2 * q) : 1; root.scale.set(S, S * Math.max(0.01, k * (1 + 0.12 * Math.sin(q * Math.PI))), S); }
    if (works.job) { works.update(dt); return; }
    if (ev) { updateEvent(dt); return; }
    // the board
    const p = G.player.pos, on = pad.contains(p), still = G.still();
    pad.setActive(on); pad.setTimer(on && !open && armed ? clamp(still / 0.3, 0, 1) : null);
    if (!on) { armed = true; if (open) show(false); } else if (armed && still >= 0.3 && !G.moving()) { armed = false; show(true); }
    // the goods the player brings
    dropT -= dt;
    if (drop) {
      const d = drop.contains(p); drop.setActive(d);
      if (d && dropT <= 0 && giveFrom(G.player.stack, G.batch(G.player.stack.cap, 30))) { dropT = 0.06; G.sfx('drop'); }
    }
    drawT -= dt;
    if (drawT <= 0) {
      drawT = 0.4; draw(); drawBoard();
      if (left) G.setLabelText(left, Object.keys(now().goods).filter(need).map((k) => `${G.ICONS[k]} ${need(k)}`).join('  ') || 'Barang lengkap');
    }
    if (left) G.placeLabel(left, _at.set(drop.x, 1.1, drop.z));
    if (running() && book().cash >= now().price && !Object.keys(now().goods).some(need)) finishStage();
  }
  const _at = new V3(), eye = new V3(), look = new V3();
  let camK = 0, low = 0;
  const CLOSE = [['Gong', T.gong[0] - 1.2, T.gong[0] + 2.4, 1.0, 8.5, -0.5], ['Gong', T.gong[2] - 1.6, T.gong[2] + 1.6, 1.0, 8.5, -0.5], ['Tumpeng', T.feast - 0.7, T.finale, 1.0, 9, -0.2]]; // [part, from, to, height, distance, sideways]
  return {
    update, sink, need, giveFrom,
    get busy() { return !!ev || !!works.job; },
    works, // js/festbuild.js
    get open() { return open; },
    get helping() { return running() && book().help; },
    get dropPad() { return dropAt(); },
    get dropVia() { return atHouse() ? VIA.slice(0, 2) : VIA; }, // for Pegawai Truk, from TRUCK_HUB on
    get guide() { return pad && !(boardFor === 'house' ? house.H().seen : F().seen) ? pad : null; }, // the arrow, until the list was opened once
    land: there,
    house, // js/house.js
    // what the decoration shows on the land instead of its gardens
    deco: () => (stage() ? EDGE : PLOT),
    // the camera of the event: how far it is in charge (0..1), where it stands and looks
    camera(dt, cam) {
      const want = ev && !ev.out ? 1 : 0;
      camK += clamp(want - camK, -dt / 2, dt / 2.4);
      if (camK <= 0) return works.camera(dt, cam) || house.camera(dt, cam);
      const d = clamp(6.0 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect), 21, 42); // so far that the stage fits across
      // 34° down at first; when the fireworks start it sinks and looks up, so half the picture is night sky
      if (ev) low = clamp((ev.t - T.curtain + 0.6) / 2.6, 0, 1);
      const u = low * low * (3 - 2 * low), a = 0.6 - 0.49 * u;
      look.set(AT.x, 3.0 + 3.6 * u, AT.z + 0.6); eye.set(look.x, look.y + d * Math.sin(a), look.z + d * Math.cos(a));
      // close to the gong while it is struck, and to the tumpeng when the feast begins
      if (ev && !ev.ended) for (const [name, t0, t1, up, far, from] of CLOSE) {
        const k = clamp((ev.t - t0) / 1.1, 0, 1) * clamp((t1 - ev.t) / 1.2, 0, 1), o = parts(name); if (k <= 0 || !o) continue;
        const q = k * k * (3 - 2 * k), dd = far * clamp(0.62 / cam.aspect, 0.75, 1.35);
        _at.set(AT.x + o.position.x * S, FLOOR + up, AT.z + o.position.z * S); look.lerp(_at, q); _at.x += from * dd; _at.y += dd * 0.22; _at.z += dd * 0.92; eye.lerp(_at, q);
      }
      return { k: camK * camK * (3 - 2 * camK), eye, look };
    },
    start: startEvent, skip, hold, openStage, pay, get event() { return ev; }, T,
  };
}
