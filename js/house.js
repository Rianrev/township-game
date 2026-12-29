// Rumah Petani (ChatGPT task 25, owner 27 Dec 2026): what comes after the festival, on the same land. The Papan Festival becomes the
// Papan Rumah once the festival was held (festival.js owns the board, its pad and the sheet and asks this file what to show); the
// stage stays until the first house is ready. Five levels, each started by the player and built like a stage of the festival, from money
// and goods (festival.js counts them); each raises all prices for good (houseMult, applied in stallMult of main.js) and has its own yard. The pond garden in the west comes back with the house (decoLists in main.js).
//   state.house = { lv: 0-5, open: the next one has been started, cash, got: { item: n }, help, seen: the list was opened, told: the board was announced }
import * as THREE from 'three';

// prices tested with preview/sim_festival.js and in the game with preview/uji_rumah.js harga (owner: "jangan terlalu mahal"); 29 Dec 2026: 80% more of the barns' goods, the factories have their own barns now
export const HOUSE_LEVELS = [
  { name: 'Rumah Kecil', price: 4e9, gift: 1.15, goods: { beras: 1090, egg: 2700, milk: 1800, keju: 1290, kue: 1790 }, yard: 'Kebun sayur dan jemuran' },
  { name: 'Rumah Kayu', price: 8e9, gift: 1.2, goods: { beras: 1360, egg: 3380, milk: 2250, keju: 1590, kue: 2250 }, yard: 'Teras, pagar, pompa air' },
  { name: 'Rumah Keluarga', price: 1.6e10, gift: 1.25, goods: { beras: 1770, egg: 4280, milk: 2920, keju: 2080, kue: 2830 }, yard: 'Ayunan dan meja kebun' },
  { name: 'Rumah Besar', price: 3e10, gift: 1.3, goods: { beras: 2180, egg: 5180, milk: 3600, keju: 2560, kue: 3460 }, yard: 'Kolam ikan dan mobil bak' },
  { name: 'Rumah Mewah', price: 6e10, gift: 1.5, goods: { beras: 2600, egg: 6080, milk: 4280, keju: 3000, kue: 4030 }, yard: 'Kolam renang, air mancur' },
];
export const houseMult = (state) => HOUSE_LEVELS.slice(0, state.house?.lv || 0).reduce((n, l) => n * l.gift, 1);
const DIR = 'assets/models/tugas25/', S = 0.85, V3 = THREE.Vector3;
const AT = { x: 30.2, z: -5.0 }; // the middle of the house's front, at the steps; the yard goes south from here
const BACK = -10.6; // nobody walks behind the house: the camera would not see them
const DOOR = { x: AT.x, z: AT.z + 0.6 * S, near: 2.0, open: -76 * Math.PI / 180 };
const VIEW = { in: 0.8, hold: 3.4, out: 0.9 }; // seconds the camera looks at a new house (until the player walks)
const PUFFS = 6;

