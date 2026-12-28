#!/usr/bin/env python3
"""The test version of the game for claude.ai ("Panen Jaya - Uji Peta Baru"), built into a folder of its own.

    python3 preview/buat_versi_uji.py <output folder> [play.json of preview/uji_main_penuh.js, FEST=2]

Differences from the game: three.js from jsDelivr, no .glb (that host does not serve them, the .json next to them do), no sw.js / js/pwa.js / manifest,
its own save (KEY), and a button that starts at any farm level. The saves behind that button are what the ordinary player of uji_main_penuh.js had bought
when it reached that level, with money for the next one; preview/uji_simpanan_level.json keeps them, and is written again when a play.json is given.
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]).resolve()
SAVES = ROOT / 'preview/uji_simpanan_level.json'
KEY, CDN = 'panen-jaya-uji-peta', 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
assert ROOT not in OUT.parents and OUT != ROOT, 'outside the repo, please'

if len(sys.argv) > 2:
    play = json.load(open(sys.argv[2]))
    farm_price = {b[2]: b[3] for b in play['buys'] if b[1] == 'farm'}
    fest = {'on': True, 'stage': 5, 'open': False, 'cash': 0, 'got': {}, 'help': True, 'told': True, 'seen': True, 'done': False}
    bought_at = {b[2] + 1: b[0] for b in play['buys'] if b[1] == 'farm'} # play['farm'] is rounded to 0.1 min. Lv 9: money for the first stage of the festival
    spots = [('Lv 1', 0, 0, {})] + [(f'Lv {lv}', t, farm_price.get(lv, 1.6e8) * 1.3, {}) for lv, t in sorted(bought_at.items())]
    spots.append(('Festival', play['fest'][4], 0, {'fest': fest}))
    spots.append(('Rumah Mewah', play['house'][4], 0, {'fest': {**fest, 'done': True}, 'house': {'lv': 5, 'open': False, 'cash': 0, 'got': {}}}))
    out = []
    for name, at, money, more in spots:
        levels = {}
        for t, d, lv, *_ in play['buys']:
            if t <= at + 1e-6:
                levels[d] = max(levels.get(d, 0), lv)
        shelf = {k: 12 for k, need in (('rice', None), ('egg', 'coop'), ('milk', 'cow')) if levels.get(need) or (need is None and at)}
        out.append([name, {'money': round(money), 'levels': levels, 'paid': {}, 'tables': shelf, 'stack': [], 'seenIntro': True, 'seenShop': bool(levels.get('mill')), 'layout': 12, **more}])
    SAVES.write_text('[\n' + ',\n'.join(json.dumps(x, separators=(',', ':'), ensure_ascii=False) for x in out) + '\n]\n')

saves = json.load(open(SAVES))
if OUT.exists():
    assert (OUT / 'js/uji.js').exists(), f'{OUT} is not an old test version'
    shutil.rmtree(OUT)

skip = {'.glb', '.blend', '.md', '.py', '.mjs', '.txt', '.jpg'}
files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', 'assets', 'js', 'style.css'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
for f in filter(None, files):
    if Path(f).suffix in skip or f == 'js/pwa.js':
        continue
    (OUT / f).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / f, OUT / f)

for p in (OUT / 'js').glob('*.js'):
    s = p.read_text()
    if 'panen-jaya-v1' in s:
        p.write_text(s.replace('panen-jaya-v1', KEY))

html = (ROOT / 'index.html').read_text()
def put(old, new):
    global html
    assert html.count(old) == 1, old
    html = html.replace(old, new)
put('"./lib/three.module.js"', f'"{CDN}build/three.module.js"')
put('"./lib/addons/"', f'"{CDN}examples/jsm/"')
put('<title>Panen Jaya</title>', '<title>Panen Jaya - Uji Peta Baru</title>')
put('<meta name="claude:search" content="Panen Jaya is', '<meta name="claude:search" content="Test version of Panen Jaya with a new farm map and a button to start at any farm level. Panen Jaya is')
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n', '', html)
put('<div id="loading">', '''<button type="button" id="btnUji">🧪 Pilih level</button>

<div id="uji" class="hidden">
  <div class="panel wide">
    <h2>Versi uji: peta baru</h2>
    <p class="small">Mulai dari level mana? Isi farm mengikuti pemain biasa di level itu, dan uangnya cukup untuk naik ke level berikutnya. Progres di versi uji ini diganti; game utama tidak tersentuh.</p>
    <div id="ujiList"></div>
    <button type="button" id="ujiClose" class="big plain">Tutup</button>
  </div>
</div>

<div id="loading">''')
put('<script type="module" src="js/pwa.js"></script>', '')
put('<script type="module" src="js/main.js"></script>', '<script src="js/uji.js"></script>\n<script type="module" src="js/main.js"></script>')
(OUT / 'index.html').write_text(html)
with open(OUT / 'style.css', 'a') as f:
    f.write('''
/* only in the test version */
#uji { position: fixed; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center; background: rgba(20,40,10,.45); }
#uji.hidden { display: none; }
#ujiList { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 12px 0; }
#ujiList button { min-height: 48px; border: 0; border-radius: 12px; background: #4caf3f; color: #fff; font: inherit; font-weight: 700; font-size: 16px; cursor: pointer; }
#ujiList button:nth-child(n+10) { background: #d9822b; }
#btnUji { position: fixed; left: 10px; bottom: calc(10px + env(safe-area-inset-bottom)); z-index: 5; min-height: 44px; padding: 0 14px; border: 3px solid #fff; border-radius: 14px; background: rgba(30,40,30,.7); color: #fff; font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
.houseview #btnUji, .festbuild #btnUji, .festnight #btnUji, .shopping #btnUji { visibility: hidden; }
''')
(OUT / 'js/uji.js').write_text('''// Only in the test version: start at any farm level. Runs before main.js; the chosen save is put in place after the reload, because the game saves itself while the page goes.
{
  const KEY = %s, SAVES = %s;
  const $ = (id) => document.getElementById(id), pick = KEY + '-pilih';
  try {
    const n = localStorage.getItem(pick);
    if (n !== null) {
      localStorage.removeItem(pick);
      let old = {}; try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* none yet */ }
      const look = Object.fromEntries(['hero', 'top', 'tops'].filter((k) => k in old).map((k) => [k, old[k]])); // the farmer stays
      localStorage.setItem(KEY, JSON.stringify({ hero: 'Nara', ...look, ...SAVES[n][1] }));
    }
  } catch (e) { /* storage blocked: the game starts from the beginning */ }
  SAVES.forEach(([name], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = name;
    b.addEventListener('click', () => { try { localStorage.setItem(pick, i); location.reload(); } catch (e) { b.textContent = 'Tidak bisa'; } });
    $('ujiList').append(b);
  });
  $('btnUji').addEventListener('click', () => $('uji').classList.remove('hidden'));
  $('ujiClose').addEventListener('click', () => $('uji').classList.add('hidden'));
}
''' % (json.dumps(KEY), SAVES.read_text().strip()))
n = [p for p in OUT.rglob('*') if p.is_file()]
print(len(n), 'files', round(sum(p.stat().st_size for p in n) / 1e6, 1), 'MB', [s[0] for s in saves])
