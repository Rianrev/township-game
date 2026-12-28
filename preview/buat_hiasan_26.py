#!/usr/bin/env python3
"""Hiasan untuk denah tugas 26 → assets/models/tugas21/Panen_Jaya_26_Peta.json. Jalankan: python3 preview/buat_hiasan_26.py
Setiap taman punya nama, level awal dan akhir, dan isinya: (model, x, z, rotasi, skala). Taman yang sama di dua level tetap berdiri.
Skrip ini memeriksa tabrakan dengan jalan tanah, bangunan, kandang, sawah, petak, pagar dan sesama hiasan; jalur pegawai diperiksa uji_rute.js."""
import json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
DIR = ROOT + 'assets/models/tugas21/'
SPEC = json.load(open(DIR + 'Ukuran.json'))['assets']
MAIN = open(ROOT + 'js/main.js', encoding='utf-8').read()
row = lambda m, xs, z, rot=0, s=1: [(m, x, z, rot, s) for x in xs]
col = lambda m, x, zs, rot=90, s=1: [(m, x, z, rot, s) for z in zs]
G = [
  # --- utara dan barat laut ---
  ('Bunga Gerbang', 1, 9, row('flower_bed', [-3.75, -1.7, 0.35], -10.05, 0, .9)),
  ('Sudut Palem', 1, 4, [('tree_4', -8.0, -9.3, 20, .9), ('tree_5', -5.9, -9.6, 60, .9), ('bush_1', -8.7, -7.2, 0, 1.1), ('flower_round', -7.4, -5.2, 0, 1), ('bench', -5.3, -5.2, 90, 1),
      ('bush_2', -8.6, -3.4, 30, .9), ('bicycle', -5.6, -2.4, 80, .9), ('tuft', -6.4, -7.4, 0, 1.2), ('flowers', -8.6, -5.2, 0, 1.2), ('flowers', -6.4, -3.6, 0, 1.1)]),
  ('Jalan Batu', 1, 2, [('stepping_stones', -5.45, .05, 0, .95), ('flowers', -5.9, 1.3, 0, 1.2), ('tuft', -5.1, -1.0, 0, 1)]),
  ('Taman Pancuran', 5, 9, [('tree_4', -14.7, -9.2, 10, 1), ('tree_5', -12.6, -9.7, 40, .95), ('tree_4', -10.3, -9.3, 70, .95), ('tree_5', -8.2, -9.7, 0, .85), ('fountain', -12.0, -6.4, 0, 1.15),
      ('bench', -14.3, -6.4, 90, 1), ('bench', -9.7, -6.4, -90, 1), ('bush_1', -15.6, -7.6, 0, 1.1), ('bush_2', -7.9, -7.2, 20, 1), ('planter', -14.0, -5.1, 0, .95), ('planter', -10.0, -5.1, 0, .95)]
      + row('flower_bed', [-15.0, -12.9, -10.8, -8.7], -3.55, 0, .95)),
  ('Saung Teduh', 5, 9, [('gazebo', -13.3, -.6, 0, 1), ('cart', -10.6, 1.9, 8, .95), ('flower_round', -15.0, 2.3, 0, .9), ('bush_1', -15.6, .4, 0, 1), ('stepping_stones', -13.2, 1.7, 90, .9), ('flowers', -11.8, 3.0, 0, 1.2), ('flowers', -12.4, 1.2, 40, 1.2), ('lamp_post', -9.9, -1.6, 0, 1)]),
  # --- Lv1-4: sawah di tengah ---
  ('Sumur Timur', 1, 1, [('well', 4.5, 2.7, 0, 1), ('garden_bed', 3.4, 5.0, 0, .95), ('garden_bed', 3.4, 6.3, 0, .95), ('tree_1', 6.3, 3.4, 0, .85), ('tree_3', 6.2, 6.1, 0, .85), ('flowers', 2.4, 2.4, 0, 1.3), ('flowers', 1.7, 6.6, 0, 1.2), ('tuft', 5.6, 1.9, 0, 1.1)]),
  ('Sumur Timur', 2, 2, [('well', 4.5, 2.7, 0, 1), ('garden_bed', 3.4, 5.0, 0, .95), ('garden_bed', 3.4, 6.3, 0, .95), ('garden_bed', 3.4, 7.6, 0, .95), ('tree_1', 6.3, 3.4, 0, .85), ('tree_3', 6.2, 6.1, 0, .85), ('hay', 6.0, 8.6, 10, 1), ('flowers', 2.4, 2.4, 0, 1.3), ('flowers', 1.7, 8.6, 0, 1.2), ('tuft', 5.6, 1.9, 0, 1.1)]),
  ('Barat Sawah', 1, 1, [('scarecrow', -4.7, 3.7, 0, 1), ('cart', -5.0, 5.9, 12, .95), ('tree_1', -7.9, 3.6, 0, .85), ('tree_2', -7.6, 5.9, 0, .9), ('flowers', -8.7, 2.1, 0, 1.3), ('flowers', -5.2, 7.0, 0, 1.2), ('tuft', -6.2, 2.6, 0, 1.2)]),
  ('Barat Sawah', 2, 2, [('scarecrow', -6.6, 3.7, 0, 1), ('cart', -7.0, 8.4, 12, .95), ('tree_1', -8.2, 3.6, 0, .8), ('tree_2', -8.0, 6.2, 0, .85), ('flowers', -8.7, 2.1, 0, 1.3), ('flowers', -8.5, 8.4, 0, 1.2), ('tuft', -6.2, 5.6, 0, 1.2)]),
  ('Selatan Sawah', 3, 3, row('garden_bed', [-7.6, -5.4, -3.2], 9.95, 0, .95) + row('flower_bed', [-7.6, -5.4, -3.2], 11.6, 0, .95) + [('well', -.9, 10.4, 0, 1), ('hay', -9.3, 9.9, 80, .9), ('bench', -.9, 11.8, 180, .95), ('scarecrow', -9.3, 6.6, 0, .85)]),
  ('Selatan Sawah', 4, 4, row('flower_bed', [-7.4, -5.2], 13.5, 0, .95) + row('garden_bed', [-3.0, -.8], 13.5, 0, .95) + [('well', -9.4, 13.4, 0, 1), ('scarecrow', -9.6, 7.0, 0, .85), ('cart', 1.7, 13.4, 5, .95)]),
  ('Kolam Timur', 3, 3, [('pond', 9.9, 8.8, 0, .95), ('bench', 9.9, 11.3, 180, 1), ('tree_3', 11.8, 4.2, 0, .8), ('flower_bed', 9.4, 2.8, 0, .9), ('flower_round', 9.3, 5.2, 0, .9), ('tree_1', 11.7, 6.4, 0, .75), ('bush_1', 12.0, 11.7, 0, .9), ('flowers', 7.7, 10.9, 0, 1.2)]),
  ('Kebun Kandang', 4, 6, col('garden_bed', 8.6, [8.6, 10.7], 90, .95)),
  ('Kaki Kandang', 4, 4, row('flower_bed', [4.4, 6.6], 13.3, 0, .95) + [('tree_5', 9.0, 13.6, 0, .8), ('hay', 10.8, 13.6, 20, .95)]),
  # --- timur laut: di sebelah truk ---
  ('Taman Truk', 4, 5, [('tree_3', 18.4, -9.8, 0, .8), ('tree_3', 18.3, -5.4, 0, .85)] + col('flower_bed', 18.4, [-3.2, -1.1, 1.0, 3.1], 90, .95) + [('bush_1', 18.6, 5.0, 0, .9)]),
  ('Taman Truk', 6, 8, [('tree_3', x, z, 0, .9) for x in (19.6, 21.7) for z in (-9.4, -7.0)] + [('tree_3', 18.3, -5.0, 0, .85), ('pond', 21.0, -3.0, 0, .95), ('bench', 21.0, -.9, 180, 1), ('bush_2', 18.3, -1.2, 0, 1), ('flower_bed', 18.4, .9, 0, .9), ('flower_bed', 20.6, .9, 0, .9), ('flower_bed', 22.7, .9, 0, .9)]),
  ('Taman Truk', 9, 9, [('tree_3', x, z, 0, .9) for x in (18.6, 20.9, 23.2) for z in (-9.5,)] + [('tree_3', 23.2, -6.9, 0, .9), ('pond', 19.9, -5.0, 0, .9), ('bush_1', 22.8, -4.6, 0, 1), ('bush_2', 17.2, -3.4, 0, 1), ('flower_round', 21.4, -7.3, 0, .8)]),
  ('Bunga Pabrik Keju', 6, 9, row('flower_bed', [17.75, 19.85, 21.95], 3.6, 0, .95)),
  # --- Lv5+: halaman pabrik, jalan angkut dan sekitar sawah ---
  ('Halaman Giling', 5, 9, [('hay', -14.6, 9.3, 0, .95), ('hay', -13.5, 9.35, 8, .95), ('fruit_crates', -12.2, 9.3, 0, .9)]),
  ('Tepi Jalan', 5, 6, row('flower_bed', [-13.8], 11.15, 0, .95) + row('flower_bed', [-7.1, -5.0, -2.9, -.8], 11.15, 0, .95) + [('lamp_post', -11.7, 11.2, 0, 1), ('lamp_post', -8.4, 11.2, 0, 1)]),
  ('Tepi Jalan', 7, 9, row('hedge', [-14.7, -12.85], 10.7, 0, .85) + row('hedge', [-7.2], 10.7, 0, .85) + [('lamp_post', -11.65, 10.7, 0, 1), ('lamp_post', -8.4, 10.7, 0, 1), ('lamp_post', 9.9, 14.2, 0, 1), ('lamp_post', -.6, 14.2, 0, 1)]
      + row('hedge', [-14.0], 14.25, 0, .85) + row('hedge', [-5.4, -3.6, -1.8], 14.25, 0, .85) + row('hedge', [8.6], 14.25, 0, .85)),
  ('Alun-alun Pabrik', 7, 9, [('flower_round', 8.7, 8.9, 0, 1), ('bench', 8.7, 10.5, 180, .95), ('planter', 7.5, 7.5, 0, 1), ('planter', 9.9, 7.5, 0, 1)]),
  ('Dapur dan Keju', 7, 9, [('fruit_crates', -2.6, 10.5, 8, .95), ('hay', 18.2, 10.7, 0, .95), ('hay', 19.3, 10.7, 10, .95)]),
  ('Bukit Kincir', 5, 9, [('windmill', -15.45, 21.4, 0, .95), ('scarecrow', -15.5, 16.8, 0, .85), ('flowers', -15.4, 19.1, 0, 1.2)] + col('garden_bed', -4.45, [15.95, 18.15, 20.35, 22.55], 90, .95)),
  ('Kebun Selatan', 5, 5, [('well', -1.0, 18.2, 0, 1), ('pond', 11.0, 20.3, 0, 1), ('bench', 11.0, 22.6, 180, 1), ('tree_5', -2.3, 23.4, 0, .85), ('tree_1', 14.6, 22.8, 0, .9), ('tree_4', 17.2, 22.6, 0, .85)] + row('flower_bed', [2.6, 4.8, 7.0], 15.9, 0, .95)
      + [('garden_bed', x, z, 0, .95) for z in (18.2, 20.2) for x in (2.2, 4.5, 6.8)] + row('garden_bed', [.2, 2.5, 4.8, 7.1], 23.4, 0, .95) + [('tree_3', 18.1, z, 0, .85) for z in (15.4, 17.6, 19.8)]),
  ('Kebun Selatan', 6, 6, [('well', -1.0, 18.2, 0, 1), ('pond', 10.6, 20.8, 0, 1), ('bench', 10.6, 23.1, 180, 1), ('tree_5', -2.3, 23.4, 0, .85)] + row('flower_bed', [2.6, 4.8, 7.0], 15.9, 0, .95)
      + [('garden_bed', x, z, 0, .95) for z in (18.2, 20.2) for x in (2.2, 4.5, 6.8)] + row('garden_bed', [.2, 2.5, 4.8, 7.1], 23.4, 0, .95)),
  ('Kebun Selatan', 7, 9, [('well', -2.75, 18.2, 0, 1), ('pond', 10.8, 21.2, 0, .97), ('bench', 10.8, 23.4, 180, 1), ('bush_1', -2.8, 20.4, 0, 1), ('flowers', -2.7, 16.4, 0, 1.2)] + row('garden_bed', [-.6, 1.9, 4.4, 6.9], 24.1, 0, .95)),
  ('Timur Kandang', 6, 6, [('tree_3', 23.2, -6.4, 0, .75)]),
  ('Timur Kandang', 7, 7, [('tree_3', 24.6, z, 0, .75) for z in (-6.8, -3.6)] + [('bush_1', 24.5, 14.2, 0, 1), ('hay', 24.6, 12.4, 0, .9)]),
  ('Timur Kandang', 8, 8, [('tree_3', 27.9, z, 0, .85) for z in (13.2, 15.6, 18.0, 20.4)] + [('tree_3', x, z, 0, .9) for x in (25.4, 27.7) for z in (-9.2, -6.8, -4.4)] + col('flower_bed', 28.0, [0.4, 2.6, 4.8, 7.0], 90, .95) + [('gazebo', 25.6, 2.4, 0, .95), ('stepping_stones', 25.6, 4.8, 90, .9), ('flower_round', 25.6, 7.4, 0, .9), ('beehives', 27.9, 10.6, 0, .95)]),
  # --- Lv9 ---
  ('Kebun Jeruk', 9, 9, [('tree_3', x, z, 0, .95) for x in (29.4, 31.8, 34.2) for z in (13.6, 16.0, 18.4)] + [('beehives', 30.2, 20.8, 0, 1), ('beehives', 32.4, 20.8, 0, 1), ('well', 34.0, 22.4, 0, 1), ('tree_4', 28.4, 24.6, 0, .85), ('tree_1', 31.0, 24.4, 0, .9), ('tree_5', 34.2, 25.4, 0, .85)]),
  ('Bunga Selatan', 9, 9, row('flower_bed', [-14.6, -12.4, -10.2, -8.0, 1.2, 3.4, 5.6, 7.8, 13.6, 15.8, 18.0, 20.2, 22.4, 24.6], 26.6, 0, .95) + [('tree_3', -16.2, 26.2, 0, .85), ('tree_5', -5.6, 26.2, 0, .85), ('tree_1', 10.8, 26.4, 0, .85)]),
  ('Bunga Festival', 9, 9, row('flower_bed', [25.4, 27.6, 29.8, 32.0, 34.2], 11.0, 0, .95)),
  ('Taman Timur', 9, 9, [('tree_3', x, z, 0, 1) for x in (28.8, 31.4, 34.0) for z in (-9.0, -6.4)] + [('gazebo', 31.2, .6, 0, 1.1), ('stepping_stones', 31.2, 3.2, 90, 1), ('flower_round', 31.2, 5.8, 0, 1.1), ('bench', 28.6, 2.6, 90, 1), ('bench', 33.8, 2.6, -90, 1), ('tree_1', 28.4, 7.8, 0, .9), ('tree_2', 34.2, 7.8, 0, .9), ('bush_1', 29.0, -3.4, 0, 1.1), ('bush_2', 33.6, -3.4, 0, 1.1), ('cart', 28.6, 5.4, 10, 1), ('flower_bed', 31.2, -3.3, 0, .95)]),
]
EXTRA = { # sebelum penggilingan dibeli
  'plaza_kecil': (1, 4, [('planter', -4.95, -4.0, 0, 1), ('planter', -4.95, -6.5, 0, 1), ('fruit_crates', -5.3, -7.9, 0, .9)]),
  'plaza_besar': (5, 9, [('flower_round', -6.4, -4.6, 0, .9), ('planter', -5.0, -3.2, 0, 1), ('planter', -5.0, -6.2, 0, 1), ('bush_1', -6.6, -2.7, 0, .9)]),
}
# ---- pemeriksaan ----
FLAT = {'stepping_stones', 'tuft', 'flowers', 'stone'}
S = .85
def box(m, x, z, rot, s):
    a = SPEC[m]; w = (a['maxXYZ'][0] - a['minXYZ'][0]) * S * s / 2; d = (a['maxXYZ'][2] - a['minXYZ'][2]) * S * s / 2
    c, n = abs(math.cos(math.radians(rot))), abs(math.sin(math.radians(rot))); hw, hd = w * c + d * n, w * n + d * c
    if m.startswith('tree'): hw = hd = .35  # hanya batangnya yang menghalangi
    return x - hw, x + hw, z - hd, z + hd
