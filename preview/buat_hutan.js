// Makes the pictures of the forest and hills behind the village (assets/forest/hutan.png + hutan.json, used by js/forest.js): six layers, each a strip that repeats
// sideways, photographed from the game's own trees and light, 18° from above (halfway between the festival's low and high view). Run it again after changing the
// trees or the numbers below.   usage: node preview/buat_hutan.js [port]   needs `python3 -m http.server 8765` in the repo root, Playwright and Pillow.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const port = process.argv[2] || 8765, out = path.join(__dirname, '../assets/forest');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } });
  p.on('pageerror', (e) => console.log('error', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
  await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const T = PJ.THREE, W = 4096, PITCH = 18 * Math.PI / 180, DIM = 0.42; // drawn at twice the size; DIM: the light, so low that nothing is clipped (the game multiplies it back)
    PJ.steps = -1; PJ.renderer.render = () => {};
    let seed = 2712; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, r = (a, b) => a + rnd() * (b - a), pick = (l) => l[Math.floor(rnd() * l.length)];
    const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const own = (m) => { m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'hutan'; return m; };
    const trees = ['tree_1', 'tree_2', 'tree_3'].map(PJ.treeGeo), bushes = ['bush_1', 'bush_2'].map(PJ.treeGeo), treeMat = own(new T.MeshLambertMaterial({ map: trees[0][1].map }));
    const HAZE = new T.Color(0x8fcdb0), GREENS = [0x3f8f3a, 0x4a9c3c, 0x58a83f, 0x347f3f, 0x6ab545].map((c) => new T.Color(c));
    const ball = new T.IcosahedronGeometry(1, 2), bp = ball.attributes.position; ball.setAttribute('normal', bp.clone());
    // [width of the strip, front z, back z, height of the ground at the front and at the back, how much it waves, haze, density of the crowns, rows of real trees [z, scale from, to]]
    const LAYERS = [
      { P: 80, z0: -41.4, z1: -47.5, h0: 0, h1: 0, wave: 0, haze: 0, crowns: 0, rows: [[-46, 1.55, 1.9], [-43.4, 1.25, 1.6]], feet: true },
      { P: 88, z0: -47, z1: -55, h0: 0, h1: 0.6, wave: 0, haze: 0, crowns: 1, from: -51, rows: [[-48.8, 1.7, 2.1]] },
      { P: 96, z0: -54, z1: -63, h0: 0.4, h1: 2.6, wave: 0.7, haze: 0.08, crowns: 1 },
      { P: 104, z0: -62, z1: -73, h0: 2, h1: 5, wave: 1.1, haze: 0.18, crowns: 0.95 },
      { P: 116, z0: -72, z1: -86, h0: 4.2, h1: 7.5, wave: 1.9, haze: 0.3, crowns: 0.42 },
      { P: 150, z0: -96, z1: -118, h0: 6, h1: 13, wave: 3.2, haze: 0.8, crowns: 0 },
    ];
    const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); gl.setPixelRatio(1); gl.toneMapping = T.NoToneMapping;
    const cs = Math.cos(PITCH), sn = Math.sin(PITCH), res = [];
    for (const [n, L] of LAYERS.entries()) {
      const scene = new T.Scene(), sky = PJ.sun.userData.sky; { const h = new T.HemisphereLight(sky.color, sky.groundColor, sky.intensity * DIM), s = new T.DirectionalLight(PJ.sun.color, PJ.sun.intensity * DIM); s.position.set(7, 18, 5); scene.add(h, s); }
      const w = (k, a) => Math.sin(2 * Math.PI * k + a), wav = (x) => (0.6 * w(x / L.P, n * 2.1) + 0.4 * w(2 * x / L.P, n * 1.3 + 1) + 0.15 * w(5 * x / L.P, n)) * L.wave;
      const H = (x, z) => { const k = (L.z0 - z) / (L.z0 - L.z1); return L.h0 + (L.h1 - L.h0) * Math.sin(k * Math.PI / 2) + wav(x) * smooth(0, 0.8, k); };
      const put = (g, m, x, y, z, s, sy) => { for (const d of [-L.P, 0, L.P]) { const o = new T.Mesh(g, m); o.position.set(x + d, y, z); o.scale.set(s, sy, s); o.rotation.y = put.a; scene.add(o); } }; // three times, so that the strip repeats without a seam
      // the ground of this layer: dark between the trunks, green on the hills
      const g = new T.PlaneGeometry(L.P * 1.5, L.z0 - L.z1, 150, 12).rotateX(-Math.PI / 2).translate(0, 0, (L.z0 + L.z1) / 2), gp = g.attributes.position, gc = new Float32Array(gp.count * 3), c = new T.Color();
      for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), y = H(x, z); gp.setY(i, y); if (n < 2) c.set(0x2c6b38); else c.set(0x5da344).lerp(new T.Color(0x86c653), smooth(0.3, 1, (L.z0 - z) / (L.z0 - L.z1)) * (0.8 + 0.2 * w(9 * x / L.P, z * 0.23))).lerp(HAZE, L.haze); gc.set([c.r, c.g, c.b], i * 3); }
      g.setAttribute('color', new T.BufferAttribute(gc, 3)); g.computeVertexNormals();
      if (n) scene.add(new T.Mesh(g, own(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))));
      else { g.translate(0, 0, -3.4); scene.add(new T.Mesh(g, own(new T.MeshLambertMaterial({ vertexColors: true })))); } // the first layer stands on the village's grass
      const along = (gap0, gap1, f) => { const N = Math.round(L.P / ((gap0 + gap1) / 2)), q = L.P / N; for (let i = 0; i < N; i++) { put.a = rnd() * 6.283; f(-L.P / 2 + (i + 0.5 + r(-0.16, 0.16)) * q); } };
      for (const [z, a, d] of L.rows || []) along(2.7, 3.3, (x) => { const s = r(a, d); put(pick(trees)[0], treeMat, x, 0, z + r(-0.7, 0.7), s, s); });
      if (L.feet) along(2, 3.6, (x) => { if (rnd() < 0.7) { const s = r(1.1, 1.7); put(pick(bushes)[0], treeMat, x, 0, -42.1 + r(-0.3, 0.3), s, s); } });
      if (L.crowns) for (let z = L.from || L.z0 - 0.8; z > L.z1 + 0.5; z -= 2.3) along(2.7, 3.5, (x) => {
        if (rnd() > L.crowns) return;
        const s = r(1.6, 2.5), sy = s * r(0.95, 1.25), k = ball.clone(), col = new Float32Array(bp.count * 3), base = pick(GREENS).clone().lerp(HAZE, L.haze);
        for (let i = 0; i < bp.count; i++) { c.copy(base).multiplyScalar(0.55 + 0.5 * smooth(-0.6, 0.9, bp.getY(i))); col.set([c.r, c.g, c.b], i * 3); }
        k.setAttribute('color', new T.BufferAttribute(col, 3)); put(k, own(new T.MeshLambertMaterial({ vertexColors: true })), x, H(x, z) + sy * 0.4, z, s, sy);
      });
      // the picture: up on it is (0, cos, -sin) in the world; `lo` is the foot of the layer
      scene.updateMatrixWorld(true); const lo = L.h0 * cs - L.z0 * sn - (n ? 1.2 : 0.35); let hi = lo; const v = new T.Vector3();
      scene.traverse((o) => { if (o.isMesh && Math.abs(o.position.x) < L.P) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); hi = Math.max(hi, v.y * cs - v.z * sn); } } });
      hi += 0.25; const px = Math.ceil((hi - lo) * W / L.P / 2) * 2; gl.setSize(W, px, false);
      const cam = new T.OrthographicCamera(-L.P / 2, L.P / 2, (hi - lo) / 2, -(hi - lo) / 2, 1, 400), mid = (hi + lo) / 2;
      cam.position.set(0, mid * cs + sn * 200, -mid * sn + cs * 200); cam.up.set(0, cs, -sn); cam.lookAt(0, mid * cs, -mid * sn); // looking along (0, -sin, -cos)
      gl.setClearColor(n < 2 ? 0x2f6f35 : n < 5 ? 0x4d9a48 : 0x7ab893, 0); gl.render(scene, cam);
      const G = gl.getContext(), buf = new Uint8Array(W * px * 4); G.readPixels(0, 0, W, px, G.RGBA, G.UNSIGNED_BYTE, buf);
      let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
      res.push({ P: L.P, z: L.z0, y: L.h0, foot: +(L.h0 * cs - L.z0 * sn - lo).toFixed(3), tall: +(hi - lo).toFixed(3), w: W, h: px, raw: btoa(s) });
    }
    return { pitch: 18, dim: DIM, layers: res };
  });
  await b.close(); fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(require('os').tmpdir() + '/hutan');
  r.layers.forEach((l, i) => { fs.writeFileSync(`${tmp}/${i}.raw`, Buffer.from(l.raw, 'base64')); delete l.raw; }); fs.writeFileSync(tmp + '/m.json', JSON.stringify(r));
  console.log(execFileSync('python3', ['-I', '-c', `
import json,sys
from PIL import Image
t,out=sys.argv[1:]; m=json.load(open(t+'/m.json')); G=8; ims=[]
for i,l in enumerate(m['layers']):
    a=Image.frombytes('RGBA',(l['w'],l['h']),open(f'{t}/{i}.raw','rb').read()).transpose(Image.FLIP_TOP_BOTTOM)
    r,g,b,al=[c.resize((l['w']//2,l['h']//2),Image.BOX) for c in a.split()] # each channel by itself: the clear pixels keep their green, so edges have no dark rim
    ims.append(Image.merge('RGBA',(r,g,b,al)))
H=sum(i.height+2*G for i in ims); H=(H+3)//4*4; S=Image.new('RGBA',(2048,H),(77,154,72,0)); y=0
for i,l in zip(ims,m['layers']):
    # the rows just outside a strip repeat its edge, so smaller versions of the picture do not mix two strips
    S.paste(i.crop((0,0,2048,1)).resize((2048,G)),(0,y)); S.paste(i,(0,y+G)); S.paste(i.crop((0,i.height-1,2048,i.height)).resize((2048,G)),(0,y+G+i.height))
    l['v']=[round(1-(y+G+i.height)/H,6),round(1-(y+G)/H,6)]; y+=i.height+2*G; del l['w'],l['h']
S.save(out+'/hutan.png',optimize=True); json.dump(m,open(out+'/hutan.json','w'),separators=(',',':')); print(S.size, max(S.getchannel('G').getextrema()), max(S.getchannel('R').getextrema()))
`, tmp, out]).toString()); fs.rmSync(tmp, { recursive: true }); console.log(fs.statSync(out + '/hutan.png').size, fs.readFileSync(out + '/hutan.json', 'utf8'));
})().catch((e) => { console.error(String(e).slice(0, 1200)); process.exit(1); });
