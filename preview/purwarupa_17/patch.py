import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  keju: { value: 33, h: 0.17, w: 0.2873, d: 0.2873 },\n","  keju: { value: 33, h: 0.17, w: 0.2873, d: 0.2873 },\n  // cake from the bakery (task 17 cake: 0.336 × 0.22 × 0.336 package units); `value` = 2 eggs × 3\n  kue: { value: 18, h: 0.187, w: 0.2856, d: 0.2856 },\n")
r("  { x0: -17.8, x1: 21.5, z1: 19.0, note: 'Lahan lebih luas' },\n  { x0: -17.8, x1: 24.5, z1: 19.0, note: 'Lahan lebih luas' },","  { x0: -17.8, x1: 21.5, z1: 21.0, note: 'Lahan Dapur Kue' },\n  { x0: -17.8, x1: 23.0, z1: 21.0, note: 'Lahan lebih luas' },")
r("const PLANT_TIERS = { mill: MILL_TIERS, creamery: CREAMERY_TIERS };","""const BAKERY = { x: -9.0, z: 17.2, palletAt: 1.91, pad: { x: -6.4, z: 19.6, w: 1.8, d: 1.4 }, take: { x: -11.85, z: 17.2, w: 1.0, d: 1.6 } };
const BAKERY_RATIO = 2, BAKERY_PHYS_MAX = 3;
const BAKERY_TIERS = [
  { name: 'Tungku Kue', speed: 1, q: 1, hopper: 24, pallet: 16, farm: 7, ref: 3, spin: 2.6, axis: 'y' },
  { name: 'Rumah Kue', speed: 1.15, q: 2, hopper: 36, pallet: 24, farm: 7, ref: 6, spin: 1.6, axis: 'z' },
  { name: 'Dapur Kue', speed: 1.3, q: 2, hopper: 50, pallet: 32, farm: 8, ref: 10, spin: 2.6, axis: 'y' },
  { name: 'Toko Roti', speed: 1.45, q: 2, hopper: 70, pallet: 48, farm: 8, ref: 15, spin: 6.0, axis: 'z' },
  { name: 'Pabrik Kue', speed: 1.6, q: 3, hopper: 100, pallet: 64, farm: 9, ref: 22, spin: 6.0, axis: 'z' },
];
const BAKERY_UP = (i) => ({ x: [-1.0, 1.9, 4.8][i % 3], z: i < 3 ? 16.2 : 18.4, w: 2.2, d: 1.7 });
const CAKE_SHARE = 0.5;
const PLANT_TIERS = { mill: MILL_TIERS, creamery: CREAMERY_TIERS, bakery: BAKERY_TIERS };""")
r("CREAMERY_UP(5).z], 6, ' Keju'),\n","""CREAMERY_UP(5).z], 6, ' Keju'),
  { id: 'bakery', name: 'Dapur Kue', icon: '🍰', price: 1e5, req: ['worker_cow'], farm: 7, x: BAKERY.x + 2.1, z: BAKERY.z, w: 2.6, d: 2.2, toast: () => `Dapur Kue dibuka! Meja Kue mulai di Lv ${1 + levelOf('up_kue')}, setara Meja Telur 🍰` },
  { id: 'bakery_lv', name: 'Dapur Kue', icon: '🏠', prices: [3e5, 3e6, 3e7, 3e8], plantTier: 'bakery', req: ['bakery'], farm: 7, ...BAKERY_UP(0) },
  { id: 'bakery_spd', name: 'Kecepatan Panggang', icon: '⚡', first: 3e4, base: 2e5, growth: 3.0, inf: true, prod: 'kue', req: ['bakery'], farm: 7, ...BAKERY_UP(1), toast: 'Dapur Kue makin cepat! ⚡' },
  { id: 'up_kue', name: 'Meja Kue', icon: '🏪', base: 8000, growth: 2.2, inf: true, prod: 'kue', off: 1, req: ['bakery'], farm: 7, ...BAKERY_UP(2), stall: 'kue' },
  { id: 'worker_bakery', name: 'Pegawai Kue', icon: '👨‍🌾', price: 1e5, req: ['bakery'], farm: 7, ...BAKERY_UP(3), toast: 'Pegawai kue mulai kerja! Kue diantar ke meja 🍰' },
  ...workerUpgrades('bakery', 'kue', { spd: [1e5, 4e5, 2e6, 1.5e7, 1.5e8], bag: [3e4, 1.2e5, 6e5, 2.5e6, 1.2e7, 6e7, 2.5e8, 1e9] }, [BAKERY_UP(4).x, BAKERY_UP(4).z], [BAKERY_UP(5).x, BAKERY_UP(5).z], 7, ' Kue'),
""")
r("bigPitch: [0.31, 0.31], side: 1 },\n};","bigPitch: [0.31, 0.31], side: 1 },\n  kue: { x: -8.0, name: 'KUE', icon: '🍰', color: 0xf08fb0, pitch: [0.31, 0.31], bigPitch: [0.31, 0.31], side: 1 },\n};")
r("keju: creameryOpen };\n","keju: creameryOpen, kue: () => bakeryOpen() };\n")
r("const PRODUCED_BY =","""const bakeryOpen = () => levelOf('bakery') > 0;
const bakeryTier = () => Math.min(levelOf('bakery_lv'), BAKERY_TIERS.length - 1);
const BAKERY_STEP = { spd: 0.1 };
PRODUCERS.kue = () => {
  const t = BAKERY_TIERS[bakeryTier()], mult = t.speed * (1 + BAKERY_STEP.spd * levelOf('bakery_spd')) * msMult('bakery_spd');
  return { q: t.q, use: BAKERY_RATIO * t.q, phys: BAKERY_PHYS_MAX, mult };
};
const PRODUCED_BY =""")
r("  return s.rate * ITEMS[type].value * s.mult * stallMult(type) * (type === 'milk' && creameryOpen() ? 1 - CHEESE_SHARE : 1);","""  if (type === 'kue') {
    const e = PRODUCERS.egg();
    return CAKE_SHARE * e.rate / BAKERY_RATIO * ITEMS.kue.value * e.mult * s.mult * stallMult('kue');
  }
  return s.rate * ITEMS[type].value * s.mult * stallMult(type) * (type === 'milk' && creameryOpen() ? 1 - CHEESE_SHARE : type === 'egg' && bakeryOpen() ? 1 - CAKE_SHARE : 1);""")
