// The building of a festival stage, shown when its money and goods are complete (owner, 27 Dec 2026): Pegawai come running with hammers,
// the new planks, posts, flags and dishes drop into place one after another, then everyone cheers. About 8 s, and it can be skipped.
// Every stage model holds all of the one before it plus new loose pieces, so the pieces are found by comparing the two geometries.
import * as THREE from 'three';
const V3 = THREE.Vector3;
const T = { build: 1.5, done: 6.3, end: 8.4 }; // seconds: the first piece falls, the last one lies, the camera goes back
const FALL = 0.42;

// the loose pieces of a merged mesh: [{ idx: its vertices, key: what it looks like, min, max }]
function pieces(g) {
  const P = g.attributes.position, I = g.index, n = P.count, up = new Int32Array(n).map((_, i) => i), seen = new Map();
  const root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 500)).join(); if (seen.has(k)) up[root(i)] = root(seen.get(k)); else seen.set(k, i); }
  for (let i = 0; i < I.count; i += 3) { up[root(I.getX(i))] = root(I.getX(i + 1)); up[root(I.getX(i + 1))] = root(I.getX(i + 2)); }
  const all = new Map();
  for (let i = 0; i < n; i++) {
    const r = root(i); let p = all.get(r); if (!p) all.set(r, p = { idx: [], min: [9e9, 9e9, 9e9], max: [-9e9, -9e9, -9e9] });
    p.idx.push(i); [P.getX(i), P.getY(i), P.getZ(i)].forEach((v, a) => { p.min[a] = Math.min(p.min[a], v); p.max[a] = Math.max(p.max[a], v); });
  }
  return [...all.values()].map((p) => ({ ...p, key: p.idx.length + '|' + [...p.min, ...p.max].map((v) => Math.round(v * 100)).join() }));
}

