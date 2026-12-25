// Modular buyers (ChatGPT task 04, assets/characters/tugas04/): bodies, heads, hair, clothes, shoes and hats that all
// share one rig, put together into one skinned mesh per buyer. Based on the package's pembeli.mjs, changed for phones:
// merging a mesh costs time and memory, so only POOL shapes are ever made (one at a time, as buyers arrive) and shared;
// the colours are an 8 × 16 texture of the buyer's own, so two buyers of one shape still look different.
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const POOL = 24; // shapes
const ATTRS = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'];
// who wears what, on top of the manifest's own rules (`bodies`, `incompatible`)
const ONLY = {
  Head_Bayu: 'M', Head_Jati: 'M', Head_Danu: 'M', Head_Ratih: 'F', Head_Laras: 'F', Head_Citra: 'F',
  Hair_Botak: 'M', Hat_Peci: 'M', Hair_Bob: 'F', Hair_Sanggul: 'F', Hair_Kuncir: 'F', Hair_Panjang: 'F', Hair_Kerudung: 'F', Hair_Kepang: 'F',
  Top_Kebaya: 'F', Bottom_Rok: 'F',
};
// a headscarf goes with long sleeves and a long bottom
const NOT_WITH = { Hair_Kerudung: ['Top_Kaus', 'Top_Kemeja', 'Top_Polo', 'Bottom_Pendek', 'Bottom_Rok'] };
const clash = (a, b) => NOT_WITH[a]?.includes(b) || NOT_WITH[b]?.includes(a);