s=s.replace("['rice', 'egg', 'milk', 'keju']","['rice', 'egg', 'milk', 'keju', 'kue']")
r("  const s = PRODUCERS[type]();\n  return ITEMS[type].value * s.mult * stallMult(type) * s.rate / s.phys;","""  if (type === 'kue') {
    const r = PRODUCERS.egg(), m = PRODUCERS.kue();
    return ITEMS.kue.value * m.q * r.mult * r.rate / r.phys * m.mult * stallMult('kue');
  }
  const s = PRODUCERS[type]();
  return ITEMS[type].value * s.mult * stallMult(type) * s.rate / s.phys;""")
r("const packs = await Promise.all([","const BAKERY_DIR = 'assets/models/tugas17/';\nconst BAKERY_MODELS = ['bakery_1', 'bakery_2', 'bakery_3', 'bakery_4', 'bakery_5', 'cake', 'cake_pallet'];\nconst packs = await Promise.all([")
r("  ...CREAMERY_MODELS.map((n) => CREAMERY_DIR + 'GLB/' + n),\n","  ...CREAMERY_MODELS.map((n) => CREAMERY_DIR + 'GLB/' + n),\n  ...BAKERY_MODELS.map((n) => BAKERY_DIR + 'GLB/' + n),\n")
r("ASSETS.keju = ASSETS.cheese;","ASSETS.kue = ASSETS.cake;\nASSETS.keju = ASSETS.cheese;")
r("milk: '🥛', keju: '🧀' };\n","milk: '🥛', keju: '🧀', kue: '🍰' };\n")
r("const ICON_IMG = {};","const ICON_17 = ['cake', 'bakery', 'bakery_speed'];\nconst ICON_IMG = {};")
r("[...ICON_NAMES, ...ICON_15, ...ICON_16]","[...ICON_NAMES, ...ICON_15, ...ICON_16, ...ICON_17]")
r("`${CREAMERY_DIR}Ikon/${n}.png` :","`${CREAMERY_DIR}Ikon/${n}.png` : ICON_17.includes(n) ? `${BAKERY_DIR}Ikon/${n}.png` :")
r("worker_creamery: 'worker_cow',\n","worker_creamery: 'worker_cow',\n  bakery: 'bakery', bakery_lv: 'bakery', bakery_spd: 'bakery_speed', up_kue: 'stall', worker_bakery: 'worker_coop',\n")
r("  [6, 8.9, 0.6, 2.0, 2.4], // ...the way round the pasture's corner to the barn's crate\n","""  [6, 8.9, 0.6, 2.0, 2.4], // ...the way round the pasture's corner to the barn's crate
  [7, -8.3, 17.6, 9.6, 6.2], // bakery
  [7, 1.4, 17.3, 11.4, 4.6], // ...its upgrades
  [7, -3.4, 16.0, 1.8, 7.0],
  [7, -8.0, 1.0, 6.4, 3.4], // Meja Kue
""")
r("keju: '#E0A21C' };","keju: '#E0A21C', kue: '#D9588A' };")
r("keju: 'cheese' };","keju: 'cheese', kue: 'cake' };")
r("  keju: { el: makeLabel('rate', ''), pos: () => creamery.labelPos(0) }, // above the cheese factory\n","  keju: { el: makeLabel('rate', ''), pos: () => creamery.labelPos(0) }, // above the cheese factory\n  kue: { el: makeLabel('rate', ''), pos: () => bakery.labelPos(0) },\n")
r("(type === 'keju' ? !creamery : ","(type === 'keju' ? !creamery : type === 'kue' ? !bakery : ")
r("let mill = null, creamery = null;","let mill = null, creamery = null, bakery = null;")
r("axis: (t) => CREAMERY_TIERS[t].axis,\n  },\n","""axis: (t) => CREAMERY_TIERS[t].axis,
  },
  bakery: {
    at: BAKERY, rot: -Math.PI / 2, palletAt: BAKERY.palletAt, model: 'bakery_', tiers: BAKERY_TIERS, tierOf: () => bakeryTier(), spd: 'bakery_spd',
    item: 'kue', input: 'egg', pallet: 'cake_pallet', grid: gridLayout(4, 2, 0.46 * PACK_SCALE, 0.40 * PACK_SCALE, ITEMS.kue.h), shown: 64,
    dropText: 'ADON', board: { text: 'PABRIK KUE', bg: '#A81E50' }, axis: (t) => BAKERY_TIERS[t].axis,
  },
""")
r("rateLabels[kind === 'mill' ? 'rice' : 'keju'].el","rateLabels[kind === 'mill' ? 'rice' : cfg.item].el")
r("const plantList = () => [mill, creamery].filter(Boolean);","function buildBakery(animate) { bakery = new Plant('bakery', animate); }\nconst plantList = () => [mill, creamery, bakery].filter(Boolean);")
r("start: new V3(12.2, 0, -6.4), via: [] },\n","start: new V3(12.2, 0, -6.4), via: [] },\n  bakery: { type: 'kue', stall: 'kue', who: 'Pegawai_Ayam', look: { job: '#f08fb0' }, color: 0xf08fb0, start: new V3(-12.6, 0, 15.6), via: [new V3(-14.1, 0, 14.6), new V3(-14.1, 0, 2.2)] },\n")
r("this.kind === 'creamery' ? creamery : null; }","this.kind === 'creamery' ? creamery : this.kind === 'bakery' ? bakery : null; }")
# egg split
r("const COW_TO_CREAMERY = [new V3(9.0, 0, 0.0)];","const COW_TO_CREAMERY = [new V3(9.0, 0, 0.0)];\nconst COOP_TO_BAKERY = [new V3(-3.4, 0, 4.4), new V3(-3.4, 0, 18.6)];")
r("""  wantsCreamery() {
    if (this.kind !== 'cow' || !creamery || creamery.hopper.space <= 0) return false;
    const t = stalls.milk?.table;""","""  get extra() { return this.kind === 'cow' ? creamery : this.kind === 'coop' ? bakery : null; }
  get extraVia() { return this.kind === 'cow' ? COW_TO_CREAMERY : COOP_TO_BAKERY; }
  wantsPlant() {
    const x = this.extra;
    if (!x || x.hopper.space <= 0) return false;
    const t = stalls[this.job.type]?.table;""")