export function createFestBuild(G, { AT, S, actor, moveActor }) {
  const { scene, clamp, rand } = G;
  let job = null, camK = 0;
  const WHO = ['Pegawai_Sawah', 'Pegawai_Ayam', 'Pegawai_Sapi', 'Pegawai_Sawah', 'Pegawai_Ayam', 'Pegawai_Sapi'];
  // where they hammer [x, z, facing x, z], from the middle of the stage's front edge: at both sides and in front, turned a little to the camera
  const SPOTS = [[-5.7, -1.0, 1, 0.1], [5.7, -1.0, -1, 0.1], [-3.4, 0.75, 0.9, -0.5], [3.4, 0.75, -0.9, -0.5], [-5.7, -3.0, 1, 0.1], [5.7, -3.0, -1, 0.1]];
  const wood = new THREE.MeshLambertMaterial({ color: 0xa9683a }), iron = new THREE.MeshLambertMaterial({ color: 0x5d6670 });
  function hammer() {
    const g = new THREE.Group(), stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.46, 8), wood), head = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.28), iron);
    stick.position.y = 0.17; head.position.y = 0.4; stick.castShadow = head.castShadow = true; g.add(stick, head); return g;
  }
  // turns a bone round the person's own left-right axis, on top of what its clip does
  const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _r = new THREE.Quaternion(), X = new V3(1, 0, 0);
  function bend(a, bone, angle) {
    if (!bone) return;
    a.person.root.getWorldQuaternion(_r).invert(); bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_p).premultiply(_r);
    bone.quaternion.premultiply(_q.copy(_p).invert().multiply(new THREE.Quaternion().setFromAxisAngle(X, angle)).multiply(_p));
  }
  function knock(high) { // a hammer on wood
    const a = G.audio(); if (!a) return;
    const t = a.currentTime;
    for (const [f, v, d] of [[high * 260, 0.16, 0.09], [high * 610, 0.06, 0.05], [2300, 0.025, 0.02]]) {
      const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
    }
  }
  // `ready`: a promise of { model, prev (the stage before it, or null) }; `done`: called once at the cheer
  function start(ready, done) {
    if (job) finish();
    const actors = WHO.map((n, i) => {
      const [x, z, fx, fz] = SPOTS[i], side = Math.sign(x), out = actor(G.makePerson(n), [AT.x + side * (side < 0 ? 10 : 6.6) + rand(-0.4, 0.4), AT.z + 2.6 + (i >> 1) * 0.8], [[AT.x + side * 6, AT.z + 1.2], [AT.x + x, AT.z + z]], [fx, fz], 5.2);
      out.hammer = hammer(); scene.add(out.hammer); out.beat = i * 0.17; out.hit = 0;
      out.person.root.traverse((o) => { if (o.isBone && /^UpperArm\.?R$/.test(o.name)) out.arm = o; else if (o.isBone && /^Hand\.?R$/.test(o.name)) out.hand = o; });
      return out;
    });
    job = { t: 0, actors, done, list: [], model: null };
    document.body.classList.add('festbuild');
    ready.then((r) => { if (job && r?.model) take(r); }).catch(() => {});
  }
  const body = (m) => m.children.find((o) => /^stage_\d_mesh$/.test(o.name));
  function take({ model, prev }) {
    const j = job, mesh = body(model), before = prev && body(prev)?.geometry; if (!mesh) return;
    const g = mesh.geometry, old = g.attributes.position, have = new Map();
    if (before) for (const p of pieces(before)) have.set(p.key, (have.get(p.key) || 0) + 1);
    const list = pieces(g).filter((p) => { const n = have.get(p.key); if (n) have.set(p.key, n - 1); return !n; });
    // from the ground up, and from the left to the right
    list.sort((a, b) => (a.min[1] + a.min[0] * 0.03) - (b.min[1] + b.min[0] * 0.03));
    const from = Math.max(T.build, j.t + 0.1), span = T.done - FALL - from;
    const pos = new Float32Array(old.count * 3); for (let i = 0; i < old.count; i++) { pos[i * 3] = old.getX(i); pos[i * 3 + 1] = old.getY(i); pos[i * 3 + 2] = old.getZ(i); }
    const live = new THREE.BufferAttribute(pos.slice(), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', live);
    list.forEach((p, i) => { p.at = from + span * i / Math.max(1, list.length - 1); p.mid = p.min.map((v, a) => (v + p.max[a]) / 2); });
    // the parts with a mesh of their own (curtains, lamps, the gong, the tumpeng, the sign) pop up once their neighbours stand
    const names = new Set((prev?.children || []).map((o) => o.name)), pops = model.children.filter((o) => o.isMesh && o !== mesh && !names.has(o.name) && (o.name || !names.has('SignArea'))).map((o, i) => ({ o, at: from + span * (0.55 + 0.12 * i), scale: o.scale.clone() }));
    Object.assign(j, { model, g, old, pos, live, list, pops });
    pose(true);
  }
  const ease = (q) => { q = clamp(q, 0, 1); return q * q; };
  function pose(all) {
    const j = job; if (!j.model) return;
    let changed = false, landed = 0;
    for (const p of j.list) {
      const q = (j.t - p.at) / FALL; if (p.done || (q < 0 && !all)) continue;
      changed = true;
      const s = q < 0 ? 0 : clamp(q * 3, 0, 1), y = q < 0 ? 0 : 2.6 * (1 - ease(q)), sq = q >= 1 ? 1 : s;
      for (const i of p.idx) for (let a = 0; a < 3; a++) j.live.array[i * 3 + a] = p.mid[a] + (j.pos[i * 3 + a] - p.mid[a]) * sq + (a === 1 ? y : 0);
      if (q >= 1) { p.done = true; if (landed++ < 2) { const v = new V3(AT.x + p.mid[0] * S, p.min[1] * S, AT.z + p.max[2] * S); G.gfx.puff(v, p.min[1] < 0.3 ? 3 : 1, 0.16, 1.1); if (Math.random() < 0.25) G.gfx.sparkle(v, 2); } }
    }
    if (changed) j.live.needsUpdate = true;
    for (const p of j.pops) { const q = clamp((j.t - p.at) / 0.5, 0, 1), b = q <= 0 ? 0.001 : q >= 1 ? 1 : 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2; p.o.scale.copy(p.scale).multiplyScalar(Math.max(0.001, b)); }
    if (landed && j.t - (j.knock || 0) > 0.09) { j.knock = j.t; knock(rand(0.8, 1.3)); G.shake(0.03); }
  }
  // the model as it was made, the Pegawai away
  function finish() {
    const j = job; if (!j) return;
    job = null; document.body.classList.remove('festbuild');
    if (j.model) { j.g.setAttribute('position', j.old); for (const p of j.pops) p.o.scale.copy(p.scale); }
    for (const a of j.actors) { G.dropPerson(a.person); a.hammer.removeFromParent(); }
    if (!j.cheer) j.done();
    G.gfx.refresh(1.5);
  }
  const HAND = new V3();
  function update(dt) {
    const j = job; if (!j) return;
    j.t += dt; G.gfx.refresh(0.5);
    const p = G.player; p.person.root.position.copy(p.pos); G.faceTowards(p.person.root, AT.x - p.pos.x, AT.z - 2 - p.pos.z, dt, 6); G.animatePerson(p.person, 0, dt, p.stack.count > 0);
    if (!j.model && j.t > T.build) j.t = Math.min(j.t, T.build + 0.01 + (j.wait = (j.wait || 0) + dt) * (j.wait > 6 ? 1 : 0)); // a slow network: they wait for the wood, then go on without
    pose();
    if (!j.cheer && j.t >= T.done) { j.cheer = true; j.done(); }
    for (const a of j.actors) {
      const away = j.t > T.end - 0.7;
      moveActor(a, dt, j.cheer);
      const work = !a.path.length && !j.cheer && j.t > 1.2, w = work ? ((j.t + a.beat) % 0.56) / 0.56 : 0;
      // up slowly, down fast
      const lift = work ? (w < 0.62 ? Math.sin(w / 0.62 * Math.PI / 2) : 1 - ((w - 0.62) / 0.38) ** 2) : j.cheer ? 1.15 : 0.15;
      a.lift = work ? lift : (a.lift || 0) + (lift - (a.lift || 0)) * Math.min(1, dt * 8);
      if (work && w < a.hit) { knock(rand(0.85, 1.2)); const f = a.face; G.gfx.puff(new V3(a.pos.x + f[0] * 0.6, 0.5, a.pos.z + f[1] * 0.6), 1, 0.1, 0.7); }
      a.hit = w;
      bend(a, a.arm, -(0.55 + 1.75 * a.lift));
      if (a.hand) {
        a.hand.updateWorldMatrix(true, false); a.hammer.position.copy(HAND.setFromMatrixPosition(a.hand.matrixWorld));
        a.hammer.rotation.set(1.5 - 1.75 * a.lift, a.person.root.rotation.y, 0, 'YXZ');
      }
      const k = away ? clamp((T.end - j.t) / 0.7, 0.001, 1) : 1; a.person.root.scale.setScalar(k); a.hammer.scale.setScalar(k);
    }
    if (j.t >= T.end) finish();
  }
  const eye = new V3(), look = new V3();
  return {
    start, update, finish, T,
    get job() { return job; },
    // in front of the stage, a slow walk of the camera from the left to the right
    camera(dt, cam) {
      const want = job && job.t < T.end - 0.5 ? 1 : 0; camK += clamp(want - camK, -dt / 0.9, dt / 0.9);
      if (camK <= 0) return null;
      const d = clamp(6.6 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect), 17, 40), t = job ? job.t : T.end, a = 0.5, side = -0.3 + 0.6 * clamp(t / T.end, 0, 1);
      look.set(AT.x, 1.6, AT.z - 1); eye.set(look.x + Math.sin(side) * d * Math.cos(a), look.y + d * Math.sin(a), look.z + Math.cos(side) * d * Math.cos(a));
      return { k: camK * camK * (3 - 2 * camK), eye, look };
    },
  };
}