hit = lambda a, b, m=0: a[0] < b[1] + m and a[1] > b[0] - m and a[2] < b[3] + m and a[3] > b[2] - m
dirt = []
for l in MAIN[MAIN.index('const DIRT = ['):MAIN.index('].map(([lv, x0')].split('\n'):
    for q in re.findall(r"\[(\d), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)(?:, (\d+))?(, \(\) => festival)?", l): dirt.append((int(q[0]), *map(float, q[1:5]), int(q[5] or 0), bool(q[6])))
plan = json.load(open(ROOT + 'prompt_chatgpt/26_peta_hasil/Panen_Jaya_26_Denah.json'))['level']
ON_DIRT = {'Halaman Giling', 'Alun-alun Pabrik', 'Dapur dan Keju', 'Jalan Batu'}
bad = 0
def check(lv, name, items):
    global bad
    P = plan[str(lv)]; f = P['pagar']; out = []
    for it in items:
        b = box(*it); w = None
        if b[0] < f['x0'] + .1 or b[1] > f['x1'] - .1 or b[2] < f['z0'] + .1 or b[3] > f['z1'] - .1: w = 'di luar pagar'
        for k, r in P['benda'].items():
            if hit(b, r, .1) and it[0] not in FLAT and not (name.startswith('plaza') and 'Toko Olahan' in k): w = k
        if name not in ON_DIRT and it[0] not in FLAT:
            for l, x0, x1, z0, z1, until, fest in dirt:
                if x0 == -6.9 and name.startswith('plaza'): continue  # baru ada setelah penggilingan dibeli
                if l <= lv and not (until and lv >= until) and not fest and hit(b, (x0, x1, z0, z1)): w = f'tanah {x0} {x1} {z0} {z1}'
        if w: bad += 1; print(f'Lv{lv} {name} {it}: {w}')
        out.append((name, it, b))
    return out
