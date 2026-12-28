// sim_tempo.js with the Festival Panen Raya on top (27 Dec 2026, not in the game yet): from Farm Lv9 on the player puts a share of
// the income into the stages, and every stage multiplies all income.
// usage: SNAP=1 node preview/sim_festival.js 9 '{"fest":[5e9,1e10,2e10,3e10,5e10],"share":0.4,"gift":1.1}'   (SNAP: income and goods a second every 20 min)
// LEVELS=file.json: writes [minute, income a second, levels] at Farm Lv9 and after every stage, for preview/uji_harga.js.
// Needs `python3 -m http.server 8765` in the repo root and Playwright.
const { chromium } = require('playwright');
(async () => {
  const [hours = 5, json = '{}', port = 8765, check] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  await p.goto(`http://localhost:${port}/index.html?debug`);
  await p.waitForFunction(() => window.PJ, null, { timeout: 180000 });
  const out = await p.evaluate(([hours, ov, check]) => {
    PJ.renderer.render = () => {};
    const { DEFS, state, PRODUCERS, itemValue, BARNS, PLANT_TIERS } = PJ, L = state.levels, D = Object.fromEntries(DEFS.map((d) => [d.id, d]));
    for (const [k, v] of Object.entries(ov.wup || {})) D['wup_' + k].prices = v;
    for (const [k, v] of Object.entries(ov.defs || {})) Object.assign(D[k], v);
    for (const k of Object.keys(L)) delete L[k];
    const lv = (id) => L[id] || 0, old = !!D.wspd_field;
    const SPD = [3.3, 3.8, 4.4, 5.0, 5.8, 6.6], CAP = [6, 10, 15, 25, 40, 60, 90, 120, 150], BAG = [8, 12, 16, 22, 30, 45, 65, 90, 120, 150], WALK = [4.2, 5, 5.8, 6.6];
    const WAY = { field: 16, coop: 12, cow: 16, mill: 20, creamery: 50, bakery: 45 }, WAY8 = [{ coop: 24, cow: 20 }, { coop: 28, cow: 22, creamery: 58 }], FAR = { cow: 1, creamery: 1, bakery: 1 };
    // items a second all workers of a kind can bring
    const carry = (kind) => {
      const crew = lv('worker_' + kind) ? 1 + lv('crew_' + kind) : 0;
      if (!crew) return 0;
      const load = PJ.WORKER_JOBS ? PJ.WORKER_JOBS[kind].load || 1 : { creamery: 3, bakery: 3 }[kind] || 1;
      let v, c, n = crew, fly = false;
      if (old) { v = SPD[lv('wspd_' + kind)]; c = CAP[lv('wbag_' + kind)] * load; } else {
        const i = lv('wup_' + kind);
        [v, c] = PJ.WORKER_LEVELS[i]; c *= load; n = PJ.workerUnits(kind, i); fly = i >= 12;
      }
      if (FAR[kind] && !fly && lv('farm') >= 5) v *= 1.35;
      const way = WAY8[lv('farm') - 7]?.[kind] || WAY[kind]; // the pens far away at Farm Lv8 / Lv9 (measured on foot, 26 Dec 2026)
      return n * c / (way * (fly ? 0.8 : 1) / v + (kind === 'field' ? c * (1.3 / v + 0.1) / (1 + ([0, 1, 2, 2, 2, 2][Math.floor(lv('wup_field') / 3)] || 0) * 0.8) : 0.22 * c / Math.ceil(c / 25)) + 0.8);
    };
    let fm = 1, made = {}; const income = (player = true) => { made = {};
      let hand = player ? (lv('worker_field') ? 0.5 : 0.85) * BAG[lv('bag')] / (16 / WALK[lv('shoes')] + 3) : 0, sum = 0; // the player carries what is worth most first
      const jobs = [], got = (t, n) => { M[t] = n; }, M = made, sell = (type, made, brought) => { const n = Math.min(made, brought), val = itemValue(type); sum += n * val; jobs.push([val, made - n]); got(type, n); return n; };
      const padi = PRODUCERS.rice().phys, F = Math.min(padi, carry('field'));
      if (lv('mill')) { const m = PRODUCERS.beras(); sell('beras', Math.min(m.phys, F / m.use), carry('mill')); } else sell('rice', padi, F);
      for (const [raw, kind, site, item, w] of [['egg', 'coop', 'bakery', 'kue', 'bakery'], ['milk', 'cow', 'creamery', 'keju', 'creamery']]) {
        if (!lv(kind)) continue;
        const e = PRODUCERS[raw]().phys, K = Math.min(e, carry(kind)), open = lv(site);
        sell(raw, open ? e / 2 : e, open ? K / 2 : K);
        if (open) { const m = PRODUCERS[item](); sell(item, Math.min(m.phys, Math.min(e / 2, K / 2 * (lv('crew_' + kind) ? 2 : 1)) / m.use), carry(w)); /* the Pengantar carries twice as much */ }
      }
      for (const [val, left] of jobs.sort((a, b) => b[0] - a[0])) { const n = Math.min(hand, left); sum += n * val; hand -= n; }
      // order truck: the reward of ORDER (goods in seconds of production per farm level, measured 26 Dec 2026), one truck in about
      // 250 s; without Pegawai Truk the player fills every second one
      const goods = [2.3, 2.3, 2.3, 2.3, 3.7, 13.3, 21.5, 25.9, 25.2][lv('farm')], W = (PJ.WORKER_LEVELS || [])[lv('wup_truck')]?.[2] * 0.7 || 0; // 0.7: moreMoney('truck')
      const order = lv('truck') ? (1 + (lv('worker_truck') ? W : 0)) * (PJ.ORDER.itemMult * goods + PJ.ORDER.bonus) * PJ.totalProduction() / 250 * (lv('worker_truck') ? 1 : 0.5) : 0;
      return fm * (Math.max(sum, 0.4) + (ov.noTruck ? 0 : order));
    };
    if (check) { // the fit: Farm Lv7, workers all at one level
      Object.assign(L, check); return [0, 2, 3, 5, 6, 8, 9, 11, 12, 14].map((i) => { for (const k of Object.keys(WAY)) L['wup_' + k] = i; return [i + 1, Math.round(income(false))]; });
    }
    const F = ov.fest || [], sh = ov.share || 0, gift = ov.gift || 1, done = [], snap = [], levels = []; let pot = 0;
 const maxL = (d) => d.max || (d.capBy ? BARNS[d.capBy].tiers.at(-1).cap - BARNS[d.capBy].start : d.inf ? Infinity : d.prices ? d.prices.length : 1);
    const price = (d) => { const l = lv(d.id); return d.inf ? (l === 0 && d.first ? d.first : d.base * d.growth ** l) : d.prices ? d.prices[l] : d.price; };
    const avail = (d) => lv(d.id) < maxL(d) && d.req.every((r) => lv(r) > 0) && (!d.farm || 1 + lv('farm') >= d.farm) && !PJ.layout.isLocked(d);
    const start = (id) => { const [a, z] = { mill: ['', ''], creamery: ['up_keju', 'up_milk'], bakery: ['up_kue', 'up_egg'] }[id] || []; if (a && !lv(id)) L[a] = Math.max(lv(a), lv(z)); };
    let t = 0, money = 0; const rows = [], hit = {}, seen = {};
    for (let n = 0; n < 4000 && t < hours * 3600; n++) {
      const I = income(); let best = null, bs = -1;
      for (const d of DEFS) {
        if (!avail(d)) continue;
        seen[d.id + lv(d.id)] ??= t;
        const pr = price(d), keep = { ...L };
        start(d.id); L[d.id] = lv(d.id) + 1; const g = income() - I;
        for (const k of Object.keys(L)) if (!(k in keep)) delete L[k]; Object.assign(L, keep);
        // no gain in money: when it costs little (a player likes to see new things: workers sooner than the rest)
        const s = Math.max(g > I * 1e-4 ? g / pr : 0, pr <= I * (d.worker || d.farmUp ? 150 : 45) ? 1e-3 * I / pr : 0)
          + (pr <= I * (d.worker ? 40 : d.farmUp || g <= I * 1e-4 ? 25 : 12) ? 10 + I / pr : 0); // cheap by now: at once
        if (s > bs && s > 0) { bs = s; best = d; }
      }
      if (!best) { const d = DEFS.filter(avail).sort((a, b) => price(a) - price(b))[0]; if (!d) break; best = d; }
      if (lv('farm') >= 8 && !levels.length) levels.push([Math.round(t / 60), Math.round(I), { ...L }]);
      const on = lv('farm') >= 8 && done.length < F.length, J = on ? I * (1 - sh) : I;
      const pr = price(best), wait = Math.max(3, (pr - money) / J);
      t += wait; money += wait * J - pr;
      if (on) { pot += wait * I * sh; while (pot >= F[done.length]) { pot -= F[done.length]; fm *= Array.isArray(gift) ? gift[done.length] : gift; done.push(Math.round((t - pot / (I * sh)) / 60)); levels.push([done.at(-1), Math.round(I), { ...L }]); } } // what is left goes into the next one
      if (t / 60 > 20 * (snap.length + 1)) { income(); snap.push([Math.round(t / 60), (I / 1e6).toFixed(2) + ' jt/s', Object.entries(made).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' ')].join(' ')); }
      start(best.id); L[best.id] = lv(best.id) + 1;
      rows.push([t / 60, best.id, lv(best.id), pr, pr / I, wait]);
      for (const m of [1e2, 1e3, 1e4, 1e5, 1e6, 1e7]) if (!hit[m] && income() >= m) hit[m] = +(t / 60).toFixed(0);
    }
    return { rows, hit, done, snap, levels };
  }, [+hours, JSON.parse(json), check ? JSON.parse(check) : null]);
  await b.close();
  if (check) return console.log(out.map((x) => x.join(': ')).join('  '));
  const { rows, hit, done, snap, levels } = out; if (process.env.LEVELS) require('fs').writeFileSync(process.env.LEVELS, JSON.stringify(levels)); console.log('festival', done.join(' ')); if (process.env.SNAP) console.log(snap.join('\n'));
  console.log('income reached at minute', JSON.stringify(hit));
  console.log('per 10 min (purchases without animals / longest wait s):', Array.from({ length: Math.min(30, hours * 6) }, (_, i) => { const r = rows.filter((x) => x[0] >= i * 10 && x[0] < i * 10 + 10 && !/^more_/.test(x[1])); return `${r.length}/${Math.round(Math.max(0, ...r.map((x) => x[5])))}`; }).join(' '));
  const at = (id, l) => { const r = rows.find((x) => x[1] === id && x[2] === l); return r ? Math.round(r[0]) : '-'; };
  console.log('farm', [1, 2, 3, 4, 5, 6, 7, 8].map((l) => at('farm', l)).join(' '), '| mill', at('mill', 1), 'creamery', at('creamery', 1), 'bakery', at('bakery', 1), 'truck', at('truck', 1));
  for (const k of ['field', 'coop', 'cow', 'mill', 'truck', 'creamery', 'bakery']) {
    if (rows.some((x) => x[1].startsWith('wup_'))) console.log(k.padEnd(9), 'hired', at('worker_' + k, 1), '| level 2-19:', Array.from({ length: 18 }, (_, i) => (i % 3 === 2 ? `[${at('wup_' + k, i + 1)}]` : at('wup_' + k, i + 1))).join(' '));
    else console.log(k.padEnd(9), 'hired', at('worker_' + k, 1), '| spd', [1, 2, 3, 4, 5].map((l) => at('wspd_' + k, l)).join(' '), '| bag', [1, 2, 3, 4, 5, 6, 7, 8].map((l) => at('wbag_' + k, l)).join(' '));
  }
  if (process.env.ROWS) for (const r of rows) console.log(r[0].toFixed(1), r[1], r[2], Math.round(r[3]), Math.round(r[4]), Math.round(r[5]));
})();