r("this.toPlant = this.wantsCreamery();\n    const via = this.kind === 'cow' && this.toPlant ? COW_TO_CREAMERY : this.job.via;","this.toPlant = this.wantsPlant();\n    const via = this.toPlant ? this.extraVia : this.job.via;")
r("this.toPlant ? creamery : null;","this.toPlant ? this.extra : null;")
r("this.kind === 'cow' && !plant && dest.space <= 0 && this.stack.count && creamery && creamery.hopper.space > 0","!plant && dest.space <= 0 && this.stack.count && this.extra?.hopper.space > 0")
r("this.path = [...COW_TO_CREAMERY];","this.path = [...this.extraVia];")
r("'Upgrade Penggilingan' : 'Upgrade Pabrik Keju'","'Upgrade Penggilingan' : d.plantTier === 'bakery' ? 'Upgrade Dapur' : 'Upgrade Pabrik Keju'")
r("const padPlace = (d) => (d.lane","const MOVED = { up_rice: plaza(2, 2), field2: plaza(2, 1) };\nconst padPlace = (d) => (MOVED[d.id] && bakeryOpen() ? MOVED[d.id] : d.lane")
r("case 'up_milk': case 'up_keju':","case 'up_milk': case 'up_keju': case 'up_kue':")
r("    case 'worker_creamery': workers.push(new Worker('creamery')); break;\n","""    case 'worker_creamery': workers.push(new Worker('creamery')); break;
    case 'bakery': buildBakery(animate); stalls.kue = new Stall('kue', animate); break;
    case 'bakery_lv': bakery?.setTier(bakeryTier(), animate); break;
    case 'bakery_spd': if (animate) bakery?.swell(); break;
    case 'worker_bakery': workers.push(new Worker('bakery')); break;
""")
r("milk: 'susu', keju: 'keju' };","milk: 'susu', keju: 'keju', kue: 'kue' };")
r("  if (d.id === 'creamery' && firstTime) state","  if (d.id === 'bakery' && firstTime) state.levels.up_kue = Math.max(levelOf('up_kue'), levelOf('up_egg'));\n  if (d.id === 'creamery' && firstTime) state")
r("keju: () => creamery.labelPos(-1.5).clone(),","keju: () => creamery.labelPos(-1.5).clone(), kue: () => bakery.labelPos(-1.5).clone(),")
r("[creamery?.takePad, creamery?.stack]]","[creamery?.takePad, creamery?.stack], [bakery?.takePad, bakery?.stack]]")
r("  state.pos = [+player","  state.bowl = bakery ? bakery.hopper.count + bakery.hopper.incoming : 0;\n  state.cakePallet = bakery ? bakery.stack.count + bakery.stack.incoming : 0;\n  state.pos = [+player")
r("player.person.root.position.copy(player.pos);\nplayer.person.root.rotation.y = 0;","""if (bakery) {
  bakery.hopper.count = Math.min(state.bowl || 0, Math.max(bakery.hopper.cap, 4 * PRODUCERS.kue().use));
  for (let i = 0; i < Math.min(state.cakePallet || 0, bakery.stack.cap); i++) bakery.stack.place(makeItem('kue'));
}
player.person.root.position.copy(player.pos);
player.person.root.rotation.y = 0;""")
r("get creamery() { return creamery; },","get creamery() { return creamery; }, get bakery() { return bakery; }, BAKERY_STEP, BAKERY, BAKERY_TIERS,")
open(p,'w').write(s)
s=open(p).read()
r("PLAZA_Z = [-8.6, -6.05, -3.5, -0.95]","PLAZA_Z = [-9.5, -7.35, -5.2, -0.95]")
r("  [1, -9.6, -4.75, 3.0, 10.2],","  [1, -9.6, -5.15, 3.0, 11.0],")
r("  [3, -6.6, -5.6, 3.0, 8.4],","  [3, -6.6, -6.05, 3.0, 9.3],")
r("  [3, -12.6, -4.75, 2.8, 10.2],","  [3, -12.6, -5.15, 2.8, 11.0],")
r("{ id: 'bakery_spd', name: 'Kecepatan Panggang', icon: '⚡', first: 3e4, base: 2e5, growth: 3.0","{ id: 'bakery_spd', name: 'Kecepatan Panggang', icon: '⚡', first: 3e4, base: 2e5, growth: 3.3")
r("base: 8000, growth: 2.2, inf: true, prod: 'kue'","base: 15000, growth: 2.35, inf: true, prod: 'kue'")
for a,b in [("speed: 1.15, q: 2, hopper: 36, pallet: 24, farm: 7","speed: 1.1, q: 2, hopper: 36, pallet: 24, farm: 7"),("speed: 1.3, q: 2, hopper: 50, pallet: 32, farm: 8","speed: 1.2, q: 2, hopper: 50, pallet: 32, farm: 8"),("speed: 1.45, q: 2, hopper: 70, pallet: 48, farm: 8, ref: 15, spin: 6.0, axis: 'z' },\n  { name: 'Pabrik Kue', speed: 1.6","speed: 1.3, q: 2, hopper: 70, pallet: 48, farm: 8, ref: 15, spin: 6.0, axis: 'z' },\n  { name: 'Pabrik Kue', speed: 1.4")]: r(a,b)
open(p,'w').write(s)
s=open(p).read()
r("  ...workerUpgrades('bakery', 'kue',","  { id: 'crew_coop', name: 'Tambah Pegawai Kandang', icon: '👷', prices: [5e4], crew: true, req: ['bakery', 'worker_coop'], farm: 7, x: COOP.x + 4.5, z: 13.5, w: 2.2, d: 1.7, toast: 'Pegawai kandang ke-2 mengantar telur ke Dapur Kue! 👷' },\n  ...workerUpgrades('bakery', 'kue',")
r("    case 'worker_coop': workers.push(new Worker('coop')); break;","""    case 'worker_coop': case 'crew_coop':
      while (workers.filter((w) => w.kind === 'coop').length < Math.min(levelOf('worker_coop'), 1) + levelOf('crew_coop')) workers.push(new Worker('coop'));
      break;""")