out = {'versi': 1, 'catatan': 'Dibuat oleh preview/buat_hiasan_26.py; sawah: x dan z dihitung dari petak pertama'}
item = lambda name, it: {'model': it[0], 'x': it[1], 'z': it[2], 'rotasi': it[3], 'skala': it[4], 'area': name}
for lv in range(1, 10):
    here = [x for name, a, b, items in G if a <= lv <= b for x in check(lv, name, items)]
    for k, (a, b, items) in EXTRA.items():
        if a <= lv <= b: here += check(lv, k, items)
    for i, (n1, a, ba) in enumerate(here):
        for n2, c, bc in here[i + 1:]:
            if a[0] not in FLAT and c[0] not in FLAT and hit(ba, bc): bad += 1; print(f'Lv{lv} {n1} {a[:3]} kena {n2} {c[:3]}')
    out[f'lv{lv}'] = [item(name, it) for name, a, b, items in G if a <= lv <= b for it in items]
for k, (a, b, items) in EXTRA.items(): out[k] = [item(k, it) for it in items]
old = json.load(open(DIR + 'Panen_Jaya_23_Peta.json'))['sawah']  # hiasan di petak yang belum dibeli, dari tugas 23
out['sawah'] = {n: [{**it, 'x': round(it['x'] + 5.0, 3), 'z': round(it['z'] - 3.4, 3)} for it in v] for n, v in old.items()}
json.dump(out, open(DIR + 'Panen_Jaya_26_Peta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items() if k.startswith('lv')}, 'masalah:', bad)
