// The forest and the hills behind the village (owner, 27 Dec 2026: "hutan dan bukit", then "asset 2d ... ilusi 3d"). The view reaches that far only in the festival
// (its event and building scenes) and a little at the house, so it is made once, when Farm Lv9 is shown.
// The forest and hills are flat pictures (assets/forest/, made from the game's own trees by preview/buat_hutan.js): six strips one behind the other, each repeating
// at its own width, leaning like the slope they show. They move against each other with the camera, which gives the depth; all together one draw call and 12 triangles.
// The trees between the houses of the second row are real ones: seen from above, close to the houses, a flat one would show.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CHUNK = 30, X0 = -130, X1 = 190; // as wide as a phone on its side sees it
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

// trees, bushes: geometries in game metres; treeMat: their material; free(x, z): may a tree stand here in the village; sun: the game's sun (and sky in userData)
export function createForest({ scene, seeded, trees, bushes, treeMat, free, sun }) {
  const group = new THREE.Group(); group.name = 'forest'; scene.add(group);
  const rnd = seeded(2712), r = (a, b) => a + rnd() * (b - a), pick = (l) => l[Math.floor(rnd() * l.length)];
  const chunks = {}, m4 = new THREE.Matrix4(), own = [];
  for (let z = -29; z > -41.5; z -= 2.6) for (let x = -58; x < 76; x += 3.1) {
    const px = x + r(-1.1, 1.1), pz = z + r(-0.9, 0.9);
    if (rnd() > 0.35 + 0.5 * smooth(-32, -41, pz) || !free(px, pz) || own.some(([a, b]) => Math.hypot(a - px, b - pz) < 2.4)) continue;
    own.push([px, pz]); const bush = rnd() < 0.2, s = bush ? r(1, 1.4) : r(0.95, 1.3);
    (chunks[Math.floor(px / CHUNK)] ??= []).push(pick(bush ? bushes : trees).clone().applyMatrix4(m4.makeRotationY(rnd() * 6.283).scale(new THREE.Vector3(s, s, s)).setPosition(px, 0, pz)));
  }
  for (const [k, geos] of Object.entries(chunks)) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), treeMat); geos.forEach((g) => g.dispose());
    mesh.name = 'forest_' + k; mesh.receiveShadow = true; mesh.userData.noAo = true; group.add(mesh);
  }
  // the pictures
  let mat = null, dim = 1; const light = new THREE.Color(), day = new THREE.Color();
  const falls = (c) => { const h = sun.userData.sky; return c.copy(h.color).multiplyScalar(h.intensity * 0.8).add(light2.copy(h.groundColor).multiplyScalar(h.intensity * 0.2)).add(light2.copy(sun.color).multiplyScalar(sun.intensity * 0.6)); }, light2 = new THREE.Color();
  // k: 0 day .. 1 night; the pictures have the light of the day in them, so they are tinted by how much of it is left
  function setNight(k) {
    if (!mat) return;
    if (k <= 0) { mat.color.setScalar(1 / dim); return; }
    falls(light); mat.color.setRGB(light.r / day.r / dim, light.g / day.g / dim, light.b / day.b / dim);
  }
  async function load(dayLight, nightNow) {
    const [m, tex] = await Promise.all([fetch('assets/forest/hutan.json').then((q) => { if (!q.ok) throw new Error(q.status); return q.json(); }), new THREE.TextureLoader().loadAsync('assets/forest/hutan.png')]);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
    const a = m.pitch * Math.PI / 180, up = [Math.cos(a), -Math.sin(a)], pos = [], uv = [], ix = []; dim = m.dim; day.copy(dayLight);
    [...m.layers].reverse().forEach((l, i) => { // the farthest first: drawn in this order, soft edges over what is behind
      const at = (h) => [l.y + up[0] * h, l.z + up[1] * h], lo = at(-l.foot), hi = at(l.tall - l.foot), shift = i * 0.37;
      for (const [x, [y, z], v] of [[X0, lo, l.v[0]], [X1, lo, l.v[0]], [X0, hi, l.v[1]], [X1, hi, l.v[1]]]) { pos.push(x, y, z); uv.push(x / l.P + shift, v); }
      ix.push(...[0, 1, 2, 2, 1, 3].map((k) => k + i * 4));
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    mat = new THREE.MeshBasicMaterial({ name: 'Forest', map: tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(g, mat); mesh.name = 'forest_pictures'; mesh.renderOrder = -1; mesh.userData.noAo = true; group.add(mesh); // before everything else that is see-through (the fireworks)
    setNight(nightNow());
  }
  return { group, setNight, falls, load };
}
