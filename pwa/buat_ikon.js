// The app icon, drawn from the game itself: Nara in front of a sun. Writes pwa/ikon-512.png, ikon-192.png, ikon-maskable-512.png (more room around it, Android cuts it
// into its own shape) and ikon-apple-180.png (no transparency, iOS rounds it).
// usage: node pwa/buat_ikon.js   needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } });
  await p.goto('http://localhost:8765/index.html?debug'); await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 60000 });
  const out = await p.evaluate(async () => {
    const { THREE } = PJ, N = 1024, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(N, N, false); r.toneMapping = PJ.renderer.toneMapping; r.toneMappingExposure = PJ.renderer.toneMappingExposure;
    const sc = new THREE.Scene(), sun = new THREE.DirectionalLight(0xfff1d6, 3.0); sun.position.set(-1.6, 2.6, 4); sc.add(sun, new THREE.HemisphereLight(0xffffff, 0xcfe8b0, 1.9));
    const hero = PJ.player.root ?? PJ.player.person.root; hero.position.set(0, 0, 0); hero.rotation.set(0, 0.22, 0); hero.scale.setScalar(1); sc.add(hero);
    PJ.player.stack?.anchor?.removeFromParent?.();
    const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 30), box = new THREE.Box3().setFromObject(hero), top = box.max.y, mid = 0.36; // the middle of the picture, this far below the top of the hat
    const shot = (k) => { hero.position.set(0, 0, 0); hero.rotation.set(0, 0.22, 0); /* the game moves it every frame */ cam.position.set(0, top - mid + 0.12, 2.45 / k); cam.lookAt(0, top - mid, 0); r.render(sc, cam); const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').drawImage(r.domElement, 0, 0); return c; };
    const draw = (size, round, k) => { // k: how much of the picture the subject fills
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
      if (round) { g.beginPath(); g.roundRect(0, 0, N, N, N * 0.22); g.clip(); }
      const sky = g.createLinearGradient(0, 0, 0, N); sky.addColorStop(0, '#ffd34d'); sky.addColorStop(1, '#ff9d2e'); g.fillStyle = sky; g.fillRect(0, 0, N, N);
      g.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.13; g.beginPath(); g.moveTo(N / 2, N * 0.5); g.arc(N / 2, N * 0.5, N, a, a + Math.PI / 12); g.fill(); }
      g.fillStyle = '#5fb544'; g.beginPath(); g.ellipse(N / 2, N * 1.3, N * 1.15, N * 0.56, 0, 0, 7); g.fill();
      g.shadowColor = 'rgba(80,40,0,.35)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.drawImage(shot(k), 0, 0, N, N);
      const o = document.createElement('canvas'); o.width = o.height = size; const h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, size, size); return o.toDataURL('image/png').split(',')[1];
    };
    return { 'ikon-512': draw(512, true, 1), 'ikon-192': draw(192, true, 1), 'ikon-maskable-512': draw(512, false, 0.82), 'ikon-apple-180': draw(180, false, 1) };
  });
  for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(__dirname, k + '.png'), Buffer.from(v, 'base64'));
  await b.close();
})().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
