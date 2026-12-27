// Graphic effects that keep the cartoon look, each with its own switch (menu ☰ → Grafis). None of them draws the whole screen a second
// time, so they stay light on a phone:
//   ao        soft darkness where things meet the ground. A camera under the ground looks up at what stands on it (one small picture,
//             made again only when the view has moved or every few seconds), blurred; the ground reads it, walls get darker to the foot
//   grade     warmer, deeper colours, done inside the tone mapping of every material
//   noise     large soft patches in the grass and the dirt, so they are not one flat colour
//   particles dust under running feet, falling leaves, sparkles at the harvest
//   shadow    the sun's shadows (they were there before; off = the lightest)
import * as THREE from 'three';
const KEY = 'panen-jaya-v1-gfx';
export const EFFECTS = [
  ['shadow', 'Bayangan matahari', 'Paling berat. Matikan dulu kalau HP panas'],
  ['ao', 'Bayangan sudut', 'Gelap lembut di kaki bangunan dan pohon'],
  ['grade', 'Warna hangat', 'Warna lebih hangat dan dalam'],
  ['noise', 'Belang rumput', 'Rumput dan tanah tidak rata satu warna'],
  ['particles', 'Partikel', 'Debu lari, daun jatuh, kilau panen'],
];
const on = { shadow: true, ao: true, grade: true, noise: true, particles: true, fps: false };
try { const s = JSON.parse(localStorage.getItem(KEY)); for (const k in on) if (typeof s?.[k] === 'boolean') on[k] = s[k]; } catch (e) { /* the defaults */ }

// ----- the colour grade: Neutral tone mapping as before, then a little contrast and saturation, warm lights, cool darks -----
const PLAIN = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
if (!THREE.ShaderChunk.tonemapping_pars_fragment.includes(PLAIN)) console.warn('colour grade not shown: other three.js');
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(PLAIN, `vec3 CustomToneMapping( vec3 color ) {
  vec3 c = pow( NeutralToneMapping( color ), vec3( 1.0 / 2.2 ) );
  float l = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  float s = max( c.r, max( c.g, c.b ) ) - min( c.r, min( c.g, c.b ) ); // what is strong already gets no stronger
  c = mix( vec3( l ), c, 1.0 + 0.16 * ( 1.0 - smoothstep( 0.1, 0.6, s ) ) );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.2 * smoothstep( 0.1, 0.4, l ) ); // the night keeps its light
  c += mix( vec3( 0.0, 0.0, 0.03 ), vec3( 0.022, 0.014, -0.004 ), smoothstep( 0.15, 0.75, l ) );
  return pow( clamp( c, 0.0, 1.0 ), vec3( 2.2 ) );
}`);

// ----- what every Lambert material gets (nearly all of the game) -----
const SIZE = 60, RES = 512; // metres and pixels of the picture from below
const U = { uAo: { value: null }, uAoAt: { value: new THREE.Vector3(0, 0, 1 / SIZE) }, uNoise: { value: null } };
const mats = new Set(); // all that were compiled, to build them again when a switch changes
export function patch(m, sh) {
  if (!mats.has(m)) { mats.add(m); m.addEventListener('dispose', () => mats.delete(m)); }
  const ground = on.noise && m.userData.ground;
  Object.assign(sh.uniforms, U); // also when nothing uses them: three.js keeps these uniforms when it goes back to a shader it built before
  if (!on.ao && !ground) return;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGfx;\nvarying float vGfxUp;').replace('#include <fog_vertex>', `#include <fog_vertex>
    vec4 gfxP = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
      gfxP = instanceMatrix * gfxP;
    #endif
    vGfx = ( modelMatrix * gfxP ).xyz;
    vGfxUp = dot( normalize( transformedNormal ), viewMatrix[ 1 ].xyz );`);
  let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGfx;\nvarying float vGfxUp;\nuniform sampler2D uAo;\nuniform sampler2D uNoise;\nuniform vec3 uAoAt;');
  if (ground) f = f.replace('#include <map_fragment>', `#include <map_fragment>
    float gfxN = texture2D( uNoise, vGfx.xz / 31.0 ).r * 0.65 + texture2D( uNoise, vGfx.zx / 9.7 ).r * 0.35 - 0.5;
    diffuseColor.rgb *= 1.0 + gfxN * ${ground === 'grass' ? 'vec3( 1.15, 0.6, 0.1 )' : 'vec3( 0.42, 0.52, 0.65 )'};`);
  if (on.ao) f = f.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    if ( vGfx.y < 0.9 ) {
      vec2 gfxQ = ( vGfx.xz - uAoAt.xy ) * uAoAt.z;
      float gfxFlat = smoothstep( 0.6, 0.9, vGfxUp );
      float gfxA = 1.0 - texture2D( uAo, gfxQ + 0.5 ).r;
      float gfxG = 0.9 * ( 1.0 - gfxA * gfxA ) * ( 1.0 - smoothstep( 0.03, 0.06, vGfx.y ) ) * ( 1.0 - smoothstep( 0.42, 0.5, max( abs( gfxQ.x ), abs( gfxQ.y ) ) ) );
      float gfxW = 0.42 * ( 1.0 - smoothstep( -0.05, 0.85, vGfx.y ) );
      gl_FragColor.rgb *= mix( vec3( 1.0 ), vec3( 0.36, 0.33, 0.45 ), clamp( mix( gfxW, gfxG, gfxFlat ), 0.0, 1.0 ) );
    }`);
  sh.fragmentShader = f;
}
const L = THREE.MeshLambertMaterial.prototype;
L.onBeforeCompile = function (sh) { patch(this, sh); };
L.customProgramCacheKey = function () { return `${Object.hasOwn(this, 'onBeforeCompile') ? this.name : ''}|${+on.ao}|${on.noise ? this.userData.ground || '' : ''}`; };