// `load(path)` resolves to the GLTF of path + .glb (or its .json copy); `rng` picks the shapes
export async function loadBuyerKit({ dir, load, rng }) {
  const M = await fetch(dir + 'manifest.json').then((r) => { if (!r.ok) throw new Error('manifest.json ' + r.status); return r.json(); });
  const files = [...new Set([M.base, ...Object.values(M.parts).map((p) => p.file)])];
  const packs = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await load(dir + f.replace(/\.glb$/, ''))])));
  const slots = Object.keys(M.palettes), base = packs[M.base];
  // part name → its primitives (one in Fixed colours, one in the slot's grey ramp)
  const pieces = {};
  for (const [name, p] of Object.entries(M.parts)) {
    const list = pieces[name] = [];
    packs[p.file].scene.getObjectByName(name)?.traverse((o) => { if (o.isSkinnedMesh) list.push(o); });
    if (!list.length) throw new Error('buyer part missing: ' + name);
  }
  // the rig with the basket and the coin, and one skinned mesh that takes a shape
  const rig = base.scene.getObjectByName('Pembeli');
  const first = pieces[Object.keys(M.parts)[0]][0], bones = first.skeleton.bones.map((b) => b.name).join();
  for (const list of Object.values(pieces)) for (const o of list) if (o.skeleton.bones.map((b) => b.name).join() !== bones) throw new Error('buyer parts with another bone order');
  const body = new THREE.SkinnedMesh(first.geometry, first.material);
  body.name = 'BuyerBody';
  const { skeleton, bindMatrix } = first;
  for (const name of Object.keys(M.parts)) if (name.startsWith('Body_')) base.scene.getObjectByName(name)?.removeFromParent();
  base.scene.add(body); // where the package's own skinned meshes were
  body.bind(skeleton, bindMatrix);
  base.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (!rig) throw new Error('buyer rig missing');

  // ----- shapes -----
  const byCat = Object.fromEntries(M.categories.map((c) => [c, Object.keys(M.parts).filter((k) => M.parts[k].category === c)]));
  const used = {};
  const fits = (n, sex, parts) => M.parts[n].bodies.includes(sex) && (!ONLY[n] || ONLY[n] === sex) && !parts.some((x) => clash(n, x) || M.parts[n].incompatible.includes(x) || M.parts[x].incompatible.includes(n));
  // parts used less often so far are likelier, so the pool shows everything the kit has
  function pick(list) {
    const w = list.map((n) => 1 / (1 + 3 * (used[n] || 0)));
    let r = rng() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < list.length - 1 && (r -= w[i]) > 0) i++;
    used[list[i]] = (used[list[i]] || 0) + 1;
    return list[i];
  }
  function randomShape(sex) {
    const parts = [];
    for (const c of M.categories) {
      if (M.optional.includes(c) && rng() < 0.4) continue;
      const ok = byCat[c].filter((n) => fits(n, sex, parts));
      if (ok.length) parts.push(pick(ok));
    }
    return { sex, parts };
  }
  // the pieces drawn: the body without what the clothes hide, and the chosen parts
  function drawn({ sex, parts }) {
    const hide = new Set(parts.flatMap((n) => M.parts[n].hide.map((h) => `${h}_${sex}`)));
    return [...Object.keys(M.parts).filter((n) => n.startsWith('Body_') && n.endsWith('_' + sex) && !hide.has(n)), ...parts];
  }
  // one geometry; v is moved to the buyer's palette: rows 0-7 the Fixed colours, 8-13 a ramp per slot
  function merge(shape) {
    const list = drawn(shape).flatMap((n) => pieces[n]);
    const count = list.reduce((s, o) => s + o.geometry.attributes.position.count, 0), size = list.reduce((s, o) => s + o.geometry.index.count, 0);
    const g = new THREE.BufferGeometry(), ix = new Uint16Array(size);
    for (const k of ATTRS) {
      const dim = first.geometry.attributes[k].itemSize;
      g.setAttribute(k, new THREE.BufferAttribute(k === 'skinIndex' ? new Uint8Array(count * dim) : new Float32Array(count * dim), dim));
    }
    let start = 0, off = 0;
    for (const o of list) {
      const a = o.geometry.attributes, n = a.position.count, slot = slots.indexOf(o.material.name);
      for (const k of ATTRS) if (k !== 'uv') g.attributes[k].array.set(a[k].array, start * a[k].itemSize);
      for (let j = 0; j < n; j++) g.attributes.uv.setXY(start + j, a.uv.getX(j), ((slot < 0 ? Math.floor((1 - a.uv.getY(j)) * 8) : 8 + slot) + 0.5) / 16);
      for (const i of o.geometry.index.array) ix[off++] = i + start;
      start += n;
    }
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    return g;
  }
  const shapes = []; // { sex, parts, geometry, active }
  function addShape(shape) { const s = { ...shape, geometry: merge(shape), active: 0 }; shapes.push(s); return s; }
  // a new shape until the pool is full, then the one the fewest people here have
  function nextShape() {
    if (shapes.length < POOL) return addShape(randomShape(shapes.length % 2 ? 'M' : 'F'));
    const min = Math.min(...shapes.map((s) => s.active)), free = shapes.filter((s) => s.active === min);
    return free[Math.floor(Math.random() * free.length)];
  }

  // ----- colours -----
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  function randomColours(parts) {
    const c = Object.fromEntries(slots.map((k) => [k, any(M.palettes[k])]));
    c.Hair = parts.includes('Hair_Kerudung') ? any(M.palettes.Top) : any(M.palettes.Hair.slice(0, 10)); // the scarf in cloth colours
    return c;
  }
  function paletteTexture(colours) {
    const raw = new Uint8Array(8 * 16 * 4);
    const put = (i, hex, shade = 255) => { for (let j = 0; j < 3; j++) raw[4 * i + j] = Math.round(parseInt(hex.slice(1 + 2 * j, 3 + 2 * j), 16) * shade / 255); raw[4 * i + 3] = 255; };
    M.fixed.forEach((c, i) => put(i, c));
    slots.forEach((k, j) => M.ramp.forEach((v, i) => put(64 + j * 8 + i, colours[k], v)));
    const t = new THREE.DataTexture(raw, 8, 16, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  return {
    manifest: M,
    clips: Object.fromEntries(base.animations.map((c) => [c.name, c])),
    addShape,
    // { model, dispose }: give a shape and colours, or leave them out for the next random buyer
    make(shape = nextShape(), colours = randomColours(shape.parts)) {
      const model = cloneSkinned(base.scene), mesh = model.getObjectByName('BuyerBody'), map = paletteTexture(colours);
      mesh.geometry = shape.geometry;
      mesh.material = new THREE.MeshLambertMaterial({ map, side: first.material.side, name: 'Buyer' });
      // every pose of the clips fits in here (model units), so nothing is measured per buyer
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.4);
      shape.active++;
      return { model, dispose() { shape.active--; mesh.material.dispose(); map.dispose(); mesh.skeleton.dispose(); } };
    },
  };
}
