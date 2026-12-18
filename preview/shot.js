const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const jobs = JSON.parse(process.argv[2]);
  for (const [q, out, w, h, dsf] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf || 1 });
    p.on('console', (m) => console.log('console:', m.text())); p.on('pageerror', (e) => console.log('err:', e.message));
    await p.goto(`http://localhost:8765/preview/viewer.html?w=${w}&h=${h}&${q}`);
    await p.waitForFunction('window.DONE', null, { timeout: 60000 });
    await p.screenshot({ path: out }); await p.close(); console.log('saved', out);
  }
  await b.close();
})();
