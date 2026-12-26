// Balance report (20 Dec 2026), based on sim_ekonomi.js: every purchase with when it became available, when bought,
// price ÷ income at both times and payback (price ÷ income gained). usage: node preview/sim_seimbang.js [hours]
// Economy simulation in the real game code (index.html?debug): from a fresh save, buy what pays back fastest
// (Δ income / price); things that add no income (bag, shoes, workers, farm, ...) are bought once they cost at most
// GATE s of income. Needs `python3 -m http.server 8765` in the repo root and Playwright.
// usage: node preview/sim_ekonomi.js [noMill|x] ['{"spd":{"base":5000,"growth":2.6},"speeds":[1,1.2,1.4,1.6,1.8]}']
const { chromium } = require('playwright');
(async () => {
  const noMill = false; const ov = { hours: +process.argv[2] || 6, ...JSON.parse(process.argv[3] || '{}') };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 400, height: 500 } });
  await p.goto('http://localhost:8765/index.html?debug');
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await p.waitForFunction(() => window.PJ, null, { timeout: 180000 });
  const out = await p.evaluate(([noMill, ov]) => {
    const { DEFS, state, totalProduction, productionOf, MILL_TIERS, PLANT_TIERS, BARNS, FARM_LEVELS } = PJ;
    const spd = DEFS.find((d) => d.id === 'mill_spd'), mlv = DEFS.find((d) => d.id === 'mill_lv');
    if (ov.spd) Object.assign(spd, ov.spd);
    if (ov.lv) mlv.prices = ov.lv;
    if (ov.speeds) ov.speeds.forEach((v, i) => { MILL_TIERS[i].speed = v; });
    if (ov.mill) DEFS.find((d) => d.id === 'mill').price = ov.mill;
    if (ov.kejuStep) PJ.CREAMERY_STEP.spd = ov.kejuStep; // e.g. {"kejuStep":0.1,"kejuSpeeds":[1,1.15,1.3,1.45,1.6]}
    if (ov.kueStep) PJ.BAKERY_STEP.spd = ov.kueStep; if (ov.kueSpeeds) ov.kueSpeeds.forEach((v,i)=>{PJ.BAKERY_TIERS[i].speed=v});
    if (ov.kejuSpeeds) ov.kejuSpeeds.forEach((v, i) => { PJ.CREAMERY_TIERS[i].speed = v; });
    for (const [id, o] of Object.entries(ov.defs || {})) Object.assign(DEFS.find((d) => d.id === id), o); // e.g. {"defs":{"farm":{"prices":[...]}}}
    const saved = JSON.stringify(state.levels);
    const L = state.levels; for (const k of Object.keys(L)) delete L[k];
    const lv = (id) => L[id] || 0;
    const farmLevel = () => 1 + lv('farm');
    const maxLevel = (d) => d.max ? d.max : d.capBy ? BARNS[d.capBy].tiers.at(-1).cap - BARNS[d.capBy].start : d.inf ? Infinity : d.prices ? d.prices.length : 1;
    const price = (d) => { const l = lv(d.id); if (d.inf) return l === 0 && d.first ? d.first : Math.round(d.base * d.growth ** l); return d.prices ? d.prices[l] : d.price; };
    const tierIdx = (t) => Math.min(lv(BARNS[t].tierId), BARNS[t].tiers.length - 1);
    const locked = (d) => {
      if (d.capBy && BARNS[d.capBy].start + lv(d.id) >= BARNS[d.capBy].tiers[tierIdx(d.capBy)].cap) return true;
      if (d.tier) { const t = BARNS[d.tier].tiers[lv(d.id) + 1]; if (t && t.farm > farmLevel()) return true; }
      if (d.plantTier) { const t = PLANT_TIERS[d.plantTier][lv(d.id) + 1]; if (t && t.farm > farmLevel()) return true; }
      return false;
    };
    const avail = (d) => !(ov.noKue && /bakery|kue/.test(d.id)) && !(noMill && /mill/.test(d.id)) && lv(d.id) < maxLevel(d) && d.req.every((r) => lv(r) > 0) && (!d.farm || farmLevel() >= d.farm) && !PJ.layout.isLocked(d);
    // the first income: the player sells padi by hand (2 plots at the start make little), give 1 padi/s worth
    let t = 0, money = 0, log = [], seen = {}, rows = [], marks = [1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8], hit = {};
    const inc = () => Math.max(totalProduction(), 0.3);
    for (let n = 0; n < 3000 && t < 3600 * (ov.hours || 6); n++) {
      const I = inc();
      let best = null, bs = -1;
      for (const d of DEFS) {
        if (!avail(d)) continue;
        const sk = d.id + ':' + lv(d.id); if (!(sk in seen)) seen[sk] = [t, I];
        const pr = price(d);
        const k0 = L.up_keju, first = d.id === 'creamery' && !lv('creamery'); // Meja Keju starts at Meja Susu's level
        if (first) L.up_keju = Math.max(lv('up_keju'), lv('up_milk'));
        const c0 = L.up_kue, firstK = d.id === 'bakery' && !lv('bakery'); if (firstK) L.up_kue = Math.max(lv('up_kue'), lv('up_egg'));
        L[d.id] = lv(d.id) + 1; const g = totalProduction() - I; L[d.id]--; if (!L[d.id]) delete L[d.id];
        if (firstK) { if (c0 === undefined) delete L.up_kue; else L.up_kue = c0; }
        if (first) { if (k0 === undefined) delete L.up_keju; else L.up_keju = k0; }
        let s = g > 1e-9 ? g / pr : (pr <= 60 * I ? 1e9 / pr : -1); // GATE: no-income things first once they cost ≤ 60 s
        if (s > bs) { bs = s; best = d; }
      }
      if (!best) break;
      const pr = price(best);
      if (money < pr) { t += (pr - money) / I; money = pr; }
      money -= pr;
      const before = I;
      if (best.id === 'creamery' && !lv('creamery')) L.up_keju = Math.max(lv('up_keju'), lv('up_milk')); // as completeUnlock
      if (best.id === 'bakery' && !lv('bakery')) L.up_kue = Math.max(lv('up_kue'), lv('up_egg'));
      L[best.id] = lv(best.id) + 1;
      const after = inc();
      const sk = best.id + ':' + (lv(best.id) - 1), [ta, Ia] = seen[sk] || [t, before];
      rows.push([best.id, lv(best.id), +(ta / 60).toFixed(1), +(t / 60).toFixed(1), Math.round(pr), +(pr / Ia).toFixed(0), +(pr / before).toFixed(0), after > before + 1e-9 ? +(pr / (after - before) / 60).toFixed(1) : null]);
      for (const m of marks) if (!hit[m] && after >= m) hit[m] = Math.round(t);
      if (/mill|farm$/.test(best.id) || best.id === 'worker_field' || (n % 25 === 0))
        log.push(`${(t / 60).toFixed(1)}m ${best.id} L${lv(best.id)} price ${Math.round(pr)} income ${before.toFixed(1)} -> ${after.toFixed(1)} rice ${productionOf('rice').toFixed(1)}`);
    }
    const share = { kue: productionOf('kue'), rice: productionOf('rice'), egg: productionOf('egg'), milk: productionOf('milk'), keju: productionOf('keju') };
    const res = { rows, share, minutesToIncome: Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / 60).toFixed(1)])), final: { t: +(t / 3600).toFixed(1), income: inc(), levels: { ...L } }, log };
    for (const k of Object.keys(L)) delete L[k]; Object.assign(L, JSON.parse(saved));
    return res;
  }, [noMill, ov]);
  console.log(JSON.stringify(out.minutesToIncome), JSON.stringify(out.share));
  console.log('id lv availMin boughtMin price priceSecAtAvail priceSecAtBuy paybackMin');
  for (const r of out.rows) console.log(r.join(' '));
  console.log(JSON.stringify(out.final));
  await b.close();
})();
