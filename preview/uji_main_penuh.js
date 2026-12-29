// The whole game played from an empty farm to Farm Lv9 by players of different skill (owner, 27 Dec 2026: "balancing ... real tes dari yang paling perfect sampai ke
// pemain biasa tapi tidak ceroboh juga").   node preview/uji_main_penuh.js <sempurna|mahir|biasa|santai> [seed] [most game minutes]
// Nothing is bought or carried by script: the bot walks with the joystick around everything that stops people, harvests, stands on the pads, serves the
// checkout, walks to the Papan Upgrade and buys there one tap at a time. The players differ in how fast they react, how often they look at the board, how well they choose
// and how often they look away. Game time runs as fast as the machine can (50 ms a step). Prints a table per farm level; everything goes to $OUT/<player>_<seed>.json
// Needs `python3 -m http.server 8765` in the repo root and Playwright. PORT for another version, FEST=1: on until
// the fifth stage of the festival is built and the event was held, FEST=2: until the farmer's house is at level 5.
const { chromium } = require('playwright'), fs = require('fs');
const [who = 'biasa', seed = '1', most = '150'] = process.argv.slice(2);
const PLAYERS = { // react = s before each new thing, tap = s per tap, look = s between visits to the board, away = [every, how long] s not playing, best = how often the best choice is made, farm = how much
// more money they expect from a bigger farm (share of what they earn)
  sempurna: { react: 0.1, tap: 0.35, look: 8, away: null, best: 1, farm: 1.2 },
  mahir: { react: 0.5, tap: 0.8, look: 15, away: [400, 6], best: 0.8, farm: 0.6 },
  biasa: { react: 1.1, tap: 1.4, look: 35, away: [150, 10], best: 0.5, farm: 0.4 },
  santai: { react: 2, tap: 2, look: 70, away: [90, 20], best: 0.35, farm: 0.4 },
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 160 } });
  p.on('pageerror', (e) => { console.log('SALAH', e.stack.slice(0, 500)); process.exit(1); });
  await p.addInitScript((seed) => { // the same luck for the same seed
    let q = seed * 48271 % 2147483647; Math.random = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
  }, +seed + 11);
  await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html?debug`);
  await p.waitForFunction(() => window.PJ && document.querySelector('#loading.gone'), null, { timeout: 90000 });
  await p.evaluate(() => { document.querySelectorAll('#pick button').forEach((x, i) => i || x.click()); });
  await p.evaluate(async ([P, most, OV]) => {
    if (OV.stages) { const { FEST_STAGES } = await import('./js/festival.js'); OV.stages.forEach((v, i) => { FEST_STAGES[i].price = v; }); }
    if (OV.house) { const { HOUSE_LEVELS } = await import('./js/house.js'); OV.house.forEach((v, i) => { HOUSE_LEVELS[i].price = v; }); }
    // how much more of the barns' goods the festival and the house ask for: OV='{"goods":[1.2,1.5]}'
    if (OV.goods) { const { FEST_STAGES } = await import('./js/festival.js'), { HOUSE_LEVELS } = await import('./js/house.js'); [FEST_STAGES, HOUSE_LEVELS].forEach((l, i) => { for (const { goods } of l) for (const k in goods) if (k !== 'beras') goods[k] = Math.round(goods[k] * OV.goods[i] / 10) * 10; }); }
    for (const d of PJ.DEFS) if (OV[d.id]) Object.assign(d, OV[d.id]); // other prices to try: OV='{"farm":{"prices":[...]}}'

    PJ.renderer.render = () => {}; PJ.gfx.beforeRender = () => {};
    PJ.THREE.AnimationMixer.prototype.update = function () { return this; }; // looks only: half of the time went into moving arms and labels nobody sees
    const css = document.createElement('style'); css.textContent = 'body > *:not(canvas) { display: none !important; }'; document.head.append(css);
    const S = PJ.state, lv = (id) => S.levels[id] || 0, rnd = Math.random, hyp = Math.hypot, canvas = PJ.renderer.domElement, D = Object.fromEntries(PJ.DEFS.map((d) => [d.id, d]));
    let t = 0; const timers = [];
    window.setTimeout = (f, ms = 0, ...a) => { timers.push([t + ms / 1000, f, a]); return -1; }; // in game time (the bills on their way to the wallet)
    const R = window.R = { t: 0, farm: [[1, 0]], buys: [], mins: [], shelf: {}, act: {}, done: false, stuck: 0 };
    // ---- walking: a way around everything on a grid, then the joystick
    const G = 0.3; let joy = false;
    const ev = (type, x, y) => canvas.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: x, clientY: y }));
    const stop = () => { if (joy) { ev('pointerup', 80, 80); joy = false; } };
    const push = (dx, dz) => { if (!joy) { ev('pointerdown', 80, 80); joy = true; } const l = hyp(dx, dz) || 1; ev('pointermove', 80 + 50 * dx / l, 80 + 50 * dz / l); };
    function route(to) {
      const B = PJ.BOUNDS, W = Math.floor((B.x1 - B.x0) / G) + 1, H = Math.floor((B.z1 - B.z0) / G) + 1, free = new Uint8Array(W * H).fill(1), r = 0.36;
      for (const c of PJ.colliders) { if (c.x0 === undefined) continue;
        for (let j = Math.max(0, Math.ceil((c.z0 - r - B.z0) / G)); j <= Math.min(H - 1, Math.floor((c.z1 + r - B.z0) / G)); j++) for (let i = Math.max(0, Math.ceil((c.x0 - r - B.x0) / G)); i <= Math.min(W - 1, Math.floor((c.x1 + r - B.x0) / G)); i++) free[j * W + i] = 0; }
      const cell = (q) => { const i0 = Math.round((q.x - B.x0) / G), j0 = Math.round((q.z - B.z0) / G); let b = -1, bd = 1e9; for (let j = Math.max(0, j0 - 4); j <= Math.min(H - 1, j0 + 4); j++) for (let i = Math.max(0, i0 - 4); i <= Math.min(W - 1, i0 + 4); i++) if (free[j * W + i]) { const d = hyp(i - i0, j - j0); if (d < bd) { bd = d; b = j * W + i; } } return b; };
      const a = cell(PJ.player.pos), z = cell(to); if (a < 0 || z < 0) return [to];
      const from = new Int32Array(W * H).fill(-1), q = [z]; from[z] = z;
      for (let h = 0; h < q.length && from[a] < 0; h++) { const c = q[h], i = c % W, j = (c - i) / W; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + dx, y = j + dz; if (x < 0 || y < 0 || x >= W || y >= H) continue; const n = y * W + x; if (!free[n] || from[n] >= 0 || (dx && dz && (!free[j * W + x] || !free[y * W + i]))) continue; from[n] = c; q.push(n); } }
      if (from[a] < 0) return [to];
      const out = []; for (let c = a; c !== z; c = from[c]) out.push({ x: B.x0 + (c % W) * G, z: B.z0 + Math.floor(c / W) * G });
      return [...out.slice(1), to];
    }
    // ---- what to do
    let job = null, path = null, wait = 1, looked = -99, away = P.away ? P.away[0] : 1e9, lastBuy = 0, stand = 0, jobT = 0, want = null, save = null;
    const bag = () => PJ.player.stack, near = (o, d = 0.35) => hyp(o.x - PJ.player.pos.x, o.z - PJ.player.pos.z) < d;
    const income = () => { const m = R.mins.slice(-2); return Math.max(0.5, m.length ? m.reduce((s, x) => s + x.inc, 0) / m.length : 0.5); };
    const note = (id, cost) => { R.buys.push([+(t / 60).toFixed(2), id, lv(id), cost, Math.round(t - lastBuy)]); lastBuy = t; if (id === 'farm') R.farm.push([1 + lv('farm'), +(t / 60).toFixed(1)]); };
    let spent = 0;
    // how good an upgrade looks: seconds until it has paid for itself. What brings no money by itself is guessed the way a player would
    function pays(d, o, I) {
      if (PJ.hold?.fix.includes(d.id)) return o.cost / (0.35 * I);
      if (o.gain > 0) return o.cost / Math.max(1e-9, Math.min(1, I / Math.max(o.before, 1e-9)) * o.gain);
      if (d.farmUp) return o.cost / (P.farm * I);
      if (/^(worker_|kasir$|crew_)/.test(d.id)) return o.cost / (0.4 * I);
      if (d.worker) return o.cost / (0.1 * I);
      if (d.lane || d.id === 'kasir_spd') return o.cost / ((PJ.lanes.every((l) => l.queue.length >= 4) ? 0.4 : 0.03) * I);
      if (d.id === 'bag' || d.id === 'shoes') return o.cost / ((lv('worker_field') ? 0.06 : 0.3) * I);
      return o.cost / (0.05 * I);
    }
    let festT = -999; const FEST = OV.fest;
    function choose() { // on the board or thinking about it: the upgrade to buy now, or null
      const I = income(), all = PJ.DEFS.filter((d) => PJ.listed(d)).map((d) => { PJ.upg.mult = 1; const o = PJ.offerOf(d, 1); return o.n ? { d, o, pay: pays(d, o, I) } : null; }).filter(Boolean);
      const can = all.filter((x) => x.o.cost <= S.money); save = null;
      // building pads are bought on the land: money is kept for one that is nearly paid
      const pad = [...PJ.buyPads.values()].filter((q) => !q.locked).map((q) => PJ.priceOf(q.def) - (S.paid[q.def.id] || 0)).filter((c) => c < S.money + 90 * I).sort((a, b) => a - b)[0] || 0;
      const ok = can.filter((x) => x.o.cost <= S.money - pad || x.o.cost < 8 * I);
      all.sort((a, b) => a.pay - b.pay);
      if (rnd() < P.best) { // the best one, also when it has to be saved for
        const top = all[0]; if (!top) return null;
        const w = (top.o.cost - S.money) / I;
        if (w > 0 && w < 150) { save = top.d.id; return ok.filter((x) => x.o.cost < 0.1 * top.o.cost || x.pay < w).sort((a, b) => a.pay - b.pay)[0] || null; }
        return ok.sort((a, b) => a.pay - b.pay)[0] || null;
      }
      // as most people do: what the message at the bottom says, something new, a bigger farm, else anything that does not take all the money
      const hint = ok.find((x) => PJ.hold?.fix.includes(x.d.id)); if (hint) return hint;
      const fresh = ok.find((x) => !x.o.L0 && !x.d.inf) || ok.find((x) => x.d.farmUp); if (fresh) return fresh;
      const farm = all.find((x) => x.d.farmUp); if (farm && farm.o.cost < S.money + 120 * I) return ok.filter((x) => x.o.cost < 0.08 * farm.o.cost)[0] || null;
      const some = ok.filter((x) => x.o.cost < 0.6 * S.money && x.pay < 1800); return some[Math.floor(rnd() * some.length)] || null;
    }
    const plants = () => [PJ.mill, PJ.creamery, PJ.bakery].filter(Boolean), val = (k) => PJ.itemValue(k);
    const shelfOf = (k) => Object.values(PJ.stalls).find((s) => s.item === k), plantOf = (k) => plants().find((m) => m.cfg.input === k);
    const ripe = () => PJ.plots.filter((q) => q.ripe);
    // where things in the bag can go: [pad, room, worth of one]
    function drops(k) { const out = [], s = shelfOf(k), m = plantOf(k); if (s && s.table.space > 0) out.push([s.sellPad, s.table.space, val(k) * (s.table.count > s.table.cap * 0.6 ? 0.3 : 1)]);
      if (m && m.hopper.space > 0) { const q = PJ.PRODUCERS[m.cfg.item](); out.push([m.dropPad, m.hopper.space, val(m.cfg.item) / q.use * (m.hopper.count > m.hopper.cap * 0.6 ? 0.2 : 0.9)]); }
      if (PJ.truck?.wants?.({ has: (x) => x === k, count: 1 })) { try { out.push([PJ.truck.pad, 10, val(k) * 1.5]); } catch (e) { /* */ } }
      if (FEST && PJ.festival.need && PJ.festival.need(k) > 0) out.push([PJ.festival.dropPad, PJ.festival.need(k), val(k) * 2.5] /* people bring what the list still misses */);
      return out; }
    function think() {
      const st = bag(), pos = PJ.player.pos, sp = PJ.player.speed, I = income(), far = (o) => hyp(o.x - pos.x, o.z - pos.z);
      // buildings on their land
      for (const q of PJ.buyPads.values()) { const c = PJ.priceOf(q.def) - (S.paid[q.def.id] || 0); if (!q.locked && c <= S.money) return { kind: 'bangun', to: q, id: q.def.id, lv: lv(q.def.id), cost: c }; }
      // the board
      if (t - looked > P.look && lv('field2') + S.money > 0 && !PJ.farmAnim) { want = choose(); if (P.look) looked = t; if (want) return { kind: 'papan', to: PJ.upg.pad }; }
      const jobs = [], l0 = PJ.lanes[0];
      if (l0?.servePad && l0.queue.length) jobs.push({ kind: 'kasir', to: l0.servePad, worth: (l0.queue.length * 3 * val('rice') + 5) / (far(l0.servePad) / sp + 2 * l0.queue.length) * 1.5 });
      const types = [...new Set(st.items.map((o) => o.userData.type))];
      for (const k of types) { const n = st.items.filter((o) => o.userData.type === k).length; for (const [pad, room, v] of drops(k)) jobs.push({ kind: 'antar', to: pad, item: k, worth: Math.min(n, room) * v / (far(pad) / sp + 1.2) }); }
      if (st.space > 0) {
        const src = [[PJ.trayPad, PJ.barns.egg?.stack, 'egg'], [PJ.cratePad, PJ.barns.milk?.stack, 'milk'], ...plants().map((m) => [m.takePad, m.stack, m.cfg.item])];
        for (const [pad, s, k] of src) if (pad && s && s.count >= Math.min(4, st.cap)) { const best = drops(k).sort((a, b) => b[2] - a[2])[0]; if (best) { const n = Math.min(st.space, s.count, best[1]); jobs.push({ kind: 'ambil', to: pad, src: s, worth: n * best[2] / ((far(pad) + hyp(pad.x - best[0].x, pad.z - best[0].z)) / sp + 2.5) }); } }
        const r = ripe(), best = r.length > 2 && drops('rice').sort((a, b) => b[2] - a[2])[0];
        if (best) { const n = Math.min(st.space, r.length, best[1] + 4), q = r.sort((a, b) => far(a) - far(b))[0]; if (st.count < st.cap * 0.9) jobs.push({ kind: 'panen', to: q, worth: n * best[2] / ((far(q) + hyp(q.x - best[0].x, q.z - best[0].z) + n * 0.8) / sp + 1) }); }
      }
      // the festival (FEST=1): now and then to its board with the money, unless an upgrade pays back soon
      const F = S.fest || {};
      if (FEST && lv('farm') >= 8 && (F.done ? FEST > 1 && !((S.house?.lv || 0) >= 5) : true) && t - festT > 60 + P.look && !PJ.festival.busy) { const o = PJ.DEFS.filter((d) => PJ.listed(d)).map((d) => { PJ.upg.mult = 1; const q = PJ.offerOf(d, 1); return q.n ? pays(d, q, I) : 1e9; }).sort((a, b) => a - b)[0];
        if (!F.on || !(F.done ? S.house?.open : F.open) || o > (P.best > 0.6 ? 900 : 420) || rnd() < 0.3) return { kind: 'festival', to: { x: 23.76, z: -1.35 } }; festT = t; }
      if (!jobs.length) return null;
      jobs.sort((a, b) => b.worth - a.worth);
      // the best one, or one of the three best
      return rnd() < Math.max(P.best, 0.5) ? jobs[0] : jobs[Math.floor(rnd() * Math.min(3, jobs.length))];
    }
    function end() { stop(); job = path = null; stand = 0; wait = P.react * (0.5 + rnd()); }
    function bot(dt) {
      if ((away -= dt) < 0) { stop(); if (away < -P.away[1]) away = P.away[0] * (0.5 + rnd()); return; }
      if (PJ.festival.event) { PJ.festival.skip(); document.querySelector('#festEndOk').click(); stop(); return; } // the event itself takes a minute more
      if (PJ.farmAnim || PJ.festival.busy) { stop(); return; }
      if ((wait -= dt) > 0) { R.act.pikir = (R.act.pikir || 0) + dt; return; }
      if (!job) { job = think(); jobT = 0; path = null; if (!job) { wait = 0.7; R.act.kosong = (R.act.kosong || 0) + dt; return; } }
      R.act[job.kind] = (R.act[job.kind] || 0) + dt; jobT += dt;
      if (jobT > (job.kind === 'papan' ? 120 : 40)) { R.stuck++; (R.where ||= []).push([+(t / 60).toFixed(1), job.kind, job.id || '', +PJ.player.pos.x.toFixed(1), +PJ.player.pos.z.toFixed(1), +job.to.x.toFixed(1), +job.to.z.toFixed(1)]); return end(); }
      const st = bag();
      if (job.kind === 'panen') { // from plot to plot until the bag is full
        if (st.space <= 0) return end();
        if (!job.to.ripe) { const r = ripe().sort((a, b) => hyp(a.x - PJ.player.pos.x, a.z - PJ.player.pos.z) - hyp(b.x - PJ.player.pos.x, b.z - PJ.player.pos.z))[0]; if (!r || jobT > 25) return end(); job.to = r; path = null; }
        if (near(job.to, 1.6)) { push(job.to.x - PJ.player.pos.x, job.to.z - PJ.player.pos.z); return; }
      }
      if (job.kind === 'bangun' && lv(job.id) > job.lv) { note(job.id, job.cost); return end(); } // paid while still walking on the pad
      const there = job.to.contains ? near(job.to, 0.3) : near(job.to, 0.5);
      if (!there) { stand = 0; path ||= route(job.to); while (path.length > 1 && near(path[0], 0.32)) path.shift(); if (path.length === 1 && near(path[0], 0.2)) { stop(); } else push(path[0].x - PJ.player.pos.x, path[0].z - PJ.player.pos.z); if (jobT % 6 < dt) path = null; return; }
      stop(); stand += dt;
      if (job.kind === 'bangun') { if (lv(job.id) > job.lv) { note(job.id, job.cost); return end(); } if (stand > 6) return end(); return; }
      if (job.kind === 'papan') {
        if (!PJ.upg.open) { if (stand > 2.5) end(); return; }
        if ((job.tap = (job.tap ?? P.tap) - dt) > 0) return; job.tap = P.tap * (0.7 + 0.6 * rnd());
        const w = want || choose(); want = null; if (!w) return end();
        const m = S.money, L = lv(w.d.id); PJ.upg.mult = 1; if (w.d.capBy && w.o.cost < 0.03 * m) PJ.upg.mult = 10; PJ.buyUpgrade(w.d, true); if (lv(w.d.id) > L) { spent += m - S.money; note(w.d.id, m - S.money); } if (w.d.farmUp) return end(); return;
      }
      if (job.kind === 'festival') { // tap by tap in the list
        if (!PJ.festival.open) { if (stand > 2.5) { festT = t; end(); } return; }
        if ((job.tap = (job.tap ?? P.tap) - dt) > 0) return; job.tap = P.tap; job.n = (job.n || 0) + 1;
        const at = (a) => document.querySelector(`#festBody [data-act="${a}"]:not([disabled])`), sw = document.querySelector('#festBody .switch:not(.on)');
        const q = at('hold') || at('stage') || at('house') || (S.fest?.done ? null : at('event')) || sw || (job.paid ? null : at('payall')); if (!q || job.n > 6) { festT = t; return end(); }
        if (q.dataset.act === 'payall') job.paid = true; q.click(); return;
      }
      if (job.kind === 'kasir') { if (stand > 3 && !PJ.lanes[0].queue.length || stand > 20 || !PJ.lanes[0].servePad) end(); return; }
      if (job.kind === 'antar') { if (!st.items.some((o) => o.userData.type === job.item) || stand > 1.5 && !drops(job.item).some((x) => x[0] === job.to) || stand > 5) end(); return; }
      if (job.kind === 'ambil') { if (st.space <= 0 || stand > 0.8 && job.src.count < 2 || stand > 4) end(); }
    }
    // ---- the clock: every frame is 50 ms of game time
    const upd = PJ.festival.update.bind(PJ.festival); let sec = 0, m0 = 0, paid0 = 0, seen = new WeakSet(), sold = 0, value = 0;
    PJ.festival.update = (dt) => { upd(dt); t += dt; R.t = t; bot(dt); for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= t) { const [, f, a] = timers.splice(i, 1)[0]; f(...a); }
      for (const c of PJ.customers) if (c.state === 'leave' && !seen.has(c)) { seen.add(c); sold++; value += c.value; }
      const F = 1 + lv('farm'); for (const s of Object.values(PJ.stalls)) { const o = (R.shelf[F] ||= {})[s.item] ||= [0, 0]; o[0]++; if (!s.table.count) o[1]++; }
      if ((S.fest?.stage || 0) > (R.fest ||= []).length) R.fest.push(+(t / 60).toFixed(1));
      if (S.fest?.done && !R.tamat) R.tamat = +(t / 60).toFixed(1);
      if ((S.house?.lv || 0) > (R.house ||= []).length) R.house.push(+(t / 60).toFixed(1));
      if ((sec += dt) >= 60) { R.mins.push({ m: Math.round(t / 60), F, inc: value / sec, sold, money: S.money, fest: S.fest?.on ? { st: S.fest.stage, open: S.fest.open, cash: S.fest.cash, got: { ...S.fest.got } } : 0, crowd: PJ.customers.length, queue: PJ.lanes.reduce((n, l) => n + l.queue.length, 0) }); sec = 0; value = 0; sold = 0; }
      if (!R.done && (t > most * 60 || (FEST ? (FEST > 1 ? R.house?.length >= 5 : R.tamat) : F >= 9 && t > R.farm.at(-1)[1] * 60 + 60))) { R.done = true; stop(); } };
    const ch = new MessageChannel(); let cb = null, now = performance.now() + 100; window.requestAnimationFrame = (f) => { cb = f; ch.port2.postMessage(0); return 1; };
    ch.port1.onmessage = () => { const f = cb; cb = null; if (!R.done && f) { now += 50; f(now); } };
  }, [PLAYERS[who], +most, { ...JSON.parse(process.env.OV || '{}'), fest: +process.env.FEST || 0 }]);
  const t0 = Date.now(), out = process.env.OUT || '/tmp'; let r;
  for (;;) { await new Promise((f) => setTimeout(f, 2000)); r = await p.evaluate(() => R); fs.writeFileSync(`${out}/${process.env.TAG || ''}${who}_${seed}.json`, JSON.stringify(r)); if (r.done) break; }
  report(who + ' ' + seed, r, (Date.now() - t0) / 1000); await b.close();
})();
function report(name, r, s) {
  const first = (id) => r.buys.find((x) => x[1] === id)?.[0] ?? '-';
  console.log(`${name}: ${(r.t / 60).toFixed(0)} menit bermain (${s.toFixed(0)} dtk), Farm:`, r.farm.map(([l, m]) => `Lv${l} ${m}`).join('  '), '| macet', r.stuck, JSON.stringify((r.where || []).slice(0, 6)));
  if (r.fest?.length) console.log('  festival, tahap selesai di menit:', r.fest.join(' '), '| tamat', r.tamat, r.house?.length ? '| rumah ' + r.house.join(' ') : '');
  const total = Object.values(r.act).reduce((a, b) => a + b, 0); console.log('  dibeli menit ke:', ['kasir', 'worker_field', 'cow', 'truck', 'mill', 'creamery', 'crew_cow', 'worker_creamery', 'bakery', 'crew_coop', 'worker_bakery'].map((id) => `${id} ${first(id)}`).join(', '));
  console.log('  waktu pemain:', Object.entries(r.act).map(([k, v]) => `${k} ${Math.round(v / total * 100)}%`).join(', '));
  for (let i = 0; i < r.farm.length; i++) {
    const [l, a] = r.farm[i], z = r.farm[i + 1]?.[1] ?? r.t / 60, B = r.buys.filter((x) => x[0] > a && x[0] <= z && !x[1].startsWith('more_')), M = r.mins.filter((x) => x.m > a && x.m <= z), W = B.map((x) => x[4]);
    console.log(`  Lv${l}: ${(z - a).toFixed(1)} mnt, beli ${B.length} (${(B.length / Math.max(0.1, z - a)).toFixed(1)}/mnt), tunggu terlama ${Math.max(0, ...W)} dtk, uang/dtk ${M.length ? `${Math.round(M[0].inc)} → ${Math.round(M.at(-1).inc)}` : '-'}, rak kosong ${Object.entries(r.shelf[l] || {}).map(([k, [n, e]]) => `${k} ${Math.round(e / n * 100)}%`).join(' ')}`);
  }
}