r("    this.trips = (this.trips || 0) + 1;","    if (this.kind === 'coop' && levelOf('crew_coop')) return this.idx === 1;\n    this.trips = (this.trips || 0) + 1;")
r("bakery_spd: 'bakery_speed',","bakery_spd: 'bakery_speed', crew_coop: 'worker_coop',")
r("name: 'Tungku Kue', speed: 1, q: 1, hopper: 24","name: 'Tungku Kue', speed: 1, q: 1, hopper: 48")
open(p,'w').write(s)
s=open(p).read()
r("          if (!src.count && this.stack.count > 0) this.setState('deliver');\n","""          // two Pegawai Kandang share the eggs: the one of the shelf waits while it is a bag ahead of the bakery's
          const mate = this.kind === 'coop' && this.idx === 0 && bakery && bakery.hopper.space > 0 && workers.find((w) => w.kind === 'coop' && w.idx === 1);
          const wait = mate && (this.took || 0) - (mate.took || 0) >= Math.min(this.stack.cap, 40);
          if ((!src.count || wait) && this.stack.count > 0) this.setState('deliver');
          else if (wait) { /* leave the eggs */ }
""")
r("transfer(src, this.stack, { dur: 0.25, arc: 0.8 }, batch(this.stack.cap))) { this.timer = 0.12; sfx('pop'); }","this.takeFrom(src)) { this.timer = 0.12; sfx('pop'); }")
r("  get extra() {","  takeFrom(src) {\n    const n = this.stack.count + this.stack.incoming, ok = transfer(src, this.stack, { dur: 0.25, arc: 0.8 }, batch(this.stack.cap));\n    this.took = (this.took || 0) + this.stack.count + this.stack.incoming - n;\n    return ok;\n  }\n  get extra() {")
open(p,'w').write(s)