export function createHouse(G) {
  const { scene, state, fmt, colliders, clamp } = G;
  const H = () => {
    const h = (state.house ??= { lv: 0, seen: false, told: false });
    h.got ??= {}; h.cash ??= 0; h.help ??= state.fest?.help ?? true; // a save from before the house needed goods
    return h;
  };
  const lv = () => state.house?.lv || 0;
  const next = () => HOUSE_LEVELS[lv()];
  const pct = (m) => `+${Math.round((m - 1) * 100)}%`;

  // ----- models -----
  let spec = null;
  const specLoad = fetch(`${DIR}Ukuran.json`).then((r) => r.json()).then((d) => { spec = d.assets; }).catch((e) => console.warn('house sizes not loaded', e));
  const loads = new Map();
  function load(name) {
    let p = loads.get(name);
    if (!p) loads.set(name, p = G.loadPack(`${DIR}GLB/${name}`).then((g) => {
      const root = g.scene.getObjectByName(name);
      const flat = name.startsWith('yard'); // its paths lie on the lawn: pulled towards the camera like the pads, or they vanish in it from afar
      root.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (flat) Object.assign(o.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 }); } });
      root.removeFromParent();
      return root;
    }).catch((e) => { loads.delete(name); throw e; }));
    return p;
  }
  const pair = (n) => Promise.all([load('farmhouse_' + n), load('yard_' + n), specLoad]);
  function drop(o, name) { // a level that never comes back
    o.removeFromParent(); loads.delete(name);
    o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } });
  }
  const root = new THREE.Group(); root.position.set(AT.x, 0, AT.z); root.scale.setScalar(S); scene.add(root);
  let shown = 0, turn = 0, grow = 1, models = null, door = null, chimney = null;
  const boxes = [];
  const solid = (x0, x1, z0, z1) => { const b = { x0, x1, z0, z1 }; boxes.push(b); colliders.push(b); };
  const world = ([x0, x1, z0, z1]) => [AT.x + x0 * S, AT.x + x1 * S, AT.z + z0 * S, AT.z + z1 * S];
  // the house of the level the player has, its yard and what stops people. `before` runs when the models are there (the stage goes)
  async function build(animate, before) {
    const n = lv(), my = ++turn;
    if (!n || n === shown) return;
    const got = await pair(n).catch((e) => { console.warn('house not loaded', e); return null; });
    if (my !== turn || !got) return;
    before?.();
    if (models) { drop(models[0], 'farmhouse_' + shown); drop(models[1], 'yard_' + shown); }
    for (const b of boxes.splice(0)) { const i = colliders.indexOf(b); if (i >= 0) colliders.splice(i, 1); }
    shown = n; models = got.slice(0, 2);
    root.add(...models);
    door = models[0].getObjectByName('Door'); door.rotation.y = 0;
    chimney = models[0].getObjectByName('SmokePoint') || null;
    const a = spec?.['farmhouse_' + n], y = spec?.['yard_' + n];
    const [x0, x1] = a ? world([a.minXYZ[0], a.maxXYZ[0], 0, 0]) : [AT.x - 5, AT.x + 5];
    solid(x0, x1, BACK, AT.z);
    for (const q of y?.halangan || []) solid(...world(q));
    // no loose flowers and stones of the lawn on the paths, in the pool or in the flower beds
    G.clearLawn([[x0, x1, BACK, AT.z], ...[...(y?.halangan || []), ...(y?.jalurBebas || [])].map(world)]);
    if (animate) grow = 0;
    root.scale.set(S, animate ? 0.01 : S, S);
    G.pushOut(G.player.pos); G.pushOut(G.player.pos);
    if (n < HOUSE_LEVELS.length) pair(n + 1).catch(() => {}); // ready for the next one
  }

  // ----- smoke from the chimney: a few round puffs, one draw call -----
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a8a8a }), PUFFS);
  puffs.visible = false; puffs.frustumCulled = false; scene.add(puffs);
  const _m = new THREE.Matrix4(), _p = new V3(), _q = new THREE.Quaternion(), _s = new V3();
  let time = 0;
  function smoke() {
    puffs.visible = !!chimney && grow >= 1;
    if (!puffs.visible) return;
    for (let i = 0; i < PUFFS; i++) {
      const u = (time / 4.2 + i / PUFFS) % 1, k = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7 * (0.7 + 0.8 * u);
      _p.copy(chimney.position).multiplyScalar(S); _p.x += AT.x + 0.7 * u * u + 0.12 * Math.sin(u * 7 + i); _p.y += 0.05 + 1.9 * u; _p.z += AT.z;
      puffs.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(Math.max(1e-3, k))));
    }
    puffs.instanceMatrix.needsUpdate = true;
  }

  // ----- building -----
  function start() { const h = H(); if (h.open || !next()) return; Object.assign(h, { open: true, cash: 0, got: {} }); G.sfx('unlock'); G.save(); }
  // the money and the goods are there. `before`: takes the festival's stage away
  function finish(before) {
    const s = next(), first = !lv();
    Object.assign(H(), { lv: lv() + 1, open: false, cash: 0, got: {} });
    G.save(); G.showDeco(true);
    build(true, before).then(() => {
      if (shown !== lv()) return; // the models did not load: they come with the next start
      G.sfx('unlock'); G.shake(0.3); view = 0;
      for (const [dx, y] of [[-3.5, 2.5], [0, 4], [3.5, 2.5]]) G.burst(new V3(AT.x + dx, y, AT.z + 0.6));
      if (lv() === HOUSE_LEVELS.length) for (const z of [3, 7, 11]) for (const dx of [-3, 3]) G.burst(new V3(AT.x + dx, 1.5, AT.z + z));
    });
    G.toast(`${s.name} ${first ? 'berdiri' : 'selesai'}! Harga jual ${pct(s.gift)} 🏡`, 4);
  }

  // ----- what the board and the list show -----
  const boardText = (share) => (H().open ? [`Tingkat ${lv() + 1}`, share + '%'] : !lv() ? ['Bangun', 'rumah!'] : lv() < 5 ? ['Tingkat', `${lv()} dari 5`] : ['Rumah', 'Mewah']);
  function html(ui, canFestival) {
    const n = lv(), s = next(), total = houseMult(state);
    const gone = n ? '' : `<p class="warn">${H().open ? '' : 'Setelah pembangunan dimulai, festival tidak bisa diadakan lagi. '}Saat Rumah Kecil selesai, panggung dan stan dibongkar, kolam dan saung kembali.</p>`;
    if (s && H().open) return `<p><b>Tingkat ${n + 1} dari 5: ${s.name}</b></p>${ui.project(`Bawa barangnya ke petak <b>TARUH</b> di jalan masuk halaman. Hadiah: semua harga jual ${pct(s.gift)}.`)}${gone}`;
    const list = `<ol class="house">${HOUSE_LEVELS.map((l, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"><b>${i < n ? '✓' : i + 1}</b><div><b>${l.name}</b>${i < n ? '' : `<small>${fmt(l.price)}</small>`}<span>${l.yard}<em>harga jual ${pct(l.gift)}</em></span>${i === n ? ui.goodsRow(l.goods) : ''}</div></li>`).join('')}</ol>`;
    const bonus = n ? `<p class="note">Bonus rumah sekarang: semua harga jual <b>${pct(total)}</b>.</p>` : '';
    if (!s) return `<p>Dari sepetak sawah sampai rumah termewah di desa. Selamat, ini rumahmu!</p>${list}${bonus}`;
    return (n ? `<p>Kamu tinggal di <b>${HOUSE_LEVELS[n - 1].name}</b>. Berikutnya: <b>${s.name}</b>.</p>`
      : '<p>Festival sudah selesai. Sekarang bangun rumahmu sendiri di lahan ini, dari rumah kecil sampai rumah mewah. Setiap tingkat menaikkan <b>semua harga jual</b> untuk seterusnya.</p>')
      + list + bonus + gone
      + `<div class="btns">${canFestival ? ui.button('event', 'Festival Lagi', false, 'plain') : ui.button('later', 'Nanti dulu', false, 'plain')}${ui.button('house', n ? 'Perbesar Rumah' : 'Bangun Rumah', false, 'alt')}</div>`;
  }

  // ----- the camera shows a new house: on a phone it does not fit next to the board -----
  let view = Infinity, camK = 0;
  const eye = new V3(), look = new V3();
  function camera(dt, cam) {
    view += dt;
    if (view > 0.3 && G.still() < 0.1) view = Infinity; // the player walks on
    camK = clamp(camK + (view < VIEW.in + VIEW.hold ? dt / VIEW.in : -dt / VIEW.out), 0, 1);
    document.body.classList.toggle('houseview', camK > 0);
    if (camK <= 0) return null;
    const d = clamp(5.9 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect), 22, 42), a = 50 * Math.PI / 180;
    look.set(AT.x, 0.6, AT.z - 0.6); eye.set(look.x, look.y + d * Math.sin(a), look.z + d * Math.cos(a));
    return { k: camK * camK * (3 - 2 * camK), eye, look };
  }

  function update(dt) {
    time += dt;
    if (!models) return;
    if (grow < 1) { grow = Math.min(1, grow + dt / 0.8); root.scale.y = S * Math.max(0.01, grow * grow * (3 - 2 * grow) * (1 + 0.12 * Math.sin(grow * Math.PI))); }
    const p = G.player.pos, want = Math.hypot(p.x - DOOR.x, p.z - DOOR.z) < DOOR.near ? DOOR.open : 0; // the door opens for the player
    door.rotation.y += (want - door.rotation.y) * Math.min(1, dt * 5);
    smoke();
  }
  return { AT, DOOR, H, lv, next, load, build, start, finish, html, boardText, camera, update, preload: () => pair(Math.min(5, lv() + 1)).catch(() => {}), icon: () => (lv() >= 3 ? 'mansion' : 'farmhouse'), get shown() { return shown; }, get boxes() { return boxes; }, get door() { return door; } };
}
