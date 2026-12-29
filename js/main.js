// Panen Jaya: idle arcade farm game (three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadBuyerKit } from './buyers.js';
import { createFestival, GIFT } from './festival.js';
import { createForest } from './forest.js';
import { houseMult } from './house.js';
import { createGfx, patch as gfxPatch } from './gfx.js';
import { createProgres } from './progres.js';

const V3 = THREE.Vector3;
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOutBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ================= Balance / config =================
const ITEMS = {
  // h = height of one item (task 05 models: 0.31 / 0.35 / 0.42 package units × 0.85)
  // w × d = footprint in x × z (task 05 Aset.json × 0.85), used to fit the stall counters
  rice: { value: 2, h: 0.2635, w: 0.612, d: 0.2788 },
  egg: { value: 3, h: 0.2975, w: 0.2749, d: 0.2737 },
  milk: { value: 4, h: 0.357, w: 0.2516, d: 0.2516 },
  // rice sack from the mill (task 15B rice_sack: 0.34 × 0.36 × 0.31 package units); `value` = 2 padi × 3
  beras: { value: 10, h: 0.306, w: 0.289, d: 0.2635 },
  // cheese wheel from the cheese factory (task 16B cheese: 0.338 × 0.2 × 0.338 package units); `value` = 2 milk × 3
  keju: { value: 15, h: 0.17, w: 0.2873, d: 0.2873 },
  // cake from the bakery (task 17 cake: 0.336 × 0.22 × 0.336 package units); `value` = 2 eggs × 3
  kue: { value: 11, h: 0.187, w: 0.2856, d: 0.2856 },
};
const BAG_CAPS = [8, 12, 16, 22, 30, 45, 65, 90, 120, 150];
const SPEEDS = [4.2, 5.0, 5.8, 6.6];
// Workers (owner, 26 Dec 2026): one upgrade each, "Upgrade Pegawai" (`wup_<kind>`), level 1-19. Every third level they look and
// work differently (WORKER_FORMS); the levels between make them faster and give them more room in turn.
// WORKER_LEVELS[level - 1] = [m/s, what one of them carries, more money for it]. Robots and drones come as several
// (workerUnits), drones fly straight there. From about level 10 on everything made is carried already, so the golden drones
// raise the price of what they bring (workerBonus). Portals (level 16 for a few hours) went: they emptied the crates and stood
// in the player's way (owner). Level 19, the last one: the UFO (task 20), everything it brings sells for twice the price.
const WORKER_LEVELS = [
  [3.3, 6], [3.8, 6], [3.8, 8],
  [3.8, 12], [4.4, 12], [4.4, 15],
  [4.8, 18], [5.4, 18], [5.4, 23],
  [5.4, 18], [6.0, 18], [6.0, 23],
  [8.0, 20], [9.5, 20], [9.5, 26],
  [10.5, 50, 0.5], [11.5, 50, 0.6], [11.5, 65, 0.75],
  [13.0, 80, 1.0],
];
const WORKER_FORMS = [
  { name: 'Jalan Kaki', icon: 'worker_field' },
  { name: 'Gerobak', model: 'worker_cart', idle: 'PushIdle', go: 'PushRun', tall: 1.0 },
  { name: 'Sepeda Kargo', model: 'worker_bike', idle: 'RideIdle', go: 'Ride', tall: 0.95 },
  { name: 'Robot', model: 'worker_robot', tall: 0.95 },
  { name: 'Drone', model: 'worker_drone', tall: 0.68, fly: true },
  { name: 'Drone Emas', model: 'worker_drone', icon: 'worker_drone_gold', tall: 0.85, fly: true, gold: true, scale: 1.25 },
  // `wide`: takes as much room as a drone that many times as big; `beam`: hovers over things and lifts them in its light
  { name: 'UFO Panen', model: 'worker_ufo', tall: 0.7, fly: true, beam: true, wide: 1.2 },
];
const TRACTOR = { name: 'Traktor Mini', model: 'worker_tractor', idle: 'Drive', go: 'Drive', tall: 0.95 }; // Pegawai Sawah's third form
const wideOf = (spec) => spec.wide || spec.scale || 1;
const formOf = (i) => Math.floor(i / 3); // i = level - 1
const formSpec = (kind, f) => (kind === 'field' && f === 2 ? TRACTOR : WORKER_FORMS[f]);
// egg tray / milk crate capacity by Tambah Ayam / Tambah Sapi level (stays at the last value); the
// building level (`crate` in BARNS) raises it further so big worker bags don't leave half full
const TRAY_CAPS = [30, 40, 50, 60];
const CRATE_CAPS = [20, 28, 36, 44];
// carried stacks (player, workers) are drawn up to just past the top of the screen (recomputed every
// frame from the camera, see updateCarryLimits), so the stack looks endless; the label on the head counts it
const CARRY_LABEL_Y = 2.05;

// Farm layout ("kolom produk", owner's choice 18 Dec 2026, prompt_chatgpt/12_usulan_kolom_produk.png).
// Customers come in from the road at the top (-z) through the gate, pay at the checkout near the gate and
// take from the back (-z) of three shelves in a row at z = 0. Each product has its own column south of its
// shelf: the player fills the shelf from TARUH (+z) and goes straight back to where the product comes from,
// never over another product's pick-up pad. Rice: the field south-west of the rice shelf. Eggs: the coop
// right south of the egg shelf, its product door facing the shelf. Milk: the cow barn east of the milk
// shelf, its product door facing west. The upgrade pads of each building are behind it (south).
// Rice field: plots `pitch` apart (task 06: 1.18 m in package units × 0.85 = 1.003 m game, 0.10 m package gap
// between the soils) from the north-east plot at (x, z), growing west (-x) and south (+z) up to
// 9 × 9. It starts at 4 × 3 next to the rice shelf, grows to 4 × 4 on farm level 1, 6 × 6 on 2, 9 × 6 on 3, 9 × 9 after that
// (FIELD_CAPS). Perluas Sawah adds 4 plots a level (the last level 1).
const FIELD = { x: -5.0, z: 3.4, start: 12, add: 4, size: 9, pitch: 1.18 * 0.85 };
const FIELD_CAPS = [16, 36, 54, 81, 81, 81, 81, 81, 81]; // per farm level: 4 × 4, 6 × 6, 9 × 6, then 9 × 9
const FIELD_MAX = FIELD_CAPS[FIELD_CAPS.length - 1];
// the order plots are added in: rectangles (columns c0..c1 × rows r0..r1), each filled row by row ('r') or
// column by column ('c'), so the field stays close to a rectangle: 4 × 3 → 4 × 4 → 6 × 4 → 6 × 6 → 9 × 6 → 9 × 9
const FIELD_ORDER = [];
for (const [c0, c1, r0, r1, by] of [[0, 3, 0, 2, 'r'], [0, 3, 3, 3, 'r'], [4, 5, 0, 3, 'c'], [0, 5, 4, 5, 'r'], [6, 8, 0, 5, 'c'], [0, 8, 6, 8, 'r']]) {
  if (by === 'r') { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) FIELD_ORDER.push([c, r]); }
  else for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) FIELD_ORDER.push([c, r]);
}
function fieldSlot(k) {
  const [c, r] = FIELD_ORDER[k];
  return [FIELD.x - c * FIELD.pitch, FIELD.z + r * FIELD.pitch];
}
// Animal pens: the middle of the pen's front fence, the side the products come out on (see BARNS).
// The coop's pen goes south from z, its crate is north of it; the barn's pen goes east from x, crate west.
const COOP = { x: 1.2, z: 4.6 };
// The factories' own pens (owner, 29 Dec 2026, places: ChatGPT task 27, plan B): from their first level, whatever the size of the old ones
const COOP2 = { x: -2.0, z: 16.0 }, PASTURE2 = { x: 17.5, z: 8.5 };
const PASTURE = { x: 10.0, z: 4.6 }; // 1 m further east than before 19 Dec 2026: room between the two pens
// The animals' pens and the cheese factory move away as the farm grows (owner, 26 Dec 2026): a little at Farm Lv6, far at Lv8 and
// again at Lv9, so that bringing eggs and milk by hand gets long and drones are worth it. `farms` = the levels at which a
// stage starts; per thing and stage how far it stands from its first place: [east, south, its upgrade pads that much further
// south (the pens get deeper)]. `field`, `crew` = pads that the bigger bakery would hide. The pads of DEFS with `pen` move along.
// The decoration for Lv8 and 9 (ChatGPT task 21) is made for these places: don't move them (prompt_chatgpt/21_hiasan/zona_21.json).
// Only the cheese factory went 3.5 m west at Lv9 since, and got bigger (owner, 27 Dec 2026): the gardens round its north and east
// side become the festival's land. And the barn's pen went 2 m south at Lv9, away from it (its garden Pakan Sapi is north of it now).
const PLACES = {
  farms: [1, 6, 8, 9],
  egg: [[0, 0, 0], [1.2, 0, 0], [0.3, 2.0, 0], [0.3, 2.0, 0]], // (since 29 Dec 2026 it stays 2 m further below the egg shelf at Farm Lv8-9; the garden Taman Pancuran went where it stood: owner)
  milk: [[0, 0, 0], [1.0, -3.0, 0], [8.8, 10.3, 1.3], [11.5, 16.3, 1.3]], // (Farm Lv6-7: 3 m west and 4 m north of where it stood until 29 Dec 2026, room for the new barn)
  egg2: [[0, 0, 0], [0, 0, 0], [0.5, 5.0, 0], [0.5, 5.0, 0]],
  milk2: [[-0.3, -1.0, 0], [-0.3, -1.0, 0], [1.3, 0.55, 0], [4.0, 6.3, 0]], // from Farm Lv8 on north of the old barn, on the land that one had before it got smaller: right below OLAH
  keju: [[0, 0, 0], [0, 0, 0], [-0.8, 6.2, 0], [-1.8, 9.2, 0]],
  olah: [[0, 0, 0], [0, 0, 0], [0.4, 0.6, 0], [1.6, 1.0, 0]], // the OLAH pad, on top of `keju`: in front of the bigger building
  field: [[0, 0, 0], [0, 0, 0], [5.4, 0, 0], [5.4, 0, 0]],
  crew: [[0, 0, 0], [0, 0, 0], [-0.8, 0, 0], [-0.8, 0, 0]],
};
// the new barn's door per stage (1 = east, -1 = west) and the side of its pick-up pad (1 = south, -1 = north)
const BARN2 = { door: [1, 1, -1, -1], pad: [-1, -1, -1, -1] };
const placeAt = (farm) => PLACES.farms.filter((l) => farm >= l).length - 1;
let farmStage = 0; // the stage now (while things move: the one they move to), see setPlaces
// From stage BIG.from on (Farm Lv8) the buildings are bigger. `last`: bigger still at the last stage (Farm Lv9)
const BIG = { from: 2, mill: 1.15, creamery: 1.35, bakery: 1.35, shop: 1.15, last: { creamery: 1.7 } };
// The old coop and barn have the small pens of the factories' own ones from stage SMALL.from on (Farm Lv6, owner 29 Dec 2026: "kecilkan saja ukuran
// kandang lama"; until then they were 1.5 × as big at Farm Lv8 and 9): fence, yard and animals outside as `like` has them
const SMALL = { from: 1, like: { egg: 'egg2', milk: 'milk2' } };
const penCfg = (type, stage = farmStage) => BARNS[stage >= SMALL.from && SMALL.like[type] || type];
const bigger = (what) => (farmStage < BIG.from ? 1 : (farmStage === PLACES.farms.length - 1 && BIG.last[what]) || BIG[what] || 1);
// Two gaps in the top fence (owner, 26 Dec 2026): buyers come in on the west, straight down the aisle, and leave in the
// middle, right behind the checkouts, so nobody walks past checkout 1 on the way in. The way out is not in the east
// corner because the farm is only 2 m wide there at first. Only buyers use them: the player stays inside (BOUNDS).
// `truck`: a third one, only there once Pangkalan Truk is bought (owner, 26 Dec 2026).
const GATES = { in: { x0: -5.4, x1: -3.4 }, out: { x0: -0.6, x1: 1.4 }, truck: { x0: 9.2, x1: 11.6 } };
const gateX = (g) => (g.x0 + g.x1) / 2;
const FENCE_WOOD = 0xc58247, FENCE_WHITE = 0xfff9e9; // fence colours (task 09 Palet.json): outer fence and coop, pasture
// Market (pasar swalayan): the stalls are shelves; buyers take what is on their shopping list from the
// back of the shelves (-z), then pay at a checkout lane north of the stalls, near the gate. Up to 4 lanes,
// side by side: x = the lane where buyers queue (going south from the counter at z), the counter is just
// east of it and the cashier east of the counter. Lane 1 is there from the start (the player serves it
// until Pegawai Kasir is hired); Tambah Kasir opens lanes 2-4, each with its own cashier.
// The lanes are 2.24 package units apart (task 07C, lanePitchX × 0.85 = 1.904 m). Moved 0.7 m west on
// 25 Dec 2026 (owner: the fourth cashier stood on the grass); the dirt in DIRT is wide enough for the aisle and lane 4.
const LANES = { x: [0, 1, 2, 3].map((i) => -2.6 + i * 2.24 * 0.85), z: -7.4, gap: 0.8 };
const AISLE_X = gateX(GATES.in); // buyers walk in along the west side of the lanes, then along z = SHOP_Z behind the shelves
const SHOP_Z = -1.95;
const KASIR_SPEEDS = [1, 1.4, 1.9, 2.5, 3.2, 4]; // Kecepatan Kasir: scan speed of every cashier
const SCAN_TIME = 0.25; // seconds per item at speed 1 (the player too)
// "Perluas Farm": the outer fence grows to the west (x0), the east (x1) and the south (z1); the north side (road,
// gate) never moves. Level 1 is tight around what is open at the start (a small field, the rice shelf, checkout 1,
// the first pads), level 2 holds a 6 × 6 field, level 3 opens the coop's land (and the west column of the upgrade
// plaza), level 4 the pasture's and the rows behind the buildings; level 5 also opens a 3.6 m strip along the west
// side for the rice mill (owner, 20 Dec 2026). Levels 2-9 are 17-55 % larger since 26 Dec 2026 (owner: room for more
// buildings); level 9 is the last one, the land must not keep growing (owner). Layout of 19 Dec 2026, see NEXT_STEPS.md
// "Denah rapat" and "Penggilingan padi".
const FARM_LEVELS = [
  { x0: -11.3, x1: 2.0, z1: 7.8 },
  { x0: -11.3, x1: 3.6, z1: 11.0, note: 'Sawah lebih luas' },
  { x0: -14.2, x1: 9.0, z1: 14.0, note: 'Lahan kandang ayam' },
  { x0: -14.2, x1: 21.0, z1: 17.0, note: 'Lahan peternakan sapi' },
  { x0: -17.8, x1: 23.5, z1: 19.5, note: 'Lahan penggilingan' },
  { x0: -17.8, x1: 26.5, z1: 22.0, note: 'Lahan pabrik keju' },
  { x0: -17.8, x1: 29.5, z1: 24.0, note: 'Lahan lebih luas' },
  { x0: -17.8, x1: 32.5, z1: 26.0, note: 'Lahan lebih luas', far: true },
  { x0: -17.8, x1: 36.0, z1: 28.0, note: 'Lahan terluas', far: true },
];
const FENCE_X0_MIN = Math.min(...FARM_LEVELS.map((f) => f.x0));
// FENCE / BOUNDS follow the fence as it is drawn (also while it slides, see setFence)
const FENCE = { x0: FARM_LEVELS[0].x0, x1: FARM_LEVELS[0].x1, z0: -11, z1: FARM_LEVELS[0].z1 };
// road (owner, 20 Dec 2026: "trotoarnya bisa di perlebar ... muat untuk pejalan kaki, ... jalan rayanya juga bisa di
// perluas sedikit"): 4 m of asphalt (two lanes) and a 1.2 m pavement on each side. The south edge stays just north of the
// farm fence; the road grew northwards, so everything north of it (hall, truck, village) moved 2.4 m north (map 14
// revision 2 from ChatGPT is already made for this road).
const ROAD_Z = -14.4;
const ROAD_HALF = 2, WALK_W = 1.2, ROAD_BAND = ROAD_HALF + WALK_W; // asphalt half width, pavement width, middle to outer edge
const SIDEWALK_Z = ROAD_Z + ROAD_HALF + WALK_W / 2; // the pavement on the farm side, where buyers walk (cars drive on the road)
const NORTH_Z = ROAD_Z - ROAD_BAND; // north edge of the north pavement (-15.2 before the road grew)
const LAYOUT_VERSION = 11;
// Papan Upgrade (owner, 26 Dec 2026): one board with the list of all upgrades, see "Papan Upgrade". Until then 13 pads stood
// on the plaza north of it (x -14..-5, z -10..-2.6), where the Toko Olahan stands now.
const UPGRADE_BOARD = { x: -8.1, z: -0.3, pad: { x: -8.1, z: 1.2, w: 2.0, d: 1.3 } };
// Toko Olahan (ChatGPT task 18, owner 26 Dec 2026): one shop that sells everything the farm processes. It appears by itself,
// free, with the first processed product (the mill opens) and takes the place of the padi shelf. x, z = the middle of its
// front, which faces the camera; it grows to the back and the sides. One TARUH pad (`pad`) in front of its left window for all
// products, buyers stand in front of the right one (`buyers`: the first one's place). `levels`: the highest rack level
// (Rak Beras / Keju / Kue) at which the building gets its next look, shop_2..5.
const SHOP = { x: -9.4, z: -6.0, pad: { x: -10.75, z: -4.2, w: 1.6, d: 1.2 }, buyers: { x: -8.0, z: -4.7 }, levels: [5, 7, 10, 15],
  names: ['Warung Olahan', 'Kedai Olahan', 'Toko Olahan', 'Toko Oleh-Oleh', 'Pusat Oleh-Oleh'] };
// What the shop sells, one line per product. `rack`: its key in
// `stalls` and in the save, its upgrade is up_<rack>; `soon`: what the popup says until it is open.
const SHOP_GOODS = [
  { item: 'beras', rack: 'rice', name: 'Beras', icon: 'rice_sack', open: () => milled(), soon: 'Buka Penggilingan' },
  { item: 'keju', rack: 'keju', name: 'Keju', icon: 'cheese', open: () => creameryOpen(), soon: 'Buka Pabrik Keju' },
  { item: 'kue', rack: 'kue', name: 'Kue', icon: 'cake', open: () => bakeryOpen(), soon: 'Buka Dapur Kue' },
];
const shopGoods = () => SHOP_GOODS.filter((g) => g.open());
// Rice mill (penggilingan, ChatGPT task 15, owner's choice 20 Dec 2026): in the west strip of farm level 5, turned so
// its product door faces the camera (south) and its hopper the field (east). x, z = the product door; the conveyor
// runs south to the pallet, the pick-up pad (AMBIL BERAS) is south of the pallet, the drop pad (GILING) east of the
// hopper. Once the mill is open padi is no longer sold: the padi shelf goes and beras is sold in the Toko Olahan.
const MILL = { x: -15.45, z: 2.2, palletZ: 3.8, pad: { x: -13.1, z: -0.2, w: 1.4, d: 1.8 }, take: { x: -15.45, z: 4.95, w: 1.6, d: 1.0 } };
// 2 padi make one sack worth 10 (padi 2): each padi brings 2.5× as much once milled. The building level (`speed`) and
// Mutu Beras (+25% a level, ×2 at the milestones) raise what a sack brings, as Pupuk does for padi. Prices from
// the simulation of 20 Dec 2026 (see NEXT_STEPS.md): steeper than Pupuk, so the game is about as fast as before up to
// Farm Lv8 and beras ends up level with eggs, not far above them. On screen the mill turns out up to `phys` sacks
// a second. 2 padi are a sack at every level of the building (29 Dec 2026, owner: "mau sebanyak apapun dimasukan pasti langsung habis, jadi yang diproduksi cuman
// sedikit": a sack took up to 6). A sack brings a third of what it did in the factory and there are more of them: in preview/uji_pembeli.js the same money, twice as much
// cheese and cake, half as much more beras. Later that day ("produksi beras banyak banget namun keju dan kue malah sedikit", he made 720 sacks and 250 wheels a minute): the mill
// turns out 5-6 sacks a second and what the field grows over that goes into the price (overfull); 1 milk makes a wheel, 1 egg a cake (preview/uji_pembeli.js, his farm: beras 603 → 357, keju 195 → 387,
// kue 211 → 372 a minute). `q` (sacks' worth in one sack) stays 1.
// ref = Mutu Beras level at which the building has grown to full size; spin = rad/s of its Spin node
// 27 Dec 2026 (owner: "waktu pertama kali dibuka kecepatannya pelan sekali", he could not keep up with the orders; also for cheese and cake): the field made 29 padi a second
// and the new mill took 6, with a pallet of 16 sacks for a bag of 65. Now there is room for 48 and more, the machines make `phys` a second, more
// with every level of the building (Mutu Beras / Keju / Kue only raise the price, owner, 29 Dec 2026), and buyers ask for what the plant can make (Shelf.maxWant). Later that day, from his screenshots
// (Farm Lv5, Rumah Giling, "masih numpuk pembelinya"): the mill stood still 78% of the time, three Pegawai Sawah brought 6 of 27 padi and a sack took 6 of them. So a
// sack takes 2 again up to the Rumah Giling, Pegawai Sawah cut plots next to theirs too (FIELD_MORE) and Pegawai Giling carry four times as much and walk faster.
const MILL_RATIO = 2;
const MILL_TIERS = [
  { name: 'Gubuk Giling', speed: 1, q: 1, phys: 5, hopper: 60, pallet: 60, farm: 5, ref: 3, spin: 2.4 },
  { name: 'Rumah Giling', speed: 1.2, q: 1, phys: 5.25, hopper: 90, pallet: 90, farm: 5, ref: 6, spin: 2.0 },
  { name: 'Kincir Air', speed: 1.4, q: 1, phys: 5.5, hopper: 120, pallet: 120, farm: 6, ref: 10, spin: 1.3 },
  { name: 'Kincir Angin', speed: 1.6, q: 1, phys: 5.75, hopper: 160, pallet: 160, farm: 7, ref: 15, spin: 1.1 },
  { name: 'Pabrik Beras', speed: 1.8, q: 1, phys: 6, hopper: 220, pallet: 200, farm: 8, ref: 22, spin: 6.0 },
];
const MILL_UP = (z) => ({ x: -15.8, z, w: 2.2, d: 1.7 }); // the mill's upgrade pads, in a row south of the pallet
// Cheese factory (pabrik keju, ChatGPT task 16, owner 20 Dec 2026): on the grass north of the pasture, opens at Farm Lv6.
// Not turned: its front (the milk vat, the board of level 5) faces the camera, the product door west. x, z = the product
// door; the conveyor runs west to the pallet (`palletAt` m from the door), AMBIL KEJU west of the pallet, OLAH in front
// of the vat. Milk is still sold raw (owner): cheese is sold in the Toko Olahan, and Pegawai Sapi takes half
// of the milk to OLAH. Same rules as the mill, but 1 milk makes a wheel worth 15 (milk 4), the
// building level and Mutu Keju raise what a wheel brings.
const CREAMERY = { x: 18.6, z: -4.6, palletAt: 1.91, pad: { x: 21.0, z: -2.0, w: 1.4, d: 1.8 }, take: { x: 15.75, z: -4.6, w: 1.0, d: 1.6 } };
const CREAMERY_RATIO = 1;
// Balance of 20 Dec 2026 (preview/sim_seimbang.js, 6 h): with the mill's numbers (levels ×1-1.8, Mutu Keju +25% a level)
// cheese made 55 jt/s against beras 3.3 jt (raw milk is as strong as eggs, the factory multiplied it again), so the levels
// add less (×1-1.6), Mutu Keju +10% a level and ×3 a level dearer, Rak Keju ×2.2 a level dearer: at hour 6 cheese
// 6.1 jt/s, beras 3.3, eggs 2.3, milk 0.7 (without the factory 7.1 jt/s in all).
// spin = rad/s of its Spin node, axis = the Spin node's own axis (task 16A Ukuran.json)
const CREAMERY_TIERS = [
  { name: 'Pondok Keju', speed: 1, q: 1, phys: 7, hopper: 60, pallet: 60, farm: 6, ref: 3, spin: 2.6, axis: 'y' },
  { name: 'Rumah Keju', speed: 1.15, q: 1, phys: 8, hopper: 90, pallet: 90, farm: 6, ref: 6, spin: 1.6, axis: 'z' },
  { name: 'Lumbung Keju', speed: 1.3, q: 1, phys: 9, hopper: 120, pallet: 120, farm: 7, ref: 10, spin: 2.2, axis: 'z' },
  { name: 'Pabrik Susu', speed: 1.45, q: 1, phys: 10, hopper: 160, pallet: 160, farm: 8, ref: 15, spin: 6.0, axis: 'z' },
  { name: 'Pabrik Keju', speed: 1.6, q: 1, phys: 12, hopper: 220, pallet: 200, farm: 9, ref: 22, spin: 6.0, axis: 'z' },
];
// its upgrade pads: two rows of three north of the building (`late` in DEFS: further west once the building is bigger, or it hides them)
const CREAMERY_UP = (i) => ({ x: [19.2, 16.4, 13.6][i % 3], z: i < 3 ? -7.6 : -9.5, w: 2.2, d: 1.7 });
// share of the milk that is made into cheese, for "+X/detik" and the balance (on the farm it depends on where the milk goes)
const CHEESE_SHARE = 0.5;
// Bakery (Dapur Kue, ChatGPT task 17, owner 26 Dec 2026): south of the field, opens at Farm Lv7. Stands as the cheese factory
// does: front (the mixing bowl) to the camera, product door west, pallet and AMBIL KUE west of it, ADON in front of the bowl.
// 1 egg makes a cake worth 11 (egg 3), sold in the Toko Olahan; eggs are still sold raw too. Pegawai Kandang brings every
// other bag to ADON until Pengantar Telur is hired for it. Prices from the simulation, see NEXT_STEPS.md.
const BAKERY = { x: -9.0, z: 17.2, palletAt: 1.91, pad: { x: -6.4, z: 19.6, w: 1.8, d: 1.4 }, take: { x: -11.85, z: 17.2, w: 1.0, d: 1.6 } };
const BAKERY_RATIO = 1;
const BAKERY_TIERS = [
  { name: 'Tungku Kue', speed: 1, q: 1, phys: 7, hopper: 60, pallet: 60, farm: 7, ref: 3, spin: 2.6, axis: 'y' },
  { name: 'Rumah Kue', speed: 1.1, q: 1, phys: 8, hopper: 90, pallet: 90, farm: 7, ref: 6, spin: 1.6, axis: 'z' },
  { name: 'Dapur Kue', speed: 1.2, q: 1, phys: 9, hopper: 120, pallet: 120, farm: 8, ref: 10, spin: 2.6, axis: 'y' },
  { name: 'Toko Roti', speed: 1.3, q: 1, phys: 10, hopper: 160, pallet: 160, farm: 8, ref: 15, spin: 6.0, axis: 'z' },
  { name: 'Pabrik Kue', speed: 1.4, q: 1, phys: 12, hopper: 220, pallet: 200, farm: 9, ref: 22, spin: 6.0, axis: 'z' },
];
// its upgrade pads: two rows of three east of the building, behind the ones of the coop
const BAKERY_UP = (i) => ({ x: [-1.0, 1.9, 4.8][i % 3], z: i < 3 ? 16.2 : 18.4, w: 2.2, d: 1.7 });
const CAKE_SHARE = 0.5; // share of the eggs that is made into cake (as CHEESE_SHARE)
// Order truck (Pesanan Truk, owner 26 Dec 2026): it backs in through its own gate between checkout 4 and the cheese factory,
// cab to the road, and waits `wait` s for an order of 2-3 products, about ORDER.bags × the player's bag in all. Filled:
// every item pays `itemMult` × its price plus `bonus` s of the farm's income; not filled in time: what is loaded pays the
// plain price, nothing is lost. The next truck comes after `away` s. Lowered 26 Dec 2026 (owner: nobody should sit and wait
// for the truck; it was 2× and 60 s): an order is worth 23 s of the farm's income at Farm Lv4, 57 s at Lv8 and 113 s with the
// UFO (before: 65, 112 and 218 s), while a truck comes about every 4 minutes.
const DOCK = { x: 10.4, z: -9.05, pad: { x: 8.3, z: -8.1, w: 1.7, d: 1.5 }, board: { x: 8.0, z: -9.75 } };
const ORDER = { wait: 240, away: 150, bags: 1.8, perItem: 60, itemMult: 1.5, bonus: 20 };
const PLANT_TIERS = { mill: MILL_TIERS, creamery: CREAMERY_TIERS, bakery: BAKERY_TIERS }; // building levels of `plantTier` pads

// Prices of Upgrade Pegawai, level 2-19 (from preview/sim_tempo.js, see NEXT_STEPS.md)
const WUP = {
  field: [60, 400, 1500, 3000, 6000, 2e4, 8e4, 3e5, 1.5e6, 3e6, 6e6, 1.5e7, 3e7, 6e7, 1.5e8, 4e8, 1e9, 2e9],
  coop: [300, 1200, 5000, 1.5e4, 4e4, 2e5, 6e5, 1.5e6, 4e6, 8e6, 1.5e7, 3e7, 6e7, 1.2e8, 2.5e8, 7e8, 1.5e9, 3e9],
  cow: [500, 2000, 1.5e4, 5e4, 1.5e5, 6e5, 1.5e6, 2.5e6, 6e6, 1.2e7, 2e7, 5e7, 1.2e8, 2e8, 3.5e8, 1e9, 2e9, 3.5e9],
  mill: [2000, 2e4, 1.5e5, 4e5, 9e5, 2e6, 4e6, 6e6, 1e7, 2e7, 4e7, 8e7, 1.2e8, 2e8, 3.5e8, 1e9, 2e9, 5e9],
  truck: [3000, 4e4, 7e5, 1.5e6, 2e6, 4e6, 6e6, 1e7, 2e7, 3e7, 6e7, 8e7, 1.2e8, 2.5e8, 5e8, 1.2e9, 2.5e9, 6e9],
  creamery: [4e4, 2e5, 8e5, 2e6, 4e6, 6e6, 1.2e7, 2e7, 3e7, 6e7, 1.2e8, 2.5e8, 4e8, 6e8, 1e9, 2.5e9, 7e9, 1.2e10],
  bakery: [3.5e5, 1e6, 3e6, 6e6, 1e7, 2e7, 3e7, 4e7, 8e7, 1.5e8, 2.5e8, 4e8, 8e8, 1e9, 1.5e9, 5e9, 1.2e10, 2e10],
};

// Upgrades only on the Papan Upgrade (owner, 26 Dec 2026, to try it out): true brings the upgrade pads next to the buildings
// back. New buildings are always bought on their own land.
const GROUND_PADS = false;
const BUILDINGS = new Set(['coop', 'cow', 'mill', 'creamery', 'bakery', 'truck', 'cow2', 'coop2']);
const boardOnly = (d) => d.board || (!GROUND_PADS && !BUILDINGS.has(d.id));

// Unlockable things. pos = pad centre, w/d = pad size.
const DEFS = [
// Balance of 20 Dec 2026 (owner: "lakukan balancing pada semuanya", preview/sim_seimbang.js): Farm Lv8/9 1e6/1e8 → 4e5/2e7,
// Kandang Ayam Lv4/5 2e5/2e8 → 1e5/3e7, growth of the shelves 2 → 1.85 (milk 1.75), feed/fertiliser 1.9 → 1.8 (cow 1.7),
// Mutu Beras 2.6 → 2.45: Farm Lv9 at min 73 (was 149), 1 jt/s at min 92 (was 141), milk no longer far behind.
// Balance of 26 Dec 2026 (owner: "agar pemain tidak upgrade terlalu cepat tapi gak terlalu lama", preview/sim_tempo.js, which
// also counts what the workers can carry): what opens at Farm Lv5-7 costs more (there were 114 purchases in 10 minutes, now at most 54), the
// growth of what is bought for hours is lower (the longest wait in the first three hours: 7.8 → 4.7 minutes).
// Balance of 27 Dec 2026 (owner, playing the Netlify version: "Farm Lv5 sampai Lv9 sudah terasa lama sekali"): everything between ±1.200 and ±1e8 costs about
// half, Farm Lv5-9 a quarter to six tenths, the shelves, feed and fertiliser grow 0.05 less a level. Farm Lv9 at min 79 (was 148), the festival as long as before.
// Balance of 28 Dec 2026, measured by playing the whole game (preview/uji_main_penuh.js: a perfect, a good, an ordinary and an easy-going player): Farm Lv4 stood still for ten
// minutes, the cheese factory and the bakery were bought a minute or two before the next farm level, Lv8 took twice as long as the others. So the buildings of a level
// cost less, the farm after them more (Lv7, Lv8), and Lv4-8 take about 7-15 minutes each.
// Unlimited upgrades (`inf`) cost base × growth^level (`first` = price of level 1 if set): ×1.15 for the ones
// that add animals, steeper for the multipliers (feed, fertiliser, stalls). `prod` is the product they raise, `off` = 1 when the thing already exists at level 0 (the field, the stalls).
// `max` = last level (Perluas Sawah stops when the field is as big as the biggest farm holds); `field`: needs room on the farm.
  { id: 'farm', name: 'Perluas Farm', icon: '🚜', prices: [15, 50, 250, 1500, 1.5e4, 6e5, 8e6, 3e7], farmUp: true, req: ['field2'], board: true },
  { id: 'field2', name: 'Perluas Sawah', icon: '🌾', first: 20, base: 45, growth: 1.45, inf: true, max: Math.ceil((FIELD_MAX - FIELD.start) / FIELD.add), field: true, prod: 'rice', off: 1, req: [], board: true, toast: 'Sawah makin luas! 🌾' },
  { id: 'up_rice', name: 'Meja Padi', icon: '🏪', base: 70, growth: 1.76, inf: true, prod: 'rice', off: 1, req: ['field2'], board: true, stall: 'rice' },
  { id: 'coop', pen: 'egg', name: 'Kandang Ayam', icon: '🐔', price: 45, req: ['farm'], farm: 3, x: COOP.x, z: COOP.z + 1.7, w: 3.8, d: 3.3, toast: 'Kandang ayam dibuka! Telur punya meja sendiri 🥚' },
  { id: 'up_egg', name: 'Meja Telur', icon: '🏪', base: 240, growth: 1.77, inf: true, prod: 'egg', off: 1, req: ['coop'], board: true, stall: 'egg' },
  { id: 'bag', name: 'Tas Besar', icon: '🎒', prices: [35, 90, 200, 400, 1200, 4000, 2e4, 2.5e5, 1.5e6], info: (i) => `muat ${BAG_CAPS[i]}`, req: ['field2'], board: true, toast: () => `Tas muat ${BAG_CAPS[levelOf('bag')]} barang! 🎒` },
  // checkout: Pegawai Kasir serves lane 1; Tambah Kasir stands where the next lane will be (see padPlace)
  { id: 'kasir', name: 'Pegawai Kasir', icon: '💁', price: 80, req: ['coop'], board: true, toast: 'Kasir siap melayani! 💁' },
  { id: 'kasir_spd', name: 'Kecepatan Kasir', icon: '⚡', prices: [300, 1200, 4000, 3e4, 3e5], info: (i) => `${oneDecimal(KASIR_SPEEDS[i])}× cepat`, req: ['kasir'], board: true, toast: 'Kasir makin cepat! ⚡' },
  { id: 'lanes', name: 'Tambah Kasir', icon: '🛒', prices: [250, 2000, 2e4], lane: true, req: ['kasir'], x: LANES.x[1] + 0.45, z: LANES.z, w: 1.7, d: 1.7, toast: () => `Jalur kasir ${1 + levelOf('lanes')} dibuka! 🛒` },
  { id: 'worker_field', name: 'Pegawai Sawah', icon: '👨‍🌾', price: 120, req: ['kasir'], board: true, toast: 'Pegawai sawah mulai kerja! 👨‍🌾' },
  // up to FIELD_CREW Pegawai Sawah (owner, 20 Dec 2026: the padi came too slowly for the mill); they share the plots and
  // the speed / bag upgrades; the pad stands in the row of those upgrades, south-west of the field
  { id: 'crew_field', pen: 'crew', name: 'Tambah Pegawai Sawah', icon: '👨‍🌾', prices: [1500, 8000], crew: true, req: ['worker_field'], farm: 4, x: -9.6, z: 13.6, w: 2.2, d: 1.7,
    toast: () => `Pegawai sawah ke-${1 + levelOf('crew_field')} mulai kerja! 👨‍🌾` },
  { id: 'shoes', name: 'Sepatu Cepat', icon: '👟', prices: [60, 150, 320], req: ['kasir'], board: true, toast: 'Jalan makin cepat! 👟' },
  { id: 'fert', name: 'Pupuk', icon: '🧪', base: 100, growth: 1.72, inf: true, prod: 'rice', req: ['worker_field'], board: true, toast: 'Padi tumbuh lebih cepat! 🧪' },
  { id: 'worker_coop', name: 'Pegawai Kandang', icon: '👷', price: 200, req: ['worker_field'], board: true, toast: 'Pegawai kandang mulai kerja! 👷' },
  { id: 'cow', pen: 'milk', name: 'Peternakan Sapi', icon: '🐄', price: 250, req: ['worker_coop'], farm: 4, x: PASTURE.x + 2.2, z: PASTURE.z, w: 4.4, d: 3.6, toast: 'Peternakan sapi dibuka! Susu punya meja sendiri 🥛' },
  { id: 'up_milk', name: 'Meja Susu', icon: '🏪', base: 1100, growth: 1.69, inf: true, prod: 'milk', off: 1, req: ['cow'], board: true, stall: 'milk' },
  // `capBy`: adds animals only up to what the building of that product holds (BARNS); `tier`: the building upgrade
  { id: 'more_hen', pen: 'egg', name: 'Tambah Ayam', icon: '🐔', base: 100, growth: 1.15, inf: true, prod: 'egg', capBy: 'egg', req: ['coop'], x: COOP.x - 3.0, z: 10.9, w: 2.2, d: 1.7, toast: 'Ayam bertambah! Telur makin banyak 🐔' },
  { id: 'hen_feed', pen: 'egg', name: 'Pakan Ayam', icon: '🌽', base: 200, growth: 1.74, inf: true, prod: 'egg', req: ['more_hen'], x: COOP.x, z: 10.9, w: 2.2, d: 1.7, toast: 'Telur makin bagus, harganya naik! 🌽' },
  { id: 'coop_lv', pen: 'egg', name: 'Kandang Ayam', icon: '🏠', prices: [600, 7000, 1.5e5, 1.5e7], tier: 'egg', req: ['more_hen'], x: COOP.x + 3.0, z: 10.9, w: 2.2, d: 1.7 },
  { id: 'more_cow', pen: 'milk', name: 'Tambah Sapi', icon: '🐄', base: 180, growth: 1.15, inf: true, prod: 'milk', capBy: 'milk', req: ['cow'], x: PASTURE.x + 0.5, z: 9.6, w: 2.2, d: 1.7, toast: 'Sapi bertambah! Susu makin banyak 🐄' },
  { id: 'cow_feed', pen: 'milk', name: 'Pakan Sapi', icon: '🌾', base: 1100, growth: 1.66, inf: true, prod: 'milk', req: ['more_cow'], x: PASTURE.x + 3.5, z: 9.6, w: 2.2, d: 1.7, toast: 'Susu makin bagus, harganya naik! 🌾' },
  { id: 'barn_lv', pen: 'milk', name: 'Kandang Sapi', icon: '🏠', prices: [1200, 1e4, 1.2e5, 2e6], tier: 'milk', req: ['more_cow'], x: PASTURE.x + 6.5, z: 9.6, w: 2.2, d: 1.7 },
  { id: 'worker_cow', name: 'Pegawai Sapi', icon: '🧑‍🌾', price: 450, req: ['cow'], board: true, toast: 'Pegawai sapi mulai kerja! 🧑‍🌾' },
  // worker upgrades: in a row behind their place (south of the field, of the coop's upgrade pads, of the barn's),
  // on land that farm level 4 opens
  workerUpgrade('field', 'sawah', WUP.field, [-6.6, 13.6], 4),
  workerUpgrade('coop', 'kandang', WUP.coop, [COOP.x - 1.5, 13.5], 4),
  workerUpgrade('cow', 'sapi', WUP.cow, [PASTURE.x + 3.5, 12.1], 4),
  // rice mill (west strip of farm level 5): the building where it will stand, then its upgrades in a row south of it
  { id: 'mill', name: 'Penggilingan', icon: '🏭', price: 3500, req: ['worker_field'], farm: 5, x: MILL.x, z: -0.1, w: 2.6, d: 2.2, toast: 'Penggilingan dibuka! Beras dijual di Toko Olahan 🍚' },
  // prices lowered 20 Dec 2026 (owner asked if they were too dear; Pabrik Beras at 1,5e8 took ±80 min to pay back)
  { id: 'mill_lv', name: 'Penggilingan', icon: '🏠', prices: [3e4, 3e5, 2.5e6, 2e7], plantTier: 'mill', req: ['mill'], farm: 5, ...MILL_UP(6.8) },
  { id: 'mill_spd', name: 'Mutu Beras', icon: '🍚', first: 3000, base: 1e4, growth: 2.1, inf: true, prod: 'beras', req: ['mill'], farm: 5, ...MILL_UP(8.9), toast: 'Mutu beras naik, harganya ikut naik! 🍚' },
  { id: 'worker_mill', name: 'Pegawai Giling', icon: '👨‍🌾', price: 2000, req: ['mill'], farm: 5, ...MILL_UP(11.0), toast: 'Pegawai giling mulai kerja! Beras diantar ke toko 🍚' },
  // named "… Giling" (owner, 20 Dec 2026): they stand near the Pegawai Sawah pads, which had the same names
  workerUpgrade('mill', 'giling', WUP.mill, [MILL_UP(0).x, 13.1], 5, ' Giling'),
  // order truck: the pad stands where the truck will park. Its worker and upgrades are only on the Papan Upgrade (`board`)
  { id: 'truck', name: 'Pangkalan Truk', icon: '🚚', price: 2000, req: ['cow'], farm: 4, x: DOCK.x, z: DOCK.z + 0.4, w: 2.2, d: 1.9, toast: 'Pangkalan truk dibuka! Penuhi pesanannya, bonusnya besar 🚚' },
  { id: 'worker_truck', name: 'Pegawai Truk', icon: '👨‍🌾', price: 1.5e4, req: ['truck'], board: true, toast: 'Pegawai truk membantu mengisi pesanan! 🚚' },
  workerUpgrade('truck', 'truk', WUP.truck, null, 0, ' Truk'),
  // cheese factory (north of the pasture, Farm Lv6): the building where it will stand, then its upgrades north of it
  { id: 'creamery', pen: 'keju', name: 'Pabrik Keju', icon: '🧀', price: 8e4, req: ['worker_cow'], farm: 6, x: CREAMERY.x + 2.1, z: CREAMERY.z, w: 2.6, d: 2.2, toast: () => `Pabrik keju dibuka! Keju dijual di Toko Olahan, Rak Keju mulai di Lv ${1 + levelOf('up_keju')} 🧀` },
  { id: 'creamery_lv', pen: 'keju', late: [-5.6, -1.9], name: 'Pabrik Keju', icon: '🏠', prices: [1e6, 4e6, 2e7, 2e8], plantTier: 'creamery', req: ['creamery'], farm: 6, ...CREAMERY_UP(0) },
  { id: 'creamery_spd', pen: 'keju', name: 'Mutu Keju', icon: '🧀', first: 1e5, base: 2e5, growth: 2.15, inf: true, prod: 'keju', req: ['creamery'], farm: 6, ...CREAMERY_UP(1), toast: 'Mutu keju naik, harganya ikut naik! 🧀' },
  { id: 'up_keju', pen: 'keju', name: 'Rak Keju', icon: '🏪', base: 1.2e4, growth: 1.85, inf: true, prod: 'keju', off: 1, req: ['creamery'], farm: 6, ...CREAMERY_UP(2), stall: 'keju' },
  { id: 'worker_creamery', pen: 'keju', late: [-2.8, 0], name: 'Pegawai Keju', icon: '👨‍🌾', price: 1e5, req: ['creamery'], farm: 6, ...CREAMERY_UP(3), toast: 'Pegawai keju mulai kerja! Keju diantar ke toko 🧀' },
  // `to`: a second worker who only brings what the factory needs (owner, 27 Dec 2026: "pegawai khusus untuk keju dan kue"; one Pegawai Sapi for both left it with 0-5% of
  // its vat full while the milk crate was full). They share the upgrades of Pegawai Sapi / Kandang.
  { id: 'crew_cow', name: 'Pengantar Susu', icon: '👷', price: 1.2e5, crew: true, to: 'khusus ke Pabrik Keju', group: 'keju', req: ['creamery', 'worker_cow'], board: true, farm: 6,
    toast: 'Pengantar Susu membawa susu ke Pabrik Keju! 👷' },
  // the factory's own barn: the pads `shift` to the other side of its point where its door looks west
  { id: 'cow2', pen: 'milk2', shift: BARN2.door.map((d) => [d < 0 ? 5 : 0, 0]), name: 'Sapi Pabrik Keju', icon: '🐄', price: 5e4, group: 'keju', req: ['creamery'], farm: 6, x: PASTURE2.x - 2.5, z: PASTURE2.z, w: 4.0, d: 3.0, toast: 'Susu kandang lama sekarang untuk meja dulu. Tambah sapi di sini supaya keju makin banyak! 🧀' },
  { id: 'more_cow2', name: 'Tambah Sapi Pabrik', icon: '🐄', base: 20000, growth: 1.15, inf: true, prod: 'keju', capBy: 'milk2', group: 'keju', req: ['cow2'], board: true, toast: 'Sapi pabrik bertambah! Susu untuk keju makin banyak 🐄' },
  { id: 'barn2_lv', name: 'Kandang Sapi Pabrik', icon: '🏠', prices: [1e5, 1e6, 2e7, 3e8], tier: 'milk2', group: 'keju', req: ['more_cow2'], board: true },
  workerUpgrade('creamery', 'keju', WUP.creamery, [CREAMERY_UP(4).x, CREAMERY_UP(4).z], 6, ' Keju'),
  // bakery (south of the field, Farm Lv7): the building where it will stand, then its upgrades east of it
  { id: 'bakery', name: 'Dapur Kue', icon: '🍰', price: 9e5, req: ['worker_coop'], farm: 7, x: BAKERY.x + 2.1, z: BAKERY.z, w: 2.6, d: 2.2, toast: () => `Dapur Kue dibuka! Kue dijual di Toko Olahan, Rak Kue mulai di Lv ${1 + levelOf('up_kue')} 🍰` },
  { id: 'bakery_lv', name: 'Dapur Kue', icon: '🏠', prices: [5e6, 2e7, 8e7, 4e8], plantTier: 'bakery', req: ['bakery'], farm: 7, ...BAKERY_UP(0) },
  { id: 'bakery_spd', name: 'Mutu Kue', icon: '🍰', first: 8e5, base: 1.5e6, growth: 2.05, inf: true, prod: 'kue', req: ['bakery'], farm: 7, ...BAKERY_UP(1), toast: 'Mutu kue naik, harganya ikut naik! 🍰' },
  { id: 'up_kue', name: 'Rak Kue', icon: '🏪', base: 6e4, growth: 1.8, inf: true, prod: 'kue', off: 1, req: ['bakery'], farm: 7, ...BAKERY_UP(2), stall: 'kue' },
  { id: 'worker_bakery', name: 'Pegawai Kue', icon: '👨‍🌾', price: 9e5, req: ['bakery'], farm: 7, ...BAKERY_UP(3), toast: 'Pegawai kue mulai kerja! Kue diantar ke toko 🍰' },
  workerUpgrade('bakery', 'kue', WUP.bakery, [BAKERY_UP(4).x, BAKERY_UP(4).z], 7, ' Kue'),
  { id: 'crew_coop', pen: 'egg', name: 'Pengantar Telur', icon: '👷', price: 1e6, crew: true, to: 'khusus ke Dapur Kue', group: 'kue', req: ['bakery', 'worker_coop'], farm: 7, x: COOP.x + 1.5, z: 13.5, w: 2.2, d: 1.7,
    toast: 'Pengantar Telur membawa telur ke Dapur Kue! 👷' },
  { id: 'coop2', pen: 'egg2', name: 'Ayam Dapur Kue', icon: '🐔', price: 5e5, group: 'kue', req: ['bakery'], farm: 7, x: COOP2.x, z: COOP2.z + 1.65, w: 3.4, d: 2.7, toast: 'Telur kandang lama sekarang untuk meja dulu. Tambah ayam di sini supaya kue makin banyak! 🍰' },
  { id: 'more_hen2', name: 'Tambah Ayam Pabrik', icon: '🐔', base: 1e5, growth: 1.15, inf: true, prod: 'kue', capBy: 'egg2', group: 'kue', req: ['coop2'], board: true, toast: 'Ayam pabrik bertambah! Telur untuk kue makin banyak 🐔' },
  { id: 'coop2_lv', name: 'Kandang Ayam Pabrik', icon: '🏠', prices: [1e6, 6e6, 6e7, 6e8], tier: 'egg2', group: 'kue', req: ['more_hen2'], board: true },
];
function workerUpgrade(kind, who, prices, at, farm, tag = '') {
  const pen = { coop: 'egg', cow: 'milk', field: 'field', creamery: 'keju' }[kind];
  return { id: 'wup_' + kind, name: 'Upgrade Pegawai' + tag, icon: '⭐', prices, worker: kind, ...(at && pen ? { pen } : {}),
    ...(at ? { x: at[0], z: at[1], w: 2.2, d: 1.7 } : { board: true }), req: ['worker_' + kind], ...(farm ? { farm } : {}),
    info: (i) => workerChange(kind, i - 1, i)[1].split(' · ')[0], // (short: it has to be readable on the pad)
    toast: () => { const i = workerLevel(kind); return i % 3 ? `Pegawai ${who}: ${workerChange(kind, i - 1, i)[1]}! ⭐` : `Pegawai ${who} sekarang jadi ${formSpec(kind, formOf(i)).name}! 🎉`; } };
}
const workerLevel = (kind) => Math.min(levelOf('wup_' + kind), WORKER_LEVELS.length - 1);
// what one of them carries at level i + 1 (`load` in WORKER_JOBS: a bigger bag for a longer way)
const workerCap = (kind, i = workerLevel(kind)) => WORKER_LEVELS[i][1] * (WORKER_JOBS[kind].load || 1);
const workerCrew = (kind) => (levelOf('worker_' + kind) ? 1 + levelOf('crew_' + kind) : 0); // hired
// how many are on the farm: a robot more than were hired, two drones more
function workerUnits(kind, i = workerLevel(kind)) {
  const n = workerCrew(kind), f = formOf(i);
  return n && (f >= 4 ? n + 2 : f === 3 ? n + 1 : n);
}
// golden drones and UFOs: what they bring sells for more. Padi goes to the mill, so Pegawai Sawah's counts for the beras too
// The truck's reward gets 70% of it (owner, 26 Dec 2026): at Farm Lv9 the orders brought up to half of all money.
const moreMoney = (kind, i) => (WORKER_LEVELS[i][2] || 0) * (kind === 'truck' ? 0.7 : 1);
const workerBonus = (kind) => 1 + (levelOf('worker_' + kind) ? moreMoney(kind, workerLevel(kind)) : 0);
const BROUGHT_BY = { rice: ['field'], beras: ['field', 'mill'], egg: ['coop'], milk: ['cow'], keju: ['creamery'], kue: ['bakery'] };
// what changes from level a + 1 to b + 1, as [before, after] for the pads and the Papan Upgrade
// how long a worker of level i stands loading (or unloading) a full load of `cap`: 3 s at level 1, every level 4% of that less, 0.84 s at level 19 (owner, 29 Dec 2026:
// "agar tidak terlalu lama diam"; it was 3 s at every level). handling() = [items at once, s until the next ones]
const loadTime = (cap, i) => 0.12 * Math.min(cap, 25) * (1 - 0.04 * i);
function handling(cap, i) {
  const T = loadTime(cap, i), n = Math.max(1, Math.ceil(cap * 0.12 / T - 1e-6));
  return [n, T * n / cap];
}
function workerChange(kind, a, b) {
  const [from, to] = workerGain(kind, a, b);
  return [from, WORKER_JOBS[kind].load ? `${to} · ambil ${oneDecimal(loadTime(workerCap(kind, b), b))} dtk` : to];
}
function workerGain(kind, a, b) {
  const f = formOf(b), [v0, c0] = [WORKER_LEVELS[a][0], workerCap(kind, a)], [v1, c1] = [WORKER_LEVELS[b][0], workerCap(kind, b)];
  const more = (i) => { const m = moreMoney(kind, i); return `${kind === 'truck' ? 'hadiah' : 'harga jual'} ${m === 1 ? '2×' : `+${Math.round(100 * m)}%`}`; };
  if (f !== formOf(a)) return ['', `jadi ${formSpec(kind, f).name} · ${WORKER_LEVELS[b][2] ? more(b) : `muat ${workerUnits(kind, b) > workerCrew(kind) ? `${workerUnits(kind, b)} × ` : ''}${c1}`}`];
  if (WORKER_LEVELS[b][2]) return [more(a), more(b)];
  if (c1 !== c0) return [`muat ${c0}`, `muat ${c1}`];
  const x = (v) => `${oneDecimal(v / WORKER_LEVELS[0][0])}× cepat`;
  return [x(v0), x(v1)];
}

const DEF_BY_ID = Object.fromEntries(DEFS.map((d) => [d.id, d]));
for (const d of DEFS) if (d.pen) d.at0 = [d.x, d.z]; // where its pad is at stage 0 of PLACES
const BOUNDS = { x0: FENCE.x0 + 0.6, x1: FENCE.x1 - 0.6, z0: FENCE.z0 + 0.6, z1: FENCE.z1 - 0.6 };
const farmLevel = () => 1 + levelOf('farm');
const PLACE0 = { egg: [COOP.x, COOP.z], milk: [PASTURE.x, PASTURE.z], keju: [CREAMERY.x, CREAMERY.z], egg2: [COOP2.x, COOP2.z], milk2: [PASTURE2.x, PASTURE2.z] }; // where they stand at stage 0 of PLACES

// Market stalls: one per product, side by side; the player sells from the front (+z),
// buyers queue behind (-z). Levels 1-4 each have their own model (stall_1..4, ChatGPT task 07A/B) with more
// room and more buyers; past level 4 only the price keeps rising (see stallMult).
// Levels 5-8 (stall_5..8, a big kiosk up to a market hall) have a wider counter (`big`) and
// buyers who want more (`want`).
const STALL_LEVELS = [
  { cap: 12, rate: 1, want: 8 },
  { cap: 20, rate: 0.8, want: 8 },
  { cap: 30, rate: 0.65, want: 8 },
  { cap: 42, rate: 0.52, want: 8 },
  { cap: 70, rate: 0.45, want: 10, big: true, name: 'Kios Besar' },
  { cap: 110, rate: 0.4, want: 12, big: true, name: 'Kios Beratap' },
  { cap: 170, rate: 0.35, want: 14, big: true, name: 'Los Pasar' },
  { cap: 250, rate: 0.3, want: 16, big: true, name: 'Los Pasar Besar' },
];
const stallTier = (lvl) => STALL_LEVELS[Math.min(lvl, STALL_LEVELS.length) - 1];
// pitch = [dx, dz] between the items on the counter (`bigPitch` on the wide counter of levels 5-8); as many
// columns × rows as fit the model's free counter area (clearXZ in tugas07AB/Ukuran.json) are drawn, in as many
// layers as fit 1.70 m (package), the rest is counted in a label. color = StallPaint tint; side = which way buyers leave
const STALL_TYPES = {
  rice: { x: -3.4, name: 'PADI', icon: '🌾', color: 0xd84a3c, pitch: [0.62, 0.3], bigPitch: [0.6, 0.3], side: 1 }, // until the mill is open
  egg: { x: 1.2, name: 'TELUR', icon: '🥚', color: 0xf0a030, pitch: [0.33, 0.3], bigPitch: [0.33, 0.3], side: 1 },
  milk: { x: 5.8, name: 'SUSU', icon: '🥛', color: 0x3f8fe0, pitch: [0.29, 0.29], bigPitch: [0.3, 0.3], side: -1 },
};

// ================= Animal buildings =================
// The animals live in a building that gets bigger as their number grows. "Upgrade Kandang" has 5 levels,
// each with its own Blender model (coop_1..5 / barn_1..5), a bigger pen (w × d) and room for more animals
// (cap). Tambah Ayam / Tambah Sapi adds animals up to that room. Only a few animals roam outside.
// `farm` in each tier = the farm level the building needs (Perluas Farm).
// Each pen has its own frame (see Barn): `at` = the middle of its front fence, `rot` turns the frame so its +z
// (where the products go) points at the shelf: north for the coop, west for the barn. Models: ChatGPT task 08A v2
// (coop_1..5, origin at the back wall, product door -Z) and 08B (barn_1..5, origin at the left wall, door -X);
// `modelRot` turns them inside the frame so their door faces the crate while their front still faces the camera.
// w × d = pen size in that frame (w across, d from the front fence back), so the barn's d runs east along x.
const BARNS = {
  egg: {
    product: 'egg', buy: 'coop', kind: 'chicken', icon: '🐔', item: '🥚', at: COOP, rot: Math.PI, modelRot: Math.PI, yard: 1.5, start: 6, roam: 6, model: 'coop',
    tierId: 'coop_lv', addId: 'more_hen', floor: 'chicken_yard', fence: FENCE_WOOD, unit: 'ayam',
    tiers: [
      { cap: 10, w: 3.8, d: 3.3, farm: 3, crate: 30, name: 'Kandang Kecil' },
      { cap: 25, w: 4.6, d: 3.6, farm: 3, crate: 60, name: 'Kandang Besar' },
      { cap: 50, w: 5.4, d: 4.0, farm: 5, crate: 100, name: 'Lumbung Ayam' },
      { cap: 100, w: 6.2, d: 4.4, farm: 7, crate: 150, name: 'Peternakan Ayam + Silo' },
      { cap: 250, w: 7.0, d: 4.8, farm: 9, crate: 200, name: 'Peternakan Ayam Modern' },
    ],
  },
  milk: {
    product: 'milk', buy: 'cow', kind: 'cow', icon: '🐄', item: '🥛', at: PASTURE, rot: -Math.PI / 2, modelRot: Math.PI / 2, yard: 1.4, start: 3, roam: 3, model: 'barn',
    tierId: 'barn_lv', addId: 'more_cow', floor: 'pasture', fence: FENCE_WHITE, unit: 'sapi',
    tiers: [
      // pens 1.5 m wider on each side and 1.5 m deeper than before 20 Dec 2026 (owner: "pagar kandang sapi juga bisa
      // diperluas lagi"); the front fence with the crate stays, the upgrade pads south of it moved 1 m south
      { cap: 5, w: 6.6, d: 5.9, farm: 4, crate: 20, name: 'Gubuk Sapi' },
      { cap: 12, w: 6.9, d: 6.5, farm: 4, crate: 50, name: 'Kandang Kayu' },
      { cap: 25, w: 7.2, d: 7.3, farm: 6, crate: 90, name: 'Lumbung Sapi' },
      { cap: 50, w: 7.5, d: 7.9, farm: 7, crate: 150, name: 'Lumbung Sapi + Silo' },
      { cap: 100, w: 7.7, d: 8.5, farm: 8, crate: 200, name: 'Peternakan Susu Modern' },
    ],
  },
  // The factories' own pens (task 27): the same buildings, smaller fences that stay as they are at Farm Lv8 and 9 (no BIG). `plant` = what they are for.
  // They share Pakan with the old ones, animals and building levels are their own (owner).
  egg2: {
    product: 'egg', buy: 'coop2', plant: 'kue', kind: 'chicken', icon: '🐔', item: '🥚', at: COOP2, rot: Math.PI, modelRot: Math.PI, yard: 1.25, start: 6, roam: 5, model: 'coop',
    tierId: 'coop2_lv', addId: 'more_hen2', floor: 'chicken_yard', fence: FENCE_WOOD, unit: 'ayam',
    tiers: [
      { cap: 10, w: 3.8, d: 3.3, farm: 7, crate: 30, name: 'Kandang Kecil' },
      { cap: 25, w: 4.4, d: 3.5, farm: 7, crate: 60, name: 'Kandang Besar' },
      { cap: 50, w: 5.0, d: 3.8, farm: 7, crate: 100, name: 'Lumbung Ayam' },
      { cap: 100, w: 5.8, d: 4.2, farm: 7, crate: 150, name: 'Peternakan Ayam + Silo' },
      { cap: 250, w: 6.6, d: 4.7, farm: 9, crate: 200, name: 'Peternakan Ayam Modern' },
    ],
  },
  milk2: {
    product: 'milk', buy: 'cow2', plant: 'keju', kind: 'cow', icon: '🐄', item: '🥛', at: PASTURE2, yard: 1.25, start: 3, roam: 2, model: 'barn',
    // the door east: the frame turned the other way and the building mirrored (`flip`), so its front still faces the camera
    get flip() { return BARN2.door[farmStage] > 0; }, get rot() { return (this.flip ? 1 : -1) * Math.PI / 2; }, get modelRot() { return -this.rot; },
    get side() { return BARN2.door[farmStage] * -BARN2.pad[farmStage]; },
    tierId: 'barn2_lv', addId: 'more_cow2', floor: 'pasture', fence: FENCE_WHITE, unit: 'sapi',
    tiers: [
      { cap: 5, w: 4.0, d: 5.0, farm: 6, crate: 20, name: 'Gubuk Sapi' },
      { cap: 12, w: 4.2, d: 5.4, farm: 6, crate: 50, name: 'Kandang Kayu' },
      { cap: 25, w: 4.3, d: 5.8, farm: 6, crate: 90, name: 'Lumbung Sapi' },
      { cap: 50, w: 4.5, d: 6.2, farm: 8, crate: 150, name: 'Lumbung Sapi + Silo' },
      { cap: 100, w: 5.0, d: 7.6, farm: 9, crate: 200, name: 'Peternakan Susu Modern' },
    ],
  },
};
const OWN_PEN = { keju: 'milk2', kue: 'egg2' }; // the pen that belongs to the factory of ...
const hasPen = (type) => levelOf(BARNS[type].buy) > 0;
const tierIndex = (type) => Math.min(levelOf(BARNS[type].tierId), BARNS[type].tiers.length - 1);
const tierOf = (type) => BARNS[type].tiers[tierIndex(type)];
// animals bought (capped by the building's room)
function animalCount(type) {
  const b = BARNS[type];
  return Math.min(b.start + levelOf(b.addId), tierOf(type).cap);
}

// ================= Incremental economy =================
// Production grows linearly with each upgrade level and doubles at milestone levels. What is shown
// on screen (plots, animals, how fast they produce) is capped, so each item carries the rest of the
// value: item value = unit value × real rate / shown rate. Money per second stays the same either way.
const MILESTONES = [10, 25, 50, 100]; // then every 100 levels
function milestoneCount(lv) {
  let n = 0;
  for (const m of MILESTONES) if (lv >= m) n++;
  if (lv >= 200) n += Math.floor(lv / 100) - 1;
  return n;
}
function nextMilestone(lv) {
  for (const m of MILESTONES) if (lv < m) return m;
  return (Math.floor(lv / 100) + 1) * 100;
}
// level as shown to the player (the field and the stalls start at level 1)
const shownLevel = (d) => levelOf(d.id) + (d.off || 0);
const msMult = (id) => 2 ** milestoneCount(shownLevel(DEF_BY_ID[id]));
// balance of 20 Dec 2026 (owner: many buyers, eggs and milk far too slow): a hen lays every 3 s (was 5), a cow
// gives milk every 3.5 s (was 6.5), with item values lowered to match (5 → 3, 10 → 5.5) so money per animal stays the same; 28 Dec 2026: milk
// every 2.55 s and 4, for feed does not add any milk now (see PHYS_OUT)
const RICE_GROW = 7, EGG_EVERY = 3, MILK_EVERY = 3.5 * 4 / 5.5;
// Eggs / milk per second that come out of the building, by the number of animals: every animal bought adds some, feed only raises the price (owner, 28 Dec 2026:
// "nambah ayam sapi harusnya naik juga produksinya dan pakan mungkin hanya harga produknya"). The first ones add their full share (1 / EGG_EVERY); in a big barn an
// animal adds less, or the phone would have 80 eggs a second to draw and carry, and the rest of its share goes into the price (rate / phys in itemValue).
// [animals, items per second], straight lines between them
const PHYS_OUT = { egg: [[0, 0], [24, 8], [50, 10], [100, 12.5], [250, 16]], milk: [[0, 0], [16, 16 / MILK_EVERY], [50, 9], [100, 12]] };
function physOut(type, n) {
  const P = PHYS_OUT[BARNS[type].product], at = P.findIndex(([k]) => n <= k), i = at < 0 ? P.length - 1 : Math.max(1, at), [a, u] = P[i - 1], [b, v] = P[i];
  return u + (v - u) * Math.min(1, (n - a) / (b - a));
}
// plots bought (level L of Perluas Sawah), limited by the room the farm has (old saves may hold more levels)
const plotsAt = (L) => Math.min(FIELD_MAX, FIELD.start + FIELD.add * L);
const fieldPlots = (lv = farmLevel()) => Math.min(plotsAt(levelOf('field2')), FIELD_CAPS[lv - 1]);
// rate = items per second for real; phys = items per second actually shown
const PRODUCERS = {
  rice() {
    const speed = 1 + 0.25 * levelOf('fert'), ss = Math.min(speed, 4); // shown growth up to ×4 (the field is at most 9 × 9)
    const n = fieldPlots(); // every plot is on screen
    return { rate: n * speed / RICE_GROW, phys: n * ss / RICE_GROW, growTime: RICE_GROW / ss, mult: msMult('field2') * msMult('fert') };
  },
  egg() {
    const n = animalCount('egg'), shown = Math.min(n, 10); // shown = how many hens walk around on screen
    const speed = 1 + 0.25 * levelOf('hen_feed'), rate = n * speed / EGG_EVERY, phys = physOut('egg', n);
    return { count: n, shown, rate, phys, every: shown / phys, mult: msMult('more_hen') * msMult('hen_feed') };
  },
  milk() {
    const n = animalCount('milk'), shown = Math.min(n, 5);
    const speed = 1 + 0.25 * levelOf('cow_feed'), rate = n * speed / MILK_EVERY, phys = physOut('milk', n);
    return { count: n, shown, rate, phys, every: shown / phys, mult: msMult('more_cow') * msMult('cow_feed') };
  },
  egg2: () => penOutput('egg2', EGG_EVERY, 'hen_feed'), milk2: () => penOutput('milk2', MILK_EVERY, 'cow_feed'),
};
function penOutput(type, every, feed) {
  const b = BARNS[type], n = animalCount(type), shown = Math.min(n, 5), rate = n * (1 + 0.25 * levelOf(feed)) / every, phys = physOut(type, n);
  return { count: n, shown, rate, phys, every: shown / phys, mult: msMult(b.addId) * msMult(feed) };
}
// the mill: sacks per second (rate = for real, phys = what comes out of the door)
const milled = () => levelOf('mill') > 0;
const millTier = () => Math.min(levelOf('mill_lv'), MILL_TIERS.length - 1);
// q = sacks' worth in one sack on screen, use = padi it takes, phys = sacks a second on screen at full speed,
// mult = the building level × Mutu Beras
PRODUCERS.beras = () => {
  const t = MILL_TIERS[millTier()], mult = t.speed * (1 + 0.25 * levelOf('mill_spd')) * msMult('mill_spd');
  return { q: t.q, use: MILL_RATIO * t.q, phys: t.phys, mult };
};
// the cheese factory: wheels per second, as the mill
const creameryOpen = () => levelOf('creamery') > 0;
const creameryTier = () => Math.min(levelOf('creamery_lv'), CREAMERY_TIERS.length - 1);
// what one level of Mutu Keju adds (an object so the balance check can try others): 10%, not the mill's 25%
const CREAMERY_STEP = { spd: 0.1 };
PRODUCERS.keju = () => {
  const t = CREAMERY_TIERS[creameryTier()], mult = t.speed * (1 + CREAMERY_STEP.spd * levelOf('creamery_spd')) * msMult('creamery_spd');
  return { q: t.q, use: CREAMERY_RATIO * t.q, phys: t.phys, mult };
};
// the bakery: cakes per second, as the cheese factory
const bakeryOpen = () => levelOf('bakery') > 0;
const bakeryTier = () => Math.min(levelOf('bakery_lv'), BAKERY_TIERS.length - 1);
const BAKERY_STEP = { spd: 0.1 };
PRODUCERS.kue = () => {
  const t = BAKERY_TIERS[bakeryTier()], mult = t.speed * (1 + BAKERY_STEP.spd * levelOf('bakery_spd')) * msMult('bakery_spd');
  return { q: t.q, use: BAKERY_RATIO * t.q, phys: t.phys, mult };
};
// padi a second the field grows over what the mill can take, as a factor (1 = the mill takes it all). It goes into the price of a sack, as with the animals (PHYS_OUT), or
// Pupuk and Perluas Sawah would add nothing once the mill is always busy
const overfull = () => { const m = PRODUCERS.beras(); return Math.max(1, PRODUCERS.rice().phys / (m.phys * m.use)); };
const RAW = { beras: 'rice', keju: 'milk', kue: 'egg' }; // what a processed product is made of
const PRODUCED_BY = { rice: () => true, egg: () => levelOf('coop') > 0, milk: () => levelOf('cow') > 0, keju: creameryOpen, kue: bakeryOpen };
const producing = (type) => PRODUCED_BY[type]();
const STALL_KEY = { beras: 'rice' }; // Rak Beras keeps the levels of Meja Padi
function stallMult(type) { const k = 'up_' + (STALL_KEY[type] || type); return (1 + 0.25 * levelOf(k)) * msMult(k) * GIFT ** (state.fest?.stage || 0) * houseMult(state) * BROUGHT_BY[type].reduce((n, w) => n * workerBonus(w), 1); }
// share of the old barn's milk (the old coop's eggs) that still goes to the factory once that has its own barn: only what the shelf has no room for (owner, 29 Dec 2026).
// Hardly anything in preview/uji_rak.js: buyers take nearly all of it
const SPARE = 0.05;
// milk a second that goes into the cheese factory, eggs into the bakery
function rawFlow(type) {
  const old = PRODUCERS[RAW[type]]().phys, own = OWN_PEN[type];
  return hasPen(own) ? PRODUCERS[own]().phys + SPARE * old : (type === 'keju' ? CHEESE_SHARE : CAKE_SHARE) * old;
}
// what the feed, the animals and their milestones make of one padi / egg / milk that is processed. The factory's own pen starts with a few animals: its first
// ones do not make cheese any cheaper, OWN_WORTH of what it grows to comes on top of what the old barn's animals give (all of it: the festival 30 and the
// house 55 minutes earlier in preview/uji_main_penuh.js, because the shelves also get twice as many eggs and milk now)
const OWN_WORTH = 0.35;
function rawWorth(type) {
  const r = PRODUCERS[RAW[type]](), own = OWN_PEN[type], worth = r.mult * r.rate / r.phys * (type === 'beras' ? overfull() : 1);
  if (!own || !hasPen(own)) return worth;
  const o = PRODUCERS[own](), feed = type === 'keju' ? 'cow_feed' : 'hen_feed';
  return worth + OWN_WORTH * (o.mult * o.rate / o.phys - msMult(feed) * (1 + 0.25 * levelOf(feed)));
}
// money per second a product makes if everything is sold; with the mill open the rice column sells sacks: as many
// as the field's padi make, up to what the mill turns out
function productionOf(type) {
  if (!producing(type)) return 0;
  const s = PRODUCERS[type]();
  if (type === 'rice' && milled()) return s.phys / overfull() / MILL_RATIO * itemValue('beras');
  // milk and cheese: CHEESE_SHARE of the milk goes to the factory once it is open; eggs and cake the same
  if (type === 'keju' || type === 'kue') {
    return rawFlow(type) * rawWorth(type) / (type === 'keju' ? CREAMERY_RATIO : BAKERY_RATIO) * ITEMS[type].value * s.mult * stallMult(type);
  }
  const kept = type === 'milk' && creameryOpen() ? 1 - (hasPen('milk2') ? SPARE : CHEESE_SHARE) : type === 'egg' && bakeryOpen() ? 1 - (hasPen('egg2') ? SPARE : CAKE_SHARE) : 1;
  return s.rate * ITEMS[type].value * s.mult * stallMult(type) * kept;
}
const totalProduction = () => ['rice', 'egg', 'milk', 'keju', 'kue'].reduce((t, k) => t + productionOf(k), 0);
// what one item on screen sells for. A sack carries the value of the padi in it (q sacks' worth, with Perluas Sawah /
// Pupuk and what a field faster than shown adds) times the mill's level and Mutu Beras
function itemValue(type) {
  if (RAW[type]) {
    const m = PRODUCERS[type]();
    return ITEMS[type].value * m.q * rawWorth(type) * m.mult * stallMult(type);
  }
  const s = PRODUCERS[type]();
  return ITEMS[type].value * s.mult * stallMult(type) * s.rate / s.phys;
}

// Big numbers: 999 / 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / then aa, ab, ... az, ba, ...
const SUFFIXES = ['', 'rb', 'jt', 'M', 'T'];
function suffix(t) {
  if (t < SUFFIXES.length) return SUFFIXES[t];
  const k = t - SUFFIXES.length;
  return String.fromCharCode(97 + (Math.floor(k / 26) % 26), 97 + (k % 26));
}
const oneDecimal = (v) => (Math.floor(v * 10 + 1e-9) / 10).toString().replace('.', ',');
function fmt(n) {
  if (!Number.isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 1000) return n < 10 && n % 1 ? oneDecimal(n) : String(Math.floor(n));
  let t = Math.floor(Math.log10(n) / 3), v = n / 1000 ** t;
  if (v >= 1000) { v /= 1000; t++; } else if (v < 1) { v *= 1000; t--; }
  return (v >= 100 ? String(Math.floor(v)) : oneDecimal(v)) + ' ' + suffix(t);
}

// ================= Save state =================
const SAVE_KEY = 'panen-jaya-v1';
const START_POS = [-3.4, 2.8];
let state = { money: 0, levels: {}, paid: {}, tables: {}, stack: [], tray: 0, crate: 0, pos: [...START_POS], seenIntro: false };
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (s && typeof s === 'object') state = Object.assign(state, s);
} catch (e) { /* ignore */ }
// saves from before the stalls were split: one table with mixed items and one money pile
if (Array.isArray(state.table)) {
  for (const t of state.table) state.tables[t] = (state.tables[t] || 0) + 1;
  delete state.table;
}
// saves from before the building upgrades: give the building level that holds the animals already bought
for (const b of Object.values(BARNS)) {
  const added = state.levels[b.addId] || 0;
  if (state.levels[b.tierId] !== undefined || added === 0) continue;
  let t = b.tiers.findIndex((x) => x.cap >= b.start + added);
  if (t < 0) { t = b.tiers.length - 1; state.levels[b.addId] = b.tiers[t].cap - b.start; }
  state.levels[b.tierId] = t;
}
// saves from before Perluas Farm: give the farm level the buildings already bought need
if (state.levels.farm === undefined) {
  let need = 1;
  for (const b of Object.values(BARNS)) {
    if (!state.levels[b.buy]) continue;
    need = Math.max(need, b.tiers[Math.min(state.levels[b.tierId] || 0, b.tiers.length - 1)].farm);
  }
  if (need > 1) state.levels.farm = need - 1;
}
// saves from before the market: one cashier per stall (or one for every stall, older still) becomes as many
// checkout lanes, the first with Pegawai Kasir; money paid into the old cashier pads is given back and the
// money still lying at the stalls, at each lane or in the checkout's money pile goes into the wallet
{
  const old = ['cashier_rice', 'cashier_egg', 'cashier_milk'];
  const n = state.levels.cashier ? 3 : old.filter((id) => state.levels[id]).length;
  if (n && state.levels.kasir === undefined) { state.levels.kasir = 1; state.levels.lanes = n - 1; }
  for (const id of ['cashier', ...old]) {
    delete state.levels[id];
    if (state.paid[id]) { state.money += state.paid[id]; delete state.paid[id]; }
  }
}
{
  const sum = (o) => Object.values(o || {}).reduce((a, v) => a + (+v || 0), 0);
  const old = (typeof state.pile === 'number' ? state.pile : 0) + sum(state.piles) + sum(state.tills);
  // ...and since payments go straight into the wallet, money still lying at the checkout goes there too
  state.money += (+state.till || 0) + old;
  delete state.pile; delete state.piles; delete state.tills; delete state.till;
}
// saves from before the "kolom produk" layout (version 7): the field holds 81 plots (9 × 9) instead of 160, so
// Perluas Sawah levels past the last one are paid back
{
  const d = DEF_BY_ID.field2, L = state.levels.field2 || 0;
  if (L > d.max) {
    for (let l = d.max; l < L; l++) state.money += l === 0 && d.first ? d.first : Math.round(d.base * d.growth ** l);
    state.levels.field2 = d.max;
  }
}
// saves from before the tight layout (version 8, 19 Dec 2026): a new farm level 2 (6 × 6 field) was put in, so an old
// farm level n is the new n + 1 (the field and buildings keep their room)
if ((state.layout ?? 0) < 8 && Object.keys(state.levels).length) state.levels.farm = Math.min(FARM_LEVELS.length - 1, (state.levels.farm || 0) + 1);
// saves from another layout: the old position may now be inside a building
if (state.layout !== LAYOUT_VERSION) { state.pos = [...START_POS]; state.layout = LAYOUT_VERSION; }
// saves from before Upgrade Pegawai (26 Dec 2026): Kecepatan Pegawai (5 levels) and Tas Pegawai (8) became one upgrade. The new
// level is the two added up, or the first one after it at which this worker brings at least as much as before
{
  const SPD = [3.3, 3.8, 4.4, 5.0, 5.8, 6.6], CAP = [6, 10, 15, 25, 40, 60, 90, 120, 150], WAY = { field: 8, coop: 3, cow: 4, mill: 11, truck: 16, creamery: 28, bakery: 24 };
  // items a second: there and back, loading and unloading (Pegawai Sawah: from plot to plot)
  const flow = (kind, way, v, cap, n = 1) => n * cap / (2 * way / v + (kind === 'field' ? cap * (1.3 / v + 0.1) : 0.22 * cap / Math.ceil(cap / 25)));
  for (const [kind, way] of Object.entries(WAY)) {
    const a = state.levels['wspd_' + kind], b = state.levels['wbag_' + kind];
    if (a !== undefined || b !== undefined) {
      const was = flow(kind, way, SPD[a || 0], CAP[b || 0]);
      const crew = 1 + (state.levels['crew_' + kind] || 0);
      let i = Math.min((a || 0) + (b || 0), 14);
      while (i < 14 && flow(kind, way, ...WORKER_LEVELS[i], 1 + Math.max(0, formOf(i) - 2) / crew) < was) i++;
      state.levels['wup_' + kind] = Math.max(state.levels['wup_' + kind] || 0, i);
    }
    for (const id of ['wspd_' + kind, 'wbag_' + kind]) { delete state.levels[id]; if (state.paid[id]) { state.money += state.paid[id]; delete state.paid[id]; } }
  }
}
let resetting = false;

// ================= Renderer / scene =================
const canvas = $('game');
const isMobile = matchMedia('(pointer: coarse)').matches;
const LIGHT = { exposure: 0.85, sky: 0xfff4e2, ground: 0xb4cf86, skyI: 2.1, sun: 0xffe9cc, sunI: 2.2, shadow: 0.72 };
function addLights(sc) {
  const sky = new THREE.HemisphereLight(LIGHT.sky, LIGHT.ground, LIGHT.skyI);
  sc.add(sky);
  const sun = new THREE.DirectionalLight(LIGHT.sun, LIGHT.sunI);
  sun.shadow.intensity = LIGHT.shadow; // lighter shadows, as in the renders
  sc.add(sun);
  sun.userData.sky = sky;
  return sun;
}
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// Every material is Lambert (owner's choice, 19 Dec 2026: the GLB's own PBR was heavy on phones), so there is no
// environment map: a bright warm sky light from all sides stands in for the soft studio light of ChatGPT's Blender
// renders, a warm sun gives light shadows, Neutral tone mapping keeps colours deep instead of clipping.
// The same lights light the hero portraits (addLights).
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = LIGHT.exposure;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ad8ff);
const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 260);

const sun = addLights(scene);
sun.castShadow = true;
// the evening of the festival: k = 0 day .. 1 night. Only the same two lights change, so no shader is built again
const NIGHT = { back: new THREE.Color(0x16234f), sky: new THREE.Color(0x8fa6ff), ground: new THREE.Color(0x4a5a86), sun: new THREE.Color(0xa9bcff), skyI: 0.95, sunI: 0.55 };
const DAY = { back: scene.background.clone(), sky: new THREE.Color(LIGHT.sky), ground: new THREE.Color(LIGHT.ground), sun: new THREE.Color(LIGHT.sun) };
let nightNow = 0, forest = null; // forest: js/forest.js, see showForest
function setNight(k) {
  nightNow = k;
  const h = sun.userData.sky, mix = (a, b) => a + (b - a) * k;
  scene.background.lerpColors(DAY.back, NIGHT.back, k);
  h.color.lerpColors(DAY.sky, NIGHT.sky, k); h.groundColor.lerpColors(DAY.ground, NIGHT.ground, k); h.intensity = mix(LIGHT.skyI, NIGHT.skyI);
  sun.color.lerpColors(DAY.sun, NIGHT.sun, k); sun.intensity = mix(LIGHT.sunI, NIGHT.sunI);
  forest?.setNight(k);
}
sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4; // softer shadow edges
scene.add(sun, sun.target);
const gfx = createGfx({ scene, renderer, sun, rand, $ }); // the effects of the menu Grafis

// ================= Mesh helpers =================
const matCache = new Map();
function mat(color) {
  let m = matCache.get(color);
  if (!m) { m = new THREE.MeshLambertMaterial({ color }); matCache.set(color, m); }
  return m;
}
const geoCache = new Map();
function geo(key, fn) {
  let g = geoCache.get(key);
  if (!g) { g = fn(); geoCache.set(key, g); }
  return g;
}
function mesh(g, color, shadow = true) {
  const m = new THREE.Mesh(g, typeof color === 'number' ? mat(color) : color);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
const boxM = (w, h, d, c, s) => mesh(geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, s);
const cylM = (rt, rb, h, c, seg = 12, s) => mesh(geo(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), c, s);
const sphM = (r, c, seg = 14, s) => mesh(geo(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7))), c, s);
const coneM = (r, h, c, seg = 8, s) => mesh(geo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), c, s);
function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

// ================= ChatGPT model packages =================
// Every GLB material (PBR + 64 × 64 palette texture with nearest filtering) becomes a MeshLambertMaterial with the same
// texture, colour, side and name: much cheaper per pixel on phones (owner's choice, 19 Dec 2026). One per source material.
function lambertize(root) {
  const made = new Map();
  const conv = (m) => {
    let l = made.get(m);
    if (!l) {
      l = new THREE.MeshLambertMaterial({ name: m.name, color: m.color, map: m.map, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest });
      made.set(m, l); m.dispose();
    }
    return l;
  };
  root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
  return root;
}
const UFO_DIR = 'assets/models/tugas20/'; // ChatGPT task 20: the UFO, the last form of Upgrade Pegawai
const ASSETS = {};
// ChatGPT task 05 (assets/models/tugas05/Panen_Jaya_05.glb): rice, egg, milk, egg_crate, milk_crate and the
// chicken and cow (+ _brown) with their own rigs.
// Each asset = a group the game moves, scales and pops in, holding the GLB root at PACK_SCALE (package units
// are game ÷ 0.85). Materials are made Lambert by loadPack (palette texture kept).
const PACK_SCALE = 0.85;
// crate grids from the package's Aset.json (package units): columns × rows and spacing in x × z
// game ground covered per second by Walk at timeScale 1 (package speed × 0.85)
const ANIMAL_GAIT = { chicken: 1.06 * PACK_SCALE, cow: 0.59 * PACK_SCALE };
const CRATE_GRID = { egg: [5, 2, 0.39, 0.35], milk: [4, 2, 0.38, 0.33] };
const ANIMAL_CLIPS = {}; // root name → { Idle, Walk, Peck | Graze }
// ChatGPT packages: task 05 (items, crates, animals), 06 (soil, rice_plant), 08A v2 (coop_1..5), 08B (barn_1..5), 08C (the modular
// conveyor: conveyor, conveyor_leg, conveyor_slat) and 09 (the surroundings, one GLB per model, see ENV_MODELS).
// Hosts that can't serve .glb get the same file as base64 in .json.
async function loadPack(path) {
  const loader = new GLTFLoader();
  let gltf;
  try {
    gltf = await loader.loadAsync(path + '.glb');
  } catch (e) {
    const { glb } = await (await fetch(path + '.json')).json();
    const bytes = Uint8Array.from(atob(glb), (c) => c.charCodeAt(0));
    gltf = await loader.parseAsync(bytes.buffer, '');
  }
  lambertize(gltf.scene);
  return gltf;
}
// task 09 (assets/models/tugas09/): every model in its own GLB, names as in its Ukuran.json
const ENV_DIR = 'assets/models/tugas09/';
// task 21 (assets/models/tugas21/): the farm's decoration, 33 models that share one palette. 18 of them are remakes of trees, bushes and
// yard things of tasks 09 and 13 under the same names; the village uses those too. One material draws them all (decoMaterial)
const DECO_DIR = 'assets/models/tugas21/';
const DECO_SPEC = await fetch(DECO_DIR + 'Ukuran.json').then((r) => r.json()).catch(() => null);
const REMADE = new Set(['tree_1', 'tree_2', 'tree_3', 'tree_4', 'tree_5', 'bush_1', 'bush_2', 'hay', 'tuft', 'flowers', 'stone', 'lamp_post', 'bench', 'well', 'cart', 'bicycle', 'planter', 'garden_bed']);
// What of the decoration stands between the camera and the player is drawn as a sieve, so the player stays in sight (as the
// buildings do with Fader, but these are merged into big meshes, so it is done per pixel)
const decoSee = { value: new THREE.Vector3(0, -99, 0) };
let decoMat = null;
function decoMaterial(m) {
  if (decoMat) return decoMat;
  decoMat = m;
  m.name = 'Deco';
  m.onBeforeCompile = (sh) => {
    gfxPatch(m, sh);
    sh.uniforms.uSee = decoSee;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSee;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 seeP = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        seeP = instanceMatrix * seeP;
      #endif
      vSee = (modelMatrix * seeP).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSee;\nuniform vec3 uSee;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      vec3 seeD = normalize(cameraPosition - uSee), seeQ = vSee - uSee;
      float seeT = dot(seeQ, seeD);
      if (seeT > 0.7 && vSee.y > 0.75) {
        float seeK = 0.72 * (1.0 - smoothstep(0.75, 1.35, length(seeQ - seeD * seeT)));
        if (seeK > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
      }`);
  };
  return decoMat;
}
const remade = (root) => { root.traverse((o) => { if (o.isMesh) o.material = decoMaterial(o.material); }); return root; };
const ENV_MODELS = ['hall', 'truck', 'tree_1', 'tree_2', 'tree_3', 'bush_1', 'bush_2', 'hay', 'fence_post', 'fence_rail', 'tuft', 'flowers', 'stone'];
// task 15 (assets/models/tugas15/GLB/): the rice mill mill_1..5, the rice sack and its pallet, one GLB per model
const MILL_DIR = 'assets/models/tugas15/';
const MILL_MODELS = ['mill_1', 'mill_2', 'mill_3', 'mill_4', 'mill_5', 'rice_sack', 'rice_pallet'];
// task 16 (assets/models/tugas16/GLB/): the cheese factory creamery_1..5, the cheese wheel and its pallet
const CREAMERY_DIR = 'assets/models/tugas16/';
const CREAMERY_MODELS = ['creamery_1', 'creamery_2', 'creamery_3', 'creamery_4', 'creamery_5', 'cheese', 'cheese_pallet'];
// task 17 (assets/models/tugas17/GLB/): the bakery bakery_1..5, the cake and its pallet
const BAKERY_DIR = 'assets/models/tugas17/';
const BAKERY_MODELS = ['bakery_1', 'bakery_2', 'bakery_3', 'bakery_4', 'bakery_5', 'cake', 'cake_pallet'];
// task 18 (assets/models/tugas18/GLB/): the board of Papan Upgrade; shop_1..5 load when needed (loadShopModel)
const SHOP_DIR = 'assets/models/tugas18/';
const SHOP_MODELS = ['upgrade_board'];
const packs = await Promise.all([
  ...['tugas05/Panen_Jaya_05', 'tugas06/Panen_Jaya_06', 'tugas08A_v2/Panen_Jaya_08A_v2', 'tugas08B/Panen_Jaya_08B', 'tugas08C/Panen_Jaya_08C'].map((p) => 'assets/models/' + p),
  ...ENV_MODELS.map((n) => (REMADE.has(n) ? DECO_DIR : ENV_DIR) + 'GLB/' + n),
  ...MILL_MODELS.map((n) => MILL_DIR + 'GLB/' + n),
  ...CREAMERY_MODELS.map((n) => CREAMERY_DIR + 'GLB/' + n),
  ...BAKERY_MODELS.map((n) => BAKERY_DIR + 'GLB/' + n),
  ...SHOP_MODELS.map((n) => SHOP_DIR + 'GLB/' + n),
].map(loadPack));
for (const gltf of packs) {
  const roots = [...gltf.scene.children];
  for (const root of roots) {
    const g = new THREE.Group();
    g.name = root.name;
    root.scale.setScalar(PACK_SCALE);
    g.add(root);
    if (REMADE.has(root.name)) remade(root);
    root.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      if (o.isSkinnedMesh) g.userData.skinned = true;
      // the loader may add a suffix to the second marker (StackBase_1)
      if (/^StackBase(?:[._]?\d+)?$/.test(o.name)) g.userData.stackBase = o.position.y * PACK_SCALE;
      // buildings: where the products come out (game units, in the root's frame)
      if (o.name.startsWith('ProductExit') || o.userData.name === 'ProductExit') g.userData.exit = o.position.clone().multiplyScalar(PACK_SCALE);
    });
    ASSETS[root.name] = g;
  }
  // clip names repeat (every animal has Idle and Walk): match each clip to its rig by the bone it animates
  const byLength = roots.map((r) => r.name).sort((a, b) => b.length - a.length);
  for (const clip of gltf.animations) {
    const bone = clip.tracks[0].name.split('.')[0];
    const root = byLength.find((n) => bone.startsWith(n + '_'));
    if (root) (ANIMAL_CLIPS[root] ??= {})[clip.name] = clip;
  }
}
ASSETS.beras = ASSETS.rice_sack; // the item is called beras in the game
ASSETS.keju = ASSETS.cheese; // ...the cheese wheel keju
ASSETS.kue = ASSETS.cake; // ...and the cake kue
function asset(name) { const a = ASSETS[name]; return a.userData.skinned ? cloneSkinned(a) : a.clone(); }
// ChatGPT task 07A/B: market stalls stall_1..8, one GLB per visual level (assets/models/tugas07AB/GLB/stall_N.glb,
// .json base64 fallback like the other packs). Ukuran.json (the manifest) gives each level's free counter area
// (clearXZ) and SignArea size. A file is loaded the first time a stall needs that level and cached (one promise
// per file; `stallTpl` holds the finished ones); every stall clones the template. If a file can't be loaded the
// stall shows no model at that level (the items, sign pad and collider stay).
const STALL_DIR = 'assets/models/tugas07AB/';
const STALL_SPEC = await fetch(STALL_DIR + 'Ukuran.json').then((r) => r.json()).catch(() => null);
const stallSpec = (n) => STALL_SPEC?.models?.find((m) => m.root === 'stall_' + n);
const STALL_STACK_MAX = 1.7; // package units: the tallest stack the stall models leave room for
const stallLoads = new Map(), stallTpl = new Map();
function loadStallModel(n) {
  let p = stallLoads.get(n);
  if (!p) {
    p = loadPack(STALL_DIR + 'GLB/stall_' + n).then((gltf) => {
      const root = gltf.scene.getObjectByName('stall_' + n);
      const base = root?.getObjectByName('StackBase'), sign = root?.getObjectByName('SignArea');
      if (!base || !sign) throw new Error(`stall_${n}.glb: stall_${n} / StackBase / SignArea missing`);
      root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      sign.castShadow = false;
      // the origin stays where the model has it (no re-centring: the level 1 umbrella is off to one side)
      root.scale.setScalar(PACK_SCALE);
      const g = new THREE.Group(); g.name = root.name; g.add(root);
      const spec = stallSpec(n)?.SignArea, bb = new THREE.Box3().setFromBufferAttribute(sign.geometry.attributes.position);
      g.userData = { stackBase: base.position.y * PACK_SCALE, signW: spec?.width ?? bb.max.x - bb.min.x, signH: spec?.height ?? bb.max.y - bb.min.y };
      return g;
    }).catch((e) => { console.warn(e); return null; }).then((g) => { stallTpl.set(n, g); return g; });
    stallLoads.set(n, p);
  }
  return p;
}
// the levels the stalls show at the start, before the first frame (the other levels load when needed)
await Promise.all((milled() ? ['egg', 'milk'] : ['rice', 'egg', 'milk']).map((t) => loadStallModel(Math.min(8, 1 + (state.levels['up_' + t] || 0)))));
// ChatGPT task 18: the Toko Olahan shop_1..5, one GLB per look, loaded and kept like the stalls. Its origin is the middle of
// its front. DropPoint / PickPoint: the windows where products go in and come out; SignArea and StockArea: the boards the
// game draws on (sizes in Ukuran.json, the same as here).
const SHOP_BOARDS = [[[1.78, 0.445], [3.6, 0.9]], [[2.196, 0.549], [4.2, 1.0]], [[2.384, 0.596], [4.8, 1.1]], [[2.594, 0.6485], [5.2, 1.2]], [[2.945, 0.73625], [5.6, 1.2]]];
const shopLoads = new Map();
function loadShopModel(n) {
  let p = shopLoads.get(n);
  if (!p) {
    p = loadPack(`${SHOP_DIR}GLB/shop_${n}`).then((gltf) => {
      const root = gltf.scene.getObjectByName('shop_' + n);
      for (const k of ['DropPoint', 'PickPoint', 'SignArea', 'StockArea']) if (!root?.getObjectByName(k)) throw new Error(`shop_${n}.glb: ${k} missing`);
      root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      root.scale.setScalar(PACK_SCALE);
      return root;
    }).catch((e) => { console.warn(e); return null; });
    shopLoads.set(n, p);
  }
  return p;
}
const shopRacks = () => shopGoods().map((g) => 1 + (state.levels['up_' + g.rack] || 0));
const shopLook = () => { const top = Math.max(1, ...shopRacks()); return 1 + SHOP.levels.filter((l) => top >= l).length; };
if (milled()) await loadShopModel(shopLook());
// ChatGPT task 07C: the checkout counter, one GLB for every lane (assets/models/tugas07C/checkout.glb, .json base64
// fallback like the other packs). Its root `checkout` stands in the middle of the footprint on the ground, front (+z)
// towards the queue; it is used as it is (no re-centring), at PACK_SCALE once. Every lane clones it (geometry and the
// Fixed material, Lambert with the 64 × 64 palette, stay shared). It loads alongside the
// characters and is ready before the lanes are built; if it can't be loaded the lanes have no counter model (the
// collider, cashier and queue still work). Sizes from Ukuran.json (package units, counter frame); ScanPoint and SignArea are read from the GLB.
const CHECKOUT = {
  customerX: -0.59, cashierX: 0.73, // where the buyer at the counter and the cashier stand
  body: { hw: 0.32, z0: -0.794, z1: 0.75 }, // the solid counter (lip ±0.32, back of the pole frame, front end)
  belt: { y: 1.02, hw: 0.2, front: 0.675, back: -0.195 }, // belt top: x ±0.2, items come from the front end
  surfaceY: 0.99, // counter top, where a scanned item is put down
  scan: new V3(0, 1.105, -0.281), // ScanPoint, replaced by the GLB's own
};
let checkoutTpl = null;
const checkoutLoad = loadPack('assets/models/tugas07C/checkout').then((gltf) => {
  const root = gltf.scene.getObjectByName('checkout');
  const scan = root?.getObjectByName('ScanPoint'), sign = root?.getObjectByName('SignArea');
  if (!scan || !sign) throw new Error('checkout.glb: checkout / ScanPoint / SignArea missing');
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  sign.castShadow = false;
  CHECKOUT.scan.copy(scan.position);
  root.scale.setScalar(PACK_SCALE);
  const bb = new THREE.Box3().setFromBufferAttribute(sign.geometry.attributes.position);
  root.userData = { signW: bb.max.x - bb.min.x, signH: bb.max.y - bb.min.y };
  checkoutTpl = root;
}).catch((e) => console.warn(e));
// task 09 fences: the GLB's Paint (grey wood grain) times a colour, one material per colour (Palet.json fenceTint)
const paintMats = new Map();
function paintFence(obj, color = FENCE_WOOD) {
  obj.traverse((o) => {
    if (!o.isMesh || o.material.name !== 'Paint') return;
    let m = paintMats.get(color);
    if (!m) { m = o.material.clone(); m.color.set(color); paintMats.set(color, m); }
    o.material = m;
  });
  return obj;
}

// ================= Tweens / flying objects =================
const tweens = [];
function popIn(obj, dur = 0.5, delay = 0) {
  obj.scale.setScalar(0.001);
  tweens.push({ obj, t: -delay, dur });
}
function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    const k = clamp(tw.t / tw.dur, 0, 1);
    tw.obj.scale.setScalar(Math.max(0.001, easeOutBack(k)));
    if (k >= 1) { tw.obj.scale.setScalar(1); tweens.splice(i, 1); }
  }
}

const flyers = [];
const _tmp = new V3();
function fly(obj, getTarget, { dur = 0.32, arc = 1.1, onDone } = {}) {
  const start = new V3();
  obj.getWorldPosition(start);
  if (obj.parent) obj.parent.remove(obj);
  scene.add(obj);
  obj.position.copy(start);
  flyers.push({ obj, start, getTarget, t: 0, dur, arc, onDone });
}
function updateFlyers(dt) {
  for (let i = flyers.length - 1; i >= 0; i--) {
    const f = flyers[i];
    f.t += dt / f.dur;
    const k = Math.min(1, f.t);
    const target = f.getTarget();
    f.obj.position.lerpVectors(f.start, target, k);
    f.obj.position.y += Math.sin(Math.PI * k) * f.arc;
    if (k >= 1) {
      flyers.splice(i, 1);
      if (f.onDone) f.onDone(f.obj); else scene.remove(f.obj);
    }
  }
}

// ================= Items =================
const billTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#5fd34a'; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = '#2f8f25'; g.lineWidth = 6; g.strokeRect(6, 6, 116, 52);
  g.fillStyle = '#2f8f25'; g.beginPath(); g.arc(64, 32, 13, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#9af08a'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const billMats = [mat(0x4cb83c), mat(0x4cb83c), new THREE.MeshLambertMaterial({ map: billTex }), mat(0x3e9e30), mat(0x4cb83c), mat(0x4cb83c)];
function makeBill(value) {
  const m = new THREE.Mesh(geo('bill', () => new THREE.BoxGeometry(0.5, 0.08, 0.26)), billMats);
  m.castShadow = false; m.receiveShadow = true;
  m.userData.value = value;
  return m;
}

function makeItem(type) {
  const g = asset(type);
  g.userData.type = type;
  return g;
}

// ================= Stack (column or grid of items) =================
function gridLayout(cols, rows, dx, dz, h) {
  const per = cols * rows;
  const x0 = -((cols - 1) * dx) / 2, z0 = -((rows - 1) * dz) / 2;
  return (i) => {
    const layer = Math.floor(i / per), r = i % per;
    return new V3(x0 + (r % cols) * dx, layer * h, z0 + Math.floor(r / cols) * dz);
  };
}
// Only the first `maxShown` items are drawn (for a column also no higher than `maxH`); the rest stay in
// the stack, hidden at the top slot, and are counted by a label (see stackLabel).
const itemH = (type) => ITEMS[type]?.h ?? 0.08;
class Stack {
  constructor(parent, pos, cap, layout = null, maxShown = Infinity, maxH = Infinity) {
    this.anchor = new THREE.Group();
    this.anchor.position.copy(pos);
    parent.add(this.anchor);
    this.items = [];
    this.incoming = 0;
    this.got = 0; // how many it was ever given (Shelf.tick)
    this.cap = cap;
    this.layout = layout;
    this.maxShown = maxShown; this.maxH = maxH;
    this.topY = 0; // top of the drawn items (local y)
    this.shown = 0; // how many items are drawn
  }
  get count() { return this.items.length; }
  get space() { return this.cap - this.items.length - this.incoming; }
  get hidden() { return this.items.length - this.shown; }
  slotLocal(i, type) {
    if (this.layout) return this.layout(Math.min(i, this.maxShown - 1));
    let y = 0, top = 0;
    const n = Math.min(i, this.items.length);
    for (let k = 0; k < n; k++) {
      const h = itemH(this.items[k].userData.type);
      if (k >= this.maxShown || y + h > this.maxH) return new V3(0, top, 0);
      top = y; y += h;
    }
    y += (i - n) * itemH(type);
    if (i >= this.maxShown || y + itemH(type) > this.maxH) y = Math.max(top, Math.min(y, this.maxH - itemH(type)));
    return new V3(0, y, 0);
  }
  slotWorld(i, type) { return this.anchor.localToWorld(this.slotLocal(i, type)); }
  // put every item in its slot and hide the ones past the limit
  relayout() {
    let y = 0, top = 0, shown = 0, full = false;
    const its = this.items;
    for (let k = 0; k < its.length; k++) {
      const o = its[k];
      if (this.layout) {
        o.visible = k < this.maxShown;
        o.position.copy(this.layout(Math.min(k, this.maxShown - 1)));
      } else {
        const h = itemH(o.userData.type);
        // once one item doesn't fit, every item above it is hidden too (as in slotLocal)
        o.visible = !full && k < this.maxShown && y + h <= this.maxH + 1e-6;
        if (o.visible) { top = y; y += h; } else full = true;
        o.position.set(0, top, 0);
      }
      if (o.visible) shown++;
    }
    this.shown = shown;
    this.updateTop(y);
    this.bend();
  }
  // lean a carried column back by `sway` (set while walking, see swayStack). Every relayout keeps the
  // lean, otherwise the stack jumps upright for one frame and looks doubled while walking.
  // Bends near the back, then levels off (at most 2 × sway) so tall stacks stay close.
  bend() {
    if (this.layout) return;
    const s = this.sway || 0;
    let y = 0;
    for (const it of this.items) {
      const k = y / 3;
      it.position.z = -s * 2 * (1 - Math.exp(-k * k / 2));
      y = it.position.y;
    }
  }
  updateTop(colY) {
    const n = this.shown;
    if (!this.layout) this.topY = colY;
    else this.topY = n ? this.layout(n - 1).y + itemH(this.items[0].userData.type) : 0;
  }
  place(obj) {
    this.anchor.add(obj);
    obj.rotation.set(0, this.itemRot ? this.itemRot(obj.userData.type) : 0, 0);
    obj.scale.setScalar(this.itemScale || 1);
    this.items.push(obj);
    this.relayout();
  }
  receive(obj) { this.incoming = Math.max(0, this.incoming - 1); this.place(obj); }
  detach(o) {
    o.getWorldPosition(_tmp);
    this.anchor.remove(o);
    scene.add(o);
    o.position.copy(_tmp);
    o.visible = true;
    return o;
  }
  // the topmost item of a type; the items above it drop down into the gap
  takeType(type) {
    let i = this.items.length - 1;
    while (i >= 0 && this.items[i].userData.type !== type) i--;
    if (i < 0) return null;
    const o = this.items.splice(i, 1)[0];
    const out = this.detach(o);
    this.relayout();
    return out;
  }
  has(type) { return this.items.some((o) => o.userData.type === type); }
  // the last item: the drawn ones below it don't move (a hidden one only leaves the count)
  takeTop() {
    const o = this.items.pop();
    if (!o) return null;
    if (o.visible) { this.shown--; this.updateTop(this.topY - itemH(o.userData.type)); }
    return this.detach(o);
  }
  // send an object (already in the world) flying into this stack
  catch(obj, opts = {}) {
    this.got++;
    const idx = this.items.length + this.incoming;
    this.incoming++;
    const type = obj.userData.type;
    fly(obj, () => this.slotWorld(idx, type), { ...opts, onDone: (o) => { this.receive(o); opts.onArrive?.(o); } });
  }
}
// move up to n items; returns how many moved (big bags unload several items per tick)
function transfer(from, to, opts, n = 1) {
  let k = 0;
  for (; k < n && from.count && to.space > 0; k++) to.catch(from.takeTop(), opts);
  return k;
}
function transferType(from, to, type, opts, n = 1) {
  let k = 0;
  for (; k < n && to.space > 0 && from.has(type); k++) to.catch(from.takeType(type), opts);
  return k;
}
// items per tick so a full bag of `cap` moves in about `ticks` ticks
const batch = (cap, ticks = 25) => Math.max(1, Math.ceil(cap / ticks));

// ================= Audio =================
let actx = null;
let muted = localStorage.getItem(SAVE_KEY + '-mute') === '1';
function unlockAudio() {
  if (actx) { if (actx.state !== 'running') actx.resume().catch(() => {}); }
  else try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
  playMusic();
}
// Background music (owner's song, made with Gemini). It plays from the start, then repeats between two spots that sound the same
// (42 bars apart, the join is blended in the file), so there is no gap. Fetched after the first touch, and only with the sound on.
const MUSIC = { file: 'assets/audio/Sunny_Market_Morning.mp3', from: 44.7898, to: 141.71302, vol: 0.2 }; // vol: just under the coin sound
let song = null; // promise of the decoded song (null inside: it could not be loaded, the game stays without music)
// decoded at the file's own 32 kHz: a third less memory than at the phone's 48 kHz
const loadSong = (file) => fetch(file).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
  .then((b) => new OfflineAudioContext(1, 1, 32000).decodeAudioData(b)).catch(() => null);
let music = null; // { src, gain } while it plays
async function playMusic() {
  if (!actx || muted || music) return;
  song ??= loadSong(MUSIC.file);
  const buffer = await song;
  if (!buffer || muted || music) return;
  const src = new AudioBufferSourceNode(actx, { buffer, loop: true, loopStart: MUSIC.from, loopEnd: MUSIC.to });
  const gain = new GainNode(actx, { gain: 0 });
  gain.gain.setTargetAtTime(hushed ? 0 : MUSIC.vol, actx.currentTime, 0.4);
  src.connect(gain).connect(actx.destination); src.start();
  music = { src, gain };
}
function stopMusic() {
  if (!music) return;
  music.gain.gain.setTargetAtTime(0, actx.currentTime, 0.06);
  music.src.stop(actx.currentTime + 0.4);
  music = null;
}
let hushed = false; // the farm's song goes on unheard while the festival has its own
function hush(on) {
  if (hushed === on) return;
  hushed = on;
  music?.gain.gain.setTargetAtTime(on ? 0 : MUSIC.vol, actx.currentTime, on ? 0.5 : 1.2);
}
// The festival's song (owner's, made with Gemini): plays once, in step with the event of js/festival.js.
const FEST = { file: 'assets/audio/Festival_Under_The_Canopy.mp3', vol: 0.3, song: null, buffer: null, failed: false };
let fest = null; // { src, gain, at } while it plays; at: when its first second was, on the clock of actx
function festLoad() {
  if (!actx || muted || FEST.song) return;
  const p = FEST.song = loadSong(FEST.file);
  p.then((b) => { if (FEST.song === p) { FEST.buffer = b; FEST.failed = !b; } });
}
function festStop(fade) {
  if (!fest) return;
  fest.gain.gain.setTargetAtTime(0, actx.currentTime, fade);
  fest.src.stop(actx.currentTime + fade * 5);
  fest = null;
}
// Called every frame of the event with its time. Gives the time in the song, or null while it cannot be heard (then the event keeps its own time);
// a song that starts late, or fell behind (a phone call), comes in at the event's time.
function festMusic(t) {
  if (!actx || muted || actx.state !== 'running') { if (muted) festStop(0.06); return null; }
  festLoad();
  hush(!FEST.failed);
  if (!FEST.buffer) return null;
  const now = actx.currentTime;
  if (fest && now - fest.at < t - 0.5) festStop(0.03);
  if (!fest) {
    if (t > FEST.buffer.duration - 0.5) return null;
    const src = new AudioBufferSourceNode(actx, { buffer: FEST.buffer }), gain = new GainNode(actx, { gain: 0 });
    gain.gain.setTargetAtTime(FEST.vol, now, 0.03);
    src.connect(gain).connect(actx.destination); src.start(now, t);
    fest = { src, gain, at: now - t };
  }
  return now - fest.at;
}
// The event is over or skipped: the farm's song comes back, and the memory of the other one is given back.
function festMusicEnd() { festStop(0.25); hush(false); FEST.song = FEST.buffer = null; FEST.failed = false; }
// silent while the game is not on the screen
addEventListener('visibilitychange', () => { if (actx) (document.hidden ? actx.suspend() : actx.resume()).catch(() => {}); });
function beep(freq, dur = 0.08, type = 'sine', vol = 0.12, slide = 0) {
  if (!actx || muted) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
}
const lastSfx = {};
function sfx(name) {
  const now = performance.now();
  if (now - (lastSfx[name] || 0) < 45) return;
  lastSfx[name] = now;
  if (name === 'pop') beep(rand(520, 760), 0.07, 'triangle', 0.12, 1.6);
  else if (name === 'drop') beep(rand(300, 380), 0.06, 'triangle', 0.1, 0.7);
  else if (name === 'coin') beep(rand(1300, 1500), 0.05, 'square', 0.035);
  else if (name === 'scan') beep(rand(1700, 1900), 0.035, 'square', 0.025);
  else if (name === 'pay') beep(rand(700, 800), 0.04, 'square', 0.03);
  else if (name === 'cash') { beep(1046, 0.08, 'square', 0.05); setTimeout(() => beep(1568, 0.12, 'square', 0.05), 70); }
  else if (name === 'level') [784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.13), i * 70));
  else if (name === 'unlock') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.16), i * 90));
}

// ================= HTML labels =================
const labelsEl = $('labels');
// floating labels: the item emoji in their text are shown as the task 10 PNG icons
const EMOJI_ICON = { '🌾': 'rice', '🥚': 'egg', '🥛': 'milk', '🐔': 'chicken', '🐄': 'cow', '🍚': 'rice_sack' };
const EMOJI_RE = new RegExp(Object.keys(EMOJI_ICON).join('|'), 'g');
function setLabelText(el, t) {
  if (el._t === t) return;
  el._t = t;
  const safe = t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  el.innerHTML = safe.replace(EMOJI_RE, (e) => (ICON_IMG[EMOJI_ICON[e]] ? `<img class="ic" src="${ICON_IMG[EMOJI_ICON[e]].src}" alt="">` : e));
  el._w = 0; // measured again in tidyLabels
}
function makeLabel(cls, text) {
  const el = document.createElement('div');
  el.className = 'lbl ' + cls; el.textContent = text;
  labelsEl.appendChild(el);
  return el;
}
const _proj = new V3();
function placeLabel(el, pos) {
  _proj.copy(pos).project(camera);
  if (_proj.z > 1) { el.style.display = 'none'; return; }
  el.style.display = '';
  el._x = (_proj.x * 0.5 + 0.5) * innerWidth; el._y = (-_proj.y * 0.5 + 0.5) * innerHeight;
  el.style.left = el._x.toFixed(1) + 'px';
  el.style.top = el._y.toFixed(1) + 'px';
}
// Labels never lie on top of each other (owner, 26 Dec 2026): in order of importance each one keeps its place if it is free;
// a buyer's badge may move up above another one, the others are hidden until there is room again.
const LABEL_RANK = { me: 0, badge: 1, rate: 2, stock: 3, carry: 4 };
const labelRank = (el) => LABEL_RANK[el.classList.contains('me') ? 'me' : el.classList.contains('badge') ? 'badge' : el.classList.contains('rate') ? 'rate' : el.classList.contains('stock') ? 'stock' : 'carry'];
function tidyLabels() {
  const all = [];
  for (const el of labelsEl.children) {
    if (el.style.display === 'none' || el.classList.contains('pop') || el._x === undefined) continue;
    if (el._x < -120 || el._x > innerWidth + 120 || el._y < -20 || el._y > innerHeight + 60) continue;
    if (!el._w) { el._w = el.offsetWidth; el._h = el.offsetHeight; el._rank = labelRank(el); }
    all.push(el);
  }
  all.sort((a, b) => a._rank - b._rank || (a._under ? 1 : 0) - (b._under ? 1 : 0));
  const kept = [];
  for (const el of all) {
    const pad = el._under ? 6 : 1, hw = el._w / 2 + pad, hits = (y) => kept.some((k) => Math.abs(k.x - el._x) < k.hw + hw && y > k.y - k.h && y - el._h < k.y);
    let y = el._y;
    if (el._rank === 1) for (let i = 0; i < 3 && hits(y); i++) y -= el._h + 2;
    const under = hits(y);
    if (under !== !!el._under) { el._under = under; el.classList.toggle('under', under); }
    if (under) continue;
    if (y !== el._y) el.style.top = y.toFixed(1) + 'px';
    kept.push({ x: el._x, y, hw: el._w / 2, h: el._h });
  }
}
// "🥚 ×87" above crates (not at the stalls: owner, 27 Dec 2026), only when some items are hidden (see Stack.maxShown). A label with a `head` belongs to
// a person: it keeps their load inside the screen (updateCarryLimits), and only the player's is ever shown ("PENUH")
const stackLabels = [];
const ICONS = { rice: '🌾', beras: '🍚', egg: '🥚', milk: '🥛', keju: '🧀', kue: '🍰' };
function stackLabel(stack, icon = null, onlyHidden = false, head = null) {
  const l = { stack, icon, onlyHidden, head, el: makeLabel('carry', '') };
  l.el.style.display = 'none';
  stackLabels.push(l);
  return l;
}
// Height (local to the stack) where a carried stack leaves the top of the screen: the point
// anchor + t·up projects to NDC y = EDGE, solved from its clip coordinates (a + t·b).
const _clipA = new THREE.Vector4(), _clipB = new THREE.Vector4(), _vp = new THREE.Matrix4();
const SCREEN_EDGE = 1.08;
function updateCarryLimits() {
  camera.updateMatrixWorld();
  _vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  for (const l of stackLabels) {
    if (!l.head) continue;
    const st = l.stack, r = l.head.position;
    _clipA.set(r.x, STACK_Y, r.z, 1).applyMatrix4(_vp);
    _clipB.set(0, 1, 0, 0).applyMatrix4(_vp);
    const den = _clipB.y - SCREEN_EDGE * _clipB.w;
    let t = den > 1e-6 ? (SCREEN_EDGE * _clipA.w - _clipA.y) / den : 60;
    t = clamp(t + 0.4, 1.5, 60); // the top item pokes out past the edge
    if (Math.abs(t - st.maxH) > 0.03) {
      st.maxH = t;
      // only redo the layout when the number of drawn items changes: the top one no longer fits,
      // or the next hidden one now does (not on every camera move, which made tall stacks flicker)
      const next = st.items[st.shown];
      if (st.topY > t + 1e-6 || (next && st.shown < st.maxShown && st.topY + itemH(next.userData.type) <= t + 1e-6)) st.relayout();
    }
  }
}
function updateStackLabels() {
  updateCarryLimits();
  for (const l of stackLabels) {
    const st = l.stack;
    // people carry without numbers; only the player gets a sign, when the bag is full (owner, 26 Dec 2026)
    const show = l.head ? st === player.stack && st.space <= 0 : !l.onlyHidden || st.hidden;
    if (!st.count || !show) { l.el.style.display = 'none'; continue; }
    setLabelText(l.el, l.head ? 'PENUH' : `${l.icon} ×${fmt(st.count)}`);
    if (l.head) placeLabel(l.el, _tmp.copy(l.head.position).setY(CARRY_LABEL_Y));
    else placeLabel(l.el, st.anchor.localToWorld(_tmp.set(0, st.topY + 0.3, 0)));
  }
}
const popups = [];
function popup(text, pos) {
  const el = makeLabel('pop', text);
  popups.push({ el, pos: pos.clone(), t: 0 });
}
function updatePopups(dt) {
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i]; p.t += dt;
    placeLabel(p.el, p.pos);
    if (p.t > 1) { p.el.remove(); popups.splice(i, 1); }
  }
}
let toastTimer = 0;
function toast(text, time = 2.2) {
  if (upg.open) return; // the list shows what was bought itself
  const el = $('toast'); el.textContent = text; el.classList.add('show'); toastTimer = time;
}

// ================= Pads (zones on the ground) =================
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// ----- Task 10 kit (assets/models/tugas10/): pads built from 4 GLB pieces, Poppins labels, PNG icons -----
// Fonts (SIL OFL, assets/fonts/) and the 21 icons are loaded before anything is drawn. Hosts that can't serve
// .woff2 get the same fonts as base64 in poppins.json.
const FONT = '"Poppins", "Trebuchet MS", sans-serif';
await (async () => {
  const faces = (src) => Promise.all([['400', src('400')], ['700', src('700')]].map(async ([weight, s]) => {
    const f = await new FontFace('Poppins', await s, { weight }).load(); document.fonts.add(f);
  }));
  try { await faces((w) => `url(assets/fonts/poppins-latin-${w}-normal.woff2)`); } catch (e) {
    try {
      const j = await (await fetch('assets/fonts/poppins.json')).json();
      await faces((w) => Uint8Array.from(atob(j[w]), (c) => c.charCodeAt(0)).buffer);
    } catch (e2) { console.warn('Poppins not loaded', e2); }
  }
})();
const ICON_NAMES = ['rice', 'egg', 'milk', 'money', 'stall', 'chicken', 'cow', 'barn', 'farm', 'bag', 'shoes', 'fertilizer',
  'feed_chicken', 'feed_cow', 'cashier', 'checkout', 'speed', 'worker_field', 'worker_coop', 'worker_cow', 'lock'];
const ICON_15 = ['rice_sack', 'mill', 'mill_speed']; // task 15B icons
const ICON_16 = ['cheese', 'creamery', 'creamery_speed']; // task 16B icons
const ICON_18 = ['upgrade', 'shop']; // task 18 icons
const ICON_17 = ['cake', 'bakery', 'bakery_speed']; // task 17 icons
const ICON_19 = ['worker_cart', 'worker_bike', 'worker_tractor', 'worker_robot', 'worker_drone', 'worker_drone_gold']; // task 19 icons (the golden one is a recoloured copy)
const ICON_20 = ['worker_ufo']; // task 20 icon
const ICON_24 = ['festival', 'gong']; // task 24 icons
const ICON_25 = ['farmhouse', 'mansion']; // task 25 icons
const ICON_IMG = {};
await Promise.all([...ICON_NAMES, ...ICON_15, ...ICON_16, ...ICON_17, ...ICON_18, ...ICON_19, ...ICON_20, ...ICON_24, ...ICON_25].map(async (n) => {
  const img = new Image();
  img.src = ICON_15.includes(n) ? `${MILL_DIR}Ikon/${n}.png` : ICON_16.includes(n) ? `${CREAMERY_DIR}Ikon/${n}.png` : ICON_17.includes(n) ? `${BAKERY_DIR}Ikon/${n}.png` : ICON_18.includes(n) ? `${SHOP_DIR}Ikon/${n}.png` : ICON_19.includes(n) ? `assets/models/tugas19/Ikon/${n}.png` : ICON_20.includes(n) ? `${UFO_DIR}Ikon/${n}.png` : ICON_24.includes(n) ? `assets/models/tugas24/Ikon/${n}.png` : ICON_25.includes(n) ? `assets/models/tugas25/Ikon/${n}.png` : `assets/models/tugas10/Ikon/${n}.png`;
  try { await img.decode(); ICON_IMG[n] = img; } catch (e) { console.warn('icon not loaded', n); }
}));
// icons ChatGPT didn't make: small SVGs in the same colours
const SVG_ICONS = {
  truck: '<path d="M6 40h34V16H6z" fill="#e88c2e"/><path d="M6 24h34M6 32h34" stroke="#b8651a" stroke-width="2.5"/><path d="M40 40h19V28l-7-10H40z" fill="#2aa58c"/><path d="M44 22h6.5l5 7H44z" fill="#dff3f7"/><path d="M4 40h56v6H4z" fill="#1d7a68"/><circle cx="18" cy="47" r="7" fill="#33323a"/><circle cx="18" cy="47" r="3" fill="#d8d2c4"/><circle cx="48" cy="47" r="7" fill="#33323a"/><circle cx="48" cy="47" r="3" fill="#d8d2c4"/>',
};
await Promise.all(Object.entries(SVG_ICONS).map(async ([n, body]) => {
  const img = new Image();
  img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">${body}</svg>`);
  try { await img.decode(); ICON_IMG[n] = img; } catch (e) { console.warn('icon not drawn', n); }
}));
// the icon of each buy pad (the emoji in DEFS stay for toasts)
const PAD_ICON = {
  farm: 'farm', field2: 'rice', up_rice: 'stall', coop: 'chicken', up_egg: 'stall', bag: 'bag', kasir: 'cashier', kasir_spd: 'speed',
  lanes: 'checkout', worker_field: 'worker_field', shoes: 'shoes', fert: 'fertilizer', worker_coop: 'worker_coop', cow: 'cow',
  up_milk: 'stall', more_hen: 'chicken', hen_feed: 'feed_chicken', coop_lv: 'barn', more_cow: 'cow', cow_feed: 'feed_cow',
  barn_lv: 'barn', worker_cow: 'worker_cow', crew_field: 'worker_field', mill: 'mill', mill_lv: 'mill', mill_spd: 'rice_sack', worker_mill: 'worker_field',
  creamery: 'creamery', creamery_lv: 'creamery', creamery_spd: 'cheese', up_keju: 'stall', worker_creamery: 'worker_cow',
  bakery: 'bakery', bakery_lv: 'bakery', bakery_spd: 'cake', up_kue: 'stall', worker_bakery: 'worker_field', crew_coop: 'worker_coop', crew_cow: 'worker_cow',
  cow2: 'cow', more_cow2: 'cow', barn2_lv: 'barn', coop2: 'chicken', more_hen2: 'chicken', coop2_lv: 'barn',
  truck: 'truck', worker_truck: 'worker_field',
};
// Upgrade Pegawai: the form the next level gives, or what it makes better
function workerIcon(d) {
  const i = Math.min(workerLevel(d.worker) + 1, WORKER_LEVELS.length - 1);
  const f = formSpec(d.worker, formOf(i));
  return i % 3 === 0 ? f.icon || f.model : WORKER_LEVELS[i][2] ? 'money' : WORKER_LEVELS[i][1] > WORKER_LEVELS[i - 1][1] ? 'bag' : 'speed';
}
const padIcon = (d) => (d.worker ? workerIcon(d) : stalls[d.stall]?.rack ? 'shop' : PAD_ICON[d.id] ?? 'stall');
// canvas helpers: an icon centred on (x, y), and text squeezed to a font size and width with the kit's outline
function drawIcon(g, name, x, y, s) { const img = ICON_IMG[name]; if (img) g.drawImage(img, x - s / 2, y - s / 2, s, s); }
function fitFont(g, text, size, maxW, weight = 700) {
  let fs = Math.round(size);
  do { g.font = `${weight} ${fs}px ${FONT}`; fs -= 1; } while (fs > 8 && g.measureText(text).width > maxW);
  return fs + 1;
}
function outlined(g, text, x, y, fill, outline, lw) {
  g.lineJoin = 'round'; g.miterLimit = 2;
  if (lw > 0) { g.lineWidth = lw * 2; g.strokeStyle = outline; g.strokeText(text, x, y); }
  g.fillStyle = fill; g.fillText(text, x, y);
}
// pad pieces in package units; each pad merges what it needs into one geometry with vertex colours (fill, rim and
// dash ranges) under one shared Lambert material, so a pad is 2 draw calls (+1 while a purchase is in progress)
const PAD_PARTS = {};
await Promise.all(['pad_corner', 'pad_edge', 'pad_dash', 'pad_fill'].map(async (n) => {
  const gltf = await loadPack('assets/models/tugas10/' + n);
  PAD_PARTS[n] = {};
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal']) g.setAttribute(k, o.geometry.attributes[k]);
    g.setIndex(o.geometry.index);
    PAD_PARTS[n][o.name.endsWith('_fill') ? 'fill' : 'rim'] = g;
  });
}));
const PAD_STATES = { // sRGB targets of the spec: shown rim (also the dashes), fill, rim base, dashed
  action: ['#FFF4DE', '#387188', '#387188', true],
  stepped: ['#B2FFFA', '#25B9D9', '#25B9D9', true],
  buy: ['#FFF1D1', '#234C45', '#FFF1D1', false],
  locked: ['#CDD4CC', '#687773', '#687773', true],
};
// pulled towards the camera like the ground layers (the dirt uses polygonOffset too), so the low fill always shows
const padBodyMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, name: 'PadKit', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 });
const padProgMat = new THREE.MeshLambertMaterial({ color: 0x4cae67, name: 'PadProgress', polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -20 });
const padBodyCache = new Map(); // "W,D" → { geo, ranges: { fill, rim, dash: [start, count] vertices }, dashIndex }
function padBody(w, d) {
  const key = `${w},${d}`;
  let c = padBodyCache.get(key);
  if (c) return c;
  const W = w / PACK_SCALE, D = d / PACK_SCALE, m = new THREE.Matrix4(), off = new V3();
  const lists = { fill: [], rim: [], dash: [] };
  const put = (part, role, x, z, yaw, sx = 1, sz = 1, y = 0) => {
    const g = PAD_PARTS[part][role];
    if (!g) return;
    m.makeRotationY(yaw).scale(new V3(sx, 1, sz)).setPosition(x, y, z);
    lists[role === 'fill' ? 'fill' : part === 'pad_dash' ? 'dash' : 'rim'].push(g.clone().applyMatrix4(m));
  };
  const both = (part, ...a) => { put(part, 'fill', ...a); put(part, 'rim', ...a); };
  const hx = W / 2 - 0.15, hz = D / 2 - 0.15, lw = W - 0.6, ld = D - 0.6;
  if (lw > 1e-4 && ld > 1e-4) put('pad_fill', 'fill', 0, 0, 0, lw, ld);
  both('pad_corner', -hx, -hz, 0); both('pad_corner', hx, -hz, -Math.PI / 2);
  both('pad_corner', hx, hz, Math.PI); both('pad_corner', -hx, hz, Math.PI / 2);
  const edges = [[0, -hz, 0, lw], [hx, 0, -Math.PI / 2, ld], [0, hz, Math.PI, lw], [-hx, 0, Math.PI / 2, ld]];
  for (const [x, z, yaw, L] of edges) {
    if (L <= 1e-4) continue;
    both('pad_edge', x, z, yaw, L);
    const n = Math.max(0, Math.floor((L - 0.3) / 0.5) + 1);
    for (let i = 0; i < n; i++) {
      off.set((i - (n - 1) / 2) * 0.5, 0, -0.1215).applyAxisAngle(_yAxis, yaw);
      put('pad_dash', 'rim', x + off.x, z + off.z, yaw, 1, 1, 0.034);
    }
  }
  const all = [...lists.fill, ...lists.rim, ...lists.dash];
  const geo = mergeGeometries(all).applyMatrix4(m.makeScale(PACK_SCALE, PACK_SCALE, PACK_SCALE));
  const count = (l) => l.reduce((s, g) => s + g.attributes.position.count, 0);
  const nf = count(lists.fill), nr = count(lists.rim), nd = count(lists.dash);
  const idxNoDash = [...lists.fill, ...lists.rim].reduce((s, g) => s + g.index.count, 0); // indices before the dashes
  all.forEach((g) => g.dispose());
  c = { geo, ranges: { fill: [0, nf], rim: [nf, nr], dash: [nf + nr, nd] }, idxNoDash };
  padBodyCache.set(key, c);
  return c;
}
const _yAxis = new V3(0, 1, 0);
// the purchase fill: the pad's inside as a rounded rectangle (package units (W−0.114) × (D−0.114), radius 0.243,
// 8 segments per corner) cut at z ≥ D/2 − 0.057 − p·(D − 0.114): it rises from the front edge (+z, screen bottom)
function progressOutline(W, D) {
  const w = W - 0.114, d = D - 0.114, r = Math.min(0.243, w / 2, d / 2), pts = [];
  const corners = [[w / 2 - r, d / 2 - r, 0], [-(w / 2 - r), d / 2 - r, Math.PI / 2], [-(w / 2 - r), -(d / 2 - r), Math.PI], [w / 2 - r, -(d / 2 - r), Math.PI * 1.5]];
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  return pts;
}
function clipBelow(pts, zc) { // keep z >= zc (one Sutherland–Hodgman pass); the shape stays convex
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ina = a[1] >= zc, inb = b[1] >= zc;
    if (ina) out.push(a);
    if (ina !== inb) { const t = (zc - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, zc]); }
  }
  return out;
}
class Pad {
  constructor({ x, z, w, d, kind = 'zone', icon = '', text = '', sub = '', price = 0 }) {
    Object.assign(this, { x, z, w, d, kind, icon, text, sub, price, progress: 0, timer: null, active: false, locked: false });
    this.group = new THREE.Group();
    this.group.position.set(x, 0.02, z);
    // body: the kit pieces, own colour attribute
    const body = padBody(w, d);
    this.bodyInfo = body;
    const g = body.geo.clone();
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    this.body = new THREE.Mesh(g, padBodyMat);
    this.body.receiveShadow = true;
    this.group.add(this.body);
    // label: transparent canvas plane just above the rim (≈ 230 px per game metre, at most 512 px)
    const ppu = Math.min(230, 512 / Math.max(w, d));
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(w * ppu); this.canvas.height = Math.round(d * ppu);
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -32 }));
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.045 * PACK_SCALE;
    this.mesh.renderOrder = 1;
    this.group.add(this.mesh);
    scene.add(this.group);
    this.draw();
  }
  contains(p, m = 0) { return Math.abs(p.x - this.x) < this.w / 2 + m && Math.abs(p.z - this.z) < this.d / 2 + m; }
  get state() { return this.kind === 'buy' ? (this.locked ? 'locked' : 'buy') : this.active ? 'stepped' : 'action'; }
  // colours of the body (only when the state changes)
  paint() {
    const st = this.state;
    if (this.painted === st) return;
    this.painted = st;
    const [rimShow, fill, rimBase, dashed] = PAD_STATES[st], col = this.body.geometry.attributes.color, c = new THREE.Color();
    const { ranges, idxNoDash } = this.bodyInfo;
    for (const [role, hex] of [['fill', fill], ['rim', rimBase], ['dash', rimShow]]) {
      c.set(hex);
      const [s, n] = ranges[role];
      for (let i = s; i < s + n; i++) col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
    this.body.geometry.setDrawRange(0, dashed ? Infinity : idxNoDash);
  }
  // purchase fill, rebuilt only when the progress changes
  updateProgress() {
    const p = this.kind === 'buy' && !this.locked ? clamp(this.progress, 0, 1) : 0;
    if (p === this.shownProgress) return;
    this.shownProgress = p;
    if (p <= 0) { if (this.prog) this.prog.visible = false; return; }
    const W = this.w / PACK_SCALE, D = this.d / PACK_SCALE;
    if (!this.prog) {
      const n = 40, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3 * 3), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3 * 3).map((v, i) => (i % 3 === 1 ? 1 : 0)), 3));
      this.prog = new THREE.Mesh(geo, padProgMat);
      this.prog.scale.setScalar(PACK_SCALE);
      this.prog.position.y = 0.023 * PACK_SCALE;
      this.prog.receiveShadow = true;
      this.outline = progressOutline(W, D);
      this.group.add(this.prog);
    }
    const poly = clipBelow(this.outline, D / 2 - 0.057 - p * (D - 0.114));
    const pos = this.prog.geometry.attributes.position;
    let k = 0;
    for (let i = 1; i + 1 < poly.length && k < pos.count - 2; i++) { // fan, facing up
      for (const q of [poly[0], poly[i + 1], poly[i]]) pos.setXYZ(k++, q[0], 0, q[1]);
    }
    pos.needsUpdate = true;
    this.prog.geometry.setDrawRange(0, k);
    this.prog.geometry.computeBoundingSphere();
    this.prog.visible = true;
  }
  draw() {
    this.paint();
    this.updateProgress();
    const remain = this.kind === 'buy' && !this.locked ? fmt(Math.max(0, Math.ceil(this.price * (1 - this.progress)))) : '';
    const timer = this.timer == null ? -1 : Math.round(clamp(this.timer, 0, 1) * 24);
    const sig = [this.state, this.icon, this.text, this.sub, remain, timer].join('|');
    if (sig === this.sig) return; // the label only changes with its data
    this.sig = sig;
    const g = this.ctx, W = this.canvas.width, H = this.canvas.height, S = Math.min(W, H);
    g.clearRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ol = S * 0.008, TXT = '#FFF8E4', OUT = '#25414A';
    const line = (t, x, y, size, maxW, fill, weight = 700) => { if (!t) return; fitFont(g, t, size, maxW, weight); outlined(g, t, x, y, fill, OUT, ol); };
    if (this.kind === 'buy' && this.locked) {
      drawIcon(g, 'lock', W / 2, H * 0.225, S * 0.35);
      line(this.text.toUpperCase(), W / 2, H * 0.47, H * 0.146, W * 0.85, TXT);
      line(this.sub, W / 2, H * 0.66, H * 0.104, W * 0.85, '#E3E7DE');
    } else if (this.kind === 'buy') {
      drawIcon(g, this.icon, W / 2, H * 0.245, S * 0.43);
      line(this.text.toUpperCase(), W / 2, H * (this.sub ? 0.48 : 0.52), H * 0.15, W * 0.85, TXT);
      line(this.sub, W / 2, H * 0.615, H * 0.103, W * 0.85, '#D1EBC4');
      // price: money icon + amount still to pay, centred as a group
      const iw = H * 0.205, gap = H * 0.03;
      const fs = fitFont(g, remain, H * 0.19, W * 0.85 - iw - gap);
      const tw = g.measureText(remain).width, x0 = W / 2 - (iw + gap + tw) / 2;
      drawIcon(g, 'money', x0 + iw / 2, H * 0.8, iw);
      g.textAlign = 'left'; g.font = `700 ${fs}px ${FONT}`;
      outlined(g, remain, x0 + iw + gap, H * 0.8 + fs * 0.04, '#FFE26E', OUT, ol);
    } else {
      const wide = W / H > 1.2;
      if (this.icon && !this.text) drawIcon(g, this.icon, W / 2, H * (timer >= 0 ? 0.4 : 0.5), S * 0.55);
      else if (wide) {
        drawIcon(g, this.icon, W * 0.2, H * 0.4, H * 0.46);
        line(this.text, this.icon ? W * 0.67 : W / 2, H * 0.43, H * 0.25, W * (this.icon ? 0.55 : 0.83), TXT);
      } else {
        drawIcon(g, this.icon, W / 2, H * 0.27, S * 0.46);
        line(this.text, W / 2, this.icon ? H * 0.56 : H / 2, S * 0.22, W * 0.83, TXT);
      }
      if (timer >= 0) { // the existing wait as a ring: track, line, arc clockwise from 12 o'clock
        const cx = W / 2, cy = H * 0.8, r = S * 0.117, p = timer / 24;
        g.lineCap = 'round';
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.strokeStyle = '#1C3E49'; g.lineWidth = S * 0.035 + S * 0.019; g.stroke();
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.strokeStyle = '#A8D6CF'; g.lineWidth = S * 0.019 * 0.5; g.stroke();
        if (p > 0) { g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.strokeStyle = '#FFF5C7'; g.lineWidth = S * 0.035; g.stroke(); }
        else { g.beginPath(); g.arc(cx, cy, S * 0.012, 0, Math.PI * 2); g.fillStyle = '#FFF5C7'; g.fill(); }
      }
    }
    this.tex.needsUpdate = true;
  }
  setActive(a) { if (this.active !== a) { this.active = a; this.draw(); } }
  setTimer(t) { if (this.timer !== t) { this.timer = t; this.draw(); } }
  dispose() {
    scene.remove(this.group); this.tex.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose();
    this.body.geometry.dispose(); this.prog?.geometry.dispose();
  }
}

// ================= People =================
// Pasar Pagi characters (assets/characters/, made in ChatGPT): one GLB per character with its own palette
// texture, rig and clips. Each person = an outer group the game moves (and popIn scales) holding the model
// at CHAR_SCALE. Clips run in place; the run clips cover RUN_SPEED m/s of game ground at timeScale 1.
const CHAR_FILES = {
  Nara: 'tugas02/Nara_Mobile', Raka: 'tugas02/Raka',
  Bimo: 'tugas02/Bimo', Lila: 'tugas02/Lila', Sari: 'tugas02/Sari', Joko: 'tugas02/Joko',
  Pegawai_Sawah: 'tugas03/Pegawai_Sawah', Pegawai_Ayam: 'tugas03/Pegawai_Ayam', Pegawai_Sapi: 'tugas03/Pegawai_Sapi',
  Kasir: 'tugas03/Kasir',
};
const HEROES = ['Nara', 'Raka'];
const BUYERS = ['Bimo', 'Lila', 'Sari', 'Joko'];
const CHAR_SCALE = 0.85;
const RUN_SPEED = 3.825; // m/s (game) of Run, BackRun and BasketRun at timeScale 1
const WALK_SPEED = 0.646; // m/s (game) of Walk and BasketWalk at timeScale 1
const WALK_MAX = 1.6; // slower than this: Walk instead of Run
const RUNS = new Set(['Run', 'BackRun', 'BasketRun']);
const STACK_Y = 0.89; // height of StackSocket (game units), where carried stacks start
const CHARS = {};
{
  const loader = new GLTFLoader();
  let packed = null; // hosts that can't serve .glb: every character base64-encoded in one JSON
  await Promise.all(Object.entries(CHAR_FILES).map(async ([name, file]) => {
    let gltf;
    try {
      gltf = await loader.loadAsync(`assets/characters/${file}.glb`);
    } catch (e) {
      packed ??= fetch('assets/characters/characters.json').then((r) => r.json());
      const bytes = Uint8Array.from(atob((await packed)[name]), (c) => c.charCodeAt(0));
      gltf = await loader.parseAsync(bytes.buffer, '');
    }
    lambertize(gltf.scene); // Lambert like every other model (lighter on phones)
    gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    CHARS[name] = { scene: gltf.scene, clips: Object.fromEntries(gltf.animations.map((c) => [c.name, c])) };
  }));
}
// Looks (owner, 20 Dec 2026: buyers should not all look the same): every character is painted from one 64 × 64 palette of
// 8 × 8 cells, so a look repaints the cells of a slot (skin, hair, top, bottom, shoes, hat; `job` = the worker's colour)
// with another colour, keeping each cell's lightness relative to the slot's first cell (shades stay shades). Cells
// [row, col] found per model with preview/sel_palet.html. No new models, no extra draw calls.
const LOOK_CELLS = {
  Bimo: { skin: [[7, 0], [7, 2]], hair: [[6, 5], [6, 7]], top: [[4, 0], [4, 1], [4, 2]], bottom: [[4, 3], [4, 4], [4, 5]], shoes: [[4, 7], [3, 0]], hat: [[5, 0], [5, 1], [5, 2], [5, 3]] },
  Lila: { skin: [[7, 0], [7, 2]], hair: [[5, 0], [6, 5], [6, 7], [3, 4]], top: [[4, 0], [4, 1], [4, 2]], bottom: [[4, 3], [4, 4], [4, 5]], shoes: [[4, 7], [3, 0]], hat: [[5, 1], [5, 2], [5, 3]] },
  Sari: { skin: [[7, 0], [7, 2]], hair: [[5, 0], [6, 5], [6, 6], [6, 7]], top: [[4, 0], [4, 1], [4, 2]], bottom: [[4, 3], [4, 4], [4, 5]], shoes: [[4, 7], [3, 0]] },
  Joko: { skin: [[7, 0], [7, 2]], hair: [[5, 0], [6, 5], [6, 7]], top: [[4, 0], [4, 1], [4, 2]], bottom: [[4, 3], [4, 4], [4, 5]], shoes: [[4, 7], [3, 0]], hat: [[5, 1], [5, 2], [5, 3]] },
  Nara: { top: [[4, 0], [4, 1], [4, 2]] },
  Raka: { top: [[4, 0], [4, 1], [4, 2]] },
  Pegawai_Sawah: { job: [[5, 1], [5, 2]] },
  Kasir: { skin: [[7, 0], [7, 2]], hair: [[5, 0], [6, 5], [6, 7]], top: [[4, 0], [4, 1], [4, 2]], bottom: [[4, 3], [4, 4], [4, 5]] },
};
// one look per checkout lane, so the four cashiers differ; the red cap and apron stay, they are the uniform
const KASIR_LOOKS = [null,
  { skin: '#9a6440', hair: '#1f1a17', top: '#f7d774', bottom: '#3d4a3d' },
  { skin: '#e6b089', hair: '#2e231d', top: '#9fd3e8', bottom: '#5a4636' },
  { skin: '#c98d62', hair: '#b0aaa3', top: '#bfe3b4', bottom: '#2c3e66' }];
const LOOK_PAL = {
  skin: ['#f3c9a0', '#e6b089', '#d39a6e', '#b97f55', '#9a6440', '#7a4c30'],
  hair: ['#1f1a17', '#2e231d', '#4a3222', '#6b4426', '#8a5a33'],
  greyHair: ['#e4e1dc', '#cbc6bf', '#b0aaa3'],
  top: ['#e8573f', '#2f8fce', '#4caf50', '#f2b632', '#8e6bd6', '#f4f1e8', '#e46aa0', '#2a9d8f', '#f08a3c', '#6d8f3a'],
  bottom: ['#2c3e66', '#5a4636', '#3d4a3d', '#7a7a80', '#a0522d', '#1d2b3a', '#4f6d8f'],
  shoes: ['#f4f1e8', '#3a2a22', '#c0392b', '#2c3e50', '#8a5a33'],
  hat: ['#e8c27a', '#e8573f', '#2f8fce', '#4caf50', '#f4f1e8', '#8e6bd6', '#2c3e50', '#e46aa0'],
};
const HERO_TOPS = ['#e8573f', '#2f8fce', '#4caf50', '#f2b632', '#8e6bd6', '#e46aa0', '#2a9d8f', '#f4f1e8']; // Warna baju (picker)
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
function rgbHsl([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslRgb([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h * 6) % 2 - 1)), m = l - c / 2, k = Math.floor(h * 6) % 6;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k];
  return [r + m, g + m, b + m];
}
const lookMats = new Map(); // `name|look` → { source material → repainted material }
function lookMaterial(name, look, src) {
  const key = name + '|' + JSON.stringify(look);
  let set = lookMats.get(key);
  if (!set) lookMats.set(key, set = new Map());
  let m = set.get(src);
  if (m) return m;
  const cells = LOOK_CELLS[name] || {}, img = src.map.image, cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height), cw = cv.width / 8, ch = cv.height / 8;
  const at = (r, c) => ((Math.floor((r + 0.5) * ch)) * cv.width + Math.floor((c + 0.5) * cw)) * 4;
  for (const [slot, colour] of Object.entries(look)) {
    const list = cells[slot];
    if (!list || !colour) continue;
    const [th, ts, tl] = rgbHsl(hexRgb(colour)), i0 = at(...list[0]);
    const base = Math.max(0.05, rgbHsl([d.data[i0] / 255, d.data[i0 + 1] / 255, d.data[i0 + 2] / 255])[2]);
    for (const [r, c] of list) for (let y = r * ch; y < (r + 1) * ch; y++) for (let x = c * cw; x < (c + 1) * cw; x++) {
      const i = (y * cv.width + x) * 4, l = rgbHsl([d.data[i] / 255, d.data[i + 1] / 255, d.data[i + 2] / 255])[2];
      const o = hslRgb([th, ts, clamp(tl * l / base, 0.04, 0.95)]);
      d.data[i] = o[0] * 255; d.data[i + 1] = o[1] * 255; d.data[i + 2] = o[2] * 255;
    }
  }
  g.putImageData(d, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  for (const k of ['flipY', 'colorSpace', 'magFilter', 'minFilter', 'generateMipmaps', 'wrapS', 'wrapT']) tex[k] = src.map[k];
  m = src.clone(); m.map = tex;
  set.set(src, m);
  return m;
}
// a fixed pool of looks per buyer model (seeded, the same every visit): buyers and villagers pick from it
const BUYER_LOOKS = {};
{
  const rnd = seeded(2012), pick = (a) => a[Math.floor(rnd() * a.length)];
  for (const n of BUYERS) {
    const list = BUYER_LOOKS[n] = [null]; // null = the model's own colours
    for (let i = 0; i < 9; i++) {
      const look = {};
      for (const slot of Object.keys(LOOK_CELLS[n])) look[slot] = pick(LOOK_PAL[slot === 'hair' && n === 'Sari' ? 'greyHair' : slot]);
      list.push(look);
    }
  }
}
const buyerLook = (n) => BUYER_LOOKS[n][randInt(0, BUYER_LOOKS[n].length - 1)];
function makePerson(name, look = null) {
  const src = CHARS[name];
  const model = cloneSkinned(src.scene);
  if (look) model.traverse((o) => { if (o.isMesh && o.material.map) o.material = lookMaterial(name, look, o.material); });
  return personOf(name, model, src.clips);
}
function personOf(name, model, clips) {
  const body = new THREE.Group();
  body.scale.setScalar(CHAR_SCALE);
  body.add(model);
  const root = new THREE.Group();
  root.add(body);
  const mixer = new THREE.AnimationMixer(model);
  const actions = {};
  for (const [n, clip] of Object.entries(clips)) actions[n] = mixer.clipAction(clip);
  if (actions.Pay) { actions.Pay.setLoop(THREE.LoopOnce, 1); actions.Pay.clampWhenFinished = true; }
  actions.Idle.play();
  actions.Idle.time = rand(0, actions.Idle.getClip().duration);
  return { name, root, body, model, mixer, actions, cur: 'Idle', bone: (n) => model.getObjectByName(n), stackAnchor: null };
}
// Buyers and villagers: put together from the modular kit (task 04, js/buyers.js), now and then one of the four original
// buyers. The kit loads in the background; until then, or if it can't be loaded, everyone is an original.
let buyerKit = null;
const KIT_DIR = 'assets/characters/tugas04/', ORIGINALS = 0.15; // share of original buyers
const kitLoad = loadBuyerKit({ dir: KIT_DIR, load: loadPack, rng: seeded(408) }).then((k) => { buyerKit = k; }, (e) => console.warn('buyer kit not loaded, original buyers only', e));
function makeBuyer() {
  if (!buyerKit || Math.random() < ORIGINALS) { const n = BUYERS[randInt(0, BUYERS.length - 1)]; return makePerson(n, buyerLook(n)); }
  const { model, dispose } = buyerKit.make(), p = personOf('Buyer', model, buyerKit.clips);
  p.dispose = dispose;
  return p;
}
function dropPerson(p) {
  p.root.removeFromParent();
  p.mixer.stopAllAction(); p.mixer.uncacheRoot(p.model);
  p.dispose?.();
}
// crossfade to another clip; between two run clips the step phase carries over (same 0.55 s cycle)
function setClip(p, name, fade = 0.18) {
  if (p.cur === name) return p.actions[name];
  const prev = p.actions[p.cur], next = p.actions[name];
  next.reset();
  if (RUNS.has(p.cur) && RUNS.has(name)) next.time = prev.time % next.getClip().duration;
  next.play();
  prev.crossFadeTo(next, fade, false);
  p.cur = name;
  return next;
}
// `load`: something on the back (player, workers) or in the basket (buyers)
function animatePerson(p, speed, dt, load = false) {
  const basket = !!p.actions.BasketIdle;
  let want;
  if (speed < 0.2) want = load ? (basket ? 'BasketIdle' : 'BackIdle') : 'Idle';
  else if (load) want = basket ? (speed < WALK_MAX ? 'BasketWalk' : 'BasketRun') : 'BackRun';
  else want = speed < WALK_MAX ? 'Walk' : 'Run';
  const a = setClip(p, want);
  if (RUNS.has(want)) a.setEffectiveTimeScale(speed / RUN_SPEED);
  else if (speed >= 0.2) a.setEffectiveTimeScale(clamp(speed / WALK_SPEED, 0.5, 2.5));
  else a.setEffectiveTimeScale(1);
  p.mixer.update(dt);
  // the back stack shows once the hands hold the straps (the pose is mostly in), not while it blends
  if (p.stackAnchor) p.stackAnchor.visible = p.actions.BackIdle.getEffectiveWeight() + p.actions.BackRun.getEffectiveWeight() >= 0.5;
}
// a stack on a bone of the character; the anchor undoes CHAR_SCALE so items and layouts stay in game units
function boneStack(p, boneName, cap, layout = null, maxShown = Infinity, maxH = Infinity) {
  const st = new Stack(p.bone(boneName), new V3(), cap, layout, maxShown, maxH);
  st.anchor.scale.setScalar(1 / CHAR_SCALE);
  return st;
}
function backStack(p, cap) {
  const st = boneStack(p, 'StackSocket', cap);
  p.stackAnchor = st.anchor;
  return st;
}
// The shopping basket (alas ±0.38 × 0.26 game): items at 60%, two side by side, at most two low layers
// (the rest is counted on the badge); rice bundles turned front to back so two fit across
const BASKET_SCALE = 0.6;
// (0.051 game = 6 cm package forward of BasketTop, so the items don't touch the buyer's body, task 05)
const basketLayout = (i) => new V3(i % 2 ? 0.085 : -0.085, Math.floor(i / 2) * 0.15, 0.06 * PACK_SCALE);
function basketStack(p, cap) {
  const st = boneStack(p, 'BasketTop', cap, basketLayout, 4);
  st.itemScale = BASKET_SCALE;
  st.itemRot = (type) => (type === 'rice' ? Math.PI / 2 : 0);
  return st;
}
function faceTowards(obj, dx, dz, dt, rate = 12) {
  if (Math.abs(dx) + Math.abs(dz) < 1e-4) return;
  const target = Math.atan2(dx, dz);
  let diff = target - obj.rotation.y;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  obj.rotation.y += diff * Math.min(1, dt * rate);
}

// ================= Colliders =================
const colliders = []; // {x0,x1,z0,z1}
function pushOut(pos, r = 0.35) {
  for (const c of colliders) {
    const cx = clamp(pos.x, c.x0, c.x1), cz = clamp(pos.z, c.z0, c.z1);
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) { const d = Math.sqrt(d2); pos.x = cx + (dx / d) * r; pos.z = cz + (dz / d) * r; }
      else {
        // inside: push along smallest axis
        const opts = [[pos.x - c.x0, -1, 0], [c.x1 - pos.x, 1, 0], [pos.z - c.z0, 0, -1], [c.z1 - pos.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        pos.x += opts[1] * (opts[0] + r); pos.z += opts[2] * (opts[0] + r);
      }
    }
  }
}
function moveTowards(pos, target, speed, dt, collide = false) {
  const dx = target.x - pos.x, dz = target.z - pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.05) return { arrived: true, dx: 0, dz: 0, speed: 0 };
  const step = Math.min(d, speed * dt);
  pos.x += (dx / d) * step; pos.z += (dz / d) * step;
  if (collide) pushOut(pos, 0.3);
  return { arrived: d - step < 0.05, dx, dz, speed };
}

// ================= World =================
// Surroundings from ChatGPT task 09 (assets/models/tugas09/, see its CATATAN.md): hall, truck, tree_1..3, bush_1..2,
// hay, fence_post / fence_rail and the small decorations tuft, flowers and stone, all at PACK_SCALE with the GLB's
// palette texture (Lambert, see lambertize), as for the other packages; the fences multiply Paint by a colour.

// ----- Ground surfaces -----
// Palet.json: a colour per surface, shown until (and instead of, if it can't be loaded) the surface's 256 × 256
// tile, which then replaces it (white × texture). One tile covers 2.35 package m; every patch takes its UVs from
// world x / z, so the tiles line up across patches and overlapping patches of one surface look like one.
const TILE = 2.35 * PACK_SCALE;
const SURFACES = {
  grass_outer: 0x7eba59, grass_inner: 0x96cb65, dirt: 0xe9bb79, asphalt: 0x78828b,
  marking: 0xfff2cf, sidewalk: 0xd7ceb8, chicken_yard: 0xeacd82, pasture: 0xa1cf70,
};
const surfaceMats = {};
// how many layers a surface lies above the outer grass (polygonOffset): road and inner grass on the outer grass,
// marking and pavement on the road, dirt on the inner grass, the pens' floors on either
const GROUND_LAYER = { grass_outer: 0, grass_inner: 1, asphalt: 1, sidewalk: 2, marking: 2, dirt: 2, chicken_yard: 3, pasture: 3 };
{
  const loader = new THREE.TextureLoader();
  for (const [name, color] of Object.entries(SURFACES)) {
    const k = GROUND_LAYER[name];
    const m = surfaceMats[name] = new THREE.MeshLambertMaterial({ color, polygonOffset: k > 0, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k });
    if (/grass|pasture/.test(name)) m.userData.ground = 'grass'; else if (/dirt|yard/.test(name)) m.userData.ground = 'dirt';
    loader.load(`${ENV_DIR}Tekstur/${name}.png`, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      m.map = t; m.color.set(0xffffff); m.needsUpdate = true;
    }, undefined, () => console.warn(`${name}.png not loaded, plain colour kept`));
  }
}
// UVs of a PlaneGeometry lying flat (rotation.x = -π/2) with its centre at world (x, z), scaled sx × sz
function setSurfaceUV(g, x, z, sx = 1, sz = 1) {
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (x + pos.getX(i) * sx) / TILE, (pos.getY(i) * sz - z) / TILE);
  uv.needsUpdate = true;
  return g;
}
// The ground layers lie only millimetres apart: less than the depth error of their big triangles (and than a 16-bit
// depth buffer can tell apart, some phones and headless Chromium), so the upper layers are pulled towards the camera
// with polygonOffset (GROUND_LAYER, see the materials above) and drawn in a fixed order before everything else.
const GROUND_ORDER = { grass_outer: -10, grass_inner: -9, asphalt: -8, sidewalk: -7, marking: -6, dirt: -5, chicken_yard: -4, pasture: -4 };
function groundPatch(x, z, w, d, surface, y = 0.005) {
  const m = new THREE.Mesh(setSurfaceUV(new THREE.PlaneGeometry(w, d), x, z), surfaceMats[surface]);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = GROUND_ORDER[surface];
  scene.add(m); return m;
}

// ----- Fences -----
// posts every 1.18 package m, rails (1 package m long, stretched in x) at y 0.38 and 0.71
const POST_GAP = 1.18 * PACK_SCALE;
const RAIL_Y = [0.38 * PACK_SCALE, 0.71 * PACK_SCALE];
function fenceLine(parent, x1, z1, x2, z2, color = FENCE_WOOD) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const n = Math.max(1, Math.round(len / POST_GAP));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    parent.add(at(paintFence(asset('fence_post'), color), x1 + (x2 - x1) * t, 0, z1 + (z2 - z1) * t));
  }
  const ang = -Math.atan2(z2 - z1, x2 - x1);
  for (const y of RAIL_Y) {
    const rail = paintFence(asset('fence_rail'), color);
    rail.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); rail.rotation.y = ang; rail.scale.x = len / PACK_SCALE;
    parent.add(rail);
  }
}

// ----- Trees, bushes, hay and small decorations: one InstancedMesh per model -----
// Each placed thing is a plain Object3D (not in the scene) that the game moves as before; syncScatter writes
// their matrices into their model's InstancedMesh (built once by buildScatter, at the end of buildWorld).
const scatterItems = {}; // model name → [Object3D]
const scatter = []; // { mesh, items, base }
const NO_SHADOW = new Set(['tuft', 'flowers', 'stone']);
function place(name, x, z, s = 1, rot = rand(0, Math.PI * 2)) {
  const o = new THREE.Object3D();
  o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = rot;
  (scatterItems[name] ??= []).push(o);
  return o;
}
function buildScatter() {
  for (const [name, items] of Object.entries(scatterItems)) {
    const tpl = ASSETS[name];
    tpl.updateMatrixWorld(true);
    let src = null;
    tpl.traverse((o) => { if (o.isMesh && !src) src = o; });
    const mesh = new THREE.InstancedMesh(src.geometry, src.material, items.length);
    mesh.name = name + '_instances';
    mesh.castShadow = !NO_SHADOW.has(name); mesh.receiveShadow = true;
    mesh.frustumCulled = false; // the instances spread over the whole map (and the border ones move)
    scene.add(mesh);
    scatter.push({ mesh, items, base: src.matrixWorld.clone() });
  }
  syncScatter();
}
const scatterM = new THREE.Matrix4();
function syncScatter() {
  for (const { mesh, items, base } of scatter) {
    items.forEach((o, i) => { o.updateMatrix(); mesh.setMatrixAt(i, scatterM.multiplyMatrices(o.matrix, base)); });
    mesh.instanceMatrix.needsUpdate = true;
  }
}
// the loose tufts, flowers and stones inside these rectangles [x0, x1, z0, z1] go (the yard of Rumah Petani); those of the last call come back
function clearLawn(rects) {
  for (const name of NO_SHADOW) for (const o of scatterItems[name] || []) {
    const { x, z } = o.position, inside = rects.some(([x0, x1, z0, z1]) => x > x0 - 0.25 && x < x1 + 0.25 && z > z0 - 0.25 && z < z1 + 0.25);
    if (inside === (o.userData.cleared != null)) continue;
    if (inside) { o.userData.cleared = o.scale.x; o.scale.setScalar(0); } else { o.scale.setScalar(o.userData.cleared); delete o.userData.cleared; }
  }
  syncScatter();
}
const tree = (x, z, s = 1) => place('tree_' + randInt(1, 3), x, z, s);
const bush = (x, z, s = 1) => place('bush_' + randInt(1, 2), x, z, s);
const hayBale = (x, z, rot = 0) => place('hay', x, z, 1, rot);

// ----- Outer fence, grass and border trees that move with the farm level -----
// Each fence side is a row of posts POST_GAP apart (hidden past its end) plus an end post and two rails
// stretched to its length, so the fence can slide smoothly when the farm grows; the last gap is what is left.
const fenceSides = [];
function fenceSide(maxLen, start, dir) {
  const g = new THREE.Group(); scene.add(g);
  const posts = [];
  for (let i = 0; i <= Math.ceil(maxLen / POST_GAP); i++) { const p = paintFence(asset('fence_post')); g.add(p); posts.push(p); }
  const endPost = paintFence(asset('fence_post')); g.add(endPost);
  const rails = RAIL_Y.map((y) => { const r = paintFence(asset('fence_rail')); r.position.y = y; r.rotation.y = -Math.atan2(dir[1], dir[0]); g.add(r); return r; });
  fenceSides.push({ posts, endPost, rails, start, dir });
}
// a gate's two tall posts and the board between them, leaning back a little towards the camera
function gateBoard(gate, text, bg, outline, animate = false) {
  const w = gate.x1 - gate.x0, h = 0.46, y = 1.98;
  for (const x of [gate.x0, gate.x1]) { const p = paintFence(asset('fence_post')); p.scale.set(1.3, 2.55, 1.3); p.position.set(x, 0, FENCE.z0); scene.add(p); }
  const g = new THREE.Group(); g.position.set(gateX(gate), y, FENCE.z0 + 0.1); g.rotation.x = -0.35; g.name = 'Gate_' + text;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h, 0.07), new THREE.MeshLambertMaterial({ color: FENCE_WOOD }));
  back.castShadow = back.receiveShadow = true;
  const { c, g: ctx, W, H } = boardCanvas(w / h, bg, '#FFF0CA');
  fitFont(ctx, text, H * 0.62, W * 0.9);
  outlined(ctx, text, W / 2, H * 0.53, '#FFF8E0', outline, H * 0.016);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 1.02), boardMat(boardTexture(c))); face.position.z = 0.04;
  g.add(back, face); scene.add(g);
  if (animate) popIn(g, 0.6, 0.2);
}
const lightGrass = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), surfaceMats.grass_inner);
lightGrass.rotation.x = -Math.PI / 2; lightGrass.position.y = 0.002; lightGrass.receiveShadow = true; lightGrass.renderOrder = GROUND_ORDER.grass_inner;
// trees, bushes and hay outside the fence: side, position along it (0..1), distance from it, and the things at that
// spot with their offsets: a tree or a bush with a few small decorations around it, or a pair of hay bales
const border = [];
const DECO = ['tuft', 'tuft', 'tuft', 'flowers', 'flowers', 'stone'];
const deco = (x = 0, z = 0) => place(DECO[randInt(0, DECO.length - 1)], x, z, rand(0.9, 1.3));
function around(items, rMin, rMax, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), d = rand(rMin, rMax);
    items.push({ o: deco(), dx: Math.cos(a) * d, dz: Math.sin(a) * d });
  }
  return items;
}
function borderTree(side, along, off, kind = 'tree') {
  const items = [];
  if (kind === 'hay') {
    const rot = rand(-0.3, 0.3);
    items.push({ o: hayBale(0, 0, rot), dx: 0, dz: 0 }, { o: hayBale(0, 0, rot + rand(-0.15, 0.15)), dx: rand(-0.15, 0.15), dz: 0.95 });
    around(items, 1.1, 1.7, 2);
  } else if (kind === 'tree') {
    items.push({ o: tree(0, 0, rand(0.9, 1.25)), dx: 0, dz: 0 });
    around(items, 0.7, 1.7, randInt(2, 4));
  } else {
    items.push({ o: bush(0, 0, rand(0.9, 1.3)), dx: 0, dz: 0 });
    around(items, 0.55, 1.0, randInt(1, 3));
  }
  border.push({ items, side, along, off });
}
// small decorations along the outer fence (both sides, on the farm side only where the land is free), moving with it
const fenceDeco = []; // { o, side: fenceSides index, a: distance along the side, off: + inward / - outward, s: scale }
function fenceDecos(si, maxLen, signs) {
  for (let a = rand(0.3, 1.5); a < maxLen; a += rand(1.4, 3.2)) {
    for (const sign of signs) {
      const o = deco();
      fenceDeco.push({ o, side: si, a: a + rand(-0.3, 0.3), off: sign * rand(0.25, 0.6), s: o.scale.x });
    }
  }
}
// draw the fence at (x0, x1, z1); used while it slides too
function setFence(x0, x1, z1) {
  Object.assign(FENCE, { x0, x1, z1 });
  Object.assign(BOUNDS, { x0: x0 + 0.6, x1: x1 - 0.6, z1: z1 - 0.6 });
  const F = FENCE;
  for (const sd of fenceSides) {
    const [sx, sz, len] = sd.start(F);
    const [dx, dz] = sd.dir;
    sd.posts.forEach((p, i) => { const a = i * POST_GAP; p.visible = a < len - 0.45; p.position.set(sx + dx * a, 0, sz + dz * a); });
    sd.endPost.visible = len > 0; for (const rl of sd.rails) rl.visible = len > 0;
    sd.endPost.position.set(sx + dx * len, 0, sz + dz * len);
    for (const r of sd.rails) { r.position.x = sx + dx * len / 2; r.position.z = sz + dz * len / 2; r.scale.x = Math.max(0.01, len) / PACK_SCALE; }
  }
  const cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2, w = F.x1 - F.x0, d = F.z1 - F.z0;
  lightGrass.position.x = cx; lightGrass.position.z = cz;
  lightGrass.scale.set(w, d, 1);
  setSurfaceUV(lightGrass.geometry, cx, cz, w, d);
  for (const b of border) {
    let x, z;
    if (b.side === 'east') { x = F.x1 + b.off; z = F.z0 - 1 + b.along * (F.z1 - F.z0 + 5); }
    else if (b.side === 'south') { x = F.x0 - 6 + b.along * (F.x1 - F.x0 + 9); z = F.z1 + b.off; }
    else { x = F.x0 - b.off; z = F.z0 + 1 + b.along * (F.z1 - F.z0 + 1); }
    for (const it of b.items) {
      let px = x + it.dx, pz = z + it.dz;
      // never on the farm side of the fence
      if (b.side === 'east') px = Math.max(px, F.x1 + 0.4);
      else if (b.side === 'south') pz = Math.max(pz, F.z1 + 0.4);
      else px = Math.min(px, F.x0 - 0.4);
      it.o.position.set(px, 0, pz);
    }
  }
  for (const fd of fenceDeco) {
    const sd = fenceSides[fd.side], [sx, sz, len] = sd.start(F), [dx, dz] = sd.dir;
    // the farm side is +z of the north sides (0, 4, 5 and 6) and -z of the south side, -x of the east and +x of the west side
    const nx = fd.side === 1 ? -1 : fd.side === 3 ? 1 : 0, nz = fd.side === 0 || fd.side >= 4 ? 1 : fd.side === 2 ? -1 : 0;
    const x = sx + dx * fd.a + nx * fd.off, z = sz + dz * fd.a + nz * fd.off;
    const show = fd.a < len - 0.3 && (fd.off < 0 || isFree(x, z, 0.15));
    fd.o.position.set(x, 0, z); fd.o.scale.setScalar(show ? fd.s : 0);
  }
  syncScatter();
}
// dirt paths and yards: [farm level that shows it, x, z, w, d, level that takes it away again (the pens move)]. They are drawn as ONE plane whose shape comes from a
// mask: the rectangles of the land shown, blurred and cut at half (alphaTest 0.5 on the mask), so the outer and the
// inner corners are rounded as in ChatGPT's preview and overlaps merge. Texture UVs follow the world (setSurfaceUV);
// the mask uses the second UV set (uv1).
const withPads = () => GROUND_PADS, noPads = () => !GROUND_PADS;
const DIRT = [
  [1, -3.1, 1.6, 3.8, 2.4], // in front of the rice shelf: its TARUH pad
  [3, 1.2, 1.6, 5.0, 2.4], // ...the egg shelf's
  [4, 5.8, 1.6, 4.2, 2.4], // ...the milk shelf's
  [3, 0.4, 3.9, 3.8, 1.8, 6], [6, 1.6, 3.9, 3.8, 1.8, 8], [8, 1.0, 4.6, 5.0, 4.4], // between the egg shelf and the coop: crate and (west of it) the pick-up pad
  [4, 8.65, 3.6, 2.5, 4.0, 6], [6, 9.75, 1.6, 2.5, 4.0, 8], [8, 17.5, 11.6, 2.6, 9.8, 9], [9, 20.15, 16.6, 2.6, 11.2], [6, 9.6, 1.9, 7.4, 2.6], // west of the barn: crate and pick-up pad
  [3, -3.4, 7.6, 1.8, 9.2], [6, -2.9, 7.6, 2.8, 9.2], // between the field and the coop, down to the rows behind them
  [3, COOP.x, 10.9, 9.6, 2.1, 6, withPads], [6, COOP.x + 1.2, 10.9, 9.6, 2.1, 0, withPads], // coop upgrades
  [4, -4.6, 13.55, 13.6, 2.1, 0, withPads], [6, -3.6, 13.55, 14.8, 2.1, 8, withPads], [8, -4.4, 13.55, 14.0, 2.1, 0, withPads], // worker upgrades behind the field and the coop
  [4, 6.9, 7.1, 1.8, 8.2, 6, withPads], [6, 8.9, 7.6, 3.4, 9.2, 8, withPads], // east of the coop, down to the barn's upgrades
  [4, 12.15, 9.6, 12.3, 2.1, 6, withPads], [6, 15.4, 10.6, 14.0, 2.1, 8, withPads], [8, 20.2, 18.3, 14.0, 2.1, 9, withPads], [9, 22.9, 23.8, 14.0, 2.1, 0, withPads], // barn upgrades
  [4, PASTURE.x + 3.5, 12.1, 3.6, 2.1, 6, withPads], [6, PASTURE.x + 7.5, 13.1, 3.6, 2.1, 8, withPads], [8, 22.3, 20.8, 3.6, 2.1, 9, withPads], [9, 25.0, 26.3, 3.6, 2.1, 0, withPads], // barn worker upgrades
  [1, -9.6, -4.75, 3.0, 10.2, 0, milled], // north-west plaza (the Toko Olahan, Papan Upgrade at its south end); a garden on grass until the mill is bought
  [1, -6.6, -0.95, 3.0, 2.6],
  [1, UPGRADE_BOARD.pad.x, 1.0, 3.6, 2.7], // the pad of Papan Upgrade
  [1, -8.1, -0.95, 3.0, 2.6], // ...between them (to the rice shelf)
  [3, -6.6, -5.6, 3.0, 8.4, 0, milled], // ...its east part
  [3, -12.6, -4.75, 2.8, 10.2, 0, milled], // ...its west part
  [1, -2.2, -5.7, 5.6, 10.6], // market: behind the rice shelf, checkout lane 1, up to the gate
  [3, 2.65, -5.7, 5.1, 10.6], // ...lanes 2-4, behind the egg shelf
  [4, 5.6, -1.9, 2.8, 3.0], // ...behind the milk shelf
  [1, gateX(GATES.in), -10.9, 2.4, 2.6], // the way in
  [1, gateX(GATES.out), -10.6, 2.4, 3.2], // the way out
  [5, -15.3, 6.2, 3.6, 21.4, 0, withPads], // rice mill yard, its pallet and the row of its upgrades
  [5, -15.3, 0.75, 3.6, 10.5, 0, noPads], // ...without that row
  [5, -13.6, -0.2, 2.6, 2.6], // ...the GILING pad, joined to the plaza
  // the ways to the pens of Farm Lv8 and Lv9
  [8, 16.1, 13.0, 2.2, 13.0, 9], [8, 5.6, 4.9, 4.4, 6.6, 9], [8, 13.0, 5.0, 10.0, 3.4, 9],
  [9, 5.1, 7.0, 3.8, 11.0], [9, 12.6, 11.0, 17.0, 2.8], [9, 18.6, 17.4, 2.6, 12.0], [9, 17.4, 9.7, 8.6, 3.8],
  [6, 17.6, -5.7, 14.8, 9.4, 8], [8, 16.8, 0.7, 14.8, 10.2, 9], [9, 18.2, 3.7, 12.6, 10.2], [9, 23.76, -1.5, 3.4, 2.6], // cheese factory: the building, its pallet, AMBIL KEJU, OLAH and its two rows of upgrades
  [4, 6.0, -5.6, 3.6, 6.0], // to the order truck, east of checkout 4
  [4, 8.9, -8.6, 5.6, 4.7], // ...its pad ISI TRUK, the order board and the truck
  [4, gateX(GATES.truck), -10.9, 2.6, 2.4], // ...the way out to the road
  [6, 9.2, -4.0, 4.6, 5.8], // ...the way of Pegawai Keju to the Toko Olahan
  [7, -8.7, 18.1, 10.8, 5.2], // bakery: the building, its pallet, AMBIL KUE (joined to the mill's yard) and ADON
  [7, -2.9, 15.0, 2.8, 10.6], // ...the way down from the coop
  [7, 1.9, 17.5, 9.0, 4.2, 0, withPads], // ...its two rows of upgrades
  // the factories' own pens: crate, pick-up pad and the way to OLAH / ADON, once they are bought
  [6, 19.0, 6.7, 2.8, 4.0, 8, () => hasPen('milk2')], [6, 20.6, 3.0, 2.2, 9.6, 8, () => hasPen('milk2')],
  [7, -3.0, 14.9, 5.2, 2.4, 8, () => hasPen('egg2')], [8, -3.0, 20.0, 5.2, 2.2, 0, () => hasPen('egg2')],
];
const DIRT_PX = 10; // mask texels per metre
const DIRT_BLUR = 5; // box blur radius in texels (3 passes): about 0.6 m corner radius
const DIRT_BOX = { x0: FENCE_X0_MIN - 1, x1: FARM_LEVELS.at(-1).x1 + 1, z0: FENCE.z0 - 2, z1: FARM_LEVELS.at(-1).z1 + 1 };
const dirtW = Math.round((DIRT_BOX.x1 - DIRT_BOX.x0) * DIRT_PX), dirtH = Math.round((DIRT_BOX.z1 - DIRT_BOX.z0) * DIRT_PX);
const dirtMask = new THREE.DataTexture(new Uint8Array(dirtW * dirtH * 4), dirtW, dirtH);
dirtMask.channel = 1; dirtMask.magFilter = dirtMask.minFilter = THREE.LinearFilter;
const dirtGrow = DIRT.map(() => ({ k: 0, t: 0, delay: 0 })); // k: 0 hidden .. 1 full size; t > 0 while it pops in
let dirtDirty = false, dirtRedrawT = 0;
function blurPass(src, dst, W, H, R, horizontal) {
  const n = 2 * R + 1, len = horizontal ? W : H, lines = horizontal ? H : W, step = horizontal ? 1 : W;
  for (let l = 0; l < lines; l++) {
    const o = horizontal ? l * W : l;
    const at = (i) => src[o + Math.min(len - 1, Math.max(0, i)) * step];
    let acc = 0;
    for (let i = -R; i <= R; i++) acc += at(i);
    for (let i = 0; i < len; i++) { dst[o + i * step] = acc / n; acc += at(i + R + 1) - at(i - R); }
  }
}
function drawDirt() {
  const W = dirtW, H = dirtH, a = new Float32Array(W * H), b = new Float32Array(W * H);
  DIRT.forEach(([, x, z, w, d], i) => {
    const k = dirtGrow[i].k;
    if (k <= 0) return;
    const cx = (x - DIRT_BOX.x0) * DIRT_PX, cz = (z - DIRT_BOX.z0) * DIRT_PX, hw = w * k * DIRT_PX / 2, hd = d * k * DIRT_PX / 2;
    const c0 = Math.max(0, Math.round(cx - hw)), c1 = Math.min(W, Math.round(cx + hw));
    for (let row = Math.max(0, Math.round(cz - hd)), r1 = Math.min(H, Math.round(cz + hd)); row < r1; row++) a.fill(1, row * W + c0, row * W + c1);
  });
  for (let p = 0; p < 3; p++) { blurPass(a, b, W, H, DIRT_BLUR, true); blurPass(b, a, W, H, DIRT_BLUR, false); }
  const data = dirtMask.image.data;
  for (let i = 0; i < W * H; i++) data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = data[i * 4 + 3] = Math.min(255, a[i] * 255);
  dirtMask.needsUpdate = true;
}
function makeDirtPlane() {
  const B = DIRT_BOX, w = B.x1 - B.x0, d = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
  const g = setSurfaceUV(new THREE.PlaneGeometry(w, d), cx, cz);
  const pos = g.attributes.position, uv1 = new Float32Array(pos.count * 2);
  // mask row r = world z0 + (r + 0.5) / DIRT_PX (the plane's +y is world -z)
  for (let i = 0; i < pos.count; i++) { uv1[i * 2] = (pos.getX(i) + w / 2) / w; uv1[i * 2 + 1] = (d / 2 - pos.getY(i)) / d; }
  g.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
  const m = surfaceMats.dirt; // only the dirt plane uses it
  m.alphaMap = dirtMask; m.alphaTest = 0.5; m.needsUpdate = true;
  const mesh = new THREE.Mesh(g, m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, 0.005, cz); mesh.receiveShadow = true; mesh.name = 'DirtPaths'; mesh.renderOrder = GROUND_ORDER.dirt;
  scene.add(mesh);
}
let farmShown = 0; // farm level whose land is shown (lags behind during the Perluas Farm animation)
// new land's paths grow from their middle (0.5 s, staggered), else they are there at once
function showLand(lv, animate) {
  farmShown = lv;
  showDeco(lv, animate).catch((e) => console.warn('decoration not shown', e));
  DIRT.forEach(([l, , , , , until, when], i) => {
    const g = dirtGrow[i];
    if ((until && lv >= until) || (when && !when())) { if (g.k || g.t) { g.k = g.t = 0; dirtDirty = true; } return; }
    if (g.k > 0 || g.t > 0 || l > lv) return;
    if (animate) { g.t = 1e-6; g.delay = rand(0, 0.25); } else g.k = 1;
    dirtDirty = true;
  });
  if (!animate) { drawDirt(); dirtDirty = false; }
}
function updateDirt(dt) {
  for (const g of dirtGrow) {
    if (g.t <= 0) continue;
    if (g.delay > 0) { g.delay -= dt; continue; }
    g.t += dt / 0.5;
    const u = Math.min(1, g.t);
    g.k = 1 - (1 - u) ** 3;
    if (u >= 1) { g.k = 1; g.t = 0; }
    dirtDirty = true;
  }
  dirtRedrawT -= dt;
  if (dirtDirty && dirtRedrawT <= 0) { drawDirt(); dirtDirty = false; dirtRedrawT = 1 / 20; } // at most 20 redraws a second
}

// ----- Small decorations -----
// tuft, flowers and stone in small clumps on the grass, the same places every session (seeded), never on a path,
// pad, the field, a pen, a shelf, the hall, the road or a fence line of any farm level; no colliders. More of them
// gather around the trees, bushes, hay and fences (see borderTree, fenceDecos), as in ChatGPT's preview.
function seeded(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// the village hall stands across the road from the gate (since 19 Dec 2026), its steps reaching the pavement
const HALL = { x: -1, z: NORTH_Z - 1.8 };
// the land a pen takes at stage i of PLACES, at its biggest: [x, z, w, d] (middle and size)
function penLand(type, i) {
  const { w, d } = penCfg(type, i).tiers.at(-1), [dx, dz] = PLACES[type][i], [x, z] = PLACE0[type];
  return BARNS[type].product === 'egg' ? [x + dx, z + dz + d / 2, w, d] : [x + dx + (type === 'milk2' ? -BARN2.door[i] : 1) * d / 2, z + dz, d, w];
}
// the cheese factory with its pallet from Farm Lv8 on (before, it stands on its own dirt)
const creameryLand = (i) => [PLACE0.keju[0] + PLACES.keju[i][0] + 1.6, PLACE0.keju[1] + PLACES.keju[i][1], ...(i === STAGES.at(-1) ? [10.4, 5.4] : [8.4, 4.2])];
const padAt = (d, i) => { const [dx, dz, s] = PLACES[d.pen][i], [lx, lz] = d.shift?.[i] || i >= BIG.from && d.late || [0, 0]; return [d.at0[0] + dx + lx, d.at0[1] + dz + s + lz]; };
const padLand = (d, i) => [...padAt(d, i), d.w, d.d];
const STAGES = PLACES.farms.map((_, i) => i);
// land used by something at any farm level: [x0, x1, z0, z1]
const keepOut = [];
function buildKeepOut() {
  const box = (x, z, w, d, m = 0) => keepOut.push([x - w / 2 - m, x + w / 2 + m, z - d / 2 - m, z + d / 2 + m]);
  for (const [, x, z, w, d] of DIRT) box(x, z, w, d);
  for (const d of DEFS) if (!d.board) { if (d.pen) for (const i of STAGES) box(...padLand(d, i)); else box(d.x, d.z, d.w, d.d); }
  for (const p of LANE_PLACES) box(p.x, p.z, p.w, p.d);
  for (let k = 0; k < FIELD_MAX; k++) { const [x, z] = fieldSlot(k); box(x, z, FIELD.pitch, FIELD.pitch); }
  for (const i of STAGES) { for (const type of Object.keys(BARNS)) box(...penLand(type, i), 0.25); box(...creameryLand(i)); }
  box(1.2, 0, 15, 3.4); // the shelves
  box(HALL.x, HALL.z + 0.2, 7.2, 3.4);
  box(10, ROAD_Z, 200, 2 * ROAD_BAND + 0.4); // road and pavements
  for (const v of village) keepOut.push([v.x + v.b.x0, v.x + v.b.x1, v.z + v.b.z0, v.z + v.b.z1]);
  for (const p of props) keepOut.push([p.x + p.b.x0, p.x + p.b.x1, p.z + p.b.z0, p.z + p.b.z1]);
  for (const list of Object.values(GARDENS)) if (Array.isArray(list)) for (const it of list) for (const b of decoBoxes(it)) keepOut.push([b.x0, b.x1, b.z0, b.z1]);
}
const isFree = (x, z, m = 0.35) => !keepOut.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
const flowerSpots = []; // flower patches near the farm (butterflies flutter around a few of them)
function decorate(fixed) {
  const rnd = seeded(909), r = (a, b) => a + rnd() * (b - a);
  const fx = [...FARM_LEVELS.map((f) => f.x0), ...FARM_LEVELS.map((f) => f.x1)], fz = [FENCE.z0, ...FARM_LEVELS.map((f) => f.z1)];
  const free = (x, z) => isFree(x, z) && !fixed.some(([fx0, fz0]) => Math.hypot(x - fx0, z - fz0) < 0.8) &&
    !fx.some((v) => Math.abs(x - v) < 0.5) && !fz.some((v) => Math.abs(z - v) < 0.5);
  const KINDS = [['tuft', 0.55], ['flowers', 0.8], ['stone', 1]];
  let placed = 0;
  for (let tries = 0; placed < 230 && tries < 6000; tries++) {
    const x = r(-34, 45), z = rnd() < 0.15 ? r(-24, -15.6) : r(-10.6, 33);
    if (!free(x, z)) continue;
    const roll = rnd(), kind = KINDS.find(([, p]) => roll < p)[0];
    const n = 1 + Math.floor(rnd() * (kind === 'stone' ? 2 : 4));
    for (let i = 0; i < n; i++) {
      const px = x + (i ? r(-0.7, 0.7) : 0), pz = z + (i ? r(-0.7, 0.7) : 0);
      if (free(px, pz)) { place(kind, px, pz, r(0.9, 1.3), r(0, Math.PI * 2)); if (kind === 'flowers' && !i) flowerSpots.push([px, pz]); }
    }
    placed++;
  }
}

// ================= Village (ChatGPT task 13: A houses, B vehicles, C yard things, birds, butterflies) =================
// Outside the fence, laid out with a seeded RNG (the same every session): a row of houses facing the road north of it
// (the stretch of the hall and the parked pickup left free), a looser second row behind, and small clusters west and
// east of the widest farm, all facing +z (the road, and the camera). Houses and yard things are merged per area (see
// loadVillage). Cars and a scooter drive in both lanes (keep left, as in Indonesia) and villagers (the buyer models)
// walk along the pavements; villagers far from the camera are hidden and not animated. The GLBs load in the background
// once the game runs; if they can't be loaded there is simply no village (trees and bushes stay).
// One package (assets/models/tugas13/, 13A + 13B + 13C, one copy of each model) since 19 Dec 2026.
const VILLAGE_DIR = 'assets/models/tugas13/', HOUSE_DIR = VILLAGE_DIR, CAR_DIR = VILLAGE_DIR;
const [VILLAGE_SPEC, VILLAGE_PAL] = await Promise.all(
  [VILLAGE_DIR + 'Ukuran.json', VILLAGE_DIR + 'Palet.json'].map((u) => fetch(u).then((r) => r.json()).catch(() => null)));
for (const n of REMADE) if (VILLAGE_SPEC?.assets[n] && DECO_SPEC?.assets[n]) VILLAGE_SPEC.assets[n] = DECO_SPEC.assets[n];
const HOUSE_SPEC = VILLAGE_SPEC, HOUSE_PAL = VILLAGE_PAL, CAR_SPEC = VILLAGE_SPEC, CAR_PAL = VILLAGE_PAL;
// The village and the farm's plants come from ChatGPT's map (task 14, assets/models/tugas14/Panen_Jaya_14_Peta.json, owner's
// choice 20 Dec 2026): every house, yard thing, tree, bush and hay bale of the village, every plant inside the farm, the
// birds' flight centres and the butterflies, at fixed game-metre positions (rotasi in degrees, 0 = front to +z, 90 = +x).
// Without the file the older seeded layouts below are used.
const MAP14 = await fetch('assets/models/tugas14/Panen_Jaya_14_Peta.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
// the map was made for a farm that ended at x 24.5: the village east of it moves along
if (MAP14) for (const list of [MAP14.desa, MAP14.burung, MAP14.kupu]) for (const it of list) if (it.x > 29 && it.z > FENCE.z0 - 1) it.x += FARM_LEVELS.at(-1).x1 - 24.5;
const ENV_GREEN = new Set(['tree_1', 'tree_2', 'tree_3', 'bush_1', 'bush_2', 'hay']); // task 09 models, drawn by the scatter system
// footprint of a model turned by `rot` (radians), game units around its origin: task 13 sizes from Ukuran.json, task 09
// ones from the loaded template
function footprint(name, rot) {
  let x0, x1, z0, z1;
  const a = VILLAGE_SPEC?.assets[name];
  if (a) [x0, x1, z0, z1] = [a.minXYZ[0], a.maxXYZ[0], a.minXYZ[2], a.maxXYZ[2]].map((v) => v * PACK_SCALE);
  else { const bb = new THREE.Box3().setFromObject(ASSETS[name]); [x0, x1, z0, z1] = [bb.min.x, bb.max.x, bb.min.z, bb.max.z]; }
  const c = Math.cos(rot), s = Math.sin(rot), xs = [], zs = [];
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { xs.push(x * c + z * s); zs.push(-x * s + z * c); }
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}
const DEG = Math.PI / 180;
const village = []; // { name, x, z, tint, b: footprint in game units around (x, z) }
const VILLAGE_FRONT = NORTH_Z - 0.35; // fronts of the first row: a step back from the north pavement
function houseBox(name) {
  const a = HOUSE_SPEC.assets[name], S = PACK_SCALE;
  return { x0: a.minXYZ[0] * S, x1: a.maxXYZ[0] * S, z0: a.minXYZ[2] * S, z1: a.maxXYZ[2] * S };
}
function layoutVillage() {
  if (!HOUSE_SPEC || !HOUSE_PAL) return;
  if (MAP14) {
    for (const it of MAP14.desa) if (it.model.startsWith('house_'))
      village.push({ name: it.model, x: it.x, z: it.z, rot: (it.rotasi || 0) * DEG, tint: it.warna || HOUSE_PAL.wallTint[0], b: footprint(it.model, (it.rotasi || 0) * DEG) });
    return;
  }
  const names = Object.keys(HOUSE_SPEC.assets).filter((n) => n.startsWith('house_'));
  const rnd = seeded(1313), r = (a, b) => a + rnd() * (b - a), pick = (list) => list[Math.floor(rnd() * list.length)];
  let last = null;
  // houses from x0 to x1 with their fronts on zFront, `gap` between them, not over [a, b] in `skips`;
  // `holes`: chance of leaving 4-7 m for trees instead of a house
  const row = (x0, x1, zFront, gap, skips = [], holes = 0, jitter = 0.3) => {
    for (let x = x0; ;) {
      let name = pick(names);
      if (name === last) name = pick(names);
      const b = houseBox(name), cx = x - b.x0;
      if (cx + b.x1 > x1) break;
      const sk = skips.find(([a, c]) => cx + b.x1 > a && cx + b.x0 < c);
      if (sk) { x = sk[1] + r(0.3, 1.2); continue; }
      if (rnd() < holes) { x += r(4, 7); continue; }
      last = name;
      village.push({ name, x: cx, z: zFront - b.z1 - r(0, jitter), tint: pick(HOUSE_PAL.wallTint), b });
      x = cx + b.x1 + r(gap[0], gap[1]);
    }
  };
  row(-50, 64, VILLAGE_FRONT, [1.4, 3.0], [[-11.8, HALL.x + 4.3]]);
  row(-47, 62, VILLAGE_FRONT - 8.6, [2, 4.5], [[HALL.x - 2.5, HALL.x + 2.5]], 0.25, 1.5);
  const east = FARM_LEVELS.at(-1).x1 + 9;
  for (const [x0, x1] of [[-46, -22.5], [east, east + 24]]) for (const zf of [-3.5, 5.5, 14.5, 23.5]) row(x0, x1, zf, [2, 4.5], [], 0.25, 1.2);
}
layoutVillage();
const inHouse = (x, z, m) => village.some((v) => x > v.x + v.b.x0 - m && x < v.x + v.b.x1 + m && z > v.z + v.b.z0 - m && z < v.z + v.b.z1 + m);
// task 13C: yard things (lamp posts, benches, wells, carts, bicycles, planters, vegetable beds, coconut and banana
// trees) set with another seeded RNG, the same every session. Never on the road, the pavements, a house, the ground in
// front of a door, the hall's yard or the truck. All share the houses' Fixed palette, so they are merged into the
// houses' meshes of their area (no extra draw calls). The lamps have no real light (cheap on phones).
const props = []; // { name, x, z, rot, b: footprint around (x, z) }
const HALL_YARD = [HALL.x - 4.6, HALL.x + 4.6, HALL.z - 1.6, NORTH_Z]; // [x0, x1, z0, z1]
const TRUCK_YARD = [-11.4, -5.8, NORTH_Z - 2.2, NORTH_Z];
const inBox = (x, z, m, [x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
const inProp = (x, z, m) => props.some((p) => inBox(x, z, m, [p.x + p.b.x0, p.x + p.b.x1, p.z + p.b.z0, p.z + p.b.z1]));
function layoutProps() {
  if (!VILLAGE_SPEC?.assets.lamp_post) return;
  if (MAP14) {
    for (const it of MAP14.desa) if (!it.model.startsWith('house_') && VILLAGE_SPEC.assets[it.model])
      props.push({ name: it.model, x: it.x, z: it.z, rot: (it.rotasi || 0) * DEG, b: footprint(it.model, (it.rotasi || 0) * DEG) });
    return;
  }
  const rnd = seeded(1314), r = (a, b) => a + rnd() * (b - a), S = PACK_SCALE;
  const doors = village.map((v) => {
    const d = VILLAGE_SPEC.assets[v.name].localMarkers.DoorPoint, dx = v.x + d[0] * S, dz = v.z + v.b.z1;
    return [dx - 0.7, dx + 0.7, dz - 0.2, dz + 1.3];
  });
  // footprint of a model turned by a quarter-turn multiple (other angles only for round trees)
  const box = (name, rot) => {
    const a = VILLAGE_SPEC.assets[name], q = Math.round(rot / (Math.PI / 2)) & 3;
    let [x0, , z0] = a.minXYZ, [x1, , z1] = a.maxXYZ;
    if (name.startsWith('tree_')) { const R = Math.max(x1, -x0, z1, -z0) * 0.55; return { x0: -R * S, x1: R * S, z0: -R * S, z1: R * S }; }
    for (let i = 0; i < q; i++) [x0, x1, z0, z1] = [z0, z1, -x1, -x0]; // yaw +90°: (x, z) → (z, -x)
    return { x0: x0 * S, x1: x1 * S, z0: z0 * S, z1: z1 * S };
  };
  const fits = (name, x, z, rot, m) => {
    const b = box(name, rot), pts = [[x + b.x0, z + b.z0], [x + b.x1, z + b.z0], [x + b.x0, z + b.z1], [x + b.x1, z + b.z1], [x, z]];
    const hit = (bx) => pts.some(([px, pz]) => inBox(px, pz, m, bx)) || inBox(x, z, Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + m, bx);
    if (pts.some(([px, pz]) => inHouse(px, pz, m)) || inHouse(x, z, m)) return null;
    if (props.some((p) => hit([p.x + p.b.x0, p.x + p.b.x1, p.z + p.b.z0, p.z + p.b.z1]))) return null;
    if (doors.some(hit) || hit(HALL_YARD) || hit(TRUCK_YARD)) return null;
    if (pts.some(([, pz]) => pz > NORTH_Z + 0.02 && pz < ROAD_Z + ROAD_BAND + 0.4)) return null; // road and pavements
    if (pts.some(([px, pz]) => pz > FENCE.z0 - 0.6 && px > FENCE_X0_MIN - 4 && px < FARM_LEVELS.at(-1).x1 + 4)) return null; // the farm
    return b;
  };
  const add = (name, x, z, rot = 0, m = 0.25) => { const b = fits(name, x, z, rot, m); if (b) props.push({ name, x, z, rot, b }); return !!b; };
  // north pavement: a lamp every 9-11 m (moved along a little when a house is in the way), benches in wide gaps
  for (let x = -46; x < 61; x += r(9, 11)) for (const dx of [0, 1, -1, 2, -2, 3]) if (add('lamp_post', x + dx, NORTH_Z - 0.3, 0, 0.15)) break;
  const row1 = village.filter((v) => v.z < ROAD_Z && v.z + v.b.z1 > VILLAGE_FRONT - 1).sort((a, b) => a.x - b.x);
  let benches = 0, lastBench = -99;
  for (let i = 1; i < row1.length && benches < 6; i++) {
    const a = row1[i - 1].x + row1[i - 1].b.x1, b = row1[i].x + row1[i].b.x0, x = (a + b) / 2;
    if (b - a > 1.9 && x - lastBench > 10 && add('bench', x, NORTH_Z - 0.36, 0, 0.12)) { benches++; lastBench = x; }
  }
  // at the houses: planters beside the front, a bicycle or a vegetable bed in front yards, a cart by each warung
  for (const v of village) {
    const front = v.z + v.b.z1, first = v.z < ROAD_Z && front > VILLAGE_FRONT - 1;
    for (const side of [-1, 1]) if (rnd() < 0.3) add('planter', v.x + (side < 0 ? v.b.x0 - 0.42 : v.b.x1 + 0.42), front - 0.45, 0, 0.08);
    if (v.name === 'house_3') add('cart', v.x + v.b.x1 + 1.0, front - 0.6, 0, 0.1) || add('cart', v.x + v.b.x0 - 1.0, front - 0.6, 0, 0.1);
    if (first) continue;
    const roll = rnd(), door = v.x + VILLAGE_SPEC.assets[v.name].localMarkers.DoorPoint[0] * S, sides = rnd() < 0.5 ? [-1, 1] : [1, -1];
    if (roll < 0.3) sides.some((sd) => add('bicycle', door + sd * 1.75, front + 0.7, 0, 0.15));
    else if (roll < 0.55) sides.some((sd) => add('garden_bed', door + sd * 2.1, front + 1.5, 0, 0.25));
  }
  // wells, more beds, coconut and banana trees: anywhere free in the village
  const AREAS = [[-50, 64, VILLAGE_FRONT - 26, VILLAGE_FRONT - 0.5], [-47, -22.5, -8, 28], [FARM_LEVELS.at(-1).x1 + 8, FARM_LEVELS.at(-1).x1 + 34, -8, 28]];
  const scatter = (name, n, m, turn) => {
    for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
      const [x0, x1, z0, z1] = AREAS[Math.floor(rnd() * AREAS.length)];
      if (add(name, r(x0, x1), r(z0, z1), turn ? r(0, Math.PI * 2) : Math.floor(rnd() * 4) * Math.PI / 2, m)) i++;
    }
  };
  scatter('well', 3, 0.8); scatter('garden_bed', 3, 0.5); scatter('tree_4', 10, 1.0, true); scatter('tree_5', 10, 0.8, true);
}
layoutProps();
// trees, bushes and hay between and behind the houses (part of the scattered things, so placed in buildWorld)
function villageGreen() {
  if (MAP14) { for (const it of MAP14.desa) if (ENV_GREEN.has(it.model)) place(it.model, it.x, it.z, 1, (it.rotasi || 0) * DEG); return; }
  const rnd = seeded(4242), r = (a, b) => a + rnd() * (b - a);
  const hallFree = (x, z, m) => x > HALL.x - 4.6 - m && x < HALL.x + 4.6 + m && z > HALL.z - 1.6 - m && z < NORTH_Z + m;
  const truckFree = (x, z, m) => x > -11.4 - m && x < -5.8 + m && z > NORTH_Z - 2.2 - m && z < NORTH_Z + m;
  const ok = (x, z, m) => !inHouse(x, z, m) && !inProp(x, z, m) && !hallFree(x, z, m) && !truckFree(x, z, m);
  const ring = (x, z, n) => { for (const it of around([], 0.7, 1.6, n)) it.o.position.set(x + it.dx, 0, z + it.dz); };
  // north of the road
  for (let x = -50; x < 64; x += r(2.6, 4.2)) {
    const z = VILLAGE_FRONT - r(0.4, 26);
    if (ok(x, z, 1.2) && rnd() < 0.55) { tree(x, z, r(0.85, 1.25)); ring(x, z, 2); }
  }
  for (let x = -50; x < 64; x += r(1.6, 3.4)) {
    const z = VILLAGE_FRONT - r(0.2, 1.0);
    if (ok(x, z, 0.7) && rnd() < 0.6) bush(x, z, r(0.8, 1.15));
  }
  // around the clusters west and east of the farm
  const east = FARM_LEVELS.at(-1).x1 + 9;
  for (const [x0, x1] of [[-47, -22.5], [east - 1, east + 25]]) {
    for (let i = 0; i < 26; i++) {
      const x = r(x0, x1), z = r(-8, 28);
      if (ok(x, z, 1.1)) { tree(x, z, r(0.85, 1.25)); ring(x, z, 1); }
    }
    for (let i = 0; i < 14; i++) { const x = r(x0, x1), z = r(-8, 28); if (ok(x, z, 0.6)) bush(x, z, r(0.8, 1.15)); }
  }
  for (const [x, z, rot] of [[-3.6, VILLAGE_FRONT - 4.0, 1.5], [4.8, VILLAGE_FRONT - 3.2, 0.2], [5.7, VILLAGE_FRONT - 3.3, 0.15]]) if (ok(x, z, 0.4)) hayBale(x, z, rot);
}
// behind the village (js/forest.js), made once from Farm Lv9 on: only the festival's views reach that far
function treeGeo(n) { // a tree's geometry in game metres, and its material
  let src = null; ASSETS[n].updateMatrixWorld(true); ASSETS[n].traverse((o) => { if (o.isMesh && !src) src = o; });
  const g = src.geometry.clone().applyMatrix4(src.matrixWorld);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  return [g, src.material];
}
function showForest() {
  if (forest) return;
  const greens = MAP14 ? MAP14.desa.filter((it) => ENV_GREEN.has(it.model)) : [], trees = ['tree_1', 'tree_2', 'tree_3'].map(treeGeo), bushes = ['bush_1', 'bush_2'].map(treeGeo);
  const path = (v, x, z) => Math.abs(x - v.x) < 1.8 && z > v.z && z < v.z + v.b.z1 + 3; // the way to the door
  forest = createForest({ scene, seeded, sun, trees: trees.map((t) => t[0]), bushes: bushes.map((t) => t[0]), treeMat: trees[0][1],
    free: (x, z) => !inHouse(x, z, 1.3) && !inProp(x, z, 0.9) && !village.some((v) => path(v, x, z)) && !greens.some((it) => Math.hypot(it.x - x, it.z - z) < 2.2) });
  const k = nightNow; setNight(0); const day = forest.falls(new THREE.Color()); setNight(k);
  forest.load(day, () => nightNow).catch((e) => console.warn('forest not loaded', e));
}
// houses: the village never moves, so all houses of an area (30 m stretches of the road's north side, the clusters
// west and east) are merged into one mesh per material: Fixed, and WallPaint with each house's tint as vertex colour
// (all six models share the same two palettes). About 2 draw calls per area, and areas off screen (or out of the
// shadow camera) are skipped.
async function loadVillage() {
  const names = [...new Set([...village, ...props].map((v) => v.name))];
  if (!names.length) return;
  const packs = await Promise.all(names.map((n) => loadPack((REMADE.has(n) ? DECO_DIR : HOUSE_DIR) + 'GLB/' + n)));
  const parts = {}; // model name → [{ geometry (model frame), paint }]
  let mats = null;
  names.forEach((name, i) => {
    const root = packs[i].scene.getObjectByName(name);
    root.scale.setScalar(PACK_SCALE); packs[i].scene.updateMatrixWorld(true);
    parts[name] = [];
    root.traverse((o) => {
      if (!o.isMesh) return;
      const kind = REMADE.has(name) ? 'deco' : o.material.name === 'WallPaint' ? 'paint' : 'fixed';
      mats ??= {};
      mats[kind] ??= kind === 'deco' ? decoMaterial(o.material) : o.material;
      const g = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, o.geometry.attributes[k]);
      g.setIndex(o.geometry.index);
      parts[name].push({ g: g.applyMatrix4(o.matrixWorld), kind });
    });
  });
  mats.paint.color.set(0xffffff); mats.paint.vertexColors = true; mats.paint.needsUpdate = true; // grey texture × tint
  const areas = {}, col = new THREE.Color(), m4 = new THREE.Matrix4();
  for (const v of village) {
    const key = v.z < ROAD_Z ? 'n' + Math.floor(v.x / 30) : v.x < 0 ? 'w' : 'e';
    const area = areas[key] ??= { fixed: [], paint: [], deco: [] };
    col.set(v.tint);
    for (const { g, kind } of parts[v.name]) {
      const c = g.clone().applyMatrix4(m4.makeRotationY(v.rot || 0).setPosition(v.x, 0, v.z));
      if (kind === 'paint') {
        const n = c.attributes.position.count, cols = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) cols.set([col.r, col.g, col.b], i * 3);
        c.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      }
      area[kind].push(c);
    }
  }
  for (const p of props) {
    const key = p.z < ROAD_Z ? 'n' + Math.floor(p.x / 30) : p.x < 0 ? 'w' : 'e';
    const area = areas[key] ??= { fixed: [], paint: [], deco: [] };
    m4.makeRotationY(p.rot).setPosition(p.x, 0, p.z);
    for (const { g, kind } of parts[p.name]) area[kind].push(g.clone().applyMatrix4(m4));
  }
  for (const [key, area] of Object.entries(areas)) {
    for (const kind of ['fixed', 'paint', 'deco']) {
      if (!area[kind].length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(area[kind]), mats[kind]);
      area[kind].forEach((g) => g.dispose());
      mesh.name = `village_${key}_${kind}`;
      mesh.castShadow = true; mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
  // the warungs' boards (house_3 has a SignArea), one name each
  const area = packs[names.indexOf('house_3')]?.scene.getObjectByName('SignArea');
  if (area) {
    const bb = new THREE.Box3().setFromBufferAttribute(area.geometry.attributes.position), w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
    const g = new THREE.PlaneGeometry(w, h).applyMatrix4(area.matrixWorld);
    village.filter((v) => v.name === 'house_3').forEach((v, i) => {
      const { c, g: ctx, W, H } = boardCanvas(w / h, '#2F7F6F', '#FFF0CA'), name = WARUNG[i % WARUNG.length];
      fitFont(ctx, name, H * 0.5, W * 0.9);
      outlined(ctx, name, W / 2, H * 0.52, '#FFF8E0', '#1F4A41', H * 0.012);
      const sign = new THREE.Mesh(g, boardMat(boardTexture(c)));
      sign.name = 'WarungName';
      sign.position.set(v.x, 0, v.z); sign.rotation.y = v.rot || 0;
      sign.translateZ(0.003 * PACK_SCALE);
      scene.add(sign);
    });
  }
}
const WARUNG = ['WARUNG JAYA', 'WARUNG KOPI', 'WARUNG SAYUR'];
// traffic: 3 vehicles a lane, eastbound in the north lane, westbound in the south lane, wrapping around far off screen
const TRAFFIC = { x0: -55, x1: 70, gap: 7, kinds: ['car_1', 'car_3', 'scooter', 'car_2', 'car_1', 'car_3'] };
const traffic = [];
let trafficReady = false; // loaded (or given up on): the order truck waits for it, or cars would appear around it on the road
// a vehicle never comes closer than `near` (centre to centre) to the one ahead, and brakes for it in time. Westbound cars
// also stop at x = `line`, before the truck gate, from the moment the order truck comes until it has backed in, and while it
// drives out: it needs that piece of road to turn (backing in it moves towards the cars behind it).
const BRAKE = { acc: 7, near: 4.8, line: 15.4 };
const brakeSpeed = (room, dt) => Math.min(Math.sqrt(2 * BRAKE.acc * Math.max(0, room)), Math.max(0, room) / dt);
async function loadTraffic() {
  if (!CAR_SPEC || !CAR_PAL) return;
  const kinds = [...new Set(TRAFFIC.kinds)];
  const packs = await Promise.all(kinds.map((n) => loadPack(CAR_DIR + 'GLB/' + n)));
  const tpl = {};
  kinds.forEach((n, i) => {
    const root = packs[i].scene.getObjectByName(n);
    root.scale.setScalar(PACK_SCALE);
    root.traverse((o) => { if (o.isMesh) { o.castShadow = !o.name.startsWith('Wheel_'); o.receiveShadow = true; } });
    tpl[n] = root;
  });
  const paints = {}; // one CarPaint material per tint, shared
  const L = TRAFFIC.x1 - TRAFFIC.x0;
  TRAFFIC.kinds.forEach((kind, i) => {
    const dir = i < 3 ? 1 : -1, k = i % 3;
    const g = tpl[kind].clone();
    const tint = CAR_PAL.carTint[(i * 2 + 1) % CAR_PAL.carTint.length];
    g.traverse((o) => {
      if (o.isMesh && o.material.name === 'CarPaint') o.material = paints[tint] ??= Object.assign(o.material.clone(), { name: 'CarPaint' });
    });
    paints[tint].color.set(tint);
    const wheels = [];
    g.traverse((o) => { const mk = CAR_SPEC.assets[kind].localMarkers[o.name]; if (mk && o.name.startsWith('Wheel_')) wheels.push({ o, r: mk[1] * PACK_SCALE }); });
    const base = kind === 'scooter' ? rand(4.8, 5.6) : rand(6, 7.5);
    const v = { g, dir, wheels, base, speed: base, x: TRAFFIC.x0 + ((k + (dir < 0 ? 0.5 : 0)) / 3) * L + rand(-5, 5) };
    g.position.set(v.x, 0, ROAD_Z - dir * 1.0); // the middle of each 2 m lane
    g.rotation.y = dir > 0 ? 0 : Math.PI;
    scene.add(g); g.userData.noAo = true;
    traffic.push(v);
  });
}
function updateTraffic(dt) {
  const L = TRAFFIC.x1 - TRAFFIC.x0;
  for (const v of traffic) {
    // keep a distance to the vehicle ahead in the lane
    let ahead = Infinity, aheadSpeed = v.base;
    for (const o of traffic) {
      if (o === v || o.dir !== v.dir) continue;
      const d = (((o.x - v.x) * v.dir) % L + L) % L;
      if (d < ahead) { ahead = d; aheadSpeed = o.speed; }
    }
    let room = ahead - BRAKE.near; // how far it may still go
    if (v.dir < 0 && truck?.group.visible) {
      const tr = v.x - truck.group.position.x, line = v.x - BRAKE.line;
      if (truck.onRoad && tr > 0) {
        if (tr < ahead) { ahead = tr; aheadSpeed = truck.v; }
        room = Math.min(room, tr - BRAKE.near - 0.4);
      }
      // too close to stop at the line: it drives on, and the truck waits for it (carIn). Cars ahead of the truck drive on too
      if (truck.closesRoad && (tr > 0 || truck.phase !== 'drive') && line > -0.01 && (v.held || line > v.speed ** 2 / (2 * BRAKE.acc))) { v.held = true; room = Math.min(room, line); }
      else v.held = false;
    } else v.held = false;
    const want = ahead < TRAFFIC.gap ? Math.min(v.base, aheadSpeed * 0.9) : v.base;
    v.speed += (want - v.speed) * Math.min(1, dt * 2);
    v.speed = Math.min(v.speed, brakeSpeed(room, dt));
    const step = v.speed * dt;
    v.x += step * v.dir;
    if (v.x > TRAFFIC.x1) v.x -= L; else if (v.x < TRAFFIC.x0) v.x += L;
    v.g.position.x = v.x;
    for (const w of v.wheels) w.o.rotation.z = (w.o.rotation.z - step / w.r) % (Math.PI * 2);
  }
}
// villagers: buyers strolling along the pavements (most on the north one; buyers use the south one)
const walkers = [];
const WALK = { x0: -48, x1: 64, near: 24 };
function spawnWalkers() {
  const rnd = seeded(77);
  const lanes = [[1, ROAD_Z - ROAD_BAND + 0.4], [-1, ROAD_Z - ROAD_BAND + 0.8], [1, ROAD_Z - ROAD_BAND + 0.4], [-1, SIDEWALK_Z + 0.25]];
  lanes.forEach(([dir, z], i) => {
    const p = makeBuyer();
    const w = { p, dir, z, speed: 1.05 + rnd() * 0.35, x: WALK.x0 + (i + rnd() * 0.6) / lanes.length * (WALK.x1 - WALK.x0) };
    p.root.position.set(w.x, 0, z); p.root.rotation.y = dir * Math.PI / 2;
    scene.add(p.root);
    walkers.push(w);
  });
}
function updateWalkers(dt) {
  for (const w of walkers) {
    const stop = w.z > ROAD_Z && truck?.stops(w.x, w.dir); // the order truck crosses the south pavement
    if (!stop) w.x += w.speed * w.dir * dt;
    if (w.x > WALK.x1) w.x = WALK.x0; else if (w.x < WALK.x0) w.x = WALK.x1;
    const near = Math.abs(w.x - camTarget.x) < WALK.near && Math.abs(w.z - camTarget.z) < WALK.near + 6;
    w.p.root.visible = near;
    if (!near) continue;
    w.p.root.position.x = w.x;
    animatePerson(w.p, stop ? 0 : w.speed, dt);
  }
}

// task 13C birds and butterflies: one InstancedMesh per part (Body, WingL, WingR) for each kind, 6 draw calls in all.
// Each wing turns about its own local x from its original hinge rotation (as kepak.mjs: WingL by −angle, WingR by
// +angle, positive lifts both). Birds fly wide loops over the farm and the village, butterflies flutter low around
// flowers and vegetable beds; ones far from the camera are skipped (scaled to zero once) and not updated.
const critters = { bird: [], butterfly: [] };
const CRITTER_PARTS = {}; // kind → [{ mesh: InstancedMesh, base: Matrix4 in model frame, pos, quat, scl, flap: -1|0|1 }]
async function loadCritters(flowerSpots) {
  if (!VILLAGE_SPEC?.assets.bird) return;
  const rnd = seeded(1315), r = (a, b) => a + rnd() * (b - a);
  if (MAP14) {
    // ChatGPT's flight centres and butterfly spots; butterflies on farm land only fly once that land is open
    const L9 = FARM_LEVELS.at(-1);
    for (const b of MAP14.burung) critters.bird.push({ cx: b.x, cz: b.z, rx: b.rx, rz: b.rz, y: b.tinggi, speed: r(0.25, 0.4) * (rnd() < 0.5 ? 1 : -1), t: r(0, 100), phase: r(0, 6) });
    for (const k of MAP14.kupu) critters.butterfly.push({ cx: k.x, cz: k.z, rx: r(0.6, 1.4), rz: r(0.5, 1.2), y: r(0.45, 1.1), speed: r(0.6, 1.0), t: r(0, 100), phase: r(0, 6),
      farm: k.x > L9.x0 && k.x < L9.x1 && k.z > FENCE.z0 && k.z < L9.z1 });
  }
  // birds: loops 6-14 m wide, 4-7 m up, some over the farm, some over the village
  for (let i = 0; !MAP14 && i < 9; i++) {
    const overFarm = i < 5;
    critters.bird.push({
      cx: overFarm ? r(-10, 12) : r(-40, 50), cz: overFarm ? r(-6, 12) : r(-34, -20),
      rx: r(6, 14), rz: r(4, 9), y: r(4, 7), speed: r(0.25, 0.4) * (rnd() < 0.5 ? 1 : -1), t: r(0, 100), phase: r(0, 6),
    });
  }
  // butterflies: around a few flowers in the farm and the vegetable beds of the village
  const spots = [...flowerSpots.filter(([x, z]) => x > -16 && x < 22 && z > -10 && z < 22).slice(0, 6), ...props.filter((p) => p.name === 'garden_bed' || p.name === 'planter').slice(0, 4).map((p) => [p.x, p.z])];
  if (!MAP14) for (const [x, z] of spots) critters.butterfly.push({ cx: x, cz: z, rx: r(0.6, 1.4), rz: r(0.5, 1.2), y: r(0.45, 1.1), speed: r(0.6, 1.0), t: r(0, 100), phase: r(0, 6) });
  const m4 = new THREE.Matrix4();
  for (const kind of ['bird', 'butterfly']) {
    const pack = await loadPack(VILLAGE_DIR + 'GLB/' + kind);
    const root = pack.scene.getObjectByName(kind);
    const list = critters[kind];
    CRITTER_PARTS[kind] = root.children.filter((o) => o.isMesh).map((o) => {
      const mesh = new THREE.InstancedMesh(o.geometry, o.material, list.length);
      mesh.name = `${kind}_${o.name}`; mesh.frustumCulled = false; mesh.castShadow = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < list.length; i++) mesh.setMatrixAt(i, m4.makeScale(0, 0, 0));
      scene.add(mesh);
      return { mesh, pos: o.position.clone(), quat: o.quaternion.clone(), scl: o.scale.clone(), flap: o.name === 'WingL' ? -1 : o.name === 'WingR' ? 1 : 0 };
    });
  }
}
const _cq = new THREE.Quaternion(), _cf = new THREE.Quaternion(), _cr = new THREE.Quaternion(), _cm = new THREE.Matrix4(), _cp = new THREE.Matrix4();
const _cv = new V3(), _cs = new V3(PACK_SCALE, PACK_SCALE, PACK_SCALE), _cx = new V3(1, 0, 0), _cy = new V3(0, 1, 0), _cz = new V3(0, 0, 1), ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);
function updateCritters(dt) {
  for (const kind of ['bird', 'butterfly']) {
    const parts = CRITTER_PARTS[kind];
    if (!parts) continue;
    const bird = kind === 'bird', near = bird ? 38 : 20;
    critters[kind].forEach((c, i) => {
      const open = !c.farm || (c.cx > FENCE.x0 + 0.3 && c.cx < FENCE.x1 - 0.3 && c.cz < FENCE.z1 - 0.3); // farm land not open yet: none
      const vis = open && Math.abs(c.cx - camTarget.x) < near + c.rx && Math.abs(c.cz - camTarget.z) < near + c.rz;
      if (!vis) {
        if (c.shown) { c.shown = false; for (const p of parts) { p.mesh.setMatrixAt(i, ZERO_M); p.mesh.instanceMatrix.needsUpdate = true; } }
        return;
      }
      c.shown = true;
      c.t += dt;
      const a = c.t * c.speed + c.phase;
      // position on an ellipse (butterflies wobble up and down), heading along it
      const x = c.cx + Math.cos(a) * c.rx, z = c.cz + Math.sin(a) * c.rz;
      const y = c.y + (bird ? Math.sin(c.t * 0.7 + c.phase) * 0.6 : Math.sin(c.t * 5 + c.phase) * 0.12 + Math.sin(c.t * 1.3) * 0.2);
      const vx = -Math.sin(a) * c.rx * c.speed, vz = Math.cos(a) * c.rz * c.speed;
      _cq.setFromAxisAngle(_cy, Math.atan2(vx, vz));
      if (bird) _cq.multiply(_cf.setFromAxisAngle(_cz, -Math.sign(c.speed) * 0.25)); // bank into the turn
      _cp.compose(_cv.set(x, y, z), _cq, _cs);
      // flap: birds beat 3 times a second and glide now and then, butterflies beat fast and wide
      const glide = bird && Math.sin(c.t * 0.9 + c.phase) > 0.55;
      const flap = bird ? (glide ? 0.12 : 0.22 + 0.51 * Math.sin(Math.PI * 2 * 3 * c.t + c.phase)) : 0.35 + 0.75 * Math.sin(Math.PI * 2 * 7 * c.t + c.phase);
      for (const p of parts) {
        _cr.copy(p.quat);
        if (p.flap) _cr.multiply(_cf.setFromAxisAngle(_cx, p.flap * flap));
        _cm.compose(p.pos, _cr, p.scl).premultiply(_cp);
        p.mesh.setMatrixAt(i, _cm);
        p.mesh.instanceMatrix.needsUpdate = true;
      }
    });
  }
}

// ----- Farm decoration (ChatGPT tasks 21 to 23, owner 26 and 27 Dec 2026) -----
// The gardens inside the fence, one full list per farm level (`lv1` .. `lv9`), plus lists for land that is empty for a while
// (decoLists). Two versions: with the upgrades only on the Papan Upgrade (task 23), and one that leaves room for the upgrade
// pads on the ground (GROUND_PADS: Lv1-7 task 22, Lv8-9 task 21). preview/uji_rute.js checks that the workers' ways stay free.
// They come by themselves when a level is bought. Every garden (`area`) is one mesh, all with one material; a garden that is
// the same on the next level stays, the others sink into the ground and grow out of it.
const GARDENS = Object.assign({}, ...await Promise.all((GROUND_PADS ? ['Panen_Jaya_21_Peta', 'Panen_Jaya_22_Peta'] : ['Panen_Jaya_23_Peta']).map((f) => fetch(`${DECO_DIR}${f}.json`).then((r) => r.json()).catch((e) => { console.warn('decoration map not loaded', e); return {}; }))));
const newPlant = () => false; // is the building of the next product bought? (not in the game yet; it will stand on `lahan_produk_baru`)
const FEST_GARDENS = new Set(['Saung Teratai', 'Kebun Jeruk']), HOUSE_GARDENS = new Set(['Kebun Jeruk']);
// the lists to show at farm level `lv`, by name
function decoLists(lv) {
  const last = lv >= FARM_LEVELS.length, fest = last && festival.land(), house = last && festival.house.lv() > 0; // the festival stands where these gardens are, later the house
  const gone = fest ? FEST_GARDENS : house ? HOUSE_GARDENS : null;
  const lists = { ['lv' + lv]: gone ? (GARDENS['lv' + lv] || []).filter((it) => !gone.has(it.area)) : GARDENS['lv' + lv] };
  if (fest) lists.festival = festival.deco();
  const add = (k) => { lists[k] = GARDENS[k]; };
  if (milled()) add('bekas_meja_padi'); // where Meja Padi stood
  else add(lv < 3 ? 'calon_toko_kecil' : 'calon_toko_besar'); // where the Toko Olahan will stand
  if (lv >= 8 && !newPlant() && !fest && !house) add('lahan_produk_baru');
  // the plots that are not bought yet: block n = the plots of the n-th Perluas Sawah. Of a block that only partly fits on
  // the land (Lv3), only the things on the plots that fit
  const has = fieldPlots(lv), slots = Array.from({ length: FIELD_CAPS[lv - 1] }, (_, k) => fieldSlot(k));
  for (const [n, items] of Object.entries(GARDENS.sawah || {})) {
    if (FIELD.start + FIELD.add * (n - 1) < has) continue;
    lists['sawah ' + n] = items.filter((it) => slots.some(([x, z]) => Math.hypot(x - it.x, z - it.z) < FIELD.pitch * 0.75));
  }
  return lists;
}
const decoParts = new Map(), decoLoads = new Map(); // model → [{ g: geometry in game metres, spin }]
const gardens = new Map(); // `area` → { key, group, rotors, boxes, k: 0 in the ground .. 1, up, delay }
const leaving = []; // gardens on their way into the ground
let decoTurn = 0; // counts the calls of showDeco: only the last one plants (the models may still be loading)
function loadDeco(name) {
  let p = decoLoads.get(name);
  if (!p) {
    p = loadPack(`${DECO_DIR}GLB/${name}`).then((gltf) => {
      const root = gltf.scene.getObjectByName(name), parts = [];
      gltf.scene.updateMatrixWorld(true);
      root.traverse((o) => {
        if (!o.isMesh) return;
        decoMaterial(o.material);
        const spin = o.name.startsWith('Spin_') || o.parent.name.startsWith('Spin_'), g = new THREE.BufferGeometry(); // the windmill's sails
        for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, o.geometry.attributes[k].clone());
        g.setIndex(o.geometry.index);
        if (!spin) g.applyMatrix4(o.matrixWorld);
        g.scale(PACK_SCALE, PACK_SCALE, PACK_SCALE);
        parts.push({ g, spin: spin && o.getWorldPosition(new V3()).multiplyScalar(PACK_SCALE) });
      });
      decoParts.set(name, parts);
    }).catch((e) => console.warn(`decoration ${name} not loaded`, e));
    decoLoads.set(name, p);
  }
  return p;
}
// what stops people: nothing for what lies flat, the trunk of a tree, the two posts of the arch, else the footprint; long
// things that stand askew are a row of small boxes
const DECO_FLAT = new Set(['stepping_stones', 'tuft', 'flowers', 'stone']);
const DECO_FOOT = { tree_1: 0.22, tree_2: 0.22, tree_3: 0.2, tree_4: 0.2, tree_5: 0.25, lamp_post: 0.16, banner_pole: 0.2 }; // half width
function decoBoxes(it) {
  const a = DECO_SPEC?.assets[it.model];
  if (!a || DECO_FLAT.has(it.model)) return [];
  const s = it.skala || 1, rot = (it.rotasi || 0) * DEG, c = Math.cos(rot), n = Math.sin(rot);
  const box = (lx, lz, hw, hd) => ({ x0: it.x + lx * c + lz * n - hw, x1: it.x + lx * c + lz * n + hw, z0: it.z - lx * n + lz * c - hd, z1: it.z - lx * n + lz * c + hd });
  const foot = DECO_FOOT[it.model];
  if (foot) return [box(0, 0, foot * s, foot * s)];
  const S = PACK_SCALE * s;
  if (it.model === 'garden_arch') return [-1, 1].map((sd) => box(sd * 1.0 * S, 0, 0.19 * S, 0.19 * S));
  const x0 = a.minXYZ[0] * S, x1 = a.maxXYZ[0] * S, z0 = a.minXYZ[2] * S, z1 = a.maxXYZ[2] * S, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const q = Math.abs(Math.sin(2 * rot)), across = Math.abs(n) > Math.abs(c);
  if (q < 0.25) return [across ? box(mx, mz, d / 2, w / 2) : box(mx, mz, w / 2, d / 2)]; // (nearly) straight
  const long = Math.max(w, d), wide = Math.min(w, d), k = Math.ceil(long / wide), h = wide / 2;
  return Array.from({ length: k }, (_, i) => { const t = -long / 2 + h + (k > 1 ? i * (long - wide) / (k - 1) : 0); return w > d ? box(mx + t, mz, h, h) : box(mx, mz + t, h, h); });
}
function plantGarden(items, solid = true) {
  const group = new THREE.Group(), geos = [], rotors = [], m = new THREE.Matrix4();
  for (const it of items) {
    m.compose(new V3(it.x, 0, it.z), new THREE.Quaternion().setFromAxisAngle(_yAxis, (it.rotasi || 0) * DEG), new V3().setScalar(it.skala || 1));
    for (const { g, spin } of decoParts.get(it.model) || []) {
      if (!spin) { geos.push(g.clone().applyMatrix4(m)); continue; }
      const holder = new THREE.Group(), o = new THREE.Mesh(g, decoMat);
      holder.applyMatrix4(m); o.position.copy(spin); o.castShadow = o.receiveShadow = true;
      holder.add(o); group.add(holder); rotors.push(o);
    }
  }
  if (geos.length) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), decoMat);
    geos.forEach((g) => g.dispose());
    mesh.name = 'garden'; mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    group.userData.mesh = mesh;
  }
  scene.add(group);
  return { group, rotors, boxes: solid ? items.flatMap(decoBoxes) : [] };
}
function clearGarden(g) { for (const b of g.boxes) { const i = colliders.indexOf(b); if (i >= 0) colliders.splice(i, 1); } g.boxes = []; }
async function showDeco(lv, animate) {
  const turn = ++decoTurn, areas = new Map();
  if (lv >= FARM_LEVELS.length) setTimeout(showForest, 300);
  // the old gardens go before the new things come, whatever has loaded
  for (const [name, items] of Object.entries(decoLists(lv))) for (const it of items || []) {
    const k = /^lv/.test(name) ? it.area || '' : name; // land that is empty for a while: one garden per list
    if (!areas.has(k)) areas.set(k, []);
    areas.get(k).push(it);
  }
  const keys = new Map([...areas].map(([k, list]) => [k, JSON.stringify(list)]));
  for (const [k, g] of gardens) if (g.key !== keys.get(k)) { gardens.delete(k); clearGarden(g); g.up = false; g.delay = 0; if (!animate) g.k = 0; leaving.push(g); }
  await Promise.all([...new Set([...areas.values()].flat().map((it) => it.model))].map(loadDeco));
  if (decoTurn !== turn) return; // something else was bought meanwhile
  let n = 0;
  for (const [k, list] of areas) {
    if (gardens.has(k)) continue;
    const g = plantGarden(list, !k.startsWith('sawah ')); // people walk through what is on the field, as through the rice
    Object.assign(g, { key: keys.get(k), up: true, k: animate ? 0 : 1, delay: animate ? 0.1 + 0.12 * n++ : 0 });
    g.group.scale.y = Math.max(1e-3, g.k); g.group.visible = g.k > 0;
    gardens.set(k, g); colliders.push(...g.boxes);
  }
  pushOut(player.pos); pushOut(player.pos); // nobody is left standing in a flower bed
  player.pos.x = clamp(player.pos.x, BOUNDS.x0, BOUNDS.x1); player.pos.z = clamp(player.pos.z, BOUNDS.z0, BOUNDS.z1);
  if (lv < FARM_LEVELS.length) for (const it of Object.values(decoLists(lv + 1)).flat()) if (it) loadDeco(it.model); // ready when the next level is bought
  if (!milled()) for (const it of GARDENS.bekas_meja_padi || []) loadDeco(it.model);
}
function updateDeco(dt) {
  decoSee.value.copy(player.pos).setY(0.7);
  const move = (g) => {
    if (g.delay > 0) { g.delay -= dt; return; }
    g.k = clamp(g.k + (g.up ? dt / 0.5 : -dt / 0.25), 0, 1);
    const u = g.k, y = u >= 1 ? 1 : g.up ? 1 + 0.2 * Math.sin(u * Math.PI) - (1 - u) ** 2 : u; // grows with a little overshoot
    g.group.scale.y = Math.max(1e-3, y); g.group.visible = u > 0;
  };
  for (const g of gardens.values()) { if (g.k < 1) move(g); for (const o of g.rotors) o.rotation.z = (o.rotation.z + dt * 0.2 * Math.PI) % (2 * Math.PI); }
  for (let i = leaving.length - 1; i >= 0; i--) {
    const g = leaving[i];
    move(g);
    if (g.k <= 0) { g.group.removeFromParent(); g.group.userData.mesh?.geometry.dispose(); leaving.splice(i, 1); }
  }
}

function buildWorld() {
  const ground = new THREE.Mesh(setSurfaceUV(new THREE.PlaneGeometry(200, 200), 0, 0), surfaceMats.grass_outer);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.renderOrder = GROUND_ORDER.grass_outer; scene.add(ground);
  scene.add(lightGrass); // lighter grass inside the farm
  const F = FENCE;

  makeDirtPlane();

  // road: asphalt (4 m), a dashed line down the middle and a pavement on each side
  groundPatch(10, ROAD_Z, 160, 2 * ROAD_HALF, 'asphalt', 0.006);
  for (let x = -60; x < 80; x += 3) groundPatch(x, ROAD_Z, 1.4, 0.16, 'marking', 0.008);
  for (const s of [-1, 1]) groundPatch(10, ROAD_Z + s * (ROAD_HALF + WALK_W / 2), 160, WALK_W, 'sidewalk', 0.007);

  // outer fence: every side follows the farm level (the north side stays on its line, its ends move)
  const last = FARM_LEVELS[FARM_LEVELS.length - 1], X0 = FENCE_X0_MIN;
  fenceSide(last.x1 - GATES.out.x1, (f) => [GATES.out.x1, f.z0, (levelOf('truck') ? GATES.truck.x0 : f.x1) - GATES.out.x1], [1, 0]); // north, east of the way out (up to the truck's gate)
  fenceSide(last.z1 - F.z0, (f) => [f.x1, f.z0, f.z1 - f.z0], [0, 1]); // east
  fenceSide(last.x1 - X0, (f) => [f.x0, f.z1, f.x1 - f.x0], [1, 0]); // south
  fenceSide(last.z1 - F.z0, (f) => [f.x0, f.z0, f.z1 - f.z0], [0, 1]); // west
  fenceSide(GATES.in.x0 - X0, (f) => [f.x0, f.z0, GATES.in.x0 - f.x0], [1, 0]); // north, west of the way in
  fenceSide(GATES.out.x0 - GATES.in.x1, (f) => [GATES.in.x1, f.z0, GATES.out.x0 - GATES.in.x1], [1, 0]); // north, between the gates
  fenceSide(last.x1 - GATES.truck.x1, (f) => [GATES.truck.x1, f.z0, levelOf('truck') ? f.x1 - GATES.truck.x1 : 0], [1, 0]); // north, east of the truck's gate
  gateBoard(GATES.in, 'MASUK', '#2F9E57', '#1C5A33');
  gateBoard(GATES.out, 'KELUAR', '#D84A3C', '#7A2219');

  // trees and bushes around the fence (they move out with it)
  for (let i = 0; i < 14; i++) { borderTree('west', (i + rand(-0.2, 0.2)) / 13, 2 + rand(0, 4)); borderTree('east', (i + rand(-0.2, 0.2)) / 13, 2 + rand(0, 4)); }
  for (let i = 0; i < 8; i++) borderTree('east', (i + rand(0.3, 0.7)) / 8, 0.9 + rand(0, 0.4), 'bush');
  for (let i = 0; i < 6; i++) borderTree('west', (i + rand(0.3, 0.7)) / 6, 0.9 + rand(0, 0.4), 'bush');
  for (let i = 0; i < 20; i++) borderTree('south', (i + rand(-0.2, 0.2)) / 19, 2.5 + rand(0, 3));
  for (let i = 0; i < 10; i++) borderTree('south', (i + rand(0.3, 0.7)) / 10, 0.9 + rand(0, 0.4), 'bush');
  for (const [side, along] of [['east', 0.3], ['east', 0.75], ['south', 0.2], ['south', 0.65], ['west', 0.55]]) borderTree(side, along, 1.6, 'hay');
  // north of the road: the village (houses come in the background, see buildVillage) with trees and bushes between them
  villageGreen();
  // inside the fence, where the land stays free at every level: trees in the corners, bushes and pairs of hay bales
  buildKeepOut();
  const fixed = [];
  const inside = (kind, x, z, ...a) => { if (!isFree(x, z, 0.1)) return; fixed.push([x, z]); kind(x, z, ...a); };
  // a little orchard north-east of the market (free until something is built there), a few more in the corners
  // (only without ChatGPT's map, which has its own plants inside the fence)
  if (!MAP14) { const rnd = seeded(515); // fruit trees in loose rows
    for (let z = -9.4; z < -1.5; z += 2.7) for (let x = 9.0; x < 17.6; x += 2.8) if (rnd() < 0.8) inside(tree, x + (rnd() - 0.5) * 0.6, z + (rnd() - 0.5) * 0.5, 0.8 + rnd() * 0.3);
    inside(tree, 7.8, 13.0, 0.85);
    for (const [x, z] of [[7.6, -7.8], [7.4, -4.6], [-13.4, 14.4], [17.4, 13.6]]) inside(bush, x, z, rand(0.9, 1.2));
    for (const [x, z, rot] of [[-13.3, -10.15, 0.1], [9.0, -2.6, 0.3], [9.95, -2.7, 0.25], [14.8, 13.9, 1.4], [15.75, 14.0, 1.5]]) inside(hayBale, x, z, rot);
  }
  for (const [x, z] of fixed) for (let i = 0; i < 2; i++) { const a = rand(0, 6.28), d = rand(0.7, 1.2); if (isFree(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.1)) deco(x + Math.cos(a) * d, z + Math.sin(a) * d); }
  const lastLv = FARM_LEVELS.at(-1);
  // the north side's outer side is the pavement: decorations on its farm side only
  fenceSides.forEach((sd, i) => fenceDecos(i, [lastLv.x1 - GATES.out.x1, lastLv.z1 - F.z0, lastLv.x1 - X0, lastLv.z1 - F.z0, GATES.in.x0 - X0, GATES.out.x0 - GATES.in.x1, lastLv.x1 - GATES.truck.x1][i], i === 0 || i >= 4 ? [1] : [1, -1]));
  decorate(fixed);
  buildScatter();

  // village hall ("kota"), front +z, its low steps reach +1.78 package m; the body is 8.18 × 2.6
  const hall = asset('hall'); hall.position.set(HALL.x, 0, HALL.z); scene.add(hall);
  const area = hall.getObjectByName('SignArea');
  const bb = new THREE.Box3().setFromBufferAttribute(area.geometry.attributes.position);
  const hw = bb.max.x - bb.min.x, hh = bb.max.y - bb.min.y;
  boardOn(area, hw, hh, hallSignMat(hw / hh)).name = 'HallName';
  colliders.push({ x0: HALL.x - 4.09 * PACK_SCALE, x1: HALL.x + 4.09 * PACK_SCALE, z0: HALL.z - 1.3 * PACK_SCALE, z1: HALL.z + 1.3 * PACK_SCALE });

  // decorative pickup parked on the grass west of the hall (the road has traffic now), cab to +x,
  // three bundles of rice across its bed around StackBase; the wheels stay still while it is parked
  const pickup = asset('truck'); pickup.position.set(-8.6, 0, NORTH_Z - 1.0); scene.add(pickup); // parked beside the hall, off the road
  colliders.push({ x0: -11, x1: -6.2, z0: NORTH_Z - 1.9, z1: NORTH_Z - 0.1 });
  let base = null;
  pickup.traverse((o) => { if (!base && o.name.startsWith('StackBase')) base = o.position; });
  for (const dx of [-0.464, 0, 0.464]) {
    const r = at(makeItem('rice'), (base.x + dx) * PACK_SCALE, base.y * PACK_SCALE, base.z * PACK_SCALE);
    r.rotation.y = Math.PI / 2; pickup.add(r);
  }
}
// "BALAI DESA" on the task 10 hall board
function hallSignMat(aspect) {
  const { c, g, W, H } = boardCanvas(aspect, '#A96B3D', '#70402B');
  fitFont(g, 'BALAI DESA', H * 0.53, W * 0.9);
  outlined(g, 'BALAI DESA', W / 2, H * 0.52, '#FFF8E0', '#754430', H * 0.012);
  return boardMat(boardTexture(c));
}

// ----- Perluas Farm animation -----
// The camera pulls back to show the new land, the fence slides out, the new land appears,
// then the camera comes back to the player. The player stands still meanwhile.
let farmAnim = null;
const FA = { out: 0.9, slide: 1.3, hold: 0.7, back: 0.9 };
const smooth = (t) => t * t * (3 - 2 * t);
function startFarmAnim(lv) {
  const from = { x0: FENCE.x0, x1: FENCE.x1, z1: FENCE.z1 }, to = FARM_LEVELS[lv - 1];
  // frame the strip that opens up (plus the old fence line)
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  const add = (a, b, c, d) => { x0 = Math.min(x0, a); x1 = Math.max(x1, b); z0 = Math.min(z0, c); z1 = Math.max(z1, d); };
  if (to.x1 > from.x1) add(from.x1 - 1, to.x1 + 1.5, FENCE.z0, to.z1);
  if (to.z1 > from.z1) add(to.x0, to.x1, from.z1 - 1, to.z1 + 1.5);
  if (to.x0 < from.x0) add(to.x0 - 1.5, from.x0 + 1, FENCE.z0, to.z1);
  const moves = placeAt(lv) !== farmStage && placeAt(lv) >= BIG.from; // the pens go far: both places in view, and time to see it
  if (moves) for (const i of [farmStage, placeAt(lv)]) for (const type of ['egg', 'milk']) { const [x, z, w, d] = penLand(type, i); add(x - w / 2, x + w / 2, z - d / 2, z + d / 2); }
  farmAnim = { t: 0, lv, from, to, hold: moves ? 1.9 : FA.hold, x: (x0 + x1) / 2, z: (z0 + z1) / 2, zoom: fitZoom(x1 - x0, z1 - z0), shown: false };
}
// camera zoom that fits a w × d area of ground (see updateCamera; the view looks down at about 53°)
function fitZoom(w, d) {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.75;
  const dist = Math.max(w / (2 * t * camera.aspect), d * 0.8 / (2 * t));
  return clamp(dist / (camOffset.length() * camK), 1.9, 3.8);
}
function updateFarmAnim(dt) {
  const a = farmAnim;
  if (!a) return;
  a.t += dt;
  const ts = a.t - FA.out;
  if (ts > 0 && ts <= FA.slide + dt) {
    const k = smooth(clamp(ts / FA.slide, 0, 1));
    setFence(a.from.x0 + (a.to.x0 - a.from.x0) * k, a.from.x1 + (a.to.x1 - a.from.x1) * k, a.from.z1 + (a.to.z1 - a.from.z1) * k);
    if (Math.random() < dt * 14) dustAt(FENCE);
  }
  if (!a.shown && ts >= FA.slide) {
    a.shown = true;
    setFence(a.to.x0, a.to.x1, a.to.z1);
    shake(0.3); sfx('unlock');
    const F = FENCE;
    burst(new V3(F.x1, 0.5, F.z1)); burst(new V3((a.from.x1 + F.x1) / 2, 0.5, (F.z0 + F.z1) / 2));
    if (a.to.z1 > a.from.z1) burst(new V3((F.x0 + F.x1) / 2, 0.5, F.z1));
    if (a.to.x0 < a.from.x0) burst(new V3(F.x0, 0.5, (F.z0 + F.z1) / 2));
    showLand(a.lv, true);
    syncField(true); // plots bought earlier that only now have room
    movePens();
    refreshPads(true);
    for (const p of buyPads.values()) redrawPad(p);
    const note = FARM_LEVELS[a.lv - 1].note;
    toast(FARM_LEVELS[a.lv - 1].far ? `Farm Lv ${a.lv}! ${note}, kandang lebih jauh 🚜🎉` : `Farm Lv ${a.lv}! ${note} terbuka 🚜🎉`, 3.2);
  }
  if (a.t >= FA.out + FA.slide + a.hold + FA.back) farmAnim = null;
}
// how far the camera has moved to the farm view (0 = following the player, 1 = farm view)
function farmCamK() {
  const a = farmAnim;
  if (!a) return 0;
  if (a.t < FA.out) return smooth(a.t / FA.out);
  const tb = a.t - FA.out - FA.slide - a.hold;
  return tb < 0 ? 1 : 1 - smooth(clamp(tb / FA.back, 0, 1));
}
// a puff of confetti-coloured dust where the fence is sliding
function dustAt(F) {
  const a = farmAnim, sides = [];
  if (a.to.x1 > a.from.x1) sides.push('e');
  if (a.to.x0 < a.from.x0) sides.push('w');
  if (a.to.z1 > a.from.z1 || !sides.length) sides.push('s');
  const sd = sides[randInt(0, sides.length - 1)];
  const x = sd === 'e' ? F.x1 : sd === 'w' ? F.x0 : rand(F.x0, F.x1), z = sd === 's' ? F.z1 : rand(F.z0, F.z1);
  const m = boxM(0.18, 0.18, 0.18, 0xd8c08a, false);
  m.position.set(x, 0.2, z);
  scene.add(m);
  confetti.push({ m, v: new V3(rand(-1.5, 1.5), rand(2, 4), rand(-1.5, 1.5)), t: 0.6, spin: new V3(rand(-4, 4), rand(-4, 4), 0) });
}

// ================= Field (rice) =================
// ChatGPT task 06 (assets/models/tugas06/Panen_Jaya_06.glb): soil → SoilMesh and rice_plant → Sprout / Young /
// Ripe, found by their exact names. The source scene is never added to the world: the whole field is one
// InstancedMesh per mesh (soil + three stages) sharing the GLB's geometry and material (palette, nearest), so it
// costs 4 draw calls (+ shadow) at any size and each plot shows exactly one stage. Instances are handed out again
// every frame, so an instance index is not a plot: gameplay keeps the plot objects in `plots`.
// Plot: soil at local y 0, the plant's base at y 0.14 (package units), the package scale 0.85 applied once.
// A random yaw is given to the plant only (once per plot); Young grows scale.y 0.5 → 1 and Ripe sways ±2° about
// local z under that yaw, rebuilt from the base every frame (nothing accumulates).
const plots = [];
let growTime = RICE_GROW;
const RICE_YOUNG = 0.30; // progress where Sprout becomes Young
const PLANT_BASE_Y = 0.14, RIPE_SWAY = 2 * Math.PI / 180;
const fieldMeshes = {};
for (const [rootName, name] of [['soil', 'SoilMesh'], ['rice_plant', 'Sprout'], ['rice_plant', 'Young'], ['rice_plant', 'Ripe']]) {
  const src = ASSETS[rootName]?.getObjectByName(name);
  if (!src?.isMesh) throw new Error(`Panen_Jaya_06.glb: ${rootName} → ${name} not found`);
  const im = new THREE.InstancedMesh(src.geometry, src.material, FIELD_MAX);
  im.name = 'field_' + name;
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.count = 0;
  im.castShadow = true; im.receiveShadow = true;
  im.frustumCulled = false; // instances move every frame; the field is small
  scene.add(im);
  fieldMeshes[name] = im;
}
function addPlot(x, z, animate, delay = 0) {
  // `g` only holds the plot's place and pop-in scale (it is not in the scene)
  const g = new THREE.Object3D(); g.position.set(x, 0, z);
  const plot = { x, z, g, yaw: rand(0, Math.PI * 2), phase: rand(0, Math.PI * 2), ripe: false, t: rand(0, growTime * 0.9), reserved: null };
  plots.push(plot);
  if (animate) popIn(g, 0.45, delay);
  return plot;
}
function setPlotRipe(p, ripe) { p.ripe = ripe; }
// normalised growth 0..1 (the current growTime includes Pupuk)
const plotProgress = (p) => (p.ripe ? 1 : Math.min(1, p.t / growTime));
function plotStage(k) { return k < RICE_YOUNG ? 'Sprout' : k < 1 ? 'Young' : 'Ripe'; }
// add the plots that are bought and fit on the farm's land as it is shown
const fieldCenter = new V3(FIELD.x - 1.5, 0, FIELD.z + 1);
function syncField(animate) {
  const n = fieldPlots(Math.max(1, farmShown));
  for (let k = plots.length; k < n; k++) {
    const [x, z] = fieldSlot(k);
    addPlot(x, z, animate, (k - plots.length) * 0.04);
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of plots) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  fieldCenter.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
}
const _plotM = new THREE.Matrix4(), _plantM = new THREE.Matrix4(), _stageM = new THREE.Matrix4();
const _fpPos = new V3(), _fpScale = new V3(), _fpQ = new THREE.Quaternion(), _fpE = new THREE.Euler(), _fpZero = new V3();
const _packM = new THREE.Matrix4().makeScale(PACK_SCALE, PACK_SCALE, PACK_SCALE);
const _fieldN = { SoilMesh: 0, Sprout: 0, Young: 0, Ripe: 0 };
function updatePlots(dt) {
  const now = performance.now() / 1000;
  for (const k in _fieldN) _fieldN[k] = 0;
  const put = (name, m) => fieldMeshes[name].setMatrixAt(_fieldN[name]++, m);
  for (const p of plots) {
    if (!p.ripe) { p.t += dt; if (p.t >= growTime) setPlotRipe(p, true); }
    const k = plotProgress(p), stage = plotStage(k);
    p.g.updateMatrix();
    _plotM.multiplyMatrices(p.g.matrix, _packM); // place + pop-in, then the package scale once
    put('SoilMesh', _plotM);
    // the plant's parent: base at y 0.14, the plot's yaw
    _fpQ.setFromEuler(_fpE.set(0, p.yaw, 0));
    _plantM.compose(_fpPos.set(0, PLANT_BASE_Y, 0), _fpQ, _fpScale.set(1, 1, 1));
    // the stage mesh: Young grows in y, Ripe sways about z from the clump's base
    const sy = stage === 'Young' ? 0.5 + 0.5 * (k - RICE_YOUNG) / (1 - RICE_YOUNG) : 1;
    const rz = stage === 'Ripe' ? Math.sin(now * 2 + p.phase) * RIPE_SWAY : 0;
    _fpQ.setFromEuler(_fpE.set(0, 0, rz));
    _stageM.compose(_fpZero, _fpQ, _fpScale.set(1, sy, 1));
    put(stage, _stageM.premultiply(_plantM).premultiply(_plotM));
  }
  for (const name in fieldMeshes) {
    const im = fieldMeshes[name];
    im.count = _fieldN[name];
    if (im.count) im.instanceMatrix.needsUpdate = true;
  }
}
function harvest(p, stack) {
  count('rice');
  setPlotRipe(p, false);
  p.t = 0; p.reserved = null; // back to Sprout at once
  const item = makeItem('rice');
  item.position.set(p.x, 0.5, p.z);
  scene.add(item);
  stack.catch(item, { dur: 0.3, arc: 0.9 });
  sfx('pop');
  gfx.sparkle(item.position);
}

// ================= Market stalls =================
const stalls = {};
const stallList = () => Object.values(stalls);
// icon + name and the level stars ("🌾 PADI" / "★★★☆☆☆☆☆", past level 8 "★ Lv 9 ★") on a transparent texture;
// the model's own SignArea is the background
// task 10 boards: a canvas 300 px high in the SignArea's own proportions, the whole board drawn (rounded frame and
// background, transparent corners), Poppins Bold with an outline, PNG icons; the model's SignArea itself is hidden
function boardCanvas(aspect, bg, frame) {
  const c = document.createElement('canvas'); c.height = 300; c.width = Math.round(300 * aspect);
  const g = c.getContext('2d'), W = c.width, H = 300, f = H * 0.038;
  roundRect(g, 0, 0, W, H, H * 0.12); g.fillStyle = frame; g.fill();
  roundRect(g, f, f, W - 2 * f, H - 2 * f, H * 0.09); g.fillStyle = bg; g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  return { c, g, W, H };
}
function boardTexture(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function star(g, x, y, R, fill, outline, lw) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.47 : R, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath(); g.lineJoin = 'round'; g.lineWidth = lw * 2; g.strokeStyle = outline; g.stroke(); g.fillStyle = fill; g.fill();
}
const STALL_BOARD = { rice: '#D84A3C', egg: '#F0A030', milk: '#3F8FE0' };
// market stall: product icon and name, eight stars for the level (all lit from level 8)
function signTexture(type, icon, name, lvl, aspect) {
  const { c, g, W, H } = boardCanvas(aspect, STALL_BOARD[type], '#FFF0CA');
  drawIcon(g, icon, W * 0.22, H * 0.335, H * 0.58);
  fitFont(g, name, H * 0.43, W * 0.63);
  outlined(g, name, W * 0.59, H * 0.335 + H * 0.02, '#FFF9E7', '#60412E', H * 0.012);
  const R = H * 0.103, step = R * 2.39, lit = Math.min(lvl, 8);
  for (let i = 0; i < 8; i++) {
    const x = W / 2 + (i - 3.5) * step;
    star(g, x, H * 0.765, R, i < lit ? '#FFE080' : '#6D493E', i < lit ? '#6C4834' : '#FFF1C2', H * 0.009);
  }
  return boardTexture(c);
}
// a board's plane: the SignArea's size and transform, 3 mm in front of it, the SignArea hidden
function boardOn(area, w, h, mat) {
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  sign.position.copy(area.position); sign.quaternion.copy(area.quaternion); sign.scale.copy(area.scale);
  sign.translateZ(0.003);
  area.parent.add(sign); area.visible = false;
  return sign;
}
const boardMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -1 });
const ITEM_ICON = { beras: 'rice_sack', keju: 'cheese', kue: 'cake' }; // PNG icon of an item, when not named like it
const itemIcon = (item) => ITEM_ICON[item] || item;
// Something products are put into and buyers take from: a market stall or a rack of the Toko Olahan. `type` = its key in
// `stalls` and in the save, `item` = what it sells, `face` = the way its buyers look (z), `sellPad` = its TARUH pad.
class Shelf {
  get stats() { return stallTier(this.level); }
  get price() { return itemValue(this.item); }
  // buyers stand in rows of `row`; only the front row takes things (and has a badge), the rows behind wait their turn
  get row() { return this.rack ? 4 : 3; }
  get room() { return this.rack ? 20 : 15; } // five rows: more would reach the checkouts, or the Papan Upgrade in front of the shop
  // items a second it was given lately (30 s)
  flow = 0; seen = 0;
  tick(dt) {
    this.flow = this.flow * Math.exp(-dt / 30) + (this.table.got - this.seen) / 30;
    this.seen = this.table.got;
  }
  // what a buyer wants at most: more on bigger stalls
  maxWant(u) {
    const n = randInt(1, Math.min(this.stats.want, 2 + Math.floor(u / 4) + Math.min(this.level, STALL_LEVELS.length) - 1));
    const plant = plantList().find((m) => m.cfg.item === this.item);
    // at most what reaches the shelf in 1.5 s (`flow`; about one buyer a second comes to each shelf), so that a crowd asking for 9 each does not keep it empty
    // (owner, 27 Dec 2026); a shelf with plenty on it sells as much as ever
    const comes = Math.max(1, Math.floor(this.flow * 1.5));
    if (!plant) return this.table.count >= 3 * n ? n : randInt(1, Math.min(n, comes));
    const k = Math.max(1, Math.round(n / PRODUCERS[this.item]().q)); // a sack / wheel holding q items' worth counts as q
    // 1-2 while the plant is new, as at a padi table of level 1; more with its level and its speed upgrade (owner, 27 Dec 2026), but no more than
    // comes. A rack that is full of them sells as much as any other.
    const some = 2 + 2 * plant.tier + Math.floor(levelOf(plant.cfg.spd) / 3);
    return this.table.count >= 4 * k ? k : randInt(1, Math.min(k, some, comes));
  }
}
// A stall: the player (or a worker) fills it from the front (+z, pad TARUH), buyers take from the back (-z), up to three
// side by side (`spot`), and pay at the checkout.
class Stall extends Shelf {
  constructor(type, animate) {
    super();
    const def = STALL_TYPES[type];
    Object.assign(this, { type, item: type, def, icon: def.icon, name: def.name, face: 1, x: def.x, z: 0, level: 0, model: null, modelN: 0, modelToken: 0, tpl: null, paint: null, sign: null, signLevel: 0, shoppers: [], sellT: 0, playerOn: false });
    this.group = new THREE.Group(); this.group.position.set(def.x, 0, this.z); scene.add(this.group);
    this.table = new Stack(scene, new V3(def.x, 0.9, this.z), 12); // y = StackBase of the model (0.9 game)
    this.sellPad = new Pad({ x: def.x, z: this.z + 1.6, w: 1.6, d: 1.2, icon: itemIcon(this.item), text: 'TARUH' });
    this.collider = {}; colliders.push(this.collider);
    this.setLevel(1 + levelOf('up_' + type), false);
    if (animate) { popIn(this.group, 0.6); popIn(this.sellPad.group, 0.5, 0.3); }
  }
  setLevel(lvl, animate) {
    if (lvl === this.level) return;
    this.level = lvl;
    this.layoutCounter();
    const big = !!this.stats.big, n = Math.min(lvl, STALL_LEVELS.length);
    // the solid counter (not the umbrella, awning posts or crates around it)
    const hw = lvl >= 7 ? 1.6 : big ? 1.33 : 1.05;
    const zb = big ? -0.75 : -0.56, zf = big ? 0.62 : 0.56; // back, front
    Object.assign(this.collider, { x0: this.x - hw, x1: this.x + hw, z0: this.z + zb, z1: this.z + zf });
    // the model: ready now, or when its file has loaded, unless the stall has changed level again by then
    const token = ++this.modelToken;
    if (stallTpl.has(n)) this.useModel(n, stallTpl.get(n), animate);
    else loadStallModel(n).then((tpl) => { if (token === this.modelToken) this.useModel(n, tpl, animate); });
    if (n < STALL_LEVELS.length) loadStallModel(n + 1); // fetch the next level in the background
  }
  // counter layout: the item grid that fits the model's free area (wider on the big counters of levels 5-8)
  layoutCounter() {
    const tb = this.table, big = !!this.stats.big, n = Math.min(this.level, STALL_LEVELS.length), it = ITEMS[this.item];
    tb.cap = this.stats.cap;
    const [cx, cz] = stallSpec(n)?.clearXZ ?? (big ? [2.85, 1.05] : [2.2, 1.05]);
    const [dx, dz] = big ? this.def.bigPitch : this.def.pitch;
    const cols = Math.max(1, Math.floor((cx * PACK_SCALE - it.w) / dx + 1e-6) + 1);
    const rows = Math.max(1, Math.floor((cz * PACK_SCALE - it.d) / dz + 1e-6) + 1);
    const layers = Math.max(1, Math.floor(STALL_STACK_MAX * PACK_SCALE / it.h + 1e-6));
    tb.layout = gridLayout(cols, rows, dx, dz, it.h);
    tb.maxShown = cols * rows * layers;
    tb.relayout();
  }
  // the mill opened: the padi shelf goes, the padi still on it goes into the mill's hopper
  close(animate) {
    let k = 0;
    while (this.table.count) {
      const o = this.table.takeTop();
      if (animate && k++ < 12) mill.hopper.catch(o, { dur: 0.6, arc: 2.2 });
      else { scene.remove(o); mill.hopper.count++; }
    }
    // padi still on its way here also ends in the hopper
    this.table.receive = (o) => { scene.remove(o); mill.hopper.count++; };
    this.modelToken++; // a model still loading is not wanted any more
    this.dropModel();
    scene.remove(this.group, this.table.anchor);
    this.sellPad.dispose();
    colliders.splice(colliders.indexOf(this.collider), 1);
    if (animate) burst(new V3(this.x, 1.0, this.z));
  }
  useModel(n, tpl, animate) {
    const lvl = this.level;
    if (this.modelN !== n) {
      this.dropModel();
      this.modelN = n; this.tpl = tpl;
      if (tpl) {
        const m = tpl.clone(); // geometry and the Fixed material stay shared with the template
        // StallPaint (on every mesh using it, also primitives split into their own meshes): one clone per stall,
        // the grey palette times the product colour
        let paint = null;
        m.traverse((o) => {
          if (!o.isMesh || o.material.name !== 'StallPaint') return;
          if (!paint) { paint = o.material.clone(); paint.color.multiply(new THREE.Color(this.def.color)); }
          o.material = paint;
        });
        this.paint = paint;
        this.signArea = m.getObjectByName('SignArea');
        this.table.anchor.position.y = tpl.userData.stackBase; // items sit on StackBase (the counter top)
        this.model = m;
        this.group.add(m);
        if (animate) popIn(m, 0.6);
      }
    } else if (this.signLevel === lvl) return;
    this.setSign(lvl);
  }
  // the board: a new plane the size of SignArea (manifest), just in front of it, with a transparent texture
  setSign(lvl) {
    this.dropSign();
    this.signLevel = lvl;
    if (!this.tpl) return;
    const { signW: w, signH: h } = this.tpl.userData;
    this.sign = boardOn(this.signArea, w, h, boardMat(signTexture(this.type, itemIcon(this.item), this.name, lvl, w / h)));
  }
  dropSign() {
    if (!this.sign) return;
    this.sign.removeFromParent();
    this.sign.material.map.dispose(); this.sign.material.dispose(); this.sign.geometry.dispose();
    this.sign = null;
  }
  // remove the old model; only what belongs to this stall is disposed (the template's geometry and Fixed stay)
  dropModel() {
    this.dropSign();
    if (this.model) this.group.remove(this.model);
    if (this.paint) this.paint.dispose();
    this.model = this.paint = this.signArea = this.tpl = null; this.modelN = 0;
  }
  // where the k-th buyer at this shelf stands: three side by side behind it, then a second row
  spot(k) {
    const w = this.stats.big ? 0.8 : 0.6;
    return new V3(this.x + [0, -w, w][k % this.row], 0, this.z - 1.25 - 0.75 * Math.floor(k / this.row));
  }
  // where a worker stands to fill it (beside the TARUH pad, `off` to the side)
  dropSpot(off) { return new V3(this.x + off, 0, this.z + 1.15); }
}

// ================= Toko Olahan =================
// The shop for processed products (see SHOP, SHOP_GOODS). Each product is a rack: the same numbers as a stall (room, buyers,
// price by its level), but its stock is not drawn: things go in at DropPoint, come out at PickPoint, and the stock board
// shows how many there are. All racks share the building, the TARUH pad and the buyers' places.
let shop = null;
class ShopStack extends Stack {
  constructor(cap) { super(shop.group, shop.pick, cap, () => new V3(), 0); }
  slotWorld() { return shop.group.localToWorld(shop.drop.clone()); }
}
class Rack extends Shelf {
  constructor(good, animate) {
    super();
    Object.assign(this, { type: good.rack, rack: true, item: good.item, icon: ICONS[good.item], face: -1, x: SHOP.x, z: SHOP.z, level: 0, shoppers: shop.shoppers, sellPad: shop.pad, sellT: 0, playerOn: false });
    this.table = new ShopStack(12);
    shop.racks.push(this);
    this.setLevel(1 + levelOf('up_' + good.rack), animate);
  }
  setLevel(lvl, animate) { this.level = lvl; this.table.cap = this.stats.cap; shop.grow(animate); }
  // buyers side by side in front of the right window, four in a row
  spot(k) { return new V3(SHOP.buyers.x + [0, -0.65, 0.65, 1.3][k % this.row], 0, SHOP.buyers.z + 0.75 * Math.floor(k / this.row)); }
  dropSpot(off) { return new V3(SHOP.pad.x + off, 0, SHOP.pad.z); }
}
class Shop {
  constructor(animate) {
    Object.assign(this, { look: 0, model: null, racks: [], shoppers: [], token: 0, drawT: 0, sig: '', page: 0, pageT: 0, fader: new Fader() });
    this.group = new THREE.Group(); this.group.position.set(SHOP.x, 0, SHOP.z); scene.add(this.group);
    this.drop = new V3(-1.0, 1.15, -0.13); this.pick = new V3(0.9, 1.15, -0.13); // the model's own points once it is there
    this.pad = new Pad({ ...SHOP.pad, icon: 'rice_sack', text: 'TARUH' });
    this.collider = { x0: 1e6, x1: 1e6, z0: 1e6, z1: 1e6 }; colliders.push(this.collider);
    this.group.scale.setScalar(bigger('shop'));
    if (animate) popIn(this.pad.group, 0.5, 0.3);
  }
  // the look that goes with the racks' levels; `animate`: it pops in
  grow(animate) {
    const n = shopLook();
    if (n === this.look) return;
    this.look = n;
    const token = ++this.token;
    loadShopModel(n).then((tpl) => { if (token === this.token) this.useModel(n, tpl, animate); });
    if (n < SHOP.names.length) loadShopModel(n + 1); // fetch the next one in the background
  }
  useModel(n, tpl, animate) {
    this.ready = true;
    if (!tpl) return; // couldn't be loaded: the pad and the buyers still work
    this.fader.stop();
    if (this.model) { this.group.remove(this.model); this.dropBoards(); }
    const m = tpl.clone(), [sign, stock] = SHOP_BOARDS[n - 1], S = PACK_SCALE;
    this.model = m; this.group.add(m);
    this.drop.copy(m.getObjectByName('DropPoint').position).multiplyScalar(S);
    this.pick.copy(m.getObjectByName('PickPoint').position).multiplyScalar(S);
    for (const r of this.racks) r.table.anchor.position.copy(this.pick);
    this.bounds = new THREE.Box3().setFromObject(tpl); this.placed();
    // the name of this look
    const { c, g, W, H } = boardCanvas(sign[0] / sign[1], '#5B2A86', '#FFF0CA'), name = SHOP.names[n - 1].toUpperCase();
    fitFont(g, name, H * 0.5, W * 0.86);
    outlined(g, name, W / 2, H * 0.53, '#FFF9E7', '#33134F', H * 0.014);
    this.sign = boardOn(m.getObjectByName('SignArea'), ...sign, boardMat(boardTexture(c)));
    // the stock board
    this.canvas = document.createElement('canvas'); this.canvas.height = 200; this.canvas.width = Math.round(200 * stock[0] / stock[1]);
    this.stock = boardOn(m.getObjectByName('StockArea'), ...stock, boardMat(boardTexture(this.canvas)));
    this.sig = ''; this.drawStock();
    if (animate) { popIn(m, 0.7); burst(new V3(SHOP.x, 2.6, SHOP.z)); }
  }
  // the land it stands on, with its size on this farm (BIG)
  placed() {
    const b = this.bounds, s = bigger('shop');
    if (b) Object.assign(this.collider, { x0: SHOP.x + b.min.x * s + 0.15, x1: SHOP.x + b.max.x * s - 0.15, z0: SHOP.z + b.min.z * s, z1: SHOP.z });
  }
  dropBoards() {
    for (const o of [this.sign, this.stock]) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); }
  }
  // icon, number and a bar for every product that is open, HABIS in red when there is none; four at a time
  drawStock() {
    const per = 4, pages = Math.ceil(this.racks.length / per), page = this.page % Math.max(1, pages);
    const rows = this.racks.slice(page * per, (page + 1) * per).map((r) => ({ icon: itemIcon(r.item), n: r.table.count, k: clamp(r.table.count / r.table.cap, 0, 1) }));
    const sig = rows.map((r) => `${r.icon}${r.n},${Math.round(r.k * 40)}`).join('|');
    if (!this.stock || sig === this.sig) return;
    this.sig = sig;
    const g = this.canvas.getContext('2d'), W = this.canvas.width, H = this.canvas.height;
    g.clearRect(0, 0, W, H); g.fillStyle = '#0f4a38'; g.fillRect(0, 0, W, H);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    const cw = Math.min(W / rows.length, W * 0.6), x0 = (W - cw * rows.length) / 2, icon = Math.min(H * 0.66, cw * 0.38);
    rows.forEach((r, i) => {
      const x = x0 + i * cw + cw * 0.06, w = cw * 0.88, gap = w * 0.04, t = r.n ? fmt(r.n) : 'HABIS';
      const fs = fitFont(g, t, r.n ? H * 0.5 : H * 0.3, w - icon - gap), tw = g.measureText(t).width, left = x + (w - icon - gap - tw) / 2;
      drawIcon(g, r.icon, left + icon / 2, H * 0.4, icon);
      g.font = `700 ${fs}px ${FONT}`; g.fillStyle = r.n ? '#FFF9E7' : '#FF6B57';
      g.fillText(t, left + icon + gap, H * 0.43);
      g.fillStyle = '#06281e'; g.fillRect(x, H * 0.8, w, H * 0.09);
      g.fillStyle = r.k < 0.25 ? '#F2B632' : '#5CC46A'; g.fillRect(x, H * 0.8, w * r.k, H * 0.09);
    });
    this.stock.material.map.needsUpdate = true;
  }
  update(dt) {
    if (this.model) this.fader.update(dt, this.model);
    const s = this.group.scale.x, to = bigger('shop');
    if (s !== to) this.group.scale.setScalar(Math.abs(to - s) < 1e-3 ? to : s + (to - s) * Math.min(1, dt * 5));
    this.age = (this.age || 0) + dt;
    if ((this.pageT += dt) > 4) { this.pageT = 0; this.page++; }
    if ((this.drawT -= dt) <= 0) { this.drawT = 0.25; this.drawStock(); }
  }
}
// a processed product opened: its rack, and with the first one the shop itself, in place of the padi shelf
function openRack(item, animate) {
  const good = SHOP_GOODS.find((g) => g.item === item), old = stalls[good.rack];
  shop ??= new Shop(animate);
  const rack = stalls[good.rack] = new Rack(good, animate);
  upg.rows.delete('up_' + good.rack); // its row gets the shop's icon
  if (!old) return;
  // the buyers at the old shelf or on their way to it go to the shop
  for (const c of customers) for (const e of c.list) if (e.stall === old) e.stall = rack;
  old.close(animate);
}
// Popup (owner, 26 Dec 2026): once, when the shop has appeared (also for a save that already had the mill)
let shopPopT = 0;
function updateShopPopup(dt) {
  if (state.seenShop || !shop?.ready || farmAnim || upg.open || !$('pick').classList.contains('hidden') || !$('menu').classList.contains('hidden')) return;
  if ((shopPopT += dt) < 1.6) return;
  state.seenShop = true;
  $('shopInfoList').innerHTML = SHOP_GOODS.map((g) => `<li class="${g.open() ? 'on' : ''}">${iconImg(g.icon)}<b>${g.name}</b><span>${g.open() ? '✓ Sudah dijual' : g.soon}</span></li>`).join('');
  $('shopInfo').classList.remove('hidden');
  sfx('unlock');
  save();
}
$('shopInfoOk').addEventListener('click', () => { $('shopInfo').classList.add('hidden'); sfx('pop'); });

// ================= Checkout lanes =================
// The counter (task 07C) with a belt, a register and the lane
// number; the buyer at the counter stands west of it, the cashier east of it. Lane 1 has the KASIR pad until
// Pegawai Kasir is hired. What buyers pay flies straight into the wallet (payToWallet).
const lanes = [];
const laneCount = () => 1 + levelOf('lanes');
// Tambah Kasir stands south of where its lane will come, where its queue will be
const LANE_PLACES = LANES.x.map((x) => ({ x: x + 0.45, z: LANES.z + 1.9, w: 1.7, d: 1.5 }));
// the lane numbers on the task 10 checkout board (one material per number and size, shared)
const laneSignMats = new Map();
function laneSignMat(n, aspect) {
  const key = `${n},${aspect.toFixed(3)}`;
  let m = laneSignMats.get(key);
  if (!m) {
    const { c, g, W, H } = boardCanvas(aspect, '#E8573F', '#FFF0CA');
    fitFont(g, String(n), H * 0.73, W * 0.9);
    outlined(g, String(n), W / 2, H * 0.53, '#FFF8E0', '#754430', H * 0.012);
    m = boardMat(boardTexture(c));
    laneSignMats.set(key, m);
  }
  return m;
}
class Lane {
  constructor(i, animate) {
    const S = PACK_SCALE, x = LANES.x[i], z = LANES.z, cx = x - CHECKOUT.customerX * S; // queue x → counter x
    Object.assign(this, { i, x, z, cx, queue: [], cashier: null, servePad: null, model: null });
    const g = new THREE.Group(); g.position.set(cx, 0, z); scene.add(g); this.group = g;
    // the counter body only (the board up on the pole needs no wider collider)
    const b = CHECKOUT.body;
    colliders.push({ x0: cx - b.hw * S, x1: cx + b.hw * S, z0: z + b.z0 * S, z1: z + b.z1 * S });
    if (checkoutTpl) this.useModel(checkoutTpl);
    if (i > 0 || levelOf('kasir') > 0) this.setCashier(false);
    else this.servePad = new Pad({ x: x + 1.1, z, w: 0.95, d: 1.15, icon: 'cashier', text: 'KASIR' });
    if (animate) { popIn(g, 0.6); burst(new V3(cx, 1, z)); }
  }
  // the 07C counter, one clone per lane
  useModel(tpl) {
    const m = tpl.clone(); // geometry and Fixed shared with the template
    // the number: a new full-UV plane where SignArea is (same transform), SignArea itself hidden
    const area = m.getObjectByName('SignArea'), { signW: w, signH: h } = tpl.userData;
    const sign = new THREE.Mesh(geo(`laneSign${w},${h}`, () => new THREE.PlaneGeometry(w, h)), laneSignMat(this.i + 1, w / h));
    sign.position.copy(area.position); sign.quaternion.copy(area.quaternion); sign.scale.copy(area.scale);
    sign.translateZ(0.003);
    sign.name = 'LaneNumber';
    area.parent.add(sign);
    area.visible = false;
    this.model = m;
    this.group.add(m);
  }
  setCashier(animate) {
    if (this.cashier) return;
    if (this.servePad) { this.servePad.dispose(); this.servePad = null; }
    const p = makePerson('Kasir', KASIR_LOOKS[this.i]);
    // east of the counter facing it (-x). At 0.125 s of Scan the package is 0.025 to the cashier's right
    // (Catatan_Teknis tugas 03), so standing 0.025 south of ScanPoint the sweep passes over the scanner.
    p.root.position.set(this.cx + CHECKOUT.cashierX * PACK_SCALE, 0, this.z + (CHECKOUT.scan.z + 0.025) * PACK_SCALE);
    p.root.rotation.y = -Math.PI / 2;
    scene.add(p.root);
    // belt: items on the belt, the first nearest the scanner; hand: the item being scanned (from: where it was
    // picked up); phase: Scan cycles (1 item each)
    this.cashier = { person: p, belt: [], hand: null, from: new V3(), phase: 0, scanning: false };
    if (animate) popIn(p.root, 0.5, 0.2);
  }
  // the player serves lane 1 by standing on the KASIR pad
  served() { return !!this.cashier || (!!this.servePad && this.servePad.contains(player.pos)); }
  slot(qi) { return new V3(this.x, 0, this.z + LANES.gap * qi); }
  // counter frame (package units) → world
  toWorld(out, x, y, z) { const S = PACK_SCALE; return out.set(this.cx + x * S, y * S, this.z + z * S); }
  scanPoint(out) { return this.toWorld(out, CHECKOUT.scan.x, CHECKOUT.scan.y, CHECKOUT.scan.z); }
  update(dt) {
    if (this.servePad) this.servePad.setActive(this.served());
    if (this.cashier) this.updateCashier(dt);
  }
  // An item from the buyer's basket flies onto the belt; it can be scanned once it has landed.
  addToBelt(it) {
    const c = this.cashier;
    it.userData.landing = true;
    c.belt.push(it);
    this.layoutBelt();
    fly(it, () => it.userData.beltAt, { dur: 0.2, arc: 0.5, onDone: (o) => {
      o.userData.landing = false;
      o.rotation.set(0, o.userData.type === 'rice' ? Math.PI / 2 : 0, 0); // the rice bundle lengthwise
    } });
  }
  // Belt places, in a row from the back end (at the scanner) to the front end, on the cashier's side of the belt
  // (x up to +0.2), standing on the belt top (y 1.02; the items' origin is the middle of their base). If the row
  // is full the next ones go on top.
  layoutBelt() {
    const B = CHECKOUT.belt, S = PACK_SCALE;
    let z = B.back * S, y = B.y * S;
    for (const it of this.cashier.belt) {
      const d = ITEMS[it.userData.type], rice = it.userData.type === 'rice';
      const along = rice ? d.w : d.d, across = rice ? d.d : d.w;
      if (z > B.back * S && z + along > B.front * S) { z = B.back * S; y += 0.36; }
      it.userData.beltAt = (it.userData.beltAt ?? new V3()).set(this.cx + B.hw * S - across / 2, y, this.z + z + along / 2);
      z += along + 0.02;
    }
  }
  // The cashier scans the items on the belt with the Scan clip, one per cycle: picks up at 0 s, scans at
  // 0.125 s, lets go at 0.25 s (from Scan.json), the hand returns empty. A cycle takes as long as the game
  // takes per item (SCAN_TIME / Kecepatan Kasir), so the clip keeps pace with the checkout. Events are found
  // by crossing their phase, so none is missed or done twice when a frame skips past it.
  updateCashier(dt) {
    const c = this.cashier, p = c.person;
    const rate = KASIR_SPEEDS[levelOf('kasir_spd')] / SCAN_TIME; // cycles (items) per second
    const ready = () => c.belt.length && !c.belt[0].userData.landing;
    if (!c.scanning) {
      if (ready()) { c.scanning = true; c.phase = -0.12 * rate; setClip(p, 'Scan', 0.12).setEffectiveTimeScale(0); }
      else setClip(p, 'Idle');
    }
    if (c.scanning) {
      let end = c.phase + dt * rate;
      for (let k = Math.floor(c.phase * 4) + 1; k / 4 <= end; k++) {
        const ev = ((k % 4) + 4) % 4;
        if (ev === 0) {
          if (ready()) { c.hand = c.belt.shift(); c.from.copy(c.hand.position); this.layoutBelt(); }
          else if (!c.belt.length) { c.scanning = false; end = k / 4; setClip(p, 'Idle', 0.15); break; }
          // (an item still landing: this sweep goes empty)
        } else if (ev === 1 && c.hand) sfx('scan');
        else if (ev === 2 && c.hand) {
          const it = c.hand; c.hand = null;
          const down = it.position.clone().setY(CHECKOUT.surfaceY * PACK_SCALE); // put down on the counter and gone
          fly(it, () => down, { dur: 0.12, arc: 0.05 });
        }
      }
      c.phase = end;
      if (c.scanning) p.actions.Scan.time = Math.max(0, c.phase % 1) * p.actions.Scan.getClip().duration;
    }
    p.mixer.update(dt);
    // the belt moves the waiting items up to their places
    const step = 0.8 * dt;
    for (const it of c.belt) {
      if (it.userData.landing) continue;
      const d = _tmp.subVectors(it.userData.beltAt, it.position), len = d.length();
      if (len > 1e-4) it.position.addScaledVector(d, Math.min(1, step / len));
    }
    // The held item follows ItemSocket, drawn to ScanPoint at the scan moment: the cashier stands at 0.73, so the
    // hand alone passes 0.177 east of the scanner. u: 0 pick-up … 0.5 scan … 1 let go; from the belt into the hand.
    if (c.hand) {
      const sock = p.bone('ItemSocket');
      sock.updateWorldMatrix(true, false);
      const pos = sock.getWorldPosition(c.hand.position);
      const u = Math.min(1, Math.max(0, (c.phase - Math.floor(c.phase)) / 0.5));
      pos.lerp(this.scanPoint(_tmp), Math.sin(Math.PI * u));
      if (u < 0.4) { const k = u / 0.4; pos.lerpVectors(c.from, pos, k * k * (3 - 2 * k)); }
    }
  }
}

// ================= Money display =================
const moneyEl = $('moneyText'), moneyBox = $('money'), rateEl = $('rateText');
let shownMoney = '', shownRate = '';
function updateMoneyHud() {
  const m = fmt(state.money);
  if (m !== shownMoney) { shownMoney = m; moneyEl.textContent = m; }
  const r = '+' + fmt(totalProduction()) + '/detik';
  if (r !== shownRate) { shownRate = r; rateEl.textContent = r; }
}
// "+X/detik" above the field, the coop and the pasture
// (one label per building since 26 Dec 2026: "🐔 200 · +X/detik", "🌾 40 → 🍚 +X/detik"; two labels covered each other)
const rateLabels = {
  rice: { el: makeLabel('rate', ''), pos: () => (mill ? mill.labelPos(0) : _tmp.set(fieldCenter.x, 1.0, FIELD.z + 0.2)) }, // above the mill once it's open
  egg: { el: makeLabel('rate', ''), pos: () => barns.egg.labelPos(0) },
  milk: { el: makeLabel('rate', ''), pos: () => barns.milk.labelPos(0) },
  egg2: { el: makeLabel('rate', ''), pos: () => barns.egg2.labelPos(0) }, milk2: { el: makeLabel('rate', ''), pos: () => barns.milk2.labelPos(0) }, // the factories' own pens: how many animals
  keju: { el: makeLabel('rate', ''), pos: () => creamery.labelPos(0) }, // above the cheese factory
  kue: { el: makeLabel('rate', ''), pos: () => bakery.labelPos(0) }, // above the bakery
};
function updateRateLabels() {
  for (const [type, l] of Object.entries(rateLabels)) {
    const plant = plantList().find((m) => m.cfg.rate === type);
    if (BARNS[type]?.plant) {
      if (!barns[type]) { l.el.style.display = 'none'; continue; }
      setLabelText(l.el, `${BARNS[type].icon} ${fmt(animalCount(type))} → ${ICONS[BARNS[type].plant]}`); placeLabel(l.el, l.pos()); continue;
    }
    if (!producing(type) || (type !== 'rice' && !barns[type] && !plant)) { l.el.style.display = 'none'; continue; }
    const inc = `+${fmt(productionOf(type))}/detik`;
    let t = `${type === 'rice' && mill ? '🍚' : ICONS[type]} ${inc}`;
    if (barns[type]) t = `${BARNS[type].icon} ${fmt(animalCount(type))} · ${inc}`;
    else if (plant) { const h = plant.hopper.count + plant.hopper.incoming; if (h) t = `${ICONS[plant.cfg.input]} ${fmt(h)} → ${t}`; }
    setLabelText(l.el, t);
    placeLabel(l.el, l.pos());
  }
}
function bumpMoney() { moneyBox.classList.remove('bump'); void moneyBox.offsetWidth; moneyBox.classList.add('bump'); }

// ================= Player =================
const player = {
  person: null,
  pos: new V3(state.pos[0], 0, state.pos[1]),
  speed: SPEEDS[0], vel: 0, sway: 0,
};
// the farmer the player picked (Nara or Raka, chosen at the first start, see the hero picker)
// heroLook: the shirt colour picked under the portraits (state.heroTop, null = the model's own)
const heroLook = () => (HERO_TOPS.includes(state.heroTop) ? { top: state.heroTop } : null);
function setHero(name) {
  const look = heroLook();
  if (player.person?.name === name && player.person.top === state.heroTop) return;
  const old = player.person, p = makePerson(name, look);
  p.top = state.heroTop;
  p.root.position.copy(player.pos);
  p.root.rotation.y = old ? old.root.rotation.y : 0;
  scene.add(p.root);
  if (old) scene.remove(old.root);
  player.person = p;
  if (!player.stack) {
    player.stack = backStack(p, BAG_CAPS[0]);
    player.stack.label = stackLabel(player.stack, null, false, p.root);
    player.stack.label.el.classList.add('me', 'full');
  } else {
    p.bone('StackSocket').add(player.stack.anchor);
    p.stackAnchor = player.stack.anchor;
    player.stack.label.head = p.root;
  }
}
setHero(HEROES.includes(state.hero) ? state.hero : HEROES[0]);

// ================= Coop / pasture (animal buildings) =================
// One Barn per animal product, in its own frame (`group`, at the middle of the pen's front fence and turned by
// cfg.rot): z = 0 is the front fence, the pen goes back to -d, +z points at the product's shelf. The crate stands
// just outside the front fence with the pick-up pad beside it (not on the way to anything else); the building's
// origin is its product door (z = -yard), it grows around the door, so the conveyor from the door through the
// fence to the crate, the crate and the pad never move. A few animals roam the pen as decoration.
let tray = null, trayPad = null, crate = null, cratePad = null;
// the crate's grid (CRATE_GRID, package units → game), centred on the crate's StackBase
const crateLayout = (type) => { const [c, r, dx, dz] = CRATE_GRID[type]; return gridLayout(c, r, dx * PACK_SCALE, dz * PACK_SCALE, ITEMS[type].h); };
const barns = {};
const assetBounds = new Map();
// bounds of an asset turned by `rot` about y (around its origin)
function boundsOf(name, rot = 0) {
  const key = name + '@' + rot.toFixed(3);
  let b = assetBounds.get(key);
  if (!b) {
    const g = new THREE.Group(), o = ASSETS[name].clone(); o.rotation.y = rot; g.add(o);
    b = new THREE.Box3().setFromObject(g); assetBounds.set(key, b);
  }
  return b;
}
// a point of an asset's root frame turned by `rot` about y
const turned = (v, rot) => new V3(v.x * Math.cos(rot) + v.z * Math.sin(rot), v.y, -v.x * Math.sin(rot) + v.z * Math.cos(rot));
// the crate: half size (package × 0.85), where it stands in front of the fence, and the pick-up pad beside it
// (crate side `side`, size along the frame's x / z)
const CRATES = {
  egg: { name: 'egg_crate', hw: 0.91, hd: 0.37, z: 0.6, side: 1, pad: [1.4, 1.0], icon: '🥚' },
  milk: { name: 'milk_crate', hw: 0.76, hd: 0.36, z: 0.6, side: -1, pad: [1.0, 1.1], icon: '🥛' },
};
// Conveyor (task 08C, package units, +z = the way the products go): the body is 1 long and is stretched along z
// only, the legs come in pairs every ≤ 0.8 (0.14 from each end), the slats sit on the belt (0.37) every 0.11 and
// run along it, drawn only between 0.02 and L - 0.02. Products ride on top of the slats (0.386).
const BELT = { surface: 0.37, item: 0.386, pitch: 0.11, legGap: 0.8, legEnd: 0.14, legHalf: 0.091, speed: 1.6 }; // speed: game m/s
const BELT_Y = BELT.item * PACK_SCALE;
const _beltM = new THREE.Matrix4(), _beltP = new V3(), _beltQ = new THREE.Quaternion(), _beltS = new V3(PACK_SCALE, PACK_SCALE, PACK_SCALE);
// a conveyor in `parent` starting at local z = z0 and running towards +z; layout(z0, z1) stretches it
class Conveyor {
  constructor(parent) {
    this.body = asset('conveyor'); parent.add(this.body);
    this.legs = [];
    this.parent = parent;
    let src = null;
    ASSETS.conveyor_slat.traverse((o) => { if (!src && o.isMesh) src = o; });
    this.slats = new THREE.InstancedMesh(src.geometry, src.material, 64);
    this.slats.castShadow = true; this.slats.receiveShadow = true; this.slats.frustumCulled = false;
    parent.add(this.slats);
    this.phase = 0; this.z0 = null; this.len = 0;
  }
  layout(z0, z1) {
    if (this.z0 !== null && Math.abs(z0 - this.z0) < 0.002 && Math.abs(z1 - this.z1) < 0.002) return;
    Object.assign(this, { z0, z1, len: z1 - z0 });
    const L = this.len / PACK_SCALE; // package units
    this.body.position.z = z0; this.body.scale.z = L;
    // legs: 0.14 in from each end, evenly spaced at most 0.8 apart (a single pair in the middle when too short)
    const end = Math.max(BELT.legHalf, Math.min(BELT.legEnd, L / 4)), span = L - 2 * end;
    const n = span < 0.3 ? 0 : Math.ceil(span / BELT.legGap);
    const at = n ? Array.from({ length: n + 1 }, (_, i) => end + span * i / n) : [L / 2];
    while (this.legs.length < at.length) { const g = asset('conveyor_leg'); this.parent.add(g); this.legs.push(g); }
    this.legs.forEach((g, i) => { g.visible = i < at.length; if (g.visible) g.position.z = z0 + at[i] * PACK_SCALE; });
  }
  update(dt, speed = BELT.speed) {
    const L = this.len / PACK_SCALE;
    this.phase = (this.phase + dt * speed / PACK_SCALE) % BELT.pitch;
    let k = 0;
    for (let c = this.phase; c <= L - 0.02 && k < this.slats.count; c += BELT.pitch) {
      if (c < 0.02) continue;
      _beltP.set(0, BELT.surface * PACK_SCALE, this.z0 + c * PACK_SCALE);
      this.slats.setMatrixAt(k++, _beltM.compose(_beltP, _beltQ, _beltS));
    }
    this.slats.count = k;
    this.slats.instanceMatrix.needsUpdate = true;
  }
}
// A big building between the camera and the player turns see-through (owner, 25 Dec 2026). Looked up a few times a second:
// two rays from the camera to the player against the building's own shape, only when they cross its bounding box. While
// it is faded every mesh has its own see-through material and a twin that only fills the depth buffer, so the walls and
// beams behind the front ones don't show through; the shared materials come back once it is solid again.
const FADE = { opacity: 0.3, time: 0.25, every: 0.12 };
const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide, name: 'FadeDepth' });
const _ray = new THREE.Raycaster(), _box = new THREE.Box3(), _to = new V3(), _hit = new V3();
class Fader {
  constructor(...labels) { this.labels = labels; this.model = null; this.k = 0; this.hides = false; this.t = rand(0, FADE.every); this.parts = null; }
  between(model) {
    _box.setFromObject(model);
    for (const y of [0.5, 1.3]) {
      _to.copy(player.pos).setY(y).sub(camera.position);
      _ray.far = _to.length() - 0.2; _ray.set(camera.position, _to.normalize());
      if (!_ray.ray.intersectBox(_box, _hit) || _hit.distanceTo(camera.position) > _ray.far) continue;
      if (_ray.intersectObject(model, true).length) return true;
    }
    return false;
  }
  start(model) {
    const mats = new Map();
    this.parts = [];
    model.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      let m = mats.get(o.material);
      if (!m) { m = o.material.clone(); m.transparent = true; mats.set(o.material, m); }
      this.parts.push({ o, own: o.material, order: o.renderOrder, faded: m });
    });
    for (const p of this.parts) {
      p.depth = new THREE.Mesh(p.o.geometry, depthOnly); p.depth.renderOrder = 1; p.depth.raycast = () => {};
      p.o.material = p.faded; p.o.renderOrder = 2; p.o.add(p.depth);
    }
  }
  stop() {
    if (!this.parts) return;
    for (const p of this.parts) { p.o.material = p.own; p.o.renderOrder = p.order; p.depth.removeFromParent(); p.faded.dispose(); }
    this.parts = null; this.k = 0;
    this.fadeLabels();
  }
  // the numbers above the building fade with it, they hang right over the player
  fadeLabels() { for (const el of this.labels) el().style.opacity = this.k ? 1 - 0.75 * this.k : ''; }
  update(dt, model) {
    if (model !== this.model) { this.stop(); this.model = model; } // the next level's building
    if ((this.t -= dt) <= 0) { this.t = FADE.every; this.hides = this.between(model); }
    if (!this.hides && !this.parts) return;
    if (!this.parts) this.start(model);
    this.k = clamp(this.k + (this.hides ? dt : -dt) / FADE.time, 0, 1);
    if (!this.k) return this.stop();
    for (const p of this.parts) p.faded.opacity = 1 - (1 - FADE.opacity) * smooth(this.k);
    this.fadeLabels();
  }
}
class Barn {
  constructor(type, animate) {
    const cfg = BARNS[type], cr = CRATES[cfg.product];
    Object.assign(this, { type, cfg, cr, tier: -1, model: null, fader: new Fader(() => rateLabels[type].el), animals: [], belt: [], emitT: 1, scaleNow: 0, swellT: 9, shown: -1 });
    this.group = new THREE.Group(); this.group.position.set(cfg.at.x, 0, cfg.at.z); this.group.rotation.y = cfg.rot;
    scene.add(this.group); this.group.updateMatrixWorld(true);
    this.pen = null;
    this.home = new THREE.Group(); this.home.position.z = -this.yard; this.group.add(this.home);
    // crate (inflow side towards the door, so it is turned with the frame) and the pick-up pad beside it
    this.crateObj = at(asset(cr.name), 0, 0, cr.z);
    this.group.add(this.crateObj);
    this.stack = new Stack(this.crateObj, new V3(0, ASSETS[cr.name].userData.stackBase, 0), cfg.product === 'egg' ? 30 : 20, crateLayout(cfg.product), cfg.product === 'egg' ? 60 : 48);
    this.stack.label = stackLabel(this.stack, cfg.item, true);
    const pc = this.padAt(), across = Math.abs(Math.sin(cfg.rot)) > 0.5;
    this.pad = new Pad({ x: pc.x, z: pc.z, w: across ? cr.pad[1] : cr.pad[0], d: across ? cr.pad[0] : cr.pad[1], icon: cfg.product, text: '' });
    this.padSpot = new V3(pc.x, 0, pc.z); // where the worker stands to pick up
    this.crateCollider = this.worldRect(-cr.hw, cr.hw, 0, cr.z + cr.hd); colliders.push(this.crateCollider); // crate and the conveyor's end
    // conveyor from the door (ProductExit, see beltStart) through the fence to the crate's near edge
    this.beltEnd = cr.z - cr.hd;
    this.conveyor = new Conveyor(this.group);
    this.collider = {}; colliders.push(this.collider);
    this.setTier(tierIndex(type), false);
    this.scaleNow = this.targetScale();
    this.sync(false);
    if (animate) { popIn(this.group, 0.6); popIn(this.pad.group, 0.5, 0.3); }
  }
  get spec() { return this.cfg.tiers[this.tier]; }
  get penSize() { const { w, d } = penCfg(this.type).tiers[this.tier]; return { w, d }; }
  get yard() { return penCfg(this.type).yard; }
  // the pen for the farm's stage now: fence, building, conveyor, and only as many animals outside as have room
  resize() {
    this.buildPen(true); this.home.position.z = -this.yard; this.conveyor.layout(this.beltStart(), this.beltEnd);
    for (const a of this.animals.splice(penCfg(this.type).roam)) this.group.remove(a.obj);
    for (const a of this.animals) { this.randomSpot(a.r, a.pos); a.target.copy(a.pos); a.obj.position.copy(a.pos); }
  }
  padAt() { const { cr } = this; return this.toWorld((this.cfg.side ?? cr.side) * (cr.hw + 0.15 + cr.pad[0] / 2), cr.z); }
  // its point (COOP, PASTURE) moved: everything else is a child of the group
  moved() {
    const { cfg, cr } = this, { w, d } = this.penSize;
    this.home.position.z = -this.yard;
    if (this.group.rotation.y !== cfg.rot) { this.group.rotation.y = cfg.rot; this.orient(); }
    this.group.position.set(cfg.at.x, 0, cfg.at.z); this.group.updateMatrixWorld(true);
    const pc = this.padAt();
    this.pad.x = pc.x; this.pad.z = pc.z; this.pad.group.position.set(pc.x, this.pad.group.position.y, pc.z);
    this.padSpot.set(pc.x, 0, pc.z);
    Object.assign(this.crateCollider, this.worldRect(-cr.hw, cr.hw, 0, cr.z + cr.hd));
    Object.assign(this.collider, this.worldRect(-w / 2, w / 2, -d, 0));
  }
  toWorld(x, z, y = 0) { return this.group.localToWorld(new V3(x, y, z)); }
  // axis-aligned world rectangle of a rectangle in the frame
  worldRect(x0, x1, z0, z1) {
    const a = this.toWorld(x0, z0), b = this.toWorld(x1, z1);
    return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) };
  }
  setTier(t, animate) {
    if (t === this.tier) return;
    this.tier = t;
    const cfg = this.cfg;
    this.buildPen(animate);
    // building: turned so its product door faces the crate (+z of the frame), its front still the camera
    const name = `${cfg.model}_${t + 1}`;
    if (this.model) this.home.remove(this.model);
    this.model = asset(name); this.home.add(this.model);
    this.orient();
    this.conveyor.layout(this.beltStart(), this.beltEnd);
    if (animate) {
      popIn(this.model, 0.7);
      this.scaleNow = this.targetScale();
      this.swellT = 0;
      burst(this.labelPos(-1.2).clone());
      setTimeout(() => burst(this.labelPos(-0.6).clone()), 250);
      shake(0.35);
    }
  }
  // the building in the frame: its door towards the crate, its front towards the camera (mirrored if the door looks east, see `flip`)
  orient() {
    const { modelRot, flip } = this.cfg, name = `${this.cfg.model}_${this.tier + 1}`;
    this.model.rotation.y = modelRot;
    this.bounds = boundsOf(name, modelRot).clone(); this.exit = turned(ASSETS[name].userData.exit || new V3(), modelRot);
    if (flip) { const b = this.bounds, z = b.min.z; b.min.z = -b.max.z; b.max.z = -z; this.exit.z *= -1; }
  }
  // the pen: floor and fence sized for this level (and the farm's, see BIG), a gap in the front fence for the conveyor
  buildPen(animate) {
    const cfg = this.cfg, { w, d } = this.penSize;
    if (this.pen) { this.group.remove(this.pen); this.pen.children[0].geometry.dispose(); }
    this.pen = new THREE.Group(); this.group.add(this.pen);
    const floor = new THREE.Mesh(setSurfaceUV(new THREE.PlaneGeometry(w - 0.1, d - 0.1), 0, -d / 2), surfaceMats[cfg.floor]);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.01, -d / 2); floor.receiveShadow = true; floor.renderOrder = GROUND_ORDER[cfg.floor]; this.pen.add(floor);
    const x0 = -w / 2, x1 = w / 2, gap = 0.42;
    fenceLine(this.pen, x0, 0, -gap, 0, cfg.fence); fenceLine(this.pen, gap, 0, x1, 0, cfg.fence);
    fenceLine(this.pen, x1, 0, x1, -d, cfg.fence); fenceLine(this.pen, x1, -d, x0, -d, cfg.fence); fenceLine(this.pen, x0, -d, x0, 0, cfg.fence);
    Object.assign(this.collider, this.worldRect(x0, x1, -d, 0));
    if (animate) popIn(this.pen, 0.5);
  }
  // where the conveyor starts: below ProductExit as the building is scaled now (the conveyor itself is not scaled)
  beltStart() { return -this.yard + this.exit.z * this.scaleNow; }
  // the building grows with the log of the number of animals, from 0.82 to 1 within a level
  targetScale() {
    const cfg = this.cfg, n = animalCount(this.type);
    const lo = this.tier === 0 ? cfg.start : cfg.tiers[this.tier - 1].cap, hi = this.spec.cap;
    return 0.82 + 0.18 * clamp(Math.log(n / lo) / Math.log(hi / lo), 0, 1);
  }
  // keep a few animals roaming outside and swell the building when the count goes up
  sync(animate) {
    const n = animalCount(this.type);
    if (animate && n > this.shown && this.shown >= 0) this.swellT = 0;
    this.shown = n;
    const want = Math.min(n, penCfg(this.type).roam);
    while (this.animals.length < want) {
      const a = this.addAnimal();
      if (animate) popIn(a.obj, 0.5, this.animals.length * 0.08);
    }
  }
  // building footprint in the frame at its current size
  buildingRect(m) {
    const b = this.bounds, s = this.scaleNow, z = -this.yard;
    return { x0: b.min.x * s - m, x1: b.max.x * s + m, z0: z + b.min.z * s - m, z1: z + Math.max(0.05, b.max.z * s) + m };
  }
  blocked(x, z, r) {
    const b = this.buildingRect(r);
    if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
    if (Math.abs(x) < 0.3 + r && z > -this.yard - 0.1) return true; // conveyor
    return false;
  }
  randomSpot(r, out) {
    const { w, d } = this.penSize;
    for (let i = 0; i < 20; i++) {
      out.set(rand(-w / 2 + r + 0.1, w / 2 - r - 0.1), 0, rand(-d + r + 0.1, -r - 0.1));
      if (!this.blocked(out.x, out.z, r)) return out;
    }
    return out;
  }
  addAnimal() {
    const kind = this.cfg.kind, cow = kind === 'cow';
    const r = cow ? 0.45 : 0.18;
    // about a third are brown; each animal has its own mixer and starts at a random phase
    const name = Math.random() < 0.35 ? kind + '_brown' : kind;
    const obj = asset(name), mixer = new THREE.AnimationMixer(obj), actions = {};
    for (const [n, clip] of Object.entries(ANIMAL_CLIPS[name])) actions[n] = mixer.clipAction(clip);
    const a = { obj, r, pos: new V3(), target: new V3(), wait: rand(0, 2), speed: cow ? 0.5 : 0.9, walkT: 0, mixer, actions, cur: 'Idle', rest: 'Idle' };
    actions.Idle.play(); actions.Idle.time = rand(0, actions.Idle.getClip().duration);
    this.randomSpot(r, a.pos); a.target.copy(a.pos);
    a.obj.position.copy(a.pos); a.obj.rotation.y = rand(0, 6);
    this.group.add(a.obj);
    this.animals.push(a);
    return a;
  }
  // keep an animal inside the pen, out of the building and off the conveyor
  pushOut(a) {
    const r = a.r, { w, d } = this.penSize;
    a.pos.x = clamp(a.pos.x, -w / 2 + r, w / 2 - r); a.pos.z = clamp(a.pos.z, -d + r, -r);
    const rects = [this.buildingRect(r), { x0: -0.3 - r, x1: 0.3 + r, z0: -this.yard - 0.1, z1: 1 }];
    for (const c of rects) {
      if (a.pos.x <= c.x0 || a.pos.x >= c.x1 || a.pos.z <= c.z0 || a.pos.z >= c.z1) continue;
      const opts = [[a.pos.x - c.x0, -1, 0], [c.x1 - a.pos.x, 1, 0], [a.pos.z - c.z0, 0, -1], [c.z1 - a.pos.z, 0, 1]].sort((p, q) => p[0] - q[0])[0];
      a.pos.x += opts[1] * opts[0]; a.pos.z += opts[2] * opts[0];
    }
  }
  // above the middle of the building
  labelPos(dy) {
    const s = this.scaleNow, b = this.bounds;
    return this.group.localToWorld(_tmp.set((b.min.x + b.max.x) / 2 * s, b.max.y * s + 0.5 + dy * 0.5, -this.yard + (b.min.z + b.max.z) / 2 * s));
  }
  update(dt) {
    const cfg = this.cfg;
    // size: ease towards the target, plus a springy swell after more animals arrive
    this.scaleNow += (this.targetScale() - this.scaleNow) * Math.min(1, dt * 5);
    this.swellT += dt;
    const sw = Math.exp(-5 * this.swellT) * Math.sin(16 * this.swellT);
    this.home.scale.set(this.scaleNow * (1 + 0.12 * sw), this.scaleNow * (1 + 0.16 * sw), (cfg.flip ? -1 : 1) * this.scaleNow * (1 + 0.12 * sw));
    // roaming animals keep apart from each other
    const as = this.animals, min = cfg.kind === 'cow' ? 1.25 : 0.38;
    for (let i = 0; i < as.length; i++) for (let j = i + 1; j < as.length; j++) {
      const a = as[i], b = as[j];
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, dd = Math.hypot(dx, dz);
      if (dd >= min) continue;
      const nx = dd > 1e-4 ? dx / dd : 1, nz = dd > 1e-4 ? dz / dd : 0, push = (min - dd) / 2;
      a.pos.x -= nx * push; a.pos.z -= nz * push; b.pos.x += nx * push; b.pos.z += nz * push;
    }
    for (const a of as) {
      if (a.wait > 0) a.wait -= dt;
      else {
        const r = moveTowards(a.pos, a.target, a.speed, dt);
        a.walkT += dt; // another animal may be standing on the target
        if (r.arrived || a.walkT > 5) {
          a.walkT = 0; a.wait = rand(0.5, 2.5); this.randomSpot(a.r, a.target);
          // while it stands: idle, or peck / graze in place
          a.rest = Math.random() < 0.5 ? 'Idle' : cfg.kind === 'cow' ? 'Graze' : 'Peck';
        } else faceTowards(a.obj, r.dx, r.dz, dt, 6);
      }
      this.pushOut(a);
      a.obj.position.copy(a.pos);
      // Walk runs in place: its speed follows the game's walking speed (ANIMAL_GAIT m/s at timeScale 1)
      const act = setClip(a, a.wait > 0 ? a.rest : 'Walk', 0.2);
      act.setEffectiveTimeScale(a.wait > 0 ? 1 : a.speed / ANIMAL_GAIT[cfg.kind]);
      a.mixer.update(dt);
    }
    // products come out of the door (ProductExit, which moves with the building's size) onto the conveyor,
    // ride it at a fixed height, then hop into the crate
    const P = PRODUCERS[this.type]();
    this.emitT -= dt;
    if (this.emitT <= 0) {
      if (this.stack.space > 0) {
        this.emitT = rand(0.85, 1.15) * P.every / P.shown;
        this.stack.incoming++;
        const it = makeItem(cfg.product);
        count(cfg.product);
        it.position.set(this.exit.x * this.scaleNow, BELT_Y, this.beltStart() + 0.04);
        this.group.add(it);
        popIn(it, 0.3);
        this.belt.push(it);
      } else this.emitT = 0.3;
    }
    for (let i = this.belt.length - 1; i >= 0; i--) {
      const it = this.belt[i];
      it.position.z += dt * BELT.speed;
      it.position.x *= 1 - Math.min(1, dt * 4); // onto the middle of the belt
      if (it.position.z >= this.beltEnd) {
        this.belt.splice(i, 1);
        this.stack.incoming--;
        this.stack.catch(it, { dur: 0.3, arc: 0.45 });
      }
    }
    this.conveyor.layout(this.beltStart(), this.beltEnd); // follows the door as the building grows
    this.conveyor.update(dt);
    this.fader.update(dt, this.model);
  }
}
function buildBarn(type, animate) {
  const b = new Barn(type, animate);
  barns[type] = b;
  if (type === 'egg') { tray = b.stack; trayPad = b.pad; } else if (type === 'milk') { crate = b.stack; cratePad = b.pad; }
  else { if (animate) showLand(farmShown, true); for (const w of workers) w.settle(animate); } // its paths, its worker
}

// ================= Rice mill (task 15), cheese factory (task 16) and bakery (task 17) =================
// Frame = the product door (at.x, at.z); in the frame the conveyor runs +z, from the door to the pallet. The model
// (origin at its door end, door -X) is turned +90° in the frame, so its body runs -z and its input (InputPoint) faces +x.
// The mill's frame is the world's: body north, door south (camera), hopper east towards the field. The cheese factory's
// frame is turned -90° (`rot`): the model stands as made, front (vat, board) to the camera, door and conveyor west.
// The bakery stands like the cheese factory. What is brought to the drop pad (GILING / OLAH / ADON) flies into the input and is only counted; `ratio` × q of it make one
// item at the door, which rides the conveyor onto the pallet (pick-up pad beside it). Like the coop and the barn the
// building grows within a level (Mutu Beras / Keju / Kue). `rate` = its label in rateLabels; `title`, `verb`,
// `busy` = words for the pads and messages.
let mill = null, creamery = null, bakery = null;
const MILL_ROT = Math.PI / 2;
const PLANTS = {
  mill: {
    title: 'Penggilingan', verb: 'Giling', busy: 'menggiling', rate: 'rice',
    at: MILL, rot: 0, palletAt: MILL.palletZ - MILL.z, model: 'mill_', tiers: MILL_TIERS, tierOf: () => millTier(), spd: 'mill_spd',
    item: 'beras', input: 'rice', pallet: 'rice_pallet', grid: gridLayout(4, 2, 0.46 * PACK_SCALE, 0.38 * PACK_SCALE, ITEMS.beras.h), shown: 48,
    dropText: 'GILING', board: { text: 'PABRIK BERAS', bg: '#D84A3C' }, axis: (t) => (t === 2 ? 'x' : 'z'), // the water wheel turns about x
  },
  creamery: {
    title: 'Pabrik Keju', verb: 'Olah', busy: 'mengolah', rate: 'keju',
    at: CREAMERY, rot: -Math.PI / 2, palletAt: CREAMERY.palletAt, model: 'creamery_', tiers: CREAMERY_TIERS, tierOf: () => creameryTier(), spd: 'creamery_spd',
    item: 'keju', input: 'milk', pallet: 'cheese_pallet', grid: gridLayout(4, 2, 0.46 * PACK_SCALE, 0.40 * PACK_SCALE, ITEMS.keju.h), shown: 64,
    dropText: 'OLAH', board: { text: 'PABRIK KEJU', bg: '#3F8FE0' }, axis: (t) => CREAMERY_TIERS[t].axis,
  },
  bakery: {
    title: 'Dapur Kue', verb: 'Panggang', busy: 'memanggang', rate: 'kue',
    at: BAKERY, rot: -Math.PI / 2, palletAt: BAKERY.palletAt, model: 'bakery_', tiers: BAKERY_TIERS, tierOf: () => bakeryTier(), spd: 'bakery_spd',
    item: 'kue', input: 'egg', pallet: 'cake_pallet', grid: gridLayout(4, 2, 0.46 * PACK_SCALE, 0.40 * PACK_SCALE, ITEMS.kue.h), shown: 64,
    dropText: 'ADON', board: { text: 'PABRIK KUE', bg: '#A81E50' }, axis: (t) => BAKERY_TIERS[t].axis,
  },
};
class Plant {
  constructor(kind, animate) {
    const cfg = PLANTS[kind], A = cfg.at;
    Object.assign(this, { kind, cfg, tier: -1, model: null, fader: new Fader(() => rateLabels[cfg.rate].el), spins: [], belt: [], work: 0, spinV: 0, scaleNow: 0, swellT: 9, dropT: 0, flow: 0 }); // flow: items a second lately
    this.group = new THREE.Group(); this.group.position.set(A.x, 0, A.z); this.group.rotation.y = cfg.rot; scene.add(this.group);
    this.home = new THREE.Group(); this.group.add(this.home);
    const pz = cfg.palletAt;
    this.pallet = at(asset(cfg.pallet), 0, 0, pz); this.group.add(this.pallet);
    this.stack = new Stack(this.pallet, new V3(0, ASSETS[cfg.pallet].userData.stackBase, 0), cfg.tiers[0].pallet, cfg.grid, cfg.shown);
    this.stack.label = stackLabel(this.stack, ICONS[cfg.item], true);
    this.beltEnd = pz - 0.9 * PACK_SCALE / 2; // the pallet's near edge
    this.conveyor = new Conveyor(this.group);
    // the hopper / vat holds counted items (none drawn); `catch` lets transfer() fill it like a stack
    const h = { count: 0, incoming: 0, cap: cfg.tiers[0].hopper, get space() { return this.cap - this.count - this.incoming; } };
    h.catch = (obj, opts = {}) => {
      h.incoming++;
      fly(obj, () => this.inputWorld(), { dur: opts.dur ?? 0.4, arc: opts.arc ?? 1.4, onDone: (o) => { scene.remove(o); h.incoming = Math.max(0, h.incoming - 1); h.count++; } });
    };
    this.hopper = h;
    this.dropPad = new Pad({ ...A.pad, icon: cfg.input, text: cfg.dropText });
    this.takePad = new Pad({ ...A.take, icon: itemIcon(cfg.item), text: '' });
    this.takeSpot = new V3(A.take.x, 0, A.take.z); // where the worker stands to pick up
    this.collider = {}; colliders.push(this.collider);
    this.palletCollider = this.worldBox(-0.83, 0.83, 0.2, pz + 0.39); colliders.push(this.palletCollider); // conveyor and pallet
    this.setTier(cfg.tierOf(), false);
    this.scaleNow = this.targetScale();
    if (animate) { popIn(this.group, 0.6); popIn(this.dropPad.group, 0.5, 0.3); popIn(this.takePad.group, 0.5, 0.4); }
  }
  get spec() { return this.cfg.tiers[this.tier]; }
  // a box of the frame (x0..x1 × z0..z1) as a box of the world
  worldBox(x0, x1, z0, z1) {
    const A = this.cfg.at, pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => turned(new V3(x, 0, z), this.cfg.rot));
    return { x0: A.x + Math.min(...pts.map((p) => p.x)), x1: A.x + Math.max(...pts.map((p) => p.x)), z0: A.z + Math.min(...pts.map((p) => p.z)), z1: A.z + Math.max(...pts.map((p) => p.z)) };
  }
  setTier(t, animate) {
    if (t === this.tier) return;
    this.tier = t;
    const cfg = this.cfg, name = cfg.model + (t + 1), spec = this.spec;
    this.hopper.cap = spec.hopper; this.stack.cap = spec.pallet;
    if (this.model) { this.home.remove(this.model); this.dropSign(); }
    this.model = asset(name); this.model.rotation.y = MILL_ROT; this.home.add(this.model);
    this.bounds = boundsOf(name, MILL_ROT);
    this.exit = turned(ASSETS[name].userData.exit || new V3(), MILL_ROT);
    this.input = this.model.getObjectByName('InputPoint');
    // the turning part(s): wheel, sails, fan or stirrer, about their own centre and axis
    this.spins = [];
    this.model.traverse((o) => { if (o.name.startsWith('Spin')) this.spins.push(o); });
    this.spinAxis = cfg.axis(t);
    // the last level has a board: the product's icon and the building's name
    const area = this.model.getObjectByName('SignArea');
    if (area) {
      const W = 1.85, H = 0.418, { c, g, W: cw, H: ch } = boardCanvas(W / H, cfg.board.bg, '#FFF0CA');
      drawIcon(g, itemIcon(cfg.item), ch * 0.62, ch / 2, ch * 0.7);
      fitFont(g, cfg.board.text, ch * 0.5, cw - ch * 1.35);
      outlined(g, cfg.board.text, (cw + ch * 1.05) / 2, ch / 2 + ch * 0.03, '#FFF9E7', '#60412E', ch * 0.014);
      this.sign = boardOn(area, W, H, boardMat(boardTexture(c)));
    }
    this.block();
    this.conveyor.layout(this.beltStart(), this.beltEnd);
    if (animate) {
      popIn(this.model, 0.7);
      this.scaleNow = this.targetScale();
      this.swellT = 0;
      burst(this.labelPos(-1.2).clone());
      setTimeout(() => burst(this.labelPos(-0.6).clone()), 250);
      shake(0.35);
    }
  }
  // the land the building stands on at its biggest
  block() { const b = this.bounds, s = bigger(this.kind); Object.assign(this.collider, this.worldBox(b.min.x * s, b.max.x * s, b.min.z * s, Math.max(0.05, b.max.z * s))); }
  // its point (CREAMERY) moved, or it got bigger (BIG)
  moved() {
    const A = this.cfg.at;
    this.group.position.set(A.x, 0, A.z); this.group.updateMatrixWorld(true);
    for (const [pad, p] of [[this.dropPad, A.pad], [this.takePad, A.take]]) { pad.x = p.x; pad.z = p.z; pad.group.position.set(p.x, pad.group.position.y, p.z); }
    this.takeSpot.set(A.take.x, 0, A.take.z);
    Object.assign(this.palletCollider, this.worldBox(-0.83, 0.83, 0.2, this.cfg.palletAt + 0.39));
    this.block();
  }
  dropSign() {
    if (!this.sign) return;
    this.sign.removeFromParent(); this.sign.material.map.dispose(); this.sign.material.dispose(); this.sign.geometry.dispose();
    this.sign = null;
  }
  // the conveyor starts below ProductExit as the building is scaled now (the conveyor itself is not scaled)
  beltStart() { return this.exit.z * this.scaleNow; }
  // grows from 0.82 to 1 within a level with the log of Mutu Beras / Keju (full size at the level's `ref`)
  targetScale() {
    const L = levelOf(this.cfg.spd), lo = this.tier > 0 ? this.cfg.tiers[this.tier - 1].ref : 0, hi = this.spec.ref;
    const f = (x) => Math.log(1 + 0.25 * x);
    return bigger(this.kind) * (0.82 + 0.18 * clamp((f(L) - f(lo)) / (f(hi) - f(lo)), 0, 1));
  }
  swell() { this.swellT = 0; }
  inputWorld() { return this.input ? this.input.getWorldPosition(new V3()) : this.labelPos(-1.5).clone(); }
  labelPos(dy) {
    const s = this.scaleNow, b = this.bounds;
    return this.group.localToWorld(_tmp.set((b.min.x + b.max.x) / 2 * s, b.max.y * s + 0.5 + dy * 0.5, (b.min.z + b.max.z) / 2 * s));
  }
  update(dt) {
    this.scaleNow += (this.targetScale() - this.scaleNow) * Math.min(1, dt * 5);
    this.swellT += dt;
    const sw = Math.exp(-5 * this.swellT) * Math.sin(16 * this.swellT);
    this.home.scale.set(this.scaleNow * (1 + 0.12 * sw), this.scaleNow * (1 + 0.16 * sw), this.scaleNow * (1 + 0.12 * sw));
    this.dropT -= dt;
    // work: every 1 / phys s, ratio × q items from the hopper become one at the door (while the pallet has room)
    const h = this.hopper, P = PRODUCERS[this.cfg.item]();
    h.cap = Math.max(this.spec.hopper, 4 * P.use);
    const working = h.count >= P.use && this.stack.space > 0;
    this.flow *= Math.exp(-dt / 30);
    if (working) {
      this.work += dt * P.phys;
      while (this.work >= 1 && h.count >= P.use && this.stack.space > 0) { this.work -= 1; h.count -= P.use; this.emit(); }
    } else this.work = Math.min(this.work, 1);
    this.spinV += ((working ? this.spec.spin : 0) - this.spinV) * Math.min(1, dt * 2);
    for (const o of this.spins) o.rotation[this.spinAxis] += this.spinV * dt;
    const run = BELT.speed * P.phys / 7; // the more it makes, the faster its belt
    for (let i = this.belt.length - 1; i >= 0; i--) {
      const it = this.belt[i];
      it.position.z += dt * run;
      it.position.x *= 1 - Math.min(1, dt * 4);
      if (it.position.z >= this.beltEnd) {
        this.belt.splice(i, 1);
        this.stack.incoming--;
        this.stack.catch(it, { dur: 0.3, arc: 0.45 });
      }
    }
    this.conveyor.layout(this.beltStart(), this.beltEnd);
    this.conveyor.update(dt, run);
    this.fader.update(dt, this.model);
  }
  emit() {
    this.stack.incoming++; this.flow += 1 / 30;
    const it = makeItem(this.cfg.item);
    it.position.set(this.exit.x * this.scaleNow, BELT_Y, this.beltStart() + 0.04);
    this.group.add(it);
    popIn(it, 0.3);
    this.belt.push(it);
  }
}
function buildMill(animate) { mill = new Plant('mill', animate); }
function buildCreamery(animate) { creamery = new Plant('creamery', animate); }
function buildBakery(animate) { bakery = new Plant('bakery', animate); }
// everything in PLACES at u of the way from stage a to stage b (`farmStage` is b): the points, the pads, the buildings
function setPlaces(a, b, u) {
  const by = (type) => PLACES[type][a].map((v, i) => v + (PLACES[type][b][i] - v) * u);
  farmStage = b;
  for (const type of ['egg', 'milk', 'egg2', 'milk2', 'keju', 'field', 'crew']) {
    const [dx, dz] = by(type), p = { egg: COOP, milk: PASTURE, egg2: COOP2, milk2: PASTURE2, keju: CREAMERY }[type];
    if (p) { p.x = PLACE0[type][0] + dx; p.z = PLACE0[type][1] + dz; }
    for (const d of DEFS) if (d.pen === type) { const p0 = padAt(d, a), p1 = padAt(d, b); d.x = p0[0] + (p1[0] - p0[0]) * u; d.z = p0[1] + (p1[1] - p0[1]) * u; }
  }
  const [ox, oz] = by('olah'), C = CREAMERY;
  Object.assign(C.pad, { x: C.x + 2.4 + ox, z: C.z + 2.6 + oz }); Object.assign(C.take, { x: C.x - 2.85, z: C.z });
  for (const b of [...Object.values(barns), ...plantList()]) b.moved();
  shop?.placed();
}
let penMove = -1, penFrom = 0; // seconds since things started moving (-1: they stand still), from which stage
function movePens() {
  const to = placeAt(farmLevel());
  if (to === farmStage) return;
  for (const d of DEFS) if (d.pen) { buyPads.get(d.id)?.dispose(); buyPads.delete(d.id); }
  penMove = 0; penFrom = farmStage;
  const small = to >= SMALL.from && farmStage < SMALL.from;
  setPlaces(farmStage, to, 0);
  if (small) for (const type in SMALL.like) barns[type]?.resize();
}
function updatePens(dt) {
  if (penMove < 0) return;
  penMove += dt;
  const u = clamp(penMove / 1.1, 0, 1);
  setPlaces(penFrom, farmStage, u < 1 ? smooth(u) : 1);
  // nobody is left standing where a pen is now
  pushOut(player.pos); player.pos.x = clamp(player.pos.x, BOUNDS.x0, BOUNDS.x1); player.pos.z = clamp(player.pos.z, BOUNDS.z0, BOUNDS.z1);
  if (u < 1) return;
  penMove = -1;
  for (const w of workers) w.rejoin();
  for (const b of [...Object.values(barns), ...(farmStage >= BIG.from && creamery ? [creamery] : [])]) burst(b.labelPos(-1).clone());
  sfx('unlock');
  refreshPads(true);
}
const plantList = () => [mill, creamery, bakery].filter(Boolean);

// ================= Workers =================
// Each worker brings one product to its own shelf, straight up its product's column; `via` (points walked
// through on the way to the shelf, backwards on the way back) keeps them clear of fences. `pace`: walks this much faster
// once the pens stand further away (PLACES), so as many items arrive as before (Pegawai Sapi: 119 a minute before, 103 without it, 121 with it).
const WORKER_JOBS = {
  field: { type: 'rice', who: 'Pegawai_Sawah', color: 0xf28c28, start: new V3(-3.6, 0, 3.0), via: [] },
  coop: { type: 'egg', who: 'Pegawai_Ayam', color: 0x7cb342, start: new V3(2.6, 0, 3.0), get via() { return COOP_TO_SHELF[farmStage]; }, pace: 1.2, load: 4 },
  cow: { type: 'milk', who: 'Pegawai_Sapi', color: 0x8e6bd6, start: new V3(8.4, 0, 2.4), get via() { return COW_TO_SHELF[farmStage]; }, pace: 1.35, load: 4 },
  // the mill's worker carries sacks from the pallet to the Toko Olahan (Pegawai Sawah's model for now, owner 20 Dec 2026)
  // Pegawai Giling: the same model in blue (look `job`, 20 Dec 2026), so it is not taken for a Pegawai Sawah
  mill: { type: 'beras', stall: 'rice', who: 'Pegawai_Sawah', look: { job: '#3f8ed8' }, color: 0x3f8ed8, start: new V3(-14.2, 0, 4.6), via: [new V3(-13.6, 0, 3.6), new V3(-12.4, 0, -1.6)], pace: 1.35, load: 4 },
  // Pegawai Truk: the same model in teal, see TruckWorker
  truck: { who: 'Pegawai_Sawah', look: { job: '#17a398' }, color: 0x17a398, start: new V3(6.6, 0, -6.4), via: [] },
  // Pegawai Keju: the same model in yellow, from the cheese pallet to the Toko Olahan, past the ends of the checkout queues.
  // Four times as far as Meja Keju was (until 26 Dec 2026), so the bag holds `load` × as much, see NEXT_STEPS.md
  creamery: { type: 'keju', stall: 'keju', who: 'Pegawai_Sawah', look: { job: '#f5c518' }, color: 0xf5c518, start: new V3(12.2, 0, -6.4), via: [new V3(6.4, 0, -3.2), new V3(-5.6, 0, -3.2)], pace: 1.35, load: 5 },
  // Pegawai Kue: the same model in pink, from the cake pallet up the strip between the field and the mill to the Toko Olahan
  bakery: { type: 'kue', stall: 'kue', who: 'Pegawai_Sawah', look: { job: '#f08fb0' }, color: 0xf08fb0, start: new V3(-12.6, 0, 15.6), via: [new V3(-14.05, 0, 14.6), new V3(-14.05, 0, 4.2), new V3(-12.4, 0, -1.6)], pace: 1.35, load: 5 },
};
// On foot, per stage of PLACES: Pegawai Sapi on the way to OLAH, round the north-west corner of the pasture, and Pegawai
// Kandang on the way to ADON, round the coop and the bakery (all routes keep clear of the gardens, see preview/uji_rute.js)
const v3s = (pts) => pts.map(([x, z]) => new V3(x, 0, z));
// ...and to their shelves, round the gardens of Farm Lv8 and Lv9
const COOP_TO_SHELF = [[], [], [], []].map(v3s);
const COW_TO_SHELF = [[], [[7.0, 1.5]], [[16.4, 10.6], [14.6, 7.4]], [[17.8, 14.6], [12.1, 8.6], [11.8, 3.4]]].map(v3s);
const COW_TO_CREAMERY = [[[13.0, 0.6]], [[10.2, -2.9], [19.4, -2.9]], [[16.9, 12.4], [16.9, 6.8], [18.8, 5.8]], [[19.6, 17.6], [19.6, 11.6]]].map(v3s);
const COOP_TO_BAKERY = [[[-2.9, 4.4], [-2.9, 19.4]], [[-2.9, 4.4], [-3.0, 13.6], [-5.6, 15.4], [-5.5, 19.4]], [[-2.9, 6.4], [-2.7, 19.3]], [[-2.9, 6.4], [-2.7, 19.3]]].map(v3s);

// ...and Pengantar Susu / Telur from the factory's own pen to OLAH / ADON
const PEN_TO_PLANT = { cow: [[], [[20.4, 6.4], [20.8, 0.4]], [[18.3, 6.2]], []].map(v3s), coop: [[], [[-5.4, 15.6], [-5.5, 19.4]], [], []].map(v3s) };

// ================= Drone lanes =================
// Owner, 26 Dec 2026 (preview/46 and 49): drones flew straight, all at one height and to the same spots, so with every worker
// a drone some of them were inside each other 51 of 60 s. Now every drone has its own place to load (`load`, [x, z] from
// the pick-up pad), its own place to unload (`drop`) and its kind's lane between them (`lane`, points on the way there; the way
// back is the same line), a bit to the right of the line. Three heights: low with goods, middle empty, top the truck's.
// An optional third number of a place is the height it waits at. Values are per stage of PLACES (stages 0 and 1 share the first).
const FLY = { low: 2.0, mid: 3.7, top: 5.4, rest: 0.35, side: 0.55, climb: 1.1 };
const atStage = (v) => v[Math.max(0, farmStage - 1)] ?? v[v.length - 1], NO_MIDS = [];
const DRONES = {
  field: { drop: [[-11.8, 0.4], [-11.8, 2.3], [-10.1, 0.7], [-10.1, 2.4], [-8.4, 2.6]], lane: [[[-8.6, 2.6]]] },
  mill: { load: [[[0, 1.9], [1.6, 1.9], [-1.5, 1.9]]], drop: [[-12.3, -4.3], [-13.9, -4.6], [-14.1, -6.3]], lane: [[[-13.4, 3.6], [-13.0, 0.4]]] },
  coop: { load: [[[-2.5, 0], [-2.5, 1.6], [-2.5, 3.2], [-2.5, 4.8]]], lane: [[[-0.6, 2.6]]],
    plant: [[-1.7, 0.3], [0, 1.7], [1.5, 0.3], [1.2, -1.3]], pen: { load: [[[-1.9, 0], [-1.9, -1.7]], [[-1.9, -0.2], [-1.9, 1.6]]], lane: [[]] },
    plantLane: [[[-2.6, 8.0], [-2.2, 14.0], [-3.0, 18.0]]] },
  cow: { load: [[[0, -1.9], [-1.6, -1.9], [-3.2, -1.9]]], lane: [[[9.5, 1.6]], [[12.4, 5.2]], [[14.0, 7.4]]],
    pen: { load: [[[1.7, 0], [1.7, -1.7]], [[-1.7, 0.4], [-1.7, -1.3]]], lane: [[]] },
    plant: [[-1.5, 0.4], [-3.1, 0.4], [1.5, 0.4], [0, 1.9]], plantLane: [[[13.0, -2.6], [18.0, -2.4]], []] },
  creamery: { load: [[[-1.9, 0], [-1.9, 1.6], [-1.9, -1.6]]], drop: [[-9.2, -2.5, 1.7], [-7.6, -2.5, 1.7], [-6.0, -2.5, 1.7]], lane: [[[4.0, -3.2], [-3.0, -3.6]], [[8.6, -0.6], [4.0, -3.2], [-3.0, -3.6]], [[10.0, 0.2], [4.0, -3.2], [-3.0, -3.6]]] },
  bakery: { load: [[[-1.9, 0], [-1.9, -1.6], [-1.9, 1.6]]], drop: [[-10.75, -2.7], [-10.75, -1.1], [-10.75, -2.7, 2.0]], lane: [[[-12.6, 12.5], [-10.4, 6.0], [-10.0, 1.6]]] },
  // Pegawai Truk: per product where it loads and the way to the truck
  truck: {
    rest: [[7.6, -4.6], [6.0, -4.6], [9.2, -4.6]], drop: [[-0.3, 1.5], [-1.9, 1.2], [-1.9, -0.4]],
    load: {
      rice: [[[2.0, 1.4], [3.6, 1.4], [2.0, 3.0]]], beras: [[[2.35, 0.25], [1.6, 3.6], [0, 3.6]]], egg: [[[-3.6, -1.9], [-5.2, -1.9], [-2.0, -1.9]]],
      milk: [[[-2.6, 0.3], [-2.6, 1.9], [-2.6, 3.5]]], keju: [[[-0.15, 2.4], [-1.75, 3.3], [1.45, 2.6]]], kue: [[[0, -2.4], [0, 2.5], [-1.7, -3.2]]],
    },
    lane: { rice: [[]], beras: [[[-4.5, 0.3]]], egg: [[[3.6, 0.4]]], milk: [[[9.0, -1.6]], [[13.0, -2.0]]], keju: [[]], kue: [[[-4.4, 8.0]]] },
  },
};
const slotOf = (list, i, at) => { const [x, z, y = FLY.rest] = list[i % list.length]; return new V3(x + (at?.x || 0), y, z + (at?.z || 0)); };
// the line of a flight: a smooth curve through `mids`, `side` to the right of it in the middle, as points `step` m apart
function flightLine(from, mids, to, side) {
  const pts = [new V3(from.x, 0, from.z), ...mids.map(([x, z]) => new V3(x, 0, z)), new V3(to.x, 0, to.z)];
  if (pts[0].distanceTo(pts[pts.length - 1]) < 0.05) return { pts: [pts[pts.length - 1]], step: 1, len: 0 };
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 60;
  const raw = curve.getLength(), n = Math.max(4, Math.ceil(raw / 0.5)), out = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n), g = curve.getTangentAt(i / n), k = side * smooth(clamp(Math.min(i, n - i) * raw / n / 2.5, 0, 1));
    out.push(new V3(p.x - g.z * k, 0, p.z + g.x * k));
  }
  return { pts: out, step: raw / n, len: raw };
}
// where lanes still cross (cake and padi above the field, eggs and the truck's) they make room for each other: who comes too
// close to another one at the same height goes round it a little; one that hovers at its place stays there
const FIELD_MORE = [0, 1, 2, 2, 2, 2, 0]; // per form of Pegawai Sawah: how many ripe plots right next to the one they stand at they take along (27 Dec 2026; the UFO has UFO_REACH)
const UFO_REACH = 1.5; // m around the plot it is over (the plots are 1 m apart: up to 8 more)
const APART = { room: 1.5, tall: 1.45, ahead: 0.35 };
function spreadDrones(dt) {
  const list = workers.filter((w) => w.fly);
  for (const w of list) { const k = Math.exp(-dt * 2.5); w.nudge.multiplyScalar(k); w.lift *= Math.exp(-dt * 3); w.brake = 1; }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], big = Math.max(wideOf(a.spec), wideOf(b.spec)), room = APART.room * big;
    if (Math.abs(a.root.position.y - b.root.position.y) > APART.tall * big) continue;
    // now and a moment ahead, whichever is closer
    let dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
    if (d > 9) continue;
    // one behind the other: the one behind slows down
    if (d < 1.5 * room && a.vel.dot(b.vel) > 0.7 * a.vel.length() * b.vel.length() && a.vel.lengthSq() > 0.01 && b.vel.lengthSq() > 0.01) {
      const w = dx * a.vel.x + dz * a.vel.z >= 0 ? a : b;
      w.brake = Math.min(w.brake, clamp(d / (1.5 * room), 0.15, 1));
    }
    const vx = b.vel.x - a.vel.x, vz = b.vel.z - a.vel.z, vv = vx * vx + vz * vz, t = vv > 0.01 ? clamp(-(dx * vx + dz * vz) / vv, 0, APART.ahead) : 0;
    dx += vx * t; dz += vz * t; d = Math.hypot(dx, dz);
    if (d >= room) continue;
    if (d < 0.05) { dx = -a.vel.z || 1; dz = a.vel.x; d = Math.hypot(dx, dz); }
    const go = (w) => w.vel.lengthSq() > 0.01, ma = go(a), mb = go(b);
    if (!ma && !mb) continue;
    const push = Math.min((room - d) * 10, 9) * dt / Math.hypot(dx, dz), ka = ma ? (mb ? 0.5 : 1) : 0, kb = 1 - ka;
    a.nudge.x -= dx * push * ka; a.nudge.z -= dz * push * ka; b.nudge.x += dx * push * kb; b.nudge.z += dz * push * kb;
    // and one of them a bit higher
    const up = ma && (!mb || a.root.position.y > b.root.position.y) ? a : b;
    up.lift = Math.min(1.3, up.lift + dt * 12);
  }
  for (const w of list) if (w.nudge.lengthSq() > 1.44) w.nudge.setLength(1.2);
}

// ChatGPT task 19 (assets/models/tugas19/): the forms of Upgrade Pegawai, loaded when somebody needs one, kept like the stalls.
// The clips for pushing and riding are in their own file and fit all three workers (same rig). null = could not be loaded.
const WORKER_DIR = 'assets/models/tugas19/';
const WORKER_CARGO = { worker_cart: [0.8, 0.8], worker_bike: [0.8, 0.7], worker_tractor: [0.9, 0.8], worker_robot: [0.76, 0.5], worker_drone: [0.8, 0.7], worker_ufo: [0.62, 0.62] }; // cargoXZ (of the UFO: what stays inside its light)
const workerTpl = new Map(), workerLoads = new Map();
let workerClips = null;
function loadWorkerModel(name) {
  let p = workerLoads.get(name);
  if (!p) {
    const rides = ['worker_cart', 'worker_bike', 'worker_tractor'].includes(name);
    if (rides) workerClips ??= loadPack(WORKER_DIR + 'GLB/Klip_Pegawai').then((g) => {
      for (const who of ['Pegawai_Sawah', 'Pegawai_Ayam', 'Pegawai_Sapi']) for (const c of g.animations) CHARS[who].clips[c.name] = c;
    });
    p = Promise.all([loadPack(`${name === 'worker_ufo' ? UFO_DIR : WORKER_DIR}GLB/${name}`), rides ? workerClips : null]).then(([gltf]) => {
      const root = gltf.scene.getObjectByName(name);
      if (!root) throw new Error(name + '.glb: root missing');
      root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const beam = root.getObjectByName('BeamArea');
      if (beam) { beam.material = BEAM; beam.castShadow = beam.receiveShadow = false; beam.renderOrder = 3; }
      root.scale.setScalar(PACK_SCALE); root.position.set(0, 0, 0);
      root.userData.cargo = WORKER_CARGO[name]?.map((v) => v * PACK_SCALE);
      return root;
    }).catch((e) => { console.warn(e); return null; }).then((t) => { workerTpl.set(name, t); return t; });
    workerLoads.set(name, p);
  }
  return p;
}
// a copy with WorkerPaint (light grey palette) times the worker's colour; geometry and materials are shared per colour.
// `gold`: a golden body, only the propellers keep the worker's colour
const GOLD = 0xffc21a;
const GLINT = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fffbe0'; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 7 : 31; g.lineTo(32 + Math.cos(a) * q, 32 + Math.sin(a) * q); }
  g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.SpriteMaterial({ map: t, depthWrite: false });
})();
function goldGlint(k) { // three small stars that twinkle around it
  const g = new THREE.Group();
  for (const [x, y, z] of [[-0.5, 1.15, 0.35], [0.45, 1.3, -0.1], [0.1, 1.0, 0.55]]) { const o = new THREE.Sprite(GLINT); o.position.set(x, y, z).multiplyScalar(k); o.scale.setScalar(0.001); g.add(o); }
  return g;
}
// the UFO's light: pale yellow, brightest under the UFO, rings running up it (V of the cone: 0 at the ground, 1 at the UFO)
const BEAM = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const g = c.getContext('2d'), img = g.createImageData(4, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 4; x++) img.data.set([255, 240, 150, 255 * (0.42 + 0.3 * Math.max(0, Math.sin(y / 128 * Math.PI * 4)) ** 6)], (y * 4 + x) * 4);
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshBasicMaterial({ name: 'Beam', map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
})();
const workerPaints = new Map();
function workerModel(name, color, gold) {
  const tpl = workerTpl.get(name);
  if (!tpl) return null;
  const m = tpl.clone();
  m.traverse((o) => {
    if (!o.isMesh || o.material.name !== 'WorkerPaint') return;
    const shine = gold && !/Spin_/.test(o.name + o.parent.name), key = name + (shine ? 'gold' : color);
    if (!workerPaints.has(key)) {
      const c = o.material.clone(); c.color.multiply(new THREE.Color(shine ? GOLD : color));
      if (shine) c.emissive?.set(0x5a3600);
      workerPaints.set(key, c);
    }
    o.material = workerPaints.get(key);
  });
  return m;
}
// goods on a vehicle: as many columns and rows as its bed holds, up to `tall` high; the rest is not drawn
class CargoStack extends Stack {
  constructor(parent, pos, cap, bed, tall) { super(parent, pos, cap, () => new V3(), 0); this.bed = bed; this.tall = tall; }
  fit(type) {
    if (this.count || this.incoming || this.type === type) return;
    this.type = type;
    const it = ITEMS[type], [bx, bz] = this.bed, slots = (w, d) => [Math.max(1, Math.floor((bx + 0.08) / (w + 0.01))), Math.max(1, Math.floor((bz + 0.08) / (d + 0.01)))];
    const a = slots(it.w, it.d), b = slots(it.d, it.w), turn = b[0] * b[1] > a[0] * a[1], [c, r] = turn ? b : a, [w, d] = turn ? [it.d, it.w] : [it.w, it.d];
    this.itemRot = () => (turn ? Math.PI / 2 : 0);
    this.layout = gridLayout(c, r, Math.min(w + 0.02, c > 1 ? (bx + 0.08 - w) / (c - 1) : 9), Math.min(d + 0.02, r > 1 ? (bz + 0.08 - d) / (r - 1) : 9), it.h);
    this.maxShown = c * r * Math.max(1, Math.floor(this.tall / it.h + 1e-6));
  }
  catch(o, opts) { this.fit(o.userData.type); super.catch(o, opts); }
  place(o) { this.fit(o.userData.type); super.place(o); }
}
// robots and drones would empty a crate at once: some stay in it for the player (owner, 26 Dec 2026), and for the truck
// while its order misses them. 8, not 20 (28 Dec 2026): they walked off nearly empty while the crate still looked full
const LOAD_MIN = 24, LOAD_WAIT = 3;
function kept(type, src) {
  const l = levelOf('worker_truck') ? truck?.line(type) : null;
  return Math.max(Math.min(8, Math.floor(src.cap * 0.35)), l ? Math.min(30, l.stack.space) : 0);
}
const workers = [];
const ahead = { coop: 0, cow: 0 }; // eggs / milk the shelf's worker took more than the factory's
// The player goes first (owner, 29 Dec 2026: "item yang di tas saya yang duluan diambil baru pegawai"): on a drop pad with this item in the bag, workers who bring the same
// item there hold theirs until the bag has no more of it. Other items (the shop has one pad for three) go on
const playerFirst = (pad, item) => !!pad && Pad.prototype.contains.call(pad, player.pos) && player.stack.has(item); // (the festival's is only { x, z, w, d })

class Worker {
  constructor(kind) {
    this.kind = kind;
    this.job = WORKER_JOBS[kind];
    this.idx = workers.filter((w) => w.kind === kind).length; // several stand beside each other
    this.pos = this.job.start.clone(); this.pos.x += this.off;
    if (this.pen) { this.atPen = this.toPlant = true; this.pos.copy(this.pen.padSpot); }
    this.timer = 0; this.target = null;
    this.leg = null; this.nudge = new V3(); this.vel = new V3(); this.lift = 0; this.brake = 1; this.high = FLY.rest; // drones, see flyTo
    this.wear(formOf(workerLevel(kind)), false);
    this.setState('collect');
    popIn(this.root, 0.5);
  }
  get off() { return [0, -1, 1, -2, 2][this.idx % 5] * (this.fly ? 1.25 * wideOf(this.spec) : this.form ? 1.0 : 0.55); }
  get speed() { return WORKER_LEVELS[workerLevel(this.kind)][0] * (!this.fly && farmStage ? this.job.pace || 1 : 1); }
  // put on form f: the person walking, pushing or riding, or the machine alone. What was being carried comes along
  wear(f, animate) {
    const spec = formSpec(this.kind, f), tpl = spec.model ? workerTpl.get(spec.model) : null;
    if (spec.model && tpl === undefined) { loadWorkerModel(spec.model).then(() => { if (!this.gone && this.wants === f) this.wear(f, animate); }); this.wants = f; if (this.root) return; }
    this.wants = f;
    const shown = tpl ? f : 0; // its model is not there (yet): on foot
    if (this.root && this.form === shown) return;
    const old = this.stack, turn = this.root?.rotation.y || 0;
    this.strip();
    this.form = shown; this.fly = !!(tpl && spec.fly); this.spec = tpl ? spec : WORKER_FORMS[0];
    this.root = new THREE.Group(); scene.add(this.root); this.root.rotation.y = turn; this.root.userData.noAo = true; // moves: see js/gfx.js
    this.body = new THREE.Group(); this.root.add(this.body);
    this.wheels = []; this.rotors = []; this.pedal = null; this.person = null; this.glint = null; this.beam = null;
    if (!tpl || spec.go) {
      this.person = makePerson(this.job.who, this.job.look);
      this.body.add(this.person.root);
    }
    if (!tpl) {
      this.stack = backStack(this.person, this.bag);
      this.stack.label = stackLabel(this.stack, null, false, this.root);
    } else {
      const m = workerModel(spec.model, this.job.color, spec.gold), k = PACK_SCALE * (spec.scale || 1); m.scale.setScalar(k); this.body.add(m);
      if (spec.gold) this.body.add(this.glint = goldGlint(k));
      m.traverse((o) => { if (o.name.startsWith('Wheel_')) this.wheels.push([o, o.position.y * PACK_SCALE]); else if (o.name.startsWith('Spin_')) this.rotors.push(o); else if (o.name === 'Pedal') this.pedal = o; });
      if (spec.beam) { this.beam = m.getObjectByName('BeamArea'); this.beamK = 0; }
      const seat = m.getObjectByName('SeatPoint');
      if (seat && this.person) this.person.root.position.copy(seat.position).multiplyScalar(PACK_SCALE);
      this.person?.model.traverse((o) => { if (o.name.startsWith('Harness')) o.visible = false; });
      this.stack = new CargoStack(this.body, m.getObjectByName('CargoBase').position.clone().multiplyScalar(k), this.bag, tpl.userData.cargo.map((v) => v * (spec.scale || 1)), spec.tall);
    }
    this.root.position.copy(this.pos);
    // the load, also what is still flying to the old stack
    if (old) {
      for (const o of old.items) { old.anchor.remove(o); o.visible = true; this.stack.place(o); }
      old.items = [];
      old.receive = (o) => { this.stack.incoming++; this.stack.receive(o); };
    }
    if (animate) { popIn(this.root, 0.6); burst(new V3(this.pos.x, 1.2, this.pos.z)); }
  }
  strip() {
    if (!this.root) return;
    if (this.stack.label) { this.stack.label.el.remove(); stackLabels.splice(stackLabels.indexOf(this.stack.label), 1); }
    if (this.person) dropPerson(this.person);
    this.root.removeFromParent();
  }
  // gone for good (fewer are needed): what it carried goes back to where it came from
  quit() {
    this.gone = true;
    const src = this.home(), back = (o) => { if (src) src.place(o); else scene.remove(o); };
    for (const o of this.stack.items) { this.stack.anchor.remove(o); o.visible = true; back(o); }
    this.stack.items = []; this.stack.receive = back;
    if (this.target) this.target.reserved = null;
    this.strip();
    workers.splice(workers.indexOf(this), 1);
  }
  home() { return this.kind === 'field' ? (mill ? null : stalls.rice.table) : this.source(); }
  // stands at this.pos, looks where it goes, moves its parts
  show(r, dt) {
    const root = this.root, go = r.speed > 0, load = this.stack.count + this.stack.incoming > 0;
    root.position.set(this.pos.x, root.position.y, this.pos.z);
    if (go) faceTowards(root, r.dx, r.dz, dt);
    if (this.fly) {
      root.position.y += (this.high + this.lift - root.position.y) * Math.min(1, dt * 13);
      this.bob = (this.bob || this.idx) + dt * 3;
      this.body.position.y = Math.sin(this.bob) * 0.05;
      this.body.rotation.x += ((go ? 0.14 : 0) - this.body.rotation.x) * Math.min(1, dt * 6);
      this.glint?.children.forEach((o, i) => { const t = Math.sin(this.bob * 0.9 + i * 2.1); o.scale.setScalar(Math.max(0.001, t) * 0.34); o.material.rotation = this.bob * 0.4; });
      if (this.beam) { // the light is on while it lifts, carries or sets down; the ring of lamps turns slowly
        const on = load || !go;
        this.beamK = clamp(this.beamK + (on ? dt : -dt) / 0.2, 0, 1);
        this.beam.visible = this.beamK > 0;
        this.beam.scale.set(Math.max(0.01, this.beamK), 1, Math.max(0.01, this.beamK));
        for (const o of this.rotors) o.rotation.y = (o.rotation.y + dt * 2.6) % (Math.PI * 2);
        return;
      }
      this.rotors.forEach((o, i) => { o.rotation.y += dt * 26 * (i % 3 ? -1 : 1); });
      return;
    }
    const dist = go ? r.speed * dt : 0;
    for (const [w, rad] of this.wheels) w.rotation.x = (w.rotation.x + dist / rad) % (Math.PI * 2);
    if (this.spec.go) {
      const p = this.person, a = setClip(p, go ? this.spec.go : this.spec.idle);
      a.setEffectiveTimeScale(this.spec.go === 'PushRun' && go ? r.speed / RUN_SPEED : this.spec.go === 'Ride' && go ? r.speed / 5 : 1);
      p.mixer.update(dt);
      if (this.pedal) this.pedal.rotation.x = p.cur === 'Ride' ? 2 * Math.PI * p.actions.Ride.time / 0.6 : 0;
      for (const o of this.rotors) o.rotation.x += dt * (go ? 8 : 2.5); // the tractor's reel
    } else if (this.person) {
      animatePerson(this.person, r.speed, dt, load);
      swayStack(this.stack, go ? 0.25 : 0, dt);
    }
  }
  get plant() { return this.kind === 'mill' ? mill : this.kind === 'creamery' ? creamery : this.kind === 'bakery' ? bakery : null; } // the one it carries from
  // Pengantar Susu / Telur works at the factory's own pen once there is one (owner, 29 Dec 2026)
  get pen() { return this.brings ? barns[this.job.type + '2'] : null; }
  settle(animate) {
    if (this.atPen || !this.pen) return;
    this.atPen = this.toPlant = true; this.leg = null; this.waited = 0;
    this.pos.copy(this.pen.padSpot); this.root.position.set(this.pos.x, this.root.position.y, this.pos.z);
    this.setState(this.stack.count ? 'deliver' : 'collect');
    if (this.state === 'collect') this.path = [];
    if (animate) popIn(this.root, 0.6);
  }
  source() {
    if (this.pen) return this.pen.stack;
    if (this.kind === 'coop') return tray;
    if (this.kind === 'cow') return crate;
    return this.plant?.stack ?? null;
  }
  pickSpot() { return this.pen ? this.pen.padSpot : this.plant ? this.plant.takeSpot : barns[this.job.type].padSpot; }
  // drones: fly the lane to `goal` (its y = the height to wait at there), as moveTowards() for the others. `back`: against the lane's direction
  flyTo(goal, dt, mids = NO_MIDS, back = false) {
    const from = this.pos, L = this.leg;
    if (!L || Math.hypot(L.goal.x - goal.x, L.goal.z - goal.z) > 0.05 || L.mids !== mids) {
      const y0 = this.root.position.y;
      this.leg = { goal: goal.clone(), mids, s: 0, y0, ...flightLine(from.clone().sub(this.nudge), back ? [...mids].reverse() : mids, goal, this.kind === 'truck' ? 1.5 * FLY.side : FLY.side) };
    }
    const l = this.leg, before = l.s, ox = from.x, oz = from.z;
    l.s = clamp(l.s + this.speed * this.brake * dt, 0, l.len); // (the first frame can go back a moment)
    const q = l.len ? l.s / l.step : 0, i = Math.min(l.pts.length - 1, Math.floor(q)), a = l.pts[i], b = l.pts[Math.min(l.pts.length - 1, i + 1)], k = q - i;
    from.set(a.x + (b.x - a.x) * k + this.nudge.x, 0, a.z + (b.z - a.z) * k + this.nudge.z);
    const dx = from.x - ox, dz = from.z - oz, moved = l.s > before;
    this.vel.set(moved ? (b.x - a.x) / l.step * this.speed : 0, 0, moved ? (b.z - a.z) / l.step * this.speed : 0);
    this.level = this.kind === 'truck' ? FLY.top : this.stack.count + this.stack.incoming ? FLY.low : FLY.mid;
    const rest = goal.y || FLY.rest;
    this.high = moved && l.s < l.len ? Math.max(rest, Math.min(this.level, l.y0 + FLY.climb * (l.s + 1), rest + FLY.climb * (l.len - l.s))) : rest;
    return { arrived: l.s >= l.len, dx, dz, speed: moved ? this.speed : 0 };
  }
  // walk (or fly) to `spot`
  go(spot, dt, mids, back) { return this.fly ? this.flyTo(spot, dt, mids, back) : moveTowards(this.pos, spot, this.speed, dt, true); }
  get lane() { const D = DRONES[this.kind]; return atStage(this.pen ? D.pen.lane : this.toPlant ? D.plantLane : D.lane); }
  // everything has moved (PLACES): on foot the way goes on from its nearest point
  rejoin() {
    if (this.fly || !this.path.length) return;
    const via = this.via, pts = this.state === 'deliver' ? [...via] : [...via].reverse();
    let k = 0;
    pts.forEach((p, i) => { if (p.distanceTo(this.pos) < pts[k].distanceTo(this.pos)) k = i; });
    this.path = pts.slice(k);
  }
  // Pengantar Susu / Telur itself: carries twice as much, because in games played carelessly (preview/uji_nyata.js acak) it brought no more cheese than its price spent on
  // Upgrade Pegawai Sapi, with the milk crate 84% full and the vat empty
  get bag() { return workerCap(this.kind) * (this.brings ? 2 : 1); }
  get hands() { return handling(this.stack.cap, workerLevel(this.kind)); }
  get brings() { return this.shared && this.idx % 2 === 1; }
  // Pengantar Telur / Pengantar Susu hired: one brings things to the shelf, the next one to the factory (by `idx`)
  get shared() { return !!this.extra && levelOf('crew_' + this.kind) > 0 && !this.odd; }
  get odd() { const n = workerUnits(this.kind); return n % 2 === 1 && this.idx === n - 1; }
  // several at one pick-up pad stand side by side; drones wait outside it, so the player sees the pad and can use it
  beside(spot) {
    if (this.fly) return this.pen ? slotOf(atStage(DRONES[this.kind].pen.load), this.idx >> 1, spot) : slotOf(atStage(DRONES[this.kind].load), this.idx, spot);
    return this.idx ? this.standAt(spot, this.off * (this.form ? 0.8 : 1)) : spot;
  }
  // `off` m east of `spot`, or where there is room if that is inside something: a robot used to push against the pallet for good (owner, 28 Dec 2026). Kept until
  // the spot or what stands around it changes
  standAt(spot, off) {
    const c = this.stood;
    if (c && c.x === spot.x && c.z === spot.z && c.off === off && c.n === colliders.length) return c.at;
    const free = (x, z) => !colliders.some((q) => Math.hypot(x - clamp(x, q.x0, q.x1), z - clamp(z, q.z0, q.z1)) < 0.31), a = Math.abs(off);
    let at = null;
    for (const [i, j] of [[off, 0], [-off, 0], [0, a], [0, -a], [off, a], [-off, a], [off, -a], [-off, -a], [0, 0]]) {
      let ok = true;
      for (let k = 1; k <= 4 && ok; k++) ok = free(spot.x + i * k / 4, spot.z + j * k / 4); // and nothing between it and the spot
      // another one of the same kind that had to look for room as well may have it already
      if (ok && !(i === off && !j) && workers.some((w) => w !== this && w.kind === this.kind && w.stood?.at && Math.hypot(w.stood.at.x - spot.x - i, w.stood.at.z - spot.z - j) < 0.5)) ok = false;
      if (ok) { at = new V3(spot.x + i, 0, spot.z + j); break; }
    }
    this.stood = { x: spot.x, z: spot.z, off, n: colliders.length, at: at || new V3(spot.x, 0, spot.z) };
    return this.stood.at;
  }
  // where Pegawai Sapi / Kandang take what they do not bring to the shelf, and the way there
  get extra() { return this.kind === 'cow' ? creamery : this.kind === 'coop' ? bakery : null; }
  get extraVia() { return (this.pen ? PEN_TO_PLANT[this.kind] : this.kind === 'cow' ? COW_TO_CREAMERY : COOP_TO_BAKERY)[farmStage]; }
  get via() { return this.toPlant ? this.extraVia : this.job.via; } // on foot, from the pick-up pad to where it brings things
  // Pegawai Sapi with the cheese factory open, decided when setting off: every other trip to OLAH, or OLAH when the
  // milk shelf is full (counting what is on its way), never when the vat is full. The owner's first rule (20 Dec 2026:
  // the shelf first, the rest to OLAH) left the factory without milk: the cows give at most 6 milk a second and buyers
  // empty the shelf long before it fills up, so "the rest" was nothing. Half and half matches CHEESE_SHARE.
  // Pegawai Kandang does the same with eggs and the bakery; with two hired every second one only goes to the bakery (the `odd` one out keeps alternating).
  // Once the factory has its own pen, only what the shelf has no room for goes to the factory.
  wantsPlant() {
    if (this.pen) return true;
    const x = this.extra;
    if (!x || x.hopper.space <= 0) return false;
    const t = stalls[this.job.type]?.table;
    if (!t || t.count + t.incoming >= t.cap) return true;
    if (barns[this.job.type + '2']) return false;
    if (this.shared) return this.idx % 2 === 1;
    this.trips = (this.trips || 0) + 1;
    return this.trips % 2 === 0;
  }
  setState(st) {
    this.state = st;
    if (st === 'deliver') this.toPlant = this.wantsPlant();
    this.path = this.fly ? [] : st === 'deliver' ? [...this.via] : [...this.via].reverse();
  }
  update(dt) {
    let r = { speed: 0, dx: 0, dz: 0 };
    const spd = this.speed;
    this.timer -= dt;
    const stall = stalls[this.job.stall || this.job.type];
    if (this.path.length) {
      r = moveTowards(this.pos, this.path[0], spd, dt, true);
      if (r.arrived || this.pos.distanceTo(this.path[0]) < 0.3) this.path.shift();
    } else if (this.state === 'collect') {
      if (this.stack.space <= 0) this.setState('deliver');
      else if (this.kind === 'field') {
        if (this.target && !this.target.ripe) { this.target.reserved = null; this.target = null; }
        if (!this.target) {
          let best = null, bd = 1e9;
          // drones keep clear of the plots another one is at
          const others = this.fly ? workers.filter((w) => w.fly && w !== this && w.target) : [];
          for (const p of plots) if (p.ripe && !p.reserved) {
            const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z) + (others.some((w) => Math.hypot(w.target.x - p.x, w.target.z - p.z) < 1.6) ? 6 : 0);
            if (d < bd) { bd = d; best = p; }
          }
          if (best) { best.reserved = this; this.target = best; }
        }
        if (this.target) {
          r = moveTowards(this.pos, new V3(this.target.x, 0, this.target.z), spd, dt);
          if (this.fly) { // from plot to plot: low, higher only on a long way
            const d = Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z);
            this.leg = null; this.high = Math.min(FLY.mid, 0.95 + 0.7 * Math.max(0, d - 1.5));
            this.pos.addScaledVector(this.nudge, Math.min(1, dt * 6)); this.vel.set(r.dx, 0, r.dz).setLength(r.speed);
          }
          if (Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z) < 0.45) {
            const at = this.target;
            harvest(at, this.stack); this.target = null;
            let more = FIELD_MORE[this.form] || 0;
            if (more) for (const p of plots) if (more && this.stack.space > 0 && p.ripe && !p.reserved && Math.hypot(p.x - at.x, p.z - at.z) < 1.1) { harvest(p, this.stack); more--; }
            // the UFO's light reaches the plots around it too
            if (this.beam) for (const p of plots) if (this.stack.space > 0 && p.ripe && !p.reserved && Math.hypot(p.x - at.x, p.z - at.z) < UFO_REACH) harvest(p, this.stack);
          }
        } else if (this.stack.count > 0) this.setState('deliver');
        else this.vel.set(0, 0, 0);
      } else {
        const src = this.source(), spot = this.beside(this.pickSpot()); // the pick-up pad beside the crate / the pallet
        r = this.go(spot, dt, this.fly && this.lane, true);
        if (r.arrived || (!this.fly && this.pos.distanceTo(spot) < 0.3)) {
          // (the one waiting has nothing yet: one that has begun to load goes on. It used to leave with 4 of 48 eggs and 69 in the crate: owner, 29 Dec 2026)
          // the shelf's worker and the factory's share the eggs / the milk: when they are scarce the one that is a bag ahead waits. The factory's
          // counts for 0.6: it gets about 60% (what it makes is worth three times as much; with half each the farm earned a fifth less at Farm Lv9)
          const more = this.brings ? -ahead[this.kind] : ahead[this.kind], other = this.brings ? stalls[this.job.type].table : this.extra?.hopper;
          const split = this.shared && !barns[this.job.type + '2'], scarce = src.count < Math.min(src.cap / 2, this.stack.cap),
            wait = split && scarce && !(this.stack.count + this.stack.incoming) && other.space > 0 && more >= Math.min(this.stack.cap, 40);
          const some = src.count - (this.form >= 3 ? kept(this.job.type, src) : 0);
          // robots and drones do not leave with a handful: they wait a moment for a decent load
          this.waited = some > 0 ? this.waited || 0 : (this.waited || 0) + dt;
          const few = this.form >= 3 && !wait && this.stack.count < Math.min(this.stack.cap / 2, LOAD_MIN) && this.waited < LOAD_WAIT;
          if ((some <= 0 || wait) && this.stack.count > 0 && !few) { this.waited = 0; this.setState('deliver'); }
          else if (!wait && some > 0 && this.timer <= 0) {
            const n = transfer(src, this.stack, { dur: 0.25, arc: 0.8 }, Math.min(some, this.hands[0]));
            if (split) ahead[this.kind] = clamp(ahead[this.kind] + (this.idx % 2 ? -n * 0.6 : n), -2 * this.stack.cap, 2 * this.stack.cap);
            if (n) { this.timer = this.hands[1]; sfx('pop'); }
          }
        }
      }
    } else {
      // with the mill open, Pegawai Sawah takes the padi to GILING (the hopper) instead of the shelf; Pegawai Sapi the
      // milk the shelf has no room for to OLAH (the cheese factory's vat), Pegawai Kandang eggs to ADON (the bakery's bowl)
      const plant = this.kind === 'field' ? mill : this.toPlant ? this.extra : null;
      const pad = plant?.cfg.at.pad;
      const D = DRONES[this.kind];
      const drop = this.fly ? this.toPlant ? slotOf(D.plant, this.idx, pad) : plant || stall.rack ? slotOf(D.drop, this.idx) : stall.dropSpot([0, -1.55, 1.55][(this.idx >> (this.shared ? 1 : 0)) % 3])
        : plant ? plant === mill ? new V3(pad.x, 0, pad.z + this.off) : this.standAt(pad, this.off) : stall.dropSpot(this.off), dest = plant ? plant.hopper : stall.table;
      r = this.go(drop, dt, this.fly && this.lane);
      if (this.fly ? r.arrived : this.pos.distanceTo(drop) < 0.35) {
        r.speed = 0;
        faceTowards(this.root, plant === mill ? -1 : 0, plant === mill ? 0 : -1, dt);
        const moved = this.timer <= 0 && !(plant ? playerFirst(plant.dropPad, plant.cfg.input) : playerFirst(stall.sellPad, stall.item)) && transfer(this.stack, dest, { dur: 0.3, arc: 0.9 }, this.hands[0]);
        if (moved) { this.timer = this.hands[1] * 0.83; sfx('drop'); }
        else if (this.timer <= 0 && !plant && dest.space <= 0 && this.stack.count && this.extra?.hopper.space > 0) {
          // the shelf filled up while unloading: the rest goes to OLAH / ADON
          this.path = this.fly ? [] : [...[...this.job.via].reverse(), ...this.extraVia]; this.toPlant = true; // (back the way it came first: straight on it ran into the gardens of Farm Lv9)
        }
        if (!this.stack.count && !this.stack.incoming) this.setState('collect');
      }
    }
    this.show(r, dt);
  }
}

// what the farm has made so far, for the end of the festival
function count(what, n = 1) { if (state.stats) state.stats[what] = (state.stats[what] || 0) + n; }
// What a buyer pays goes straight into the wallet: a few bills fly from the counter to the wallet at the top
// of the screen and each adds its share when it lands. `pendingMoney` is still in the air (saved with the money).
let pendingMoney = 0, flyingBills = 0;
function payToWallet(value, from) {
  if (value <= 0) return;
  count('money', value);
  _proj.copy(from).project(camera);
  const sx = (_proj.x * 0.5 + 0.5) * innerWidth, sy = (-_proj.y * 0.5 + 0.5) * innerHeight;
  const r = moneyBox.getBoundingClientRect(), tx = r.left + 22, ty = r.top + r.height / 2;
  const n = clamp(Math.ceil(value / 5), 1, 5);
  let left = value;
  for (let i = 0; i < n; i++) {
    const v = i === n - 1 ? left : Math.floor(value / n);
    left -= v;
    pendingMoney += v;
    const land = () => { pendingMoney -= v; state.money += v; bumpMoney(); sfx('coin'); };
    if (flyingBills > 40 || document.hidden) { land(); continue; }
    const el = document.createElement('div');
    el.className = 'flybill';
    el.style.transform = `translate(${(sx + rand(-14, 14)).toFixed(1)}px, ${(sy + rand(-10, 10)).toFixed(1)}px)`;
    document.body.appendChild(el);
    void el.offsetWidth; // start from here, so the move to the wallet is animated
    flyingBills++;
    setTimeout(() => { el.style.transform = `translate(${tx}px, ${ty}px) scale(0.7)`; }, 40 + i * 70);
    setTimeout(() => { el.remove(); flyingBills--; land(); }, 40 + i * 70 + 600);
  }
}

// ================= Order truck (Pesanan Truk) =================
// What a truck can order, one line per product. `open`: sold at the moment; `src`: the stack the
// truck's worker takes it from, `spot`: where that worker stands, `via`: the way from there to TRUCK_HUB; `rate`: how many a
// second come out (an order never asks for more than ORDER.perItem s of it). The player brings them from the same places.
const TRUCK_HUB = new V3(6.4, 0, -5.4);
const TRUCK_GOODS = {
  rice: { open: () => !milled(), src: () => stalls.rice.table, spot: () => stalls.rice.dropSpot(0.5), via: [[-1.1, 1.8], [-1.1, -1.9], [6.4, -3.6]], rate: () => PRODUCERS.rice().phys },
  beras: { open: () => !!mill, src: () => mill.stack, spot: () => mill.takeSpot, via: [[-13.7, 4.2], [-5.8, 1.7], [-5.8, -1.9], [6.4, -3.6]], rate: () => Math.min(PRODUCERS.beras().phys, PRODUCERS.rice().phys / PRODUCERS.beras().use) },
  egg: { open: () => !!tray, src: () => tray, spot: () => barns.egg.padSpot, via: [[0.2, 2.7], [3.5, 2.4], [3.5, -1.9]], rate: () => PRODUCERS.egg().phys },
  milk: { open: () => !!crate, src: () => crate, spot: () => barns.milk.padSpot, get via() { return farmStage < 1 ? [[8.3, 1.2], [8.0, 0], [6.8, -2.4]] : farmStage < 2 ? [[9.4, -1.4], [6.8, -2.8]] : [...(farmStage < 3 ? [[16.4, 10.6], [14.6, 7.4]] : [[17.4, 14.2], [12.2, 3.2]]), [8.8, 0], [6.8, -2.4]]; }, rate: () => PRODUCERS.milk().phys },
  keju: { open: () => !!creamery, src: () => creamery.stack, spot: () => creamery.takeSpot, get via() { return farmStage < 2 ? [[11.7, -6.5], [8.4, -6.5]] : [[9.2, -2.2], [8.2, -6.0]]; }, direct: true, rate: () => Math.min(PRODUCERS.keju().phys, rawFlow('keju') / PRODUCERS.keju().use) },
  kue: { open: () => !!bakery, src: () => bakery.stack, spot: () => bakery.takeSpot, via: [[-12.0, 14.6], [-3.4, 14.0], [-3.0, 3.0], [-1.1, 1.8], [-1.1, -1.9], [6.4, -3.6]], rate: () => Math.min(PRODUCERS.kue().phys, rawFlow('kue') / PRODUCERS.kue().use) },
};
const goodVia = (type) => { const g = TRUCK_GOODS[type]; return [...g.via.map(([x, z]) => new V3(x, 0, z)), ...(g.direct ? [] : [TRUCK_HUB])]; };
function newOrder() {
  const pool = Object.keys(TRUCK_GOODS).filter((k) => TRUCK_GOODS[k].open());
  const n = Math.min(pool.length, pool.length > 2 && Math.random() < 0.35 ? 3 : 2);
  while (pool.length > n) pool.splice(randInt(0, pool.length - 1), 1);
  const total = ORDER.bags * player.stack.cap;
  return pool.map((item) => {
    const want = Math.min(total / n * rand(0.75, 1.25), ORDER.perItem * TRUCK_GOODS[item].rate());
    return { item, need: Math.max(5, Math.round(want / 5) * 5) };
  });
}
// The way in and out: `s` metres from where it stands, straight north, a quarter turn (TURN.r) into the westbound lane,
// then west along it. It backs in along it and drives out the same way.
const TURN = { z: -11.6, r: 1.8, lane: ROAD_Z + 1.0 };
TURN.a = DOCK.z - TURN.z; TURN.b = TURN.a + TURN.r * Math.PI / 2;
const TURN_STOP = TURN.b + 2.2; // how far past the turn it stops before backing in
function truckAt(s, out) { // → x, z and heading (0 = +x, π/2 = north, π = west)
  if (s <= TURN.a) return out.set(DOCK.x, DOCK.z - s, Math.PI / 2);
  if (s >= TURN.b) return out.set(DOCK.x - TURN.r - (s - TURN.b), TURN.lane, Math.PI);
  const k = (s - TURN.a) / TURN.r;
  return out.set(DOCK.x - TURN.r + TURN.r * Math.cos(k), TURN.z - TURN.r * Math.sin(k), Math.PI / 2 + k);
}
const mmss = (t) => { const n = Math.max(0, Math.ceil(t)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
let truck = null;
class OrderTruck {
  constructor(animate) {
    gateBoard(GATES.truck, 'TRUK', '#2F6FB8', '#173C66', animate);
    setFence(FENCE.x0, FENCE.x1, FENCE.z1); // the fence opens at the gate
    this.group = new THREE.Group(); scene.add(this.group); this.group.userData.noAo = true;
    const model = asset('truck'); this.group.add(model);
    this.wheels = []; model.traverse((o) => { if (o.name.startsWith('Wheel_')) this.wheels.push(o); });
    this.pad = new Pad({ ...DOCK.pad, icon: 'truck', text: 'ISI TRUK' });
    this.collider = { x0: 1e6, x1: 1e6, z0: 1e6, z1: 1e6 };
    const B = DOCK.board;
    colliders.push(this.collider, { x0: B.x - 1.05, x1: B.x + 1.05, z0: B.z - 0.1, z1: B.z + 0.1 });
    this.buildBoard();
    if (animate) { popIn(this.board, 0.6, 0.3); popIn(this.pad.group, 0.5, 0.4); }
    this.card = $('truckCard');
    this.lines = []; this.dropT = 0; this.v = 0; this.s = 0; this.sig = '';
    // phases: away → drive (along the road) → back (in) → here → out → away
    const sv = state.truck;
    if (sv && sv.phase === 'here' && sv.order?.every((o) => ITEMS[o.item])) {
      this.setOrder(sv.order); this.park(clamp(sv.t, 1, ORDER.wait));
      for (const l of this.lines) for (let i = 0; i < Math.min(l.saved || 0, l.need); i++) l.stack.place(makeItem(l.item));
    } else { this.phase = 'away'; this.t = sv ? clamp(sv.t || 0, 0, ORDER.away) : 0; this.group.visible = false; }
    this.drawBoard();
  }
  saved() {
    if (this.phase !== 'here') return { phase: 'away', t: this.phase === 'away' ? +this.t.toFixed(1) : this.phase === 'out' ? ORDER.away : 0 };
    return { phase: 'here', t: +this.t.toFixed(1), order: this.lines.map((l) => ({ item: l.item, need: l.need, got: this.got(l) })) };
  }
  // the board beside it (made here, no ChatGPT model yet): the order, the reward, or when the next truck comes
  buildBoard() {
    const g = this.board = new THREE.Group(); g.position.set(DOCK.board.x, 0, DOCK.board.z); g.rotation.x = -0.12; scene.add(g);
    for (const x of [-0.95, 0.95]) g.add(at(boxM(0.12, 1.95, 0.12, 0x8a4f28), x, 0.97, 0));
    g.add(at(boxM(2.2, 1.42, 0.08, FENCE_WOOD), 0, 1.45, 0));
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.27), boardMat(null)); this.face.position.set(0, 1.45, 0.05); g.add(this.face);
  }
  reward() { return workerBonus('truck') * (ORDER.itemMult * this.lines.reduce((t, l) => t + l.need * itemValue(l.item), 0) + ORDER.bonus * totalProduction()); }
  drawBoard() {
    const here = this.phase === 'here';
    const rows = here ? this.lines.map((l) => [itemIcon(l.item), this.got(l), l.need]) : [];
    const pay = here ? fmt(this.reward()) : '', next = here ? '' : this.phase === 'away' ? mmss(this.t) : this.phase === 'out' ? '...' : 'Datang!';
    const sig = JSON.stringify([rows, pay, next]);
    if (sig === this.sig) return;
    this.sig = sig;
    const { c, g, W, H } = boardCanvas(2.05 / 1.27, '#173C66', '#FFF0CA');
    const text = (t, x, y, size, maxW, fill) => { fitFont(g, t, size, maxW); g.fillStyle = fill; g.fillText(t, x, y); };
    if (here) {
      text('PESANAN', W / 2, H * 0.155, H * 0.15, W * 0.8, '#FFE26E');
      const step = rows.length > 2 ? 0.185 : 0.235;
      rows.forEach(([icon, a, b], i) => {
        const y = H * ((rows.length > 2 ? 0.34 : 0.38) + step * i), done = a >= b;
        drawIcon(g, icon, W * 0.2, y, H * (step + 0.02));
        text(`${a}/${b}${done ? ' ✓' : ''}`, W * 0.6, y, H * (step - 0.03), W * 0.6, done ? '#9BE86F' : '#FFF9E7');
      });
      drawIcon(g, 'money', W * 0.2, H * 0.87, H * 0.17);
      text(pay, W * 0.6, H * 0.875, H * 0.15, W * 0.6, '#FFE26E');
    } else {
      drawIcon(g, 'truck', W / 2, H * 0.31, H * 0.46);
      text('TRUK BERIKUTNYA', W / 2, H * 0.61, H * 0.13, W * 0.86, '#FFF9E7');
      text(next, W / 2, H * 0.81, H * 0.2, W * 0.8, '#FFE26E');
    }
    this.face.material.map?.dispose(); this.face.material.map = boardTexture(c); this.face.material.needsUpdate = true;
  }
  // the card under the title while an order waits
  drawCard() {
    const on = this.phase === 'here' && !farmAnim;
    this.card.classList.toggle('hidden', !on);
    if (!on) return;
    const img = (n) => `<img src="${ICON_IMG[n]?.src || ''}" alt="">`;
    const html = `<div class="t${this.t < 30 ? ' late' : ''}">${img('truck')}${mmss(this.t)}</div>`
      + this.lines.map((l) => { const a = this.got(l); return `<div class="${a >= l.need ? 'ok' : ''}">${img(itemIcon(l.item))}${a}/${l.need}</div>`; }).join('')
      + `<div class="pay">${img('money')}${fmt(this.reward())}</div>`;
    if (html !== this.cardHtml) { this.cardHtml = html; this.card.innerHTML = html; }
  }
  // each product of the order has its own strip across the bed (1.36 × 1.19 m), the rest of a big order is only counted
  setOrder(order) {
    this.clear();
    const w = 1.36 / order.length;
    this.lines = order.map((o, i) => {
      const it = ITEMS[o.item], turn = it.w > w, [a, b] = turn ? [it.d, it.w] : [it.w, it.d], px = a + 0.03, pz = b - (turn ? 0.04 : -0.03);
      const cols = Math.max(1, Math.floor((w - a) / px + 1e-6) + 1), rows = Math.max(1, Math.floor((1.19 - b) / pz + 1e-6) + 1), layers = Math.max(1, Math.floor(0.8 / it.h));
      const stack = new Stack(this.group, new V3(-0.64 - 0.68 + w * (i + 0.5), 1.13 * PACK_SCALE, 0), o.need, gridLayout(cols, rows, px, pz, it.h), cols * rows * layers);
      if (turn) stack.itemRot = () => Math.PI / 2;
      return { item: o.item, need: o.need, saved: o.got, stack };
    });
  }
  clear() { for (const l of this.lines) l.stack.anchor.removeFromParent(); this.lines = []; }
  got(l) { return l.stack.count + l.stack.incoming; }
  line(item) { return this.phase === 'here' ? this.lines.find((l) => l.item === item && l.stack.space > 0) : null; }
  wants(st) { return this.phase === 'here' && this.lines.some((l) => l.stack.space > 0 && st.has(l.item)); }
  // up to n items the order still misses, from a carried stack
  load(st, n) {
    let k = 0;
    if (this.phase === 'here') for (const l of this.lines) if (k < n) k += transferType(st, l.stack, l.item, { dur: 0.35, arc: 1.3 }, n - k);
    return k;
  }
  park(t) {
    this.phase = 'here'; this.t = t; this.s = 0; this.group.visible = true;
    Object.assign(this.collider, { x0: DOCK.x - 0.8, x1: DOCK.x + 0.8, z0: DOCK.z - 1.45, z1: DOCK.z + 1.45 });
    this.pose();
  }
  pose() {
    const p = truckAt(this.s, _tmp);
    this.group.position.set(p.x, 0, p.y); this.group.rotation.y = p.z;
  }
  roll(d) { for (const w of this.wheels) w.rotation.z = (w.rotation.z - d / (0.395 * PACK_SCALE)) % (Math.PI * 2); }
  // driving along the road (a car behind follows it)...
  get onRoad() { return this.phase === 'drive' || (this.phase === 'out' && this.s >= TURN.b); }
  // ...or on its way in or out of the gate: westbound cars wait at BRAKE.line, people stop before its driveway
  get closesRoad() { return this.phase === 'drive' || (this.phase === 'back' && this.group.position.z < -10.6) || (this.phase === 'out' && this.hold <= 0 && this.s < TURN.b + 1); }
  stops(x, dir) {
    if (this.phase !== 'back' && !(this.phase === 'out' && this.s < TURN.b)) return false;
    return dir > 0 ? x > 7.2 && x < 8.4 : x > 12.4 && x < 13.6;
  }
  clearWay() {
    const inWay = (x, z) => x >= 8.4 && x <= 12.4 && z < FENCE.z0 && z > ROAD_Z + ROAD_HALF - 0.3;
    return !customers.some((c) => inWay(c.pos.x, c.pos.z)) && !walkers.some((w) => inWay(w.x, w.z));
  }
  // how far it may go before it is too close to the car ahead
  roomAhead() {
    const x = this.group.position.x;
    let room = Infinity;
    for (const v of traffic) if (v.dir < 0 && v.x < x) room = Math.min(room, x - v.x - BRAKE.near);
    return room;
  }
  // a westbound car there (`moving`: except those already waiting at the line)
  carIn(x0, x1, moving) { return !trafficReady || traffic.some((v) => v.dir < 0 && v.x > x0 && v.x < x1 && !(moving && v.held)); }
  finish(full) {
    this.phase = 'out'; this.v = 0; this.hold = full ? 1.3 : 0.6;
    const from = new V3(DOCK.x, 1.6, DOCK.z + 0.8);
    if (full) {
      const pay = Math.round(this.reward());
      state.orders = (state.orders || 0) + 1;
      payToWallet(pay, from);
      popup('+' + fmt(pay), from.clone().setY(2.4));
      burst(from); sfx('unlock');
      toast(`Pesanan terpenuhi! +${fmt(pay)} 🚚🎉`, 3.2);
    } else {
      const n = this.lines.reduce((t, l) => t + this.got(l), 0), pay = Math.round(this.lines.reduce((t, l) => t + this.got(l) * itemValue(l.item), 0));
      if (pay) { payToWallet(pay, from); popup('+' + fmt(pay), from.clone().setY(2.4)); sfx('cash'); }
      toast(n ? `Waktu habis. ${n} barang di truk dibayar +${fmt(pay)}` : 'Truk pergi tanpa muatan. Nanti datang lagi 🚚', 3);
    }
    save();
  }
  update(dt) {
    this.dropT -= dt;
    if (this.phase === 'away') {
      this.t = Math.max(0, this.t - dt);
      const x = Math.max(46, camTarget.x + 36);
      if (this.t <= 0 && !farmAnim && !this.carIn(x - 7, x + 7)) {
        this.phase = 'drive'; this.v = 6; this.group.visible = true;
        this.group.position.set(x, 0, TURN.lane); this.group.rotation.y = Math.PI;
      }
    } else if (this.phase === 'drive') {
      const p = this.group.position, stop = DOCK.x - TURN.r - (TURN_STOP - TURN.b);
      let want = clamp((p.x - stop) * 1.2, 0.5, 6.5);
      for (const v of traffic) if (v.dir < 0 && v.x < p.x && p.x - v.x < TRAFFIC.gap) want = Math.min(want, v.speed * 0.9);
      this.v += (want - this.v) * Math.min(1, dt * 4);
      this.v = Math.min(this.v, brakeSpeed(this.roomAhead(), dt));
      const d = Math.min(this.v * dt, p.x - stop);
      p.x -= d; this.roll(d);
      if (p.x - stop < 0.02 && !this.carIn(p.x, BRAKE.line - 0.1)) { this.phase = 'back'; this.s = TURN_STOP; this.v = 0; this.hold = 0.4; }
    } else if (this.phase === 'back') {
      this.hold -= dt;
      const go = this.hold <= 0 && (this.s < TURN.b || this.clearWay());
      this.v += ((go ? clamp(this.s * 1.5, 0.4, 2.4) : 0) - this.v) * Math.min(1, dt * 4);
      const d = Math.min(this.v * dt, this.s);
      this.s -= d; this.roll(-d); this.pose();
      if (this.s < 0.02) { this.setOrder(newOrder()); this.park(ORDER.wait); sfx('level'); toast('Truk datang! Lihat pesanannya di samping truk 🚚', 2.6); }
    } else if (this.phase === 'here') {
      this.t -= dt;
      if (this.lines.every((l) => l.stack.count >= l.need)) this.finish(true);
      else if (this.t <= 0 && !this.lines.some((l) => l.stack.incoming)) this.finish(false);
    } else if (this.phase === 'out') {
      this.hold -= dt;
      const go = this.hold <= 0 && (this.s > 0.3 || (this.clearWay() && !this.carIn(1, BRAKE.line + 4.6, true)));
      if (go) Object.assign(this.collider, { x0: 1e6, x1: 1e6, z0: 1e6, z1: 1e6 });
      this.v += ((go ? (this.s < TURN.b ? 2.6 : 7) : 0) - this.v) * Math.min(1, dt * (this.s < TURN.b ? 3 : 1.2));
      if (this.s > TURN.b) this.v = Math.min(this.v, brakeSpeed(this.roomAhead(), dt));
      const d = this.v * dt, p = this.group.position;
      this.s += d; this.roll(d); this.pose();
      if (p.x < Math.min(-46, camTarget.x - 36)) { this.phase = 'away'; this.t = ORDER.away; this.group.visible = false; this.clear(); }
    }
    this.drawT = (this.drawT || 0) - dt;
    if (this.drawT <= 0) { this.drawT = 0.25; this.drawBoard(); this.drawCard(); }
  }
}
// Pegawai Truk: when the order has nothing for them to bring and the player wants it (Papan Festival), they bring goods to the festival (`fest`).
// While an order waits, takes what it still misses from the crates and pallets (padi from the shelf) to
// the truck. What no longer fits (the order was filled, or the truck left) goes back where it came from.
class TruckWorker extends Worker {
  beside(spot) { return this.fly && this.item ? slotOf(atStage(DRONES.truck.load[this.item]), this.idx, spot) : super.beside(spot); }
  rejoin() {}
  constructor(kind) { super(kind); this.at = null; this.item = null; this.fest = false; this.state = 'idle'; this.path = []; }
  home() { const g = TRUCK_GOODS[this.item]; return g?.open() ? g.src() : null; }
  // walk to a product's pick-up spot (null = to the truck, 'fest' = to the festival), round the shelves
  route(item) {
    const from = this.at, way = (k) => (k === 'fest' ? [...festival.dropVia].reverse() : goodVia(k));
    this.path = item === from || this.fly ? [] : [...(from ? way(from) : []), ...(item ? way(item).reverse() : [])];
    this.at = item;
  }
  // what the order still misses and no other robot or drone is bringing
  missing(item, fest = this.fest) {
    const l = fest ? null : truck.line(item);
    if (!l && !fest) return 0;
    let n = fest ? festival.need(item) : l.stack.space;
    for (const w of workers) if (w.kind === 'truck' && w !== this && w.fest === fest && w.item === item && w.state !== 'return') n -= w.stack.count + w.stack.incoming;
    return Math.max(0, n);
  }
  pick() {
    let best = null, most = 0;
    for (const l of truck.phase === 'here' ? truck.lines : []) {
      const g = TRUCK_GOODS[l.item], n = g.open() ? Math.min(this.missing(l.item, false), g.src().count) : 0;
      if (n > most) { most = n; best = l.item; }
    }
    this.fest = !best && festival.helping; // the order first; meanwhile what it does not miss
    if (this.fest) for (const [k, g] of Object.entries(TRUCK_GOODS)) {
      const n = g.open() && !(truck.phase === 'here' && truck.line(k)?.stack.space) ? Math.min(this.missing(k), g.src().count, this.stack.cap) : 0;
      if (n > most) { most = n; best = k; }
    }
    return best;
  }
  update(dt) {
    let r = { speed: 0, dx: 0, dz: 0 };
    const spd = this.speed, st = this.stack, carried = st.count + st.incoming, lane = this.fly && this.item && !this.fest ? atStage(DRONES.truck.lane[this.item]) : undefined;
    this.timer -= dt;
    if (this.path.length) {
      r = moveTowards(this.pos, this.path[0], spd, dt, true);
      if (r.arrived || this.pos.distanceTo(this.path[0]) < 0.35) this.path.shift();
    } else if (this.state === 'idle') {
      const item = this.timer <= 0 ? this.pick() : null;
      if (this.timer <= 0) this.timer = 0.4;
      if (item) { this.item = item; this.route(item); this.state = 'collect'; this.wait = 0; }
      else if (this.at) this.route(null);
      else r = this.go(this.fly ? slotOf(DRONES.truck.rest, this.idx) : this.beside(this.job.start), dt);
    } else if (this.state === 'collect') {
      const g = TRUCK_GOODS[this.item], src = g.open() ? g.src() : null, spot = g.open() ? this.beside(g.spot()) : this.pos;
      r = this.go(spot, dt, lane, true);
      if (r.arrived || (!this.fly && this.pos.distanceTo(spot) < 0.35)) {
        r.speed = 0;
        const left = Math.min(st.space, this.missing(this.item) - carried);
        if (left > 0 && src?.count) {
          this.wait = 0;
          if (this.timer <= 0 && transferType(src, st, this.item, { dur: 0.25, arc: 0.8 }, Math.min(left, this.hands[0]))) { this.timer = this.hands[1]; sfx('pop'); }
        } else {
          this.wait += dt;
          if (left <= 0 || !src || this.wait > (carried ? 1 : 3)) {
            this.wait = 0;
            if (!carried) this.state = 'idle';
            else if (this.missing(this.item)) { this.route(this.fest ? 'fest' : null); this.state = 'deliver'; }
            else this.state = 'return';
          }
        }
      }
    } else if (this.state === 'deliver') {
      const P = this.fest ? festival.dropPad : DOCK.pad, drop = this.fly ? slotOf(DRONES.truck.drop, this.idx, P) : new V3(P.x - 0.5 + this.off * 0.6, 0, P.z + 0.35 + Math.abs(this.off) * 0.3);
      r = this.go(drop, dt, lane);
      if (r.arrived || (!this.fly && this.pos.distanceTo(drop) < 0.35)) {
        r.speed = 0; faceTowards(this.root, 1, this.fest ? -2 : -0.3, dt);
        if (this.timer <= 0 && !playerFirst(this.fest ? festival.dropPad : truck.pad, this.item) && (this.fest ? festival.giveFrom(st, this.hands[0]) : truck.load(st, this.hands[0]))) { this.timer = this.hands[1] * 0.83; sfx('drop'); }
        else if (!carried) this.state = 'idle';
        else if (!st.incoming && !(this.fest ? festival.need(this.item) : truck.wants(st))) { this.route(this.item); this.state = 'return'; }
      }
    } else { // return
      const g = TRUCK_GOODS[this.item], src = g.open() ? g.src() : null, spot = g.open() ? this.beside(g.spot()) : this.pos;
      r = this.go(spot, dt, lane, true);
      if (r.arrived || (!this.fly && this.pos.distanceTo(spot) < 0.35)) {
        r.speed = 0;
        if (!carried) this.state = 'idle';
        else if (this.missing(this.item) && !st.incoming) { this.route(this.fest ? 'fest' : null); this.state = 'deliver'; }
        else if (!src) { while (st.count) scene.remove(st.takeTop()); } // padi after the mill opened: not sold any more
        else if (this.timer <= 0 && transfer(st, src, { dur: 0.25, arc: 0.8 }, this.hands[0])) this.timer = this.hands[1];
      }
    }
    this.show(r, dt);
  }
}

// as many workers of a kind as its level needs, in its form
function syncWorkers(kind, animate) {
  const i = workerLevel(kind), f = formOf(i), mine = () => workers.filter((w) => w.kind === kind), want = workerUnits(kind, i);
  if (!workerCrew(kind)) return;
  for (const w of mine()) if (w.idx >= want) w.quit();
  for (const w of mine()) w.wear(f, animate);
  while (mine().length < want) workers.push(new (kind === 'truck' ? TruckWorker : Worker)(kind));
  for (const w of mine()) w.settle(animate);
  const next = i + 1 < WORKER_LEVELS.length && formSpec(kind, formOf(i + 1)).model; // ready when it is bought
  if (next) loadWorkerModel(next);
}

// ================= Customers =================
// A customer comes in through the west gate (MASUK), walks down the west side of the checkout, takes what is on their
// shopping list (1-3 products, any of them in any order) from the back of the shelves, queues
// at the checkout lane with the shortest queue, pays there and leaves through the gate behind the checkouts (KELUAR).
const customers = [];
function unlockedCount() { return DEFS.reduce((s, d) => s + (state.levels[d.id] || 0), 0); }
// Every product is as likely as any other, and so is the shelf they go to first (owner, 26 Dec 2026: they always came to the padi
// or beras first, and more often the fuller its shelf was, so the player only carried that). The racks of the Toko Olahan
// are one stop. They may queue at an empty shelf as long as it takes (owner): filling it is the player's work.
// BUYERS_MAX of them on the farm at once, whatever its level, then nobody new comes (owner, 27 Dec 2026: a fixed number, "misalkan 100"; with 100 the lines
// went through the fence onto the road, over the Papan Upgrade and into the field, and no more was sold). As many as fit stand in front of one
// shelf (`Shelf.room`) and at one checkout (LANE_MAX). While other shelves have things, EMPTY_QUEUE of them at an empty one are enough, or all 50 would wait there.
const EMPTY_QUEUE = 6, BUYERS_MAX = 50, LANE_MAX = 6;
const goingTo = (st) => customers.filter((c) => (c.state === 'enter' || c.state === 'shop') && c.list.some((e) => e.stall === st && e.got < e.want)).length; // everybody who still wants it, also later
const lineAt = (st) => customers.filter((c) => (c.state === 'enter' || c.state === 'shop') && c.list[c.li].stall.shoppers === st.shoppers).length; // the racks of the shop share one line
function shoppingList(u) {
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const free = mix(stallList().filter((s) => lineAt(s) < s.room));
  if (!free.length) return null;
  let pool = free.filter((s) => s.table.count > 0 || goingTo(s) < EMPTY_QUEUE);
  if (!pool.length) pool = [free.reduce((a, b) => (goingTo(b) < goingTo(a) ? b : a))]; // nothing anywhere: to the shortest line
  const picked = pool.slice(0, randInt(1, Math.min(3, pool.length)));
  const stops = mix([picked.filter((s) => s.rack), ...picked.filter((s) => !s.rack).map((s) => [s])]);
  return stops.flat().map((stall) => ({ stall, want: stall.maxWant(u), got: 0 }));
}
class Customer {
  constructor(u, list) {
    this.person = makeBuyer();
    this.list = list;
    this.want = this.list.reduce((s, e) => s + e.want, 0);
    this.li = 0;
    this.pos = new V3(-22, 0, SIDEWALK_Z - 0.25); // along the pavement (cars use the road)
    this.off = rand(-0.35, 0.35); // not all in one line through the gates
    this.path = [new V3(AISLE_X + this.off, 0, SIDEWALK_Z - 0.25), new V3(AISLE_X + this.off, 0, this.list[0].stall.rack ? SHOP.buyers.z + 0.3 : SHOP_Z)];
    this.state = 'enter';
    this.value = 0; this.waitT = 0; this.takeT = 0; this.scan = 0; this.lane = null;
    this.stack = basketStack(this.person, this.want);
    this.badge = makeLabel('badge', '');
    this.person.root.position.copy(this.pos);
    scene.add(this.person.root);
  }
  get basket() { return this.stack.count + this.stack.incoming; }
  update(dt) {
    let r = { speed: 0, dx: 0, dz: 0 };
    if (this.path.length && this.state === 'leave' && this.pos.z < FENCE.z0 && truck?.stops(this.pos.x, 1)) { /* wait for the order truck */ }
    else if (this.path.length) {
      r = moveTowards(this.pos, this.path[0], 3.4, dt);
      if (r.arrived) {
        this.path.shift();
        if (!this.path.length) {
          if (this.state === 'leave') return this.remove();
          if (this.state === 'enter') this.state = 'shop';
        }
      }
    } else if (this.state === 'shop') r = this.shop(dt);
    else if (this.state === 'queue') r = this.waitInLine(dt);
    this.person.root.position.copy(this.pos);
    if (r.speed > 0) faceTowards(this.person.root, r.dx, r.dz, dt);
    animatePerson(this.person, r.speed, dt, this.basket > 0);
    this.updateBadge();
  }
  shop(dt) {
    const e = this.list[this.li], st = e.stall;
    if (!st.shoppers.includes(this)) st.shoppers.push(this);
    const line = st.shoppers, k = line.indexOf(this), spot = st.spot(k), turn = k < st.row;
    const r = moveTowards(this.pos, spot, 3.0, dt);
    if (this.pos.distanceTo(spot) > 0.1) return r;
    faceTowards(this.person.root, 0, st.face, dt);
    this.takeT -= dt;
    if (!turn && st.table.count > 0) {
      // not their turn yet; but in the shop someone in front may be waiting for a product that is out: they change places
      const j = line.findIndex((c, i) => i < st.row && c.waitT > 0.6 && !c.list[c.li].stall.table.count);
      if (j >= 0) { line[k] = line[j]; line[j] = this; }
    } else if (e.got < e.want && st.table.count > 0) {
      if (this.takeT <= 0) {
        const n = Math.min(e.want - e.got, batch(e.want, 8), st.table.count);
        for (let k = 0; k < n; k++) { this.value += st.price; e.got++; this.stack.catch(st.table.takeTop(), { dur: 0.28, arc: 0.7 }); }
        this.takeT = 0.2; this.waitT = 0;
        sfx('pop');
      }
    } else if (e.got < e.want) this.waitT += dt;
    // move on once everything is taken, never before (owner, 27 Dec 2026: they walked off after waiting 2.5 s at an empty shelf). In the shop they
    // take what is there first, without leaving their place.
    if (e.got >= e.want) this.nextShelf();
    else if (st.rack && this.waitT > 0.6) {
      const k = this.list.findIndex((o) => o.stall.rack && o.got < o.want && o.stall.table.count > 0);
      if (k >= 0) { this.li = k; this.waitT = 0; }
    }
    return r;
  }
  nextShelf() {
    const st = this.list[this.li].stall;
    const leave = () => st.shoppers.splice(st.shoppers.indexOf(this), 1);
    this.waitT = 0;
    const need = (o) => o.got < o.want;
    let k = st.rack ? this.list.findIndex((o) => need(o) && o.stall.rack) : -1; // everything from the shop before they walk on
    if (k < 0) k = this.list.findIndex(need);
    if (k >= 0) {
      this.li = k;
      if (this.list[k].stall.shoppers !== st.shoppers) leave(); // the next rack of the shop: they stay where they are
      return;
    }
    // to the checkout lane with the shortest queue; they stay at the shelf while all of them are full
    let best = null;
    for (const l of lanes) if (!best || l.queue.length < best.queue.length) best = l;
    if (best.queue.length >= LANE_MAX) return;
    leave();
    this.lane = best; best.queue.push(this);
    if (st.rack && best.i > 0) this.path = [new V3(best.x, 0, -3.2)]; // from the shop round the other queues, not through their counters
    this.state = 'queue';
  }
  waitInLine(dt) {
    const qi = this.lane.queue.indexOf(this);
    const slot = this.lane.slot(qi);
    const r = moveTowards(this.pos, slot, 3.0, dt);
    if (this.pos.distanceTo(slot) > 0.1) return r;
    faceTowards(this.person.root, qi === 0 ? 1 : 0, qi === 0 ? 0.3 : -1, dt);
    if (qi === 0) this.checkout(dt);
    return r;
  }
  // the cashier (or the player on the KASIR pad) scans the basket item by item onto the belt
  checkout(dt) {
    const l = this.lane;
    if (this.stack.incoming || !l.served()) return;
    this.scan += dt * KASIR_SPEEDS[levelOf('kasir_spd')] / SCAN_TIME;
    let flown = 0;
    while (this.scan >= 1 && this.stack.count) {
      this.scan--;
      const it = this.stack.takeTop();
      if (flown++ >= 3) scene.remove(it);
      else if (l.cashier) l.addToBelt(it); // the cashier picks it up from the belt (and beeps it, see Lane.updateCashier)
      else { const pt = l.scanPoint(new V3()); fly(it, () => pt, { dur: 0.2, arc: 0.5 }); } // the player: over the scanner, gone
      if (!l.cashier) sfx('scan');
    }
    if (!this.stack.count) this.pay();
  }
  pay() {
    const l = this.lane;
    if (this.value > 0) {
      payToWallet(this.value, _tmp.set(l.cx, 1.0, l.z)); // from the counter into the wallet
      popup('+' + fmt(this.value), _tmp.copy(this.pos).setY(2.1));
      sfx('cash');
    }
    l.queue.splice(l.queue.indexOf(this), 1);
    // straight home (owner, 27 Dec 2026: no step forward and no Pay clip after paying); the next buyer moves up at once
    const gx = gateX(GATES.out) + this.off, z = SIDEWALK_Z - 0.25;
    this.state = 'leave';
    this.path = [new V3(l.x, 0, l.z - 2.3), new V3(gx, 0, FENCE.z0 + 0.6), new V3(gx, 0, z), new V3(Math.max(20, FENCE.x1 + 6), 0, z)]; // home to the east, buyers arrive from the west
  }
  // the shopping list while shopping ("🌾 3/5  🥚 0/2"), what they pay while being served
  updateBadge() {
    let t = '';
    // what they want: only while it is their turn at a shelf (front row), and only that shelf's product (owner, 26 Dec 2026: the whole list
    // above every buyer, also on the way in, cluttered the screen)
    const e = this.state === 'shop' && this.list[this.li], st = e && e.stall, k = st ? st.shoppers.indexOf(this) : -1;
    if (k >= 0 && k < st.row && this.pos.distanceTo(st.spot(k)) < 0.6) t = `${st.icon} ${e.got}/${e.want}`;
    else if (this.state === 'queue' && this.lane.queue[0] === this && this.pos.distanceTo(this.lane.slot(0)) < 0.2) t = '💵 ' + fmt(this.value);
    if (!t) { this.badge.style.display = 'none'; return; }
    setLabelText(this.badge, t);
    if (k >= 0 && st.rack) placeLabel(this.badge, _tmp.set(this.pos.x, 0, this.pos.z + 0.5)); // at their feet: above them it would cover the stock board
    else placeLabel(this.badge, _tmp.copy(this.pos).setY(1.95));
  }
  remove() {
    dropPerson(this.person);
    this.badge.remove();
    customers.splice(customers.indexOf(this), 1);
  }
}
// new buyers, until BUYERS_MAX are on the farm (those who have paid and walk home do not count)
let spawnT = 1;
function updateCustomers(dt) {
  const u = unlockedCount(), all = stallList();
  spawnT -= dt;
  const list = spawnT <= 0 && customers.filter((c) => c.state !== 'leave').length < BUYERS_MAX && shoppingList(u);
  if (list) {
    // as often as every stall used to bring its own buyers, but each buyer now visits (m + 1) / 2 shelves
    const perSec = all.reduce((s, st) => s + 1 / (Math.max(1.1, 3.4 - u * 0.12) * st.stats.rate), 0);
    spawnT = (Math.min(3, all.length) + 1) / 2 / perSec * rand(0.8, 1.2);
    customers.push(new Customer(u, list));
  }
  for (const l of lanes) l.update(dt);
  for (let i = customers.length - 1; i >= 0; i--) customers[i].update(dt);
}

// ================= Unlock system =================
const buyPads = new Map();
function levelOf(id) { return state.levels[id] || 0; } // (hoisted: also used while the models load)
function maxLevel(d) {
  if (d.max) return d.max;
  if (d.capBy) { const b = BARNS[d.capBy]; return b.tiers[b.tiers.length - 1].cap - b.start; } // biggest building full
  return d.inf ? Infinity : d.prices ? d.prices.length : 1;
}
// Tambah Ayam / Sapi while the building is full: the pad waits for the building upgrade
const isFull = (d) => !!d.capBy && BARNS[d.capBy].start + levelOf(d.id) >= tierOf(d.capBy).cap;
function priceOf(d) {
  const L = levelOf(d.id);
  if (d.inf) return L === 0 && d.first ? d.first : Math.round(d.base * d.growth ** L);
  return d.prices ? d.prices[L] : d.price;
}
// pads on land the farm hasn't opened yet stay hidden
const isVisible = (d) => !boardOnly(d) && levelOf(d.id) < maxLevel(d) && d.req.every((r) => levelOf(r) > 0) && (!d.farm || farmShown >= d.farm);
// Upgrade Kandang waits for Perluas Farm when the next building needs a bigger farm
function farmNeed(d) {
  if (d.field) { // Perluas Sawah: the next 4 plots need room on the farm
    const n = plotsAt(levelOf(d.id) + 1);
    if (n <= FIELD_CAPS[farmLevel() - 1]) return 0;
    return FIELD_CAPS.findIndex((c) => c >= n) + 1;
  }
  if (d.plantTier) { const t = PLANT_TIERS[d.plantTier][levelOf(d.id) + 1]; return t && t.farm > farmLevel() ? t.farm : 0; }
  if (!d.tier) return 0;
  const t = BARNS[d.tier].tiers[levelOf(d.id) + 1];
  return t && t.farm > farmLevel() ? t.farm : 0;
}
const isLocked = (d) => isFull(d) || farmNeed(d) > 0;
function padLabel(d) {
  if (isFull(d)) return 'Kandang penuh';
  if (farmNeed(d)) return 'Farm terlalu kecil';
  if (d.farmUp || d.lane || d.crew) return d.name;
  if (d.tier) return 'Upgrade Kandang';
  if (d.plantTier) return 'Upgrade ' + PLANTS[d.plantTier].title;
  if (d.info) return d.name;
  return d.prices ? `${d.name} ${levelOf(d.id) + 1}` : d.name;
}
// second line on unlimited pads: level now and the next ×2 milestone
function padSub(d) {
  if (isFull(d)) return 'Upgrade kandang dulu';
  if (farmNeed(d)) return `Perluas farm dulu (Lv ${farmNeed(d)})`;
  if (d.farmUp) return `Lv ${farmLevel() + 1} · ${FARM_LEVELS[farmLevel()].note}`;
  if (d.lane) return `Jalur ${laneCount() + 1} dari ${LANES.x.length}`;
  if (d.to) return d.to;
  if (d.crew) return `Pegawai ke-${levelOf(d.id) + 2} dari ${d.prices.length + 1}`;
  if (d.tier) { const b = BARNS[d.tier], t = b.tiers[levelOf(d.id) + 1]; return `Lv ${levelOf(d.id) + 2} · muat ${t.cap} ${b.unit}`; }
  if (d.plantTier) return `Lv ${levelOf(d.id) + 2} · ${PLANT_TIERS[d.plantTier][levelOf(d.id) + 1].name}`;
  if (d.info) return `Lv ${levelOf(d.id) + 2} · ${d.info(levelOf(d.id) + 1)}`;
  if (!d.inf || (d.first && levelOf(d.id) === 0)) return '';
  const lv = shownLevel(d), ms = nextMilestone(lv);
  return d.max && ms > d.max + (d.off || 0) ? `Lv ${lv}` : `Lv ${lv} · ×2 di Lv ${ms}`;
}
// Tambah Kasir stands where its lane will be
const padPlace = (d) => (d.lane ? LANE_PLACES[Math.min(laneCount(), LANES.x.length - 1)] : d);
function makeBuyPad(d) {
  const at = padPlace(d);
  const pad = new Pad({ x: at.x, z: at.z, w: at.w, d: at.d, kind: 'buy', icon: padIcon(d), text: padLabel(d), sub: padSub(d), price: priceOf(d) });
  pad.def = d; pad.place = at;
  buyPads.set(d.id, pad);
  redrawPad(pad);
  return pad;
}
// text, price, progress and locked state from the current level
function redrawPad(pad) {
  const d = pad.def;
  Object.assign(pad, { text: padLabel(d), sub: padSub(d), price: priceOf(d), locked: isLocked(d), icon: padIcon(d) });
  pad.progress = Math.min(1, (state.paid[d.id] || 0) / pad.price);
  pad.draw();
}
function refreshPads(animate) {
  for (const d of DEFS) {
    const vis = isVisible(d) && !(d.pen && penMove >= 0); // not while its pen is moving
    let pad = buyPads.get(d.id);
    if (pad && (!vis || pad.place !== padPlace(d))) { pad.dispose(); buyPads.delete(d.id); pad = null; }
    if (vis && !pad) {
      pad = makeBuyPad(d);
      if (animate) popIn(pad.group, 0.5, 0.25);
    }
  }
}
function applyStats() {
  player.stack.cap = BAG_CAPS[levelOf('bag')];
  player.speed = SPEEDS[levelOf('shoes')];
  growTime = PRODUCERS.rice().growTime;
  if (tray) tray.cap = Math.max(TRAY_CAPS[Math.min(levelOf('more_hen'), TRAY_CAPS.length - 1)], tierOf('egg').crate);
  if (crate) crate.cap = Math.max(CRATE_CAPS[Math.min(levelOf('more_cow'), CRATE_CAPS.length - 1)], tierOf('milk').crate);
  for (const [type, caps] of [['egg2', TRAY_CAPS], ['milk2', CRATE_CAPS]]) if (barns[type]) barns[type].stack.cap = Math.max(caps[Math.min(levelOf(BARNS[type].addId), caps.length - 1)], tierOf(type).crate);
  for (const w of workers) w.stack.cap = w.bag;
}
function applyUnlock(id, animate) {
  switch (id) {
    case 'farm':
      if (animate) startFarmAnim(farmLevel());
      else { const f = FARM_LEVELS[farmLevel() - 1]; setFence(f.x0, f.x1, f.z1); showLand(farmLevel(), false); }
      break;
    case 'field2': syncField(animate); if (animate) showDeco(farmShown, true).catch((e) => console.warn('decoration not shown', e)); break; // the gardens on the new plots go
    case 'coop': buildBarn('egg', animate); stalls.egg = new Stall('egg', animate); break;
    case 'cow': buildBarn('milk', animate); stalls.milk = new Stall('milk', animate); break;
    case 'coop2': buildBarn('egg2', animate); break;
    case 'cow2': buildBarn('milk2', animate); break;
    case 'coop_lv': case 'barn_lv': case 'coop2_lv': case 'barn2_lv': {
      const b = barns[DEF_BY_ID[id].tier];
      if (b) b.setTier(tierIndex(b.type), animate);
      break;
    }
    case 'kasir': lanes[0]?.setCashier(animate); break;
    case 'lanes': while (lanes.length < laneCount()) lanes.push(new Lane(lanes.length, animate)); break;
    case 'up_rice': case 'up_egg': case 'up_milk': case 'up_keju': case 'up_kue': {
      const st = stalls[id.slice(3)];
      if (st) { st.setLevel(1 + levelOf(id), animate); if (animate) burst(new V3(st.x, st.rack ? 2.6 : 1.2, st.z)); }
      break;
    }
    case 'more_hen': case 'more_cow': case 'more_hen2': case 'more_cow2': barns[DEF_BY_ID[id].capBy]?.sync(animate); break;
    // the mill: the first processed product, so the Toko Olahan opens; Meja Padi becomes Rak Beras (the same upgrade)
    case 'mill': buildMill(animate); openRack('beras', animate); DEF_BY_ID.up_rice.name = 'Rak Beras'; if (animate) showLand(farmShown, true); break; // the plaza instead of its garden
    case 'mill_lv': mill?.setTier(millTier(), animate); break;
    case 'mill_spd': if (animate) mill?.swell(); break;
    // the cheese factory and its rack in the shop (milk is still sold on Meja Susu)
    case 'creamery': buildCreamery(animate); openRack('keju', animate); break;
    case 'creamery_lv': creamery?.setTier(creameryTier(), animate); break;
    case 'creamery_spd': if (animate) creamery?.swell(); break;
    // the bakery and its rack in the shop (eggs are still sold on Meja Telur)
    case 'bakery': buildBakery(animate); openRack('kue', animate); break;
    case 'bakery_lv': bakery?.setTier(bakeryTier(), animate); break;
    case 'bakery_spd': if (animate) bakery?.swell(); break;
    case 'truck': truck = new OrderTruck(animate); break;
    default: { const m = /^(?:worker|crew|wup)_(\w+)$/.exec(id); if (m) syncWorkers(m[1], animate); }
  }
  applyStats();
}
const PRODUCT_NAMES = { rice: 'padi', beras: 'beras', egg: 'telur', milk: 'susu', keju: 'keju', kue: 'kue' };
const PRODUCT_SPOTS = { rice: () => fieldCenter.clone().setY(0.5), beras: () => mill.labelPos(-1.5).clone(), keju: () => creamery.labelPos(-1.5).clone(), kue: () => bakery.labelPos(-1.5).clone(), egg: () => barns.egg.labelPos(-1.5).clone(), milk: () => barns.milk.labelPos(-1.5).clone() };
// `n` levels at once (from the Papan Upgrade; the pads buy one)
function completeUnlock(d, n = 1) {
  const firstTime = levelOf(d.id) === 0;
  // Rak Keju opens at the level Meja Susu has then: half the milk moves to it, and at level 1 it would sell that half
  // for less than the milk shelf did (cheese ×3, a milk shelf at Lv 10 ×7)
  if (d.id === 'creamery' && firstTime) state.levels.up_keju = Math.max(levelOf('up_keju'), levelOf('up_milk'));
  if (d.id === 'bakery' && firstTime) state.levels.up_kue = Math.max(levelOf('up_kue'), levelOf('up_egg')); // Rak Kue: the same with Meja Telur
  state.levels[d.id] = levelOf(d.id) + n;
  if (hold?.fix.includes(d.id)) { holdT[hold.key] = 0; setHold(null); } // wait and see whether it helped
  state.paid[d.id] = 0;
  const pad = buyPads.get(d.id);
  if (pad && isVisible(d) && pad.place === padPlace(d)) {
    // unlimited upgrade: the pad stays and shows the next level
    popIn(pad.group, 0.35);
  } else if (pad) { pad.dispose(); buyPads.delete(d.id); }
  if (firstTime || d.prices || d.inf) applyUnlock(d.id, true);
  refreshPads(true);
  for (const p of buyPads.values()) redrawPad(p); // e.g. "Kandang penuh" after Tambah Ayam or a building upgrade
  const at = d.x === undefined ? { x: player.pos.x, z: player.pos.z } : padPlace(d), lv = shownLevel(d);
  if (d.inf && !firstTime) { sfx('level'); popup(`Lv ${lv}!`, new V3(at.x, 1, at.z)); }
  else { sfx('unlock'); burst(new V3(at.x, 0.5, at.z)); }
  if (d.farmUp) { /* toast when the new land shows (updateFarmAnim) */ }
  else if (d.tier) {
    const b = BARNS[d.tier], t = tierOf(d.tier);
    toast(`${t.name}! Muat ${t.cap} ${b.unit} ${b.icon}🎉`, 3.2);
  } else if (d.plantTier) {
    const c = PLANTS[d.plantTier], t = c.tiers[c.tierOf()];
    toast(`${t.name}! ${c.verb} ${oneDecimal(t.speed)}× lebih cepat ${ICONS[c.item]}🎉`, 3.2);
  } else if (d.capBy && isFull(d) && levelOf(d.id) < maxLevel(d)) {
    toast(`Kandang penuh! Upgrade kandang supaya muat lebih banyak ${BARNS[d.capBy].unit} 🏠`, 3.2);
  } else if (d.inf && milestoneCount(lv) > milestoneCount(lv - n)) {
    sfx('unlock');
    burst(PRODUCT_SPOTS[d.prod]());
    toast(BARNS[d.capBy]?.plant ? `${d.name} Lv ${lv}! Harga ${PRODUCT_NAMES[d.prod]} naik 🎉` : `${d.name} Lv ${lv}! ${FEED_OF[d.id] ? 'Harga' : 'Produksi'} ${PRODUCT_NAMES[d.prod]} ×${2 ** (milestoneCount(lv) - milestoneCount(lv - n))} 🎉`, 3);
  } else if (d.stall && lv <= STALL_LEVELS.length) {
    const t = stallTier(lv);
    toast(`${d.name} Lv ${lv}! ${t.name && !stalls[d.stall].rack ? t.name + ' · ' : ''}Muat ${t.cap}, pembeli makin ramai ⭐`, 3);
  } else if (d.max && levelOf(d.id) >= d.max) {
    toast('Sawah sudah paling luas! Pupuk tetap mempercepat panen 🌾🎉', 3.2);
  } else if ((firstTime || !d.inf) && d.toast) toast(typeof d.toast === 'function' ? d.toast() : d.toast);
  if (!d.inf && DEFS.every((x) => x.inf || levelOf(x.id) >= maxLevel(x))) setTimeout(() => toast('Semua sudah terbuka! Terus tingkatkan produksimu! 🎉', 4), 2500);
  save();
}

let hold = null; // what holds the farm up now (see Yang menghambat)
// ================= Papan Upgrade =================
// One board north of the field with every upgrade in a list (owner, 26 Dec 2026; it replaced the 13 pads of the old plaza,
// `board` in DEFS). Standing on its pad opens the list; the pads next to the buildings (hidden now, see GROUND_PADS)
// change the same levels. Each row shows the income before → after and how soon the price is earned back. The board itself is made here
// until the `upgrade_board` model (task 18) comes. New buildings are bought on their own land, not here.
const upg = { open: false, armed: true, mult: 1, tab: 'all', rows: new Map(), order: [], sortT: 0, drawT: 0, seen: new Set(), pad: null, el: $('upgrades'), list: $('upgradeList') };
const listed = (d) => !BUILDINGS.has(d.id) && levelOf(d.id) < maxLevel(d) && d.req.every((r) => levelOf(r) > 0) && (!d.farm || farmLevel() >= d.farm);
const WORKER_GROUP = { field: 'rice', mill: 'rice', coop: 'egg', cow: 'milk', creamery: 'keju', bakery: 'kue' };
const TIER_GROUP = { egg: 'egg', milk: 'milk', mill: 'rice', creamery: 'keju', bakery: 'kue' };
function upgradeGroup(d) {
  if (d.group) return d.group;
  if (d.prod) return d.prod === 'beras' ? 'rice' : d.prod;
  if (d.tier || d.plantTier) return TIER_GROUP[d.tier || d.plantTier];
  return WORKER_GROUP[d.worker || d.id.split('_')[1]] || 'other';
}
const TABS = [['all', null], ['rice', () => (milled() ? 'rice_sack' : 'rice')], ['egg', () => 'egg'], ['milk', () => 'milk'], ['keju', () => 'cheese'], ['kue', () => 'cake'], ['other', () => 'bag']];
const WHO = { field: 'Sawah', coop: 'Kandang', cow: 'Sapi' };
const upgradeName = (d) => (d.worker && WHO[d.worker] ? `${d.name} ${WHO[d.worker]}` : d.name);
// what n levels of an upgrade cost and bring: n = as many as asked for (Maks: as many as the money pays for, at least one),
// stopped by the last level or by something that has to come first (`isLocked`)
function offerOf(d, mult) {
  const L0 = levelOf(d.id), had = d.id in state.levels, before = totalProduction();
  const most = d.farmUp ? 1 : mult === 'max' ? 1000 : mult; // Perluas Farm one at a time: each has its own scene
  let n = 0, cost = 0;
  while (n < most && levelOf(d.id) < maxLevel(d) && !isLocked(d)) {
    const p = priceOf(d) - (n ? 0 : state.paid[d.id] || 0);
    if (mult === 'max' && n && cost + p > state.money) break;
    cost += p; n++;
    state.levels[d.id] = L0 + n;
  }
  const gain = n ? totalProduction() - before : 0;
  if (had) state.levels[d.id] = L0; else delete state.levels[d.id];
  return { n, cost: Math.max(0, cost), before, gain: gain > before * 1e-12 ? gain : 0, L0, L1: L0 + n };
}
const FEED_OF = { hen_feed: 'egg', cow_feed: 'milk' }; // feed raises the price, the animals the number (PHYS_OUT)
const QUALITY_OF = { mill_spd: ['beras', () => 0.25], creamery_spd: ['keju', () => CREAMERY_STEP.spd], bakery_spd: ['kue', () => BAKERY_STEP.spd] }; // these too (owner, 29 Dec 2026: they were called Kecepatan)
function effectOf(d, o) {
  const { L0, L1 } = o;
  if (d.worker) return workerChange(d.worker, L0, L1);
  if (d.info) return [d.info(L0), d.info(L1)];
  if (d.farmUp) return ['', FARM_LEVELS[L1].note + (FARM_LEVELS[L1].far ? ', kandang lebih jauh' : '')];
  if (d.id === 'shoes') return [`${oneDecimal(SPEEDS[L0] / SPEEDS[0])}× cepat`, `${oneDecimal(SPEEDS[L1] / SPEEDS[0])}× cepat`];
  if (d.lane) return [`${1 + L0} kasir`, `${1 + L1} kasir`];
  if (d.to) return ['', d.to];
  if (d.crew) return [`${1 + L0} pegawai`, `${1 + L1} pegawai`];
  if (d.tier) { const b = BARNS[d.tier]; return [`muat ${b.tiers[L0].cap}`, `muat ${b.tiers[L1].cap} ${b.unit}`]; }
  if (d.plantTier) { const t = PLANT_TIERS[d.plantTier]; return [`${t[L0].phys * 60} per menit`, `${t[L1].phys * 60} per menit · ${t[L1].name}`]; }
  if (d.capBy) { const b = BARNS[d.capBy], at = (L) => Math.round(60 * physOut(d.capBy, Math.min(b.start + L, tierOf(d.capBy).cap))); return [`${at(L0)}`, `${at(L1)} ${b.item} per menit`]; }
  if (FEED_OF[d.id]) { const at = (L) => (1 + 0.25 * L) * 2 ** milestoneCount(L); return ['', `harga ${PRODUCT_NAMES[FEED_OF[d.id]]} +${Math.round(100 * (at(L1) / at(L0) - 1))}%`]; }
  if (QUALITY_OF[d.id]) { const [k, step] = QUALITY_OF[d.id], at = (L) => (1 + step() * L) * 2 ** milestoneCount(L); return ['', `harga ${k} +${Math.round(100 * (at(L1) / at(L0) - 1))}%`]; }
  if (d.id === 'kasir') return ['', 'Kasir 1 dilayani pegawai'];
  if (d.id === 'worker_truck') return ['', 'Membantu mengisi truk'];
  if (d.id.startsWith('worker_')) return ['', 'Barang diantar otomatis'];
  return null;
}
const lasts = (s) => (s < 1 ? '1 dtk' : s < 60 ? `${Math.round(s)} dtk` : s < 3600 ? `${Math.round(s / 60)} mnt` : s < 86400 ? `${oneDecimal(s / 3600)} jam` : `${fmt(s / 86400)} hari`);
const iconImg = (n) => `<img src="${ICON_IMG[n]?.src || ''}" alt="">`;
function setHtml(el, html) { if (el._h !== html) { el._h = html; el.innerHTML = html; } }
function upgradeRow(d) {
  let r = upg.rows.get(d.id);
  if (r) return r;
  const el = document.createElement('div'); el.className = 'up';
  el.innerHTML = `${iconImg(padIcon(d))}<div class="tx"><div class="tag"></div><div class="nm"></div><div class="ef"></div><div class="pb"></div></div><button type="button"></button>`;
  const [tx, btn] = [el.children[1], el.children[2]];
  r = { d, el, tag: tx.children[0], name: tx.children[1], ef: tx.children[2], pb: tx.children[3], btn };
  btn.addEventListener('click', () => buyUpgrade(d));
  upg.rows.set(d.id, r);
  return r;
}
// draw the list; `sort`: put the best first again (not while someone is tapping, so no button moves under the finger)
function drawUpgrades(sort) {
  const defs = DEFS.filter((d) => listed(d) && (upg.tab === 'all' || upgradeGroup(d) === upg.tab));
  const offers = new Map(DEFS.filter(listed).map((d) => [d.id, offerOf(d, upg.mult)]));
  const back = (o) => (o.gain > 0 ? o.cost / o.gain : Infinity);
  // the quickest to pay back, of everything (also of the tabs not shown); one the money is enough for if there is any
  let best = null;
  for (const can of [true, false]) for (const [id, o] of offers) if (!best || (!best.can === !can && back(o) < back(best.o))) if (o.gain > 0 && (o.cost <= state.money) === can) best = { id, o, can };
  const fixes = new Set(hold?.fix || []);
  if (sort) {
    const rank = (d) => { const o = offers.get(d.id); return !o.n ? 1e300 : fixes.has(d.id) ? -1 : d.id === best?.id ? -2 : o.gain > 0 ? back(o) : o.cost / Math.max(1, o.before) + 60; };
    upg.order = defs.map((d) => [d.id, rank(d)]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
  }
  const ids = defs.map((d) => d.id), order = [...upg.order.filter((id) => ids.includes(id)), ...ids.filter((id) => !upg.order.includes(id))];
  const els = order.map((id) => upgradeRow(DEF_BY_ID[id]).el);
  if (els.length !== upg.list.children.length || els.some((e, i) => upg.list.children[i] !== e)) upg.list.replaceChildren(...els);
  for (const id of order) {
    const d = DEF_BY_ID[id], r = upg.rows.get(id), o = offers.get(id), off = d.off || (d.info || d.tier || d.plantTier || d.farmUp || (d.crew && !d.to) || d.lane ? 1 : 0);
    setHtml(r.tag, (id === best?.id ? '<span class="best">paling cepat balik modal</span>' : '') + (fixes.has(id) ? `<span class="fix">${hold.tag}</span>` : ''));
    if (d.worker) { const src = ICON_IMG[padIcon(d)]?.src; if (src && r.el.children[0].src !== src) r.el.children[0].src = src; }
    setHtml(r.name, `${upgradeName(d)} <small>${o.L0 + off ? `Lv ${o.L0 + off}` : 'Baru'}${o.n && o.L0 + off ? ` → ${o.L1 + off}` : ''}</small>`);
    const e = o.n ? effectOf(d, o) : null, parts = [];
    if (!o.n) parts.push(padSub(d));
    if (e) parts.push(e[0] ? `${e[0]} → <b>${e[1]}</b>` : `<b>${e[1]}</b>`);
    if (o.gain > 0) {
      const a = fmt(o.before), z = fmt(o.before + o.gain); // too small to see in the total: only what it adds
      parts.push(a === z ? `<b>naik +${fmt(o.gain)}</b>/dtk` : `+${a} → <b>+${z}</b>/dtk`);
    }
    setHtml(r.ef, parts.join('<br>'));
    setHtml(r.pb, o.gain > 0 ? `balik modal ${lasts(o.cost / o.gain)}` : '');
    const ok = o.n > 0 && state.money >= o.cost;
    r.btn.disabled = !ok; r.offer = o;
    setHtml(r.btn, o.n ? `${fmt(Math.ceil(o.cost))}${upg.mult !== 1 ? `<small>${o.n} level</small>` : ''}` : iconImg('lock'));
  }
  for (const b of $('upgradeMult').children) b.classList.toggle('on', b.dataset.m === String(upg.mult));
  const tabs = TABS.filter(([k]) => k === 'all' || DEFS.some((d) => listed(d) && upgradeGroup(d) === k));
  setHtml($('upgradeTabs'), tabs.map(([k, ic]) => `<button type="button" data-t="${k}" class="${k === upg.tab ? 'on' : ''}">${ic ? iconImg(ic()) : 'Semua'}</button>`).join(''));
  for (const d of DEFS) if (listed(d)) upg.seen.add(d.id + levelOf(d.id));
}
// Farm Lv8 and Lv9 move the pens far away, which makes the workers' ways longer: say so first (owner, 26 Dec 2026)
function askFarm(d, o) {
  const lv = o.L1 + 1, slow = [['cow', 'Sapi'], ['creamery', 'Keju']].filter(([k]) => workerCrew(k) && formOf(workerLevel(k)) < 3).map(([, n]) => n);
  $('farmAskTitle').textContent = `Perluas ke Farm Lv ${lv}?`;
  $('farmAskList').innerHTML = [
    ['farm', `<b>${FARM_LEVELS[lv - 1].note}</b>`],
    ['cow', `<b>Kandang sapi ${farmStage >= BIG.from ? 'lebih jauh lagi' : 'pindah jauh'}</b> dari meja jual`],
    ...(farmStage < BIG.from ? [['creamery', '<b>Pabrik lebih besar</b>']] : creamery ? [['creamery', '<b>Pabrik Keju lebih besar</b>']] : []),
    ['worker_drone', slow.length ? `Pegawai ${slow.join(', ').replace(/, ([^,]*)$/, ' dan $1')} yang belum jadi robot atau drone akan <b>mengantar lebih sedikit</b>` : 'Robot dan drone tetap mengantar'],
  ].map(([ic, t]) => `<li class="${ic === 'worker_drone' && slow.length ? 'warn' : ''}">${iconImg(ic)}<span>${t}</span></li>`).join('');
  $('farmAskYes').textContent = `Perluas · ${fmt(Math.ceil(o.cost))}`;
  $('farmAsk').classList.remove('hidden');
  sfx('pop');
}
$('farmAskYes').addEventListener('click', () => { $('farmAsk').classList.add('hidden'); buyUpgrade(DEF_BY_ID.farm, true); });
$('farmAskNo').addEventListener('click', () => { $('farmAsk').classList.add('hidden'); sfx('pop'); });
function buyUpgrade(d, sure = false) {
  if (!listed(d) || farmAnim) return;
  // counted again, the level may have changed since the row was drawn; Maks: never more levels than the button said
  const shown = upg.rows.get(d.id)?.offer, o = offerOf(d, upg.mult === 'max' && shown?.n ? shown.n : upg.mult);
  if (!o.n || state.money < o.cost) { drawUpgrades(false); return; }
  if (d.farmUp && !sure && FARM_LEVELS[o.L1].far) { askFarm(d, o); return; }
  state.money -= o.cost;
  completeUnlock(d, o.n);
  sfx('cash');
  upg.sortT = 2.5;
  const el = upg.rows.get(d.id).el; el.classList.remove('bought'); void el.offsetWidth; el.classList.add('bought');
  if (d.farmUp) closeUpgrades(); // show the new land
  else drawUpgrades(false);
}
function openUpgrades() {
  if (upg.open || farmAnim) return;
  upg.open = true; upg.sortT = 0; upg.drawT = 0.4;
  upg.el.classList.remove('hidden'); document.body.classList.add('shopping');
  upg.list.scrollTop = 0;
  drawUpgrades(true);
  sfx('pop');
}
function closeUpgrades() {
  if (!upg.open) return;
  upg.open = false; upg.el.classList.add('hidden'); document.body.classList.remove('shopping');
}
$('upgradeClose').addEventListener('click', closeUpgrades);
$('upgradeMult').addEventListener('click', (e) => { const m = e.target.closest('button')?.dataset.m; if (!m) return; upg.mult = m === 'max' ? m : +m; upg.list.scrollTop = 0; drawUpgrades(true); });
$('upgradeTabs').addEventListener('click', (e) => { const t = e.target.closest('button')?.dataset.t; if (!t) return; upg.tab = t; upg.list.scrollTop = 0; drawUpgrades(true); });
upg.list.addEventListener('pointerdown', () => { upg.sortT = Math.max(upg.sortT, 2.5); });
function updateUpgrades(dt) {
  const on = upg.pad.contains(player.pos);
  upg.pad.setActive(on);
  upg.pad.setTimer(on && !upg.open && upg.armed ? clamp(stillT / PICK_STILL, 0, 1) : null);
  if (!on) { upg.armed = true; closeUpgrades(); } // walked away
  else if (upg.armed && stillT >= PICK_STILL && !farmAnim) { upg.armed = false; openUpgrades(); }
  if (!upg.open) return;
  upg.sortT -= dt; upg.drawT -= dt;
  if (upg.drawT <= 0) { upg.drawT = 0.4; drawUpgrades(upg.sortT <= 0 && upg.list.scrollTop < 8); }
}
// something new on the board that the money is enough for and that was not there when it was last open: for the arrow
const newOnBoard = () => DEFS.some((d) => boardOnly(d) && listed(d) && !(d.inf && levelOf(d.id) > 0) && !isLocked(d) && !upg.seen.has(d.id + levelOf(d.id)) && state.money >= priceOf(d) - (state.paid[d.id] || 0));
function buildUpgradeBoard() {
  const g = asset('upgrade_board'); g.position.set(UPGRADE_BOARD.x, 0, UPGRADE_BOARD.z); scene.add(g);
  const FW = 2.9, FH = 1.5; // SignArea in the model's units (Ukuran.json); it keeps its place and tilt, the game draws on it
  const { c, g: x, W, H } = boardCanvas(FW / FH, '#0f4a38', '#FFF0CA');
  fitFont(x, 'PAPAN UPGRADE', H * 0.2, W * 0.86); outlined(x, 'PAPAN UPGRADE', W / 2, H * 0.19, '#FFF9E7', '#0a2f24', H * 0.01);
  ['farm', 'fertilizer', 'bag', 'stall', 'shoes', 'cashier'].forEach((n, i) => drawIcon(x, n, W * (0.22 + 0.28 * (i % 3)), H * (0.45 + 0.3 * Math.floor(i / 3)), H * 0.29));
  const face = g.getObjectByName('SignArea');
  face.geometry = new THREE.PlaneGeometry(FW, FH); face.material = boardMat(boardTexture(c)); face.castShadow = false;
  colliders.push({ x0: UPGRADE_BOARD.x - 1.52, x1: UPGRADE_BOARD.x + 1.52, z0: UPGRADE_BOARD.z - 0.31, z1: UPGRADE_BOARD.z + 0.31 });
  upg.pad = new Pad({ ...UPGRADE_BOARD.pad, icon: 'upgrade', text: 'UPGRADE' });
}

// ================= Yang menghambat =================
// One line at the bottom of the screen that says what holds the farm up now and which upgrade helps (owner, 26 Dec 2026).
// Every second each check looks at the farm; one that stays true for HOLD.on s counts, the one with the most money behind
// it is shown until it is solved. The same upgrade gets a tag on the Papan Upgrade. Fixes that cost more than `dear` s of
// income are not mentioned, the ✕ hides a message for `snooze` s.
const HOLD = { on: 20, max: 24, off: 10, dear: 900, snooze: 300 };
const holdT = {}, holdSnooze = {};
const FLOW = [ // product, its worker, its shelf's upgrade, where it piles up
  { type: 'egg', kind: 'coop', stall: 'egg', src: () => tray, at: 'peti' },
  { type: 'milk', kind: 'cow', stall: 'milk', src: () => crate, at: 'peti' },
  { type: 'beras', kind: 'mill', stall: 'rice', src: () => mill?.stack, at: 'palet' },
  { type: 'keju', kind: 'creamery', stall: 'keju', src: () => creamery?.stack, at: 'palet' },
  { type: 'kue', kind: 'bakery', stall: 'kue', src: () => bakery?.stack, at: 'palet' },
];
const cap1 = (t) => t[0].toUpperCase() + t.slice(1);
// the cheapest of these upgrades that can be bought now; when they all wait for a bigger farm, Perluas Farm
function cheapestFix(ids) {
  const defs = ids.map((id) => DEF_BY_ID[id]).filter(listed), free = defs.filter((d) => !isLocked(d));
  if (!free.length && defs.some((d) => farmNeed(d)) && listed(DEF_BY_ID.farm)) free.push(DEF_BY_ID.farm);
  return free.sort((a, b) => priceOf(a) - priceOf(b))[0] || null;
}
function holdChecks() {
  const out = [], queues = lanes.length > 0 && lanes.every((l) => l.queue.length >= 4);
  const carry = (kind) => (levelOf('worker_' + kind) ? ['wup_' + kind, ...(kind === 'field' || kind === 'coop' || kind === 'cow' ? ['crew_' + kind] : [])] : ['worker_' + kind]);
  const full = (st, k = 0.95) => st.count + st.incoming >= st.cap * k;
  if (queues) out.push({ key: 'queue', icon: 'checkout', text: 'Antrean kasir panjang', tag: 'mengatasi antrean kasir', ids: levelOf('kasir') ? ['kasir_spd', 'lanes'] : ['kasir'], w: totalProduction() });
  for (const f of FLOW) {
    const src = f.src(), st = stalls[f.stall], name = PRODUCT_NAMES[f.type], icon = itemIcon(f.type), w = productionOf(f.type === 'beras' ? 'rice' : f.type);
    if (!src || !st || !full(src, 0.9)) continue;
    if (!full(st.table)) out.push({ key: 'pile_' + f.type, icon, text: `${cap1(name)} menumpuk di ${f.at}`, tag: `mengatasi ${name} menumpuk`, ids: carry(f.kind), w });
    else if (!queues) out.push({ key: 'shelf_' + f.type, icon, text: `${st.rack ? 'Rak' : 'Meja'} ${name} penuh, pembeli kurang`, tag: `menambah pembeli ${name}`, ids: ['up_' + f.stall], w });
  }
  for (const m of plantList()) if (full(m.hopper) && !full(m.stack, 0.9)) {
    out.push({ key: 'plant_' + m.kind, icon: m.kind, text: `${m.cfg.title} kewalahan`, tag: `${m.cfg.busy} lebih banyak`, ids: [m.kind + '_lv'], w: productionOf(m.cfg.rate) });
  }
  const ripe = plots.filter((p) => p.ripe).length;
  if (levelOf('worker_field') && plots.length && ripe >= plots.length * 0.7) {
    if (mill ? !full(mill.hopper) : !full(stalls.rice.table)) out.push({ key: 'field', icon: 'rice', text: 'Padi matang tidak terpanen', tag: 'memanen lebih cepat', ids: carry('field'), w: productionOf('rice') });
    else if (!mill && !queues) out.push({ key: 'shelf_rice', icon: 'rice', text: 'Meja padi penuh, pembeli kurang', tag: 'menambah pembeli padi', ids: ['up_rice'], w: productionOf('rice') });
  }
  for (const [type, m, kind] of [['egg2', bakery, 'coop'], ['milk2', creamery, 'cow']]) {
    if (!barns[type] || !m || !full(barns[type].stack, 0.9) || full(m.hopper)) continue;
    const name = PRODUCT_NAMES[BARNS[type].product];
    out.push({ key: 'pile_' + type, icon: BARNS[type].product, text: `${cap1(name)} menumpuk di kandang pabrik`, tag: `mengantar ${name} ke pabrik`, ids: levelOf('crew_' + kind) ? ['wup_' + kind] : ['worker_' + kind, 'crew_' + kind], w: productionOf(m.cfg.rate) });
  }
  for (const [type, b] of Object.entries(BARNS)) {
    const d = DEF_BY_ID[b.addId], unit = b.unit + (b.plant ? ' pabrik' : '');
    if (listed(d) && isFull(d)) out.push({ key: 'room_' + type, icon: b.kind, text: `Kandang ${unit} penuh`, tag: `menambah tempat ${unit}`, ids: [b.tierId], w: productionOf(b.plant || type) * 0.2, dear: 180 });
  }
  return out;
}
function setHold(h) {
  if (hold?.key === h?.key && hold?.fix[0] === h?.fix[0]) return;
  hold = h;
  const el = $('holdUp');
  el.classList.toggle('hidden', !h);
  if (!h) return;
  const d = DEF_BY_ID[h.fix[0]], name = upgradeName(d);
  const act = /^(worker_|kasir$)/.test(d.id) ? `Rekrut <b>${name}</b>` : /^(Tambah|Perluas)/.test(name) ? `<b>${name}</b>` : `Naikkan <b>${name}</b>`;
  $('holdText').innerHTML = `${iconImg(h.icon)}<div><div class="why">${h.text}</div><div>${act} di Papan Upgrade</div></div>`;
}
let holdClock = 0;
function updateHold(dt) {
  if ((holdClock -= dt) > 0 || farmAnim) return;
  holdClock = 1;
  const now = new Map(), money = state.money + totalProduction() * HOLD.dear;
  for (const c of holdChecks()) {
    const d = cheapestFix(c.ids);
    if (d && priceOf(d) - (state.paid[d.id] || 0) <= (c.dear ? state.money + totalProduction() * c.dear : money)) now.set(c.key, { ...c, fix: [d.id] });
  }
  for (const k of new Set([...Object.keys(holdT), ...now.keys()])) {
    holdT[k] = now.has(k) ? Math.min(HOLD.max, (holdT[k] || 0) + 1) : Math.max(0, (holdT[k] || 0) - 2);
    if (holdSnooze[k] > 0) holdSnooze[k]--;
  }
  let best = null;
  for (const c of now.values()) if (holdT[c.key] >= HOLD.on && !(holdSnooze[c.key] > 0) && (!best || c.w > best.w)) best = c;
  // the one shown stays while it lasts, unless something much bigger holds the farm up
  if (hold && holdT[hold.key] > HOLD.off && !(holdSnooze[hold.key] > 0) && !(best && best.w > hold.w * 1.5)) {
    if (now.has(hold.key)) setHold(now.get(hold.key));
    return;
  }
  setHold(best);
}
$('holdClose').addEventListener('click', () => { if (hold) { holdSnooze[hold.key] = HOLD.snooze; setHold(null); } });

// confetti burst
const confetti = [];
function burst(pos) {
  const colors = [0xffd84a, 0xff6b6b, 0x6bd1ff, 0x8ce26b, 0xffffff];
  for (let i = 0; i < 26; i++) {
    const m = boxM(0.12, 0.12, 0.04, colors[i % colors.length], false);
    m.position.copy(pos);
    scene.add(m);
    confetti.push({ m, v: new V3(rand(-3, 3), rand(4, 8), rand(-3, 3)), t: 0, spin: new V3(rand(-8, 8), rand(-8, 8), 0) });
  }
}
function updateConfetti(dt) {
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.t += dt; c.v.y -= 14 * dt;
    c.m.position.addScaledVector(c.v, dt);
    c.m.rotation.x += c.spin.x * dt; c.m.rotation.y += c.spin.y * dt;
    if (c.t > 1.4 || c.m.position.y < 0) { scene.remove(c.m); confetti.splice(i, 1); }
  }
}

// ================= Guide arrow =================
const arrowMat = new THREE.MeshBasicMaterial({ color: 0x2fd6ff });
const guide3d = new THREE.Group();
{
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.6, 16), arrowMat); cone.rotation.x = Math.PI; cone.position.y = 0.3; guide3d.add(cone);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 12), arrowMat); shaft.position.y = 0.85; guide3d.add(shaft);
}
scene.add(guide3d); guide3d.userData.noAo = true;
const groundArrow = new THREE.Group();
{
  const s = new THREE.Shape();
  s.moveTo(0, 0.55); s.lineTo(0.45, 0); s.lineTo(0.18, 0); s.lineTo(0.18, -0.45); s.lineTo(-0.18, -0.45); s.lineTo(-0.18, 0); s.lineTo(-0.45, 0); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x2fd6ff, transparent: true, opacity: 0.9, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; groundArrow.add(m);
}
scene.add(groundArrow);
function guideTarget() {
  const pp = player.pos;
  // affordable pad?
  let best = null, bd = 1e9;
  for (const pad of buyPads.values()) {
    if (pad.locked || (pad.def.inf && levelOf(pad.def.id) > 0)) continue; // only point at new things
    const remain = priceOf(pad.def) - (state.paid[pad.def.id] || 0);
    if (state.money >= remain || (state.money > 0 && state.money >= remain * 0.6 && pendingMoney + state.money >= remain)) {
      const d = Math.hypot(pad.x - pp.x, pad.z - pp.z);
      if (d < bd) { bd = d; best = pad; }
    }
  }
  if (best) return { pos: new V3(best.x, 0, best.z), pad: best };
  if (festival.guide) return { pos: new V3(festival.guide.x, 0, festival.guide.z), pad: festival.guide };
  if (newOnBoard()) {
    if (!state.seenBoard) { state.seenBoard = true; toast('Uangmu cukup! Buka Papan Upgrade untuk membeli ⬆️', 3.2); }
    return { pos: new V3(upg.pad.x, 0, upg.pad.z), pad: upg.pad };
  }
  const st = player.stack;
  const nearest = (pads) => {
    let b = null, d0 = 1e9;
    for (const pad of pads) { const d = Math.hypot(pad.x - pp.x, pad.z - pp.z); if (d < d0) { d0 = d; b = pad; } }
    return b && { pos: new V3(b.x, 0, b.z), pad: b };
  };
  if (st.count > 0 && (st.space <= 0 || !plots.some((p) => p.ripe))) {
    if (truck?.wants(st)) return { pos: new V3(truck.pad.x, 0, truck.pad.z), pad: truck.pad }; // the order first: it pays more
    const g = nearest([...stallList().filter((s) => st.has(s.item) && s.table.space > 0).map((s) => s.sellPad),
      ...plantList().filter((m) => st.has(m.cfg.input) && m.hopper.space > 0).map((m) => m.dropPad)]);
    if (g) return g;
  }
  // nobody at the checkout yet: serve the buyer waiting there
  const l0 = lanes[0];
  if (l0?.servePad && l0.queue.length && l0.queue[0].pos.distanceTo(l0.slot(0)) < 0.3) return { pos: new V3(l0.servePad.x, 0, l0.servePad.z), pad: l0.servePad };
  if (st.count > 0 && levelOf('worker_field') === 0) {
    // keep harvesting until full
    let p = null; bd = 1e9;
    for (const q of plots) if (q.ripe && !q.reserved) { const d = Math.hypot(q.x - pp.x, q.z - pp.z); if (d < bd) { bd = d; p = q; } }
    if (p && bd > 1.2) return { pos: new V3(p.x, 0, p.z) };
    return null;
  }
  if (st.count === 0) {
    if (tray && tray.count >= 6 && levelOf('worker_coop') === 0) return { pos: new V3(trayPad.x, 0, trayPad.z), pad: trayPad };
    if (crate && crate.count >= 4 && levelOf('worker_cow') === 0) return { pos: new V3(cratePad.x, 0, cratePad.z), pad: cratePad };
    for (const [type, kind] of [['milk2', 'cow'], ['egg2', 'coop']]) { const b = barns[type]; if (b && b.stack.count >= 6 && levelOf('crew_' + kind) === 0) return { pos: new V3(b.pad.x, 0, b.pad.z), pad: b.pad }; }
    for (const m of plantList()) if (m.stack.count >= 4 && levelOf('worker_' + m.kind) === 0) return { pos: new V3(m.takePad.x, 0, m.takePad.z), pad: m.takePad };
    if (levelOf('worker_field') === 0) {
      let p = null; bd = 1e9;
      for (const q of plots) if (q.ripe) { const d = Math.hypot(q.x - pp.x, q.z - pp.z); if (d < bd) { bd = d; p = q; } }
      if (p) return { pos: new V3(p.x, 0, p.z) };
    }
  }
  return null;
}
function updateGuide(dt) {
  const g = festival.busy ? null : guideTarget();
  const now = performance.now() / 1000;
  if (!g || (g.pad && g.pad.contains(player.pos))) { guide3d.visible = false; groundArrow.visible = false; return; }
  guide3d.visible = true;
  guide3d.position.set(g.pos.x, 1.3 + Math.abs(Math.sin(now * 3.5)) * 0.5, g.pos.z);
  guide3d.rotation.y += dt * 2;
  const dx = g.pos.x - player.pos.x, dz = g.pos.z - player.pos.z;
  const d = Math.hypot(dx, dz);
  groundArrow.visible = d > 2.2;
  if (groundArrow.visible) {
    const nx = dx / d, nz = dz / d;
    const off = 1.2 + Math.sin(now * 6) * 0.12;
    groundArrow.position.set(player.pos.x + nx * off, 0.06, player.pos.z + nz * off);
    groundArrow.rotation.y = Math.atan2(-nx, -nz);
  }
}

// ================= Input =================
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; unlockAudio(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('pointerup', unlockAudio); // on a touch screen the browser allows sound only from the moment the finger lifts
const joyEl = $('joy'), knobEl = $('joyKnob');
const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
const JOY_R = 50;
addEventListener('pointerdown', (e) => {
  if (e.target.closest('#buttons, #menu, #gfx .sheet, #pick, #upgrades .sheet, #holdClose, #shopInfo, #farmAsk, #festival .sheet, #festEnd, #festSkip')) return;
  unlockAudio();
  Object.assign(joy, { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 });
  joyEl.style.display = 'block'; joyEl.style.left = e.clientX + 'px'; joyEl.style.top = e.clientY + 'px';
  knobEl.style.transform = 'translate(0px,0px)';
});
addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
  const d = Math.hypot(dx, dy);
  if (d > JOY_R) { dx *= JOY_R / d; dy *= JOY_R / d; }
  joy.dx = dx; joy.dy = dy;
  knobEl.style.transform = `translate(${dx}px,${dy}px)`;
});
const endJoy = (e) => { if (e.pointerId === joy.id) { joy.active = false; joy.dx = joy.dy = 0; joyEl.style.display = 'none'; } };
addEventListener('pointerup', endJoy);
addEventListener('pointercancel', endJoy);
function readInput() {
  let x = 0, z = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) z -= 1;
  if (keys.KeyS || keys.ArrowDown) z += 1;
  if (x || z) { const l = Math.hypot(x, z); return { x: x / l, z: z / l }; }
  if (joy.active) {
    const l = Math.hypot(joy.dx, joy.dy);
    if (l > 6) { const m = Math.min(1, l / JOY_R); return { x: (joy.dx / l) * m, z: (joy.dy / l) * m }; }
  }
  return { x: 0, z: 0 };
}

// ================= Player update =================
let payT = 0, payDelay = 0, pickT = 0, stillT = 0;
const PICK_STILL = 0.3; // seconds standing still on a pick-up pad before it gives
const PAY_STILL = 0.4; // ...and on an unlock pad before money goes in (walking over one costs nothing)
let hintShown = true;
if (Object.values(state.levels).some((n) => n > 0)) { hintShown = false; $('hint').classList.add('gone'); } // only for someone new, it lay over the pads
function swayStack(stack, target, dt) {
  stack.sway = (stack.sway || 0) + (target - (stack.sway || 0)) * Math.min(1, dt * 6);
  stack.bend();
}
function updatePlayer(dt) {
  if (festival.busy) return; // the festival moves the player
  const inp = farmAnim ? { x: 0, z: 0 } : readInput();
  const mag = Math.hypot(inp.x, inp.z);
  const p = player.pos;
  if (mag > 0) {
    p.x += inp.x * player.speed * dt;
    p.z += inp.z * player.speed * dt;
    pushOut(p);
    p.x = clamp(p.x, BOUNDS.x0, BOUNDS.x1);
    p.z = clamp(p.z, BOUNDS.z0, BOUNDS.z1);
    faceTowards(player.person.root, inp.x, inp.z, dt, 14);
    if (hintShown) { hintShown = false; $('hint').classList.add('gone'); }
  }
  player.person.root.position.copy(p);
  animatePerson(player.person, mag * player.speed, dt, player.stack.count + player.stack.incoming > 0);
  swayStack(player.stack, mag > 0 ? 0.35 : 0, dt);

  const st = player.stack;
  // harvest rice
  if (st.space > 0) {
    for (const pl of plots) {
      if (pl.ripe && Math.abs(pl.x - p.x) < 0.75 && Math.abs(pl.z - p.z) < 0.75) {
        if (pl.reserved) { pl.reserved.target = null; pl.reserved = null; }
        harvest(pl, st);
        if (st.space <= 0) break;
      }
    }
  }
  // pick up eggs / milk: only after standing still on the pad for a moment, not while just walking past
  pickT -= dt;
  stillT = mag > 0 ? 0 : stillT + dt;
  for (const [pad, src] of [...Object.values(barns).map((b) => [b.pad, b.stack]), [mill?.takePad, mill?.stack], [creamery?.takePad, creamery?.stack], [bakery?.takePad, bakery?.stack]]) {
    if (!pad) continue;
    const inside = pad.contains(p);
    pad.setActive(inside);
    pad.setTimer(inside ? clamp(stillT / PICK_STILL, 0, 1) : null); // the existing wait, shown as the ring
    if (inside && stillT >= PICK_STILL && pickT <= 0 && transfer(src, st, { dur: 0.25, arc: 0.9 }, batch(st.cap, 30))) { pickT = 0.07; sfx('pop'); }
  }
  // fill the shelves: each one only takes its own product
  for (const s of stallList()) {
    s.playerOn = s.sellPad.contains(p);
    s.sellPad.setActive(s.playerOn);
    s.sellT -= dt;
    if (s.playerOn && s.sellT <= 0 && transferType(st, s.table, s.item, { dur: 0.28, arc: 1.0 }, batch(st.cap, 30))) { s.sellT = 0.06; sfx('drop'); }
  }
  // padi into the mill, milk into the cheese factory, eggs into the bakery
  for (const m of plantList()) {
    const on = m.dropPad.contains(p);
    m.dropPad.setActive(on);
    if (on && m.dropT <= 0 && transferType(st, m.hopper, m.cfg.input, { dur: 0.4, arc: 1.6 }, batch(st.cap, 30))) { m.dropT = 0.06; sfx('drop'); }
  }
  // the order truck: only what is still missing
  if (truck) {
    const on = truck.pad.contains(p);
    truck.pad.setActive(on);
    if (on && truck.dropT <= 0 && truck.load(st, batch(st.cap, 30))) { truck.dropT = 0.06; sfx('drop'); }
  }
  // pay into unlock pads
  let onPad = null;
  for (const pad of buyPads.values()) if (pad.contains(p)) { onPad = pad; break; }
  if (onPad && !farmAnim) {
    payDelay += dt; payT -= dt;
    const d = onPad.def, price = priceOf(d);
    let paid = state.paid[d.id] || 0;
    if (!onPad.locked && payDelay > 0.25 && stillT >= PAY_STILL && payT <= 0 && state.money > 0 && paid < price) {
      payT = 0.035;
      const chunk = Math.min(state.money, price - paid, Math.max(1, Math.ceil(price / 45)));
      state.money -= chunk; paid += chunk; state.paid[d.id] = paid;
      onPad.progress = Math.min(1, paid / price); onPad.draw();
      const b = makeBill(0); b.position.copy(p).setY(1.2); scene.add(b);
      fly(b, () => new V3(onPad.x, 0.1, onPad.z), { dur: 0.22, arc: 0.7 });
      sfx('pay');
      if (paid >= price * (1 - 1e-9)) { completeUnlock(d); payDelay = -0.15; }
    }
  } else payDelay = 0;
}

// pulse affordable pads
function updatePads(dt) {
  const now = performance.now() / 1000;
  for (const pad of buyPads.values()) {
    if (tweens.some((t) => t.obj === pad.group)) continue;
    const remain = priceOf(pad.def) - (state.paid[pad.def.id] || 0);
    const s = !pad.locked && state.money >= remain ? 1 + Math.sin(now * 6) * 0.04 : 1;
    pad.group.scale.set(s, 1, s);
  }
}

// ================= Camera =================
const camTarget = new V3().copy(player.pos);
const camOffset = new V3(0, 14, 10.5);
const CAM_ZOOM = 1.08; // the distance at the start
// owner, 20 Dec 2026: the camera moves back as the farm, the coop, the barn and the stalls grow (up to 30% further
// with everything at its biggest); it glides there after each upgrade
function camGoal() {
  const tier = (type) => (levelOf('coop') && type === 'egg') || (levelOf('cow') && type === 'milk') ? tierIndex(type) / 4 : 0;
  const stall = Math.max(0, ...['rice', 'egg', 'milk', 'keju', 'kue'].map((t) => Math.min(8, levelOf('up_' + t) + 1) - 4)) / 4;
  return CAM_ZOOM * (1 + 0.16 * (farmLevel() - 1) / (FARM_LEVELS.length - 1) + 0.05 * tier('egg') + 0.05 * tier('milk') + 0.04 * stall);
}
let camZoom = 0; // set on the first frame, then follows camGoal()
let camK = 1;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  camK = camera.aspect < 0.7 ? 1.3 : camera.aspect < 1.1 ? 1.15 : 1.0;
}
addEventListener('resize', resize);
let shakeT = 0, shakeAmp = 0;
function shake(amp) { shakeAmp = Math.max(shakeAmp, amp); shakeT = 0.45; }
let shadowSize = 16;
const _look = new V3();
function updateCamera(dt) {
  camTarget.lerp(player.pos, 1 - Math.exp(-dt * 6));
  // during Perluas Farm the camera pulls back to show the new land
  const fk = farmCamK(), fa = farmAnim;
  _look.copy(camTarget);
  const goal = camGoal();
  camZoom = camZoom ? camZoom + (goal - camZoom) * (1 - Math.exp(-dt * 1.5)) : goal;
  let zoom = camZoom;
  if (fk > 0) { _look.x += (fa.x - _look.x) * fk; _look.z += (fa.z - _look.z) * fk; zoom += (fa.zoom - zoom) * fk; }
  camera.position.copy(_look).addScaledVector(camOffset, camK * zoom);
  if (shakeT > 0) {
    shakeT -= dt;
    const k = shakeAmp * Math.max(0, shakeT / 0.45);
    camera.position.x += rand(-k, k); camera.position.y += rand(-k, k) * 0.5;
    if (shakeT <= 0) shakeAmp = 0;
  }
  const fc = festival.camera(dt, camera); // the festival's own view
  if (fc) { camera.position.lerp(fc.eye, fc.k); _look.setY(0.6).lerp(fc.look, fc.k); }
  camera.lookAt(_look.x, fc ? _look.y : 0.6, _look.z);
  sun.position.set(_look.x + 7, 18, _look.z + 5);
  sun.target.position.set(_look.x, 0, _look.z);
  const ss = 16 * Math.max(1, zoom * 0.85);
  if (Math.abs(ss - shadowSize) > 0.01) {
    shadowSize = ss;
    Object.assign(sun.shadow.camera, { left: -ss, right: ss, top: ss, bottom: -ss, far: 60 + ss });
    sun.shadow.camera.updateProjectionMatrix();
  }
}

// ================= Save / load =================
function save() {
  if (resetting) return;
  for (const s of stallList()) state.tables[s.type] = s.table.count;
  state.stack = player.stack.items.map((o) => o.userData.type);
  state.tray = tray ? tray.count : 0;
  state.crate = crate ? crate.count : 0;
  state.tray2 = barns.egg2?.stack.count || 0; state.crate2 = barns.milk2?.stack.count || 0;
  state.hopper = mill ? mill.hopper.count + mill.hopper.incoming : 0;
  state.pallet = mill ? mill.stack.count + mill.stack.incoming : 0;
  state.vat = creamery ? creamery.hopper.count + creamery.hopper.incoming : 0;
  state.cheesePallet = creamery ? creamery.stack.count + creamery.stack.incoming : 0;
  state.bowl = bakery ? bakery.hopper.count + bakery.hopper.incoming : 0;
  state.cakePallet = bakery ? bakery.stack.count + bakery.stack.incoming : 0;
  if (truck) state.truck = truck.saved();
  state.pos = [+player.pos.x.toFixed(2), +player.pos.z.toFixed(2)];
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, money: state.money + pendingMoney })); } catch (e) { /* storage full or blocked */ }
}
setInterval(save, 4000);
addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);

// ================= UI buttons =================
const btnSound = $('btnSound');
const syncSoundBtn = () => { btnSound.textContent = muted ? '🔇' : '🔊'; };
syncSoundBtn();
btnSound.addEventListener('click', () => { muted = !muted; localStorage.setItem(SAVE_KEY + '-mute', muted ? '1' : '0'); syncSoundBtn(); if (muted) stopMusic(); else unlockAudio(); });
// hero picker: shown at the first start, and from the 🧑‍🌾 button. Portraits are rendered once from the models.
let portraitsDone = null; // the shirt colour the portraits were rendered in
function renderPortraits() {
  if (portraitsDone === String(state.heroTop)) return;
  portraitsDone = String(state.heroTop);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(240, 320, false);
  r.toneMapping = renderer.toneMapping; r.toneMappingExposure = renderer.toneMappingExposure;
  const sc = new THREE.Scene();
  addLights(sc).position.set(1.5, 3, 4);
  const cam = new THREE.PerspectiveCamera(24, 3 / 4, 0.1, 30);
  cam.position.set(0, 1.0, 4.0); cam.lookAt(0, 0.8, 0);
  for (const img of document.querySelectorAll('#pick img')) {
    const p = makePerson(img.parentElement.dataset.hero, heroLook());
    p.actions.Idle.time = 0; p.mixer.update(0);
    p.root.rotation.y = 0.35;
    sc.add(p.root);
    r.render(sc, cam);
    img.src = r.domElement.toDataURL();
    sc.remove(p.root);
  }
  r.dispose(); r.forceContextLoss();
}
// Warna baju: a row of swatches under the portraits (first = the model's own colours); picking one repaints the
// portraits and, if a farmer was already chosen, the player at once
const tops = $('tops');
for (const c of [null, ...HERO_TOPS]) {
  const b = document.createElement('button');
  b.className = 'top' + (c ? '' : ' own'); b.dataset.top = c || '';
  if (c) b.style.background = c;
  b.title = c ? 'Warna baju' : 'Warna asli';
  b.addEventListener('click', () => {
    state.heroTop = c;
    syncTops(); renderPortraits();
    if (HEROES.includes(state.hero)) { setHero(state.hero); save(); }
  });
  tops.appendChild(b);
}
function syncTops() { for (const b of tops.children) b.classList.toggle('on', (b.dataset.top || null) === (HERO_TOPS.includes(state.heroTop) ? state.heroTop : null)); }
function openPicker() {
  renderPortraits(); syncTops();
  for (const b of document.querySelectorAll('#pick .hero')) b.classList.toggle('on', state.hero === b.dataset.hero);
  $('pick').classList.remove('hidden');
}
for (const b of document.querySelectorAll('#pick .hero')) {
  b.addEventListener('click', () => {
    unlockAudio();
    state.hero = b.dataset.hero;
    setHero(state.hero);
    $('pick').classList.add('hidden');
    intro();
    save();
  });
}
$('btnHero').addEventListener('click', openPicker);
$('btnMenu').addEventListener('click', () => $('menu').classList.remove('hidden'));
$('btnResume').addEventListener('click', () => $('menu').classList.add('hidden'));
$('btnResume').addEventListener('click', () => { $('btnReset').textContent = 'Mulai Ulang'; });
$('btnReset').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.textContent = 'Yakin? Tekan lagi untuk hapus'; setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Mulai Ulang'; }, 3000); return; }
  resetting = true;
  localStorage.removeItem(SAVE_KEY);
  location.reload();
});

createProgres({
  fmt, current: () => { save(); return { ...state, money: state.money + pendingMoney }; },
  load(s) { resetting = true; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); location.reload(); }, // resetting: the game that goes away does not save over it
});

// ================= Festival Panen Raya =================
const festival = createFestival({
  scene, state, $, fmt, colliders, clamp, rand, levelOf, loadPack, boardCanvas, boardTexture, boardMat, boardOn, fitFont, outlined, drawIcon, iconImg, popIn, fly, burst, shake, sfx, toast,
  player, Pad, transferType, batch, pushOut, moveTowards, faceTowards, makePerson, makeBuyer, dropPerson, animatePerson, makeLabel, placeLabel, setLabelText, ICONS, save, setNight, clearLawn, gfx,
  showDeco: (animate) => showDeco(farmShown, animate).catch((e) => console.warn('decoration not shown', e)),
  farmShown: () => farmShown, moving: () => !!farmAnim, still: () => stillT, audio: () => (muted ? null : actx), festLoad, festMusic, festMusicEnd,
});

// ================= Init =================
// a price that went down since the save was made: what was already paid is given back, or a pad paid beyond its new price could never be bought
for (const d of DEFS) if (state.paid[d.id] && state.paid[d.id] >= priceOf(d)) { state.money += state.paid[d.id]; delete state.paid[d.id]; }
buildWorld();
{ const f = FARM_LEVELS[farmLevel() - 1]; setFence(f.x0, f.x1, f.z1); showLand(farmLevel(), false); }
syncField(false);
buildUpgradeBoard();
if (!milled()) stalls.rice = new Stall('rice', false); // with the mill: Rak Beras in the Toko Olahan
await checkoutLoad;
for (let i = 0; i < laneCount(); i++) lanes.push(new Lane(i, false));
setPlaces(0, placeAt(farmLevel()), 1); // a save from a bigger farm: the pens are built at their later place
// the forms the workers have now, before the first frame
await Promise.all(Object.keys(WORKER_JOBS).filter(workerCrew).map((k) => formSpec(k, formOf(workerLevel(k)))).filter((f) => f.model).map((f) => loadWorkerModel(f.model)));
// restore unlocks
for (const d of DEFS) if (levelOf(d.id) > 0) applyUnlock(d.id, false);
applyStats();
refreshPads(false);
// restore contents
for (const s of stallList()) {
  for (let i = 0; i < Math.min(state.tables[s.type] || 0, s.table.cap); i++) s.table.place(makeItem(s.item));
}
for (const t of state.stack || []) if (ITEMS[t] && player.stack.space > 0) player.stack.place(makeItem(t));
if (tray) for (let i = 0; i < Math.min(state.tray || 0, tray.cap); i++) tray.place(makeItem('egg'));
if (crate) for (let i = 0; i < Math.min(state.crate || 0, crate.cap); i++) crate.place(makeItem('milk'));
for (const [type, n] of [['egg2', state.tray2], ['milk2', state.crate2]]) for (let i = 0; i < Math.min(n || 0, barns[type]?.stack.cap || 0); i++) barns[type].stack.place(makeItem(BARNS[type].product));
if (mill) {
  mill.hopper.count = Math.min(state.hopper || 0, Math.max(mill.hopper.cap, 4 * PRODUCERS.beras().use));
  for (let i = 0; i < Math.min(state.pallet || 0, mill.stack.cap); i++) mill.stack.place(makeItem('beras'));
}
if (creamery) {
  creamery.hopper.count = Math.min(state.vat || 0, Math.max(creamery.hopper.cap, 4 * PRODUCERS.keju().use));
  for (let i = 0; i < Math.min(state.cheesePallet || 0, creamery.stack.cap); i++) creamery.stack.place(makeItem('keju'));
}
if (bakery) {
  bakery.hopper.count = Math.min(state.bowl || 0, Math.max(bakery.hopper.cap, 4 * PRODUCERS.kue().use));
  for (let i = 0; i < Math.min(state.cakePallet || 0, bakery.stack.cap); i++) bakery.stack.place(makeItem('kue'));
}
pushOut(player.pos); // a save from before the Toko Olahan may have the player where it stands now
player.person.root.position.copy(player.pos);
player.person.root.rotation.y = 0; // facing the camera
resize();
const intro = () => { if (!state.seenIntro) { state.seenIntro = true; setTimeout(() => toast('Panen padi, taruh di meja, lalu layani pembeli di kasir! 🌾', 3.2), 600); } };
if (!HEROES.includes(state.hero)) openPicker(); else intro();
// the village comes in the background: villagers with the buyer kit, houses and traffic when their GLBs are there
kitLoad.then(spawnWalkers);
if (!shop) loadShopModel(1); // ready when the mill opens
loadVillage().catch((e) => console.warn('village houses not loaded', e));
loadTraffic().catch((e) => console.warn('traffic not loaded', e)).finally(() => { trafficReady = true; });
loadCritters(flowerSpots).catch((e) => console.warn('birds and butterflies not loaded', e));

// for automated checks only: index.html?debug exposes the game objects
if (new URLSearchParams(location.search).has('debug')) window.PJ = { festival, guideTarget, get trayPad() { return trayPad; }, get cratePad() { return cratePad; }, priceOf, isLocked, get farmAnim() { return farmAnim; }, setNight, treeGeo, get forest() { return forest; }, gfx, gardens, TRUCK_GOODS, goodVia, THREE, MUSIC, get actx() { return actx; }, get music() { return music; }, get song() { return song; }, FEST, get fest() { return fest; }, makeItem, makeBuyer, dropPerson, animatePerson, get buyerKit() { return buyerKit; }, scene, camera, renderer, sun, payToWallet, DEFS, STALL_TYPES, BARNS, LANES, FIELD, FARM_LEVELS, GATES, plots, fieldMeshes, plotStage, plotProgress, updatePlots, get growTime() { return growTime; }, player, customers, lanes, workers, stalls, barns, get mill() { return mill; }, get creamery() { return creamery; }, get bakery() { return bakery; }, WORKER_LEVELS, WUP, colliders, get decoLeaving() { return leaving; }, BOUNDS, buyPads, syncWorkers, workerUnits, workerCap, WORKER_JOBS, BAKERY, BAKERY_STEP, BAKERY_TIERS, get truck() { return truck; }, get shop() { return shop; }, SHOP, upg, offerOf, buyUpgrade, openUpgrades, closeUpgrades, drawUpgrades, completeUnlock, listed, fmt, get hold() { return hold; }, holdT, holdChecks, HOLD, ORDER, DOCK, CREAMERY_STEP, PLANT_TIERS, CREAMERY, CREAMERY_TIERS, applyUnlock, MILL, MILL_TIERS, PRODUCERS, rawFlow, rawWorth, itemValue, productionOf, totalProduction, state, setHero, village, traffic, walkers, props, critters, gardens,
  PLACES, get farmStage() { return farmStage; }, layout: { DIRT, LANE_PLACES, HALL, ROAD_Z, SIDEWALK_Z, COOP, PASTURE, FIELD, FIELD_MAX, fieldSlot, FENCE_X0_MIN, VILLAGE_FRONT, VILLAGE_SPEC, VILLAGE_PAL, isLocked, isVisible, levelOf } };

// ================= Main loop =================
let last = performance.now();
let firstFrame = true;
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); // (the first frame's time can lie before `last`: everybody walked up to 3 m backwards, through a crate too)
  last = now;
  for (let i = 0; i < (window.PJ?.steps || 1); i++) step(dt);
  gfx.beforeRender(_look);
  renderer.render(scene, camera);
  if (firstFrame) { firstFrame = false; $('loading').classList.add('gone'); }
  requestAnimationFrame(frame);
}
function step(dt) {
  BEAM.map.offset.y = (BEAM.map.offset.y - dt * 0.35) % 1;
  updatePlots(dt);
  updateFarmAnim(dt);
  updatePens(dt);
  updatePlayer(dt);
  for (const b of Object.values(barns)) b.update(dt);
  for (const m of plantList()) m.update(dt);
  for (const st of stallList()) st.tick(dt);
  truck?.update(dt);
  shop?.update(dt);
  spreadDrones(dt);
  for (const w of workers) w.update(dt);
  updateCustomers(dt);
  updateTraffic(dt);
  updateWalkers(dt);
  updateCritters(dt);
  updateDeco(dt);
  updateFlyers(dt);
  updateTweens(dt);
  updateDirt(dt);
  updateConfetti(dt);
  updatePads(dt);
  updateUpgrades(dt);
  festival.update(dt);
  updateHold(dt);
  updateShopPopup(dt);
  updateGuide(dt);
  updateCamera(dt);
  gfx.update(dt, player, _look, camera, !festival.busy);
  updatePopups(dt);
  updateMoneyHud();
  updateRateLabels();
  updateStackLabels();
  tidyLabels();
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
}
requestAnimationFrame(frame);