export function createGfx({ scene, renderer, sun, rand, $ }) {
  // ----- noise that repeats without a seam: three sizes of soft blobs -----
  {
    const n = 128, d = new Uint8Array(n * n * 4), at = new Float32Array(n * n), sm = (t) => t * t * (3 - 2 * t);
    for (const [cells, w] of [[5, 0.5], [11, 0.32], [23, 0.18]]) {
      const g = Array.from({ length: cells * cells }, () => Math.random()), v = (i, j) => g[(i % cells) + (j % cells) * cells];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = x / n * cells, b = y / n * cells, i = Math.floor(a), j = Math.floor(b), s = sm(a - i), t = sm(b - j);
        at[x + y * n] += w * ((v(i, j) * (1 - s) + v(i + 1, j) * s) * (1 - t) + (v(i, j + 1) * (1 - s) + v(i + 1, j + 1) * s) * t);
      }
    }
    at.forEach((v, i) => { d.fill(Math.round(255 * Math.min(1, Math.max(0, 0.5 + (v - 0.5) * 1.5))), i * 4, i * 4 + 4); });
    const t = U.uNoise.value = new THREE.DataTexture(d, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  }

  // ----- the picture from below -----
  const below = new THREE.OrthographicCamera(-SIZE / 2, SIZE / 2, SIZE / 2, -SIZE / 2, 0.1, 3.3), depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending });
  below.up.set(0, 0, 1);
  const target = () => new THREE.WebGLRenderTarget(RES, RES, { depthBuffer: false, generateMipmaps: false });
  const raw = new THREE.WebGLRenderTarget(RES, RES, { generateMipmaps: false }), half = target(), done = target();
  U.uAo.value = done.texture;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() }, first: { value: 0 } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tex; uniform vec2 dir; uniform float first;
      void main() { float s = 0.0, w = 0.0; for ( int i = -7; i <= 7; i ++ ) { float k = float( i ), g = exp( - k * k / 18.0 ), d = texture2D( tex, v + dir * k ).r; s += g * ( first > 0.5 ? pow( d, 1.3 ) : d ); w += g; } gl_FragColor = vec4( vec3( s / w ), 1.0 ); }`,
  }));
  quad.frustumCulled = false;
  const flat = new THREE.Scene(), eye = new THREE.Camera(); flat.add(quad);
  const at = new THREE.Vector3(1e9, 0, 0); let age = 0, soon = 0;
  const clear = new THREE.Color();
  function shoot(x, z) {
    const px = SIZE / RES; at.set(Math.round(x / px) * px, 0, Math.round(z / px) * px); age = 0;
    below.position.set(at.x, 0.03, at.z); below.lookAt(at.x, 9, at.z); below.updateMatrixWorld();
    const hidden = []; // people and animals: they have the sun's shadow, and would leave a dark spot behind
    scene.traverseVisible((o) => { if (o.isSkinnedMesh || o.isSprite || o.isPoints || o.isLine || o.userData.noAo) hidden.push(o); });
    for (const o of hidden) o.visible = false;
    const back = scene.background, auto = renderer.shadowMap.autoUpdate, alpha = renderer.getClearAlpha(); renderer.getClearColor(clear);
    scene.background = null; scene.overrideMaterial = depth; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0, 1);
    renderer.setRenderTarget(raw); renderer.clear(); renderer.render(scene, below);
    scene.background = back; scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = auto;
    for (const o of hidden) o.visible = true;
    const u = quad.material.uniforms;
    for (const [from, to, dx, dy, first] of [[raw, half, 1 / RES, 0, 1], [half, done, 0, 1 / RES, 0]]) { u.tex.value = from.texture; u.dir.value.set(dx, dy); u.first.value = first; renderer.setRenderTarget(to); renderer.render(flat, eye); }
    renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha);
    U.uAoAt.value.set(at.x, at.z, 1 / SIZE);
  }

  // ----- particles: three kinds, one draw call each -----
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const pool = (geo, mat, n) => {
    const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.count = 0; im.userData.noAo = true; scene.add(im);
    im.setColorAt(0, _c.set(0xffffff)); // the colours exist from the first frame on
    return { im, n, list: [] };
  };
  const star = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.28 : 1, a = i * Math.PI / 4; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const leaf = new THREE.Shape([[0, -1], [0.45, -0.35], [0.5, 0.2], [0, 1], [-0.5, 0.2], [-0.45, -0.35]].map(([x, y]) => new THREE.Vector2(x, y)));
  const dust = pool(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a5348, transparent: true, opacity: 0.8, depthWrite: false }), 90);
  const leaves = pool(new THREE.ShapeGeometry(leaf), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222211, side: THREE.DoubleSide }), 16);
  const stars = pool(new THREE.ShapeGeometry(star), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }), 60);
  dust.im.renderOrder = 5; stars.im.renderOrder = 6;
  const add = (p, o) => { if (on.particles && p.list.length < p.n) p.list.push(o); };
  // `n` puffs of dust at `pos`, flying apart up to `wide` m/s
  function puff(pos, n = 1, size = 0.13, wide = 0.6, color = 0xe9d3a6) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(0.3, 1) * wide; add(dust, { x: pos.x + rand(-0.12, 0.12), y: Math.max(0.05, pos.y + 0.05), z: pos.z + rand(-0.12, 0.12), vx: Math.cos(a) * v, vy: rand(0.35, 0.8), vz: Math.sin(a) * v, t: 0, life: rand(0.45, 0.75), size: size * rand(0.7, 1.25), color }); }
  }
  function sparkle(pos, n = 3, wide = 1) {
    if (stars.list.length > stars.n - 12) return;
    for (let i = 0; i < n; i++) add(stars, { x: pos.x + rand(-0.35, 0.35) * wide, y: pos.y + rand(0, 0.5), z: pos.z + rand(-0.35, 0.35) * wide, vx: rand(-0.5, 0.5), vy: rand(0.9, 1.9), vz: rand(-0.5, 0.5), t: -rand(0, 0.12), life: rand(0.45, 0.7), size: rand(0.09, 0.16), rot: rand(0, 3), color: i % 3 ? 0xffe27a : 0xffffff });
  }
  const GREENS = [0x8fc84a, 0xb9d24e, 0xf0c64a, 0x6fb548];
  function draw(p, dt, move) {
    const { im, list } = p; let n = 0;
    for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; o.t += dt; if (o.t >= o.life) list.splice(i, 1); }
    for (const o of list) { const s = move(o, dt); _m.compose(_s.set(o.x, o.y, o.z), _q, new THREE.Vector3(s, s, s)); im.setMatrixAt(n, _m); im.setColorAt(n++, _c.set(o.color)); }
    if (n || im.count) { im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
    im.visible = n > 0;
  }
  const feet = new THREE.Vector3(1e9, 0, 0); let stepT = 0, leafT = 0;
  function update(dt, player, look, camera, leafy = true) {
    age += dt; soon = Math.max(0, soon - dt);
    if (!on.particles && !dust.list.length && !leaves.list.length && !stars.list.length) return;
    // dust behind the player while running
    const p = player.pos, d = Math.hypot(p.x - feet.x, p.z - feet.z); feet.copy(p); stepT -= dt;
    if (stepT <= 0 && d > 1.2 * dt && d < 1) { stepT = 0.13; puff(p, 1, 0.11, 0.35); }
    leafT -= dt;
    if (leafT <= 0 && leafy) { leafT = rand(0.5, 1.1); add(leaves, { x: look.x + rand(-11, 8), y: rand(5, 7.5), z: look.z + rand(-12, 8), t: 0, life: 9, size: rand(0.1, 0.16), a: rand(0, 6), w: rand(1.4, 2.4), color: GREENS[Math.floor(rand(0, 3.99))] }); }
    draw(dust, dt, (o) => { const k = o.t / o.life; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vy *= Math.exp(-2.5 * dt); o.vx *= Math.exp(-3 * dt); o.vz *= Math.exp(-3 * dt); _q.identity(); return o.size * (k < 0.3 ? 0.5 + k / 0.6 : 1 - ((k - 0.3) / 0.7) ** 2); });
    draw(leaves, dt, (o) => {
      const down = o.y > 0.06; o.a += dt * o.w;
      if (down) { o.y -= dt * (0.75 + 0.35 * Math.sin(o.a)); o.x += dt * (0.5 + 0.9 * Math.cos(o.a)); o.z += dt * 0.25; } else if (o.life - o.t > 1.5) o.life = o.t + 1.5;
      _q.setFromEuler(down ? _e.set(o.a * 0.7, o.a * 0.4, o.a) : _e.set(-Math.PI / 2, 0, o.w * 9)); return o.size * Math.min(1, (o.life - o.t) / 0.6, o.t * 3);
    });
    draw(stars, dt, (o) => { const k = Math.max(0, o.t / o.life); if (o.t > 0) { o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vy -= 2.5 * dt; } _q.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(_s.set(0, 0, 1), o.rot + o.t * 3)); return o.size * Math.sin(Math.PI * k); });
  }
  // once a frame, before the picture is drawn
  let frames = 0, since = performance.now();
  function beforeRender(look) {
    if (on.ao && !document.hidden && (Math.hypot(look.x - at.x, look.z - at.z) > 5 || age > 3 || (soon > 0 && age > 0.25))) shoot(look.x, look.z);
    if (on.fps) { frames++; const now = performance.now(); if (now - since > 700) { fps.textContent = `${Math.round(frames * 1000 / (now - since))} FPS`; frames = 0; since = now; } }
  }

  // ----- the switches: a sheet at the bottom, so the farm above it shows what a switch does -----
  document.body.insertAdjacentHTML('beforeend', `<div id="gfx" class="hidden"><div class="sheet"><div class="head"><h2>Grafis</h2><button type="button" id="gfxClose" aria-label="Tutup">✕</button></div>
    <div id="gfxList"></div><button type="button" id="gfxAll"></button></div></div>`);
  $('btnReset').insertAdjacentHTML('beforebegin', '<button type="button" id="btnGfx" class="big gfx">Grafis</button>');
  const fps = document.createElement('div'); fps.id = 'fps'; document.body.append(fps);
  function apply(k) {
    renderer.toneMapping = on.grade ? THREE.CustomToneMapping : THREE.NeutralToneMapping;
    sun.castShadow = on.shadow; fps.classList.toggle('show', on.fps); fps.textContent = '… FPS'; frames = 0; since = performance.now();
    if (k === 'ao' || k === 'noise') for (const m of mats) m.needsUpdate = true;
    if (k === 'ao') age = 99;
  }
  const sheet = $('gfx'), list = $('gfxList');
  const row = (k, name, note) => `<button type="button" class="switch${on[k] ? ' on' : ''}" role="switch" aria-checked="${on[k]}" data-gfx="${k}"><span>${name}<small>${note}</small></span><i></i></button>`;
  const show = () => { list.innerHTML = EFFECTS.map((e) => row(...e)).join('') + row('fps', 'Tampilkan FPS', 'Gambar per detik. Makin besar makin lancar'); $('gfxAll').textContent = EFFECTS.every(([k]) => on[k]) ? 'Matikan semua' : 'Nyalakan semua'; };
  function set(k, v) { on[k] = v; apply(k); show(); try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) { /* storage full or blocked */ } }
  list.addEventListener('click', (e) => { const k = e.target.closest('[data-gfx]')?.dataset.gfx; if (k) set(k, !on[k]); });
  $('gfxAll').addEventListener('click', () => { const v = !EFFECTS.every(([k]) => on[k]); for (const [k] of EFFECTS) if (on[k] !== v) set(k, v); });
  $('gfxClose').addEventListener('click', () => sheet.classList.add('hidden'));
  $('btnGfx').addEventListener('click', () => { $('menu').classList.add('hidden'); show(); sheet.classList.remove('hidden'); });
  apply();
  return { on, set, update, beforeRender, raw, done, puff, sparkle, refresh: (t = 1) => { soon = Math.max(soon, t); } }; // refresh: something is being built for the next `t` s
}
