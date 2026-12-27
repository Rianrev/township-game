// The forest and hills behind the village (js/forest.js): only from Farm Lv9 on, nothing in a house or on the way to a door, how much is drawn in the festival's
// views, and pictures of those views by day and by night, upright and on its side.
// usage: node preview/uji_hutan.js [port] [folder for screenshots]   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [port = 8765, dir] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  const ok = (what, v, more = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'SALAH', what, more); };
  const run = async (farm, w, h, tag) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/not loaded|not shown|error/i.test(m.text()) && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
    await p.route('**/*.glb', (r) => r.abort());
    await p.addInitScript((s) => localStorage.setItem('panen-jaya-v1', s), JSON.stringify({ money: 1e9, levels: { farm: farm - 1, field2: 5 }, paid: {}, tables: {}, stack: [], pos: [22, -0.2], hero: 'Nara', seenIntro: true, seenShop: true, layout: 11, fest: { on: true, stage: 5, open: false, cash: 0, got: {}, help: true, told: true, seen: true } }));
    await p.goto(`http://localhost:${port}/index.html?debug`); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone') && PJ.scene.getObjectByName('village_n0_fixed'), null, { timeout: 60000 }); await p.waitForTimeout(2500);
    if (farm < 9) { ok(`Farm Lv${farm}: belum dibuat`, await p.evaluate(() => !PJ.forest)); } else {
      await p.waitForFunction(() => PJ.scene.getObjectByName('forest_pictures') && PJ.scene.getObjectByName('stage_5_mesh'), null, { timeout: 40000 });
      if (tag === 'tegak') {
        const r = await p.evaluate(() => { // corners of the trees low enough to touch somebody or a wall
          const boxes = PJ.scene.children.filter((o) => /^village_n.*_(paint)$/.test(o.name)), V = new PJ.THREE.Vector3(), ray = new PJ.THREE.Raycaster(), hits = new Set();
          let n = 0; for (const m of PJ.forest.group.children) if (/^forest_-?\d/.test(m.name)) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 7) { V.fromBufferAttribute(a, i); if (V.y > 0.4 || V.z < -42) continue; n++; ray.set(new PJ.THREE.Vector3(V.x, 20, V.z), new PJ.THREE.Vector3(0, -1, 0)); if (ray.intersectObjects(boxes).length) hits.add([V.x.toFixed(0), V.z.toFixed(0)].join()); } }
          return { n, hits: [...hits] };
        });
        ok('tidak ada pohon di dalam rumah', r.n > 50 && !r.hits.length, JSON.stringify(r));
      }
      const V = { senja: [0.6, 3.0, 0], acara: [0.11, 6.6, 1], bangun: [0.5, 1.6, 0], rumah: [0.873, 0.6, 0] };
      for (const [name, [a, y, night]] of Object.entries(V)) {
        const n = await p.evaluate(([a, y, night]) => {
          PJ.steps = -1; const c = PJ.camera, d = Math.min(42, Math.max(21, 6 / (Math.tan(c.fov * Math.PI / 360) * c.aspect))); PJ.setNight(night);
          const draw = () => { c.position.set(30.2, y + d * Math.sin(a), -5.4 + d * Math.cos(a)); c.lookAt(30.2, y, -5.4); PJ._r.call(PJ.renderer, PJ.scene, c); return [PJ.renderer.info.render.calls, PJ.renderer.info.render.triangles]; };
          PJ._r ??= PJ.renderer.render; PJ.renderer.render = () => {}; PJ.renderer.shadowMap.autoUpdate = false;
          PJ.forest.group.visible = false; const x = draw(); PJ.forest.group.visible = true; const z = draw(); PJ.renderer.shadowMap.autoUpdate = true; return [x, z];
        }, [a, y, night]);
        console.log('     ', tag, name, `draw call ${n[0][0]} → ${n[1][0]}, segitiga ${(n[0][1] / 1000).toFixed(0)} → ${(n[1][1] / 1000).toFixed(0)} rb`);
        if (dir) await p.evaluate(() => { PJ._r.call(PJ.renderer, PJ.scene, PJ.camera); return document.getElementById('game').toDataURL('image/jpeg', 0.92); }).then((u) => require('fs').writeFileSync(`${dir}/hutan_${tag}_${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')));
      }
    }
    ok(`Farm Lv${farm} ${tag} tanpa error`, !errs.length, errs.join(' | ').slice(0, 300)); await p.close();
  };
  await Promise.all([run(9, 390, 844, 'tegak'), run(9, 1100, 510, 'rebah'), run(8, 390, 844, 'tegak8')]);
  console.log(bad ? bad + ' SALAH' : 'semua benar'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
