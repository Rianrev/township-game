"""Periksa peta hiasan Panen Jaya. Pakai: python3 periksa_hiasan.py Panen_Jaya_21_Peta.json [Ukuran.json]
Butuh zona_21.json di folder yang sama. Ukuran.json = ukuran model baru (skala paket), menimpa ukuran lama yang bernama sama."""
import json, math, os, sys
here = os.path.dirname(os.path.abspath(__file__))
Z = json.load(open(os.path.join(here, 'zona_21.json'), encoding='utf8'))
peta = json.load(open(sys.argv[1], encoding='utf8'))
S = Z['skala_paket_ke_game']
size = {k: (v['min'], v['max'], v.get('segitiga', 0)) for k, v in Z['model_lama'].items()}
if len(sys.argv) > 2:
    u = json.load(open(sys.argv[2], encoding='utf8')); u = u.get('assets', u)
    for k, v in u.items():
        if isinstance(v, dict) and 'minXYZ' in v:
            size[k] = ([a * S for a in v['minXYZ']], [a * S for a in v['maxXYZ']], v.get('triangles', 0))
A = Z['aturan']

def box(o):
    lo, hi, _ = size[o['model']]; s = o.get('skala', 1); a = math.radians(o.get('rotasi', 0)); c, n = math.cos(a), math.sin(a)
    if o['model'].startswith('tree_') : r = 0.35 * s; return [o['x'] - r, o['x'] + r, o['z'] - r, o['z'] + r]  # batang saja; tajuk diperiksa terpisah
    xs, zs = [], []
    for x in (lo[0], hi[0]):
        for z in (lo[2], hi[2]): xs.append((x * c + z * n) * s); zs.append((-x * n + z * c) * s)
    return [o['x'] + min(xs), o['x'] + max(xs), o['z'] + min(zs), o['z'] + max(zs)]

def crown(o):
    lo, hi, _ = size[o['model']]; s = o.get('skala', 1); r = max(hi[0], -lo[0], hi[2], -lo[2]) * s
    return [o['x'] - r, o['x'] + r, o['z'] - r, o['z'] + r] if o['model'].startswith('tree_') else box(o)

def hit(a, b, m=0): return a[0] < b[1] + m and a[1] > b[0] - m and a[2] < b[3] + m and a[3] > b[2] - m

def seg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L = dx * dx + dz * dz or 1; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L))
    return math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t)

total = 0
for lv in ('8', '9'):
    L, items, bad = Z['level'][lv], peta['lv' + lv], []
    for o in items:
        if o['model'] not in size: bad.append(f"model tidak dikenal: {o['model']}")
    items = [o for o in items if o['model'] in size]
    F = L['pagar']; m = A['jarak_dari_pagar']
    for o in items:
        b, k, h = box(o), crown(o), size[o['model']][1][1] * o.get('skala', 1); name = f"{o['model']} ({o['x']}, {o['z']})"
        if k[0] < F['x0'] + m or k[1] > F['x1'] - m or k[2] < F['z0'] + m or k[3] > F['z1'] - m: bad.append(f'{name}: terlalu dekat atau di luar pagar')
        for z in L['zona']:
            q = z['kotak']
            if hit(b, q, 0 if z['jenis'] == 'jalan' else A['jarak_dari_zona']): bad.append(f"{name}: menyentuh {z['nama']}")
            elif z['jenis'] in ('petak', 'barang', 'sawah') and h > A['tinggi_rendah'] and k[0] < q[1] and k[1] > q[0] and k[3] > q[3] and k[2] - A['bayangan_kamera'] * h < q[3] - 0.15 * (q[3] - q[2]):
                bad.append(f"{name}: menutupi {z['nama']} dari kamera (tinggi {h:.1f} m)")
        if h > A['tinggi_jalur_drone']:
            for j in L['jalur_drone']:
                if min(seg((o['x'], o['z']), a, c) for a, c in zip(j['titik'], j['titik'][1:])) < A['jarak_dari_jalur_drone']: bad.append(f"{name}: di bawah jalur drone {j['nama']}")
    for i, a in enumerate(items):
        for c in items[i + 1:]:
            if a.get('gabung') and a.get('gabung') == c.get('gabung'): continue
            if hit(box(a), box(c)): bad.append(f"{a['model']} ({a['x']}, {a['z']}) bertumpuk dengan {c['model']} ({c['x']}, {c['z']})")
    tri = sum(size[o['model']][2] for o in items); kinds = {o['model'] for o in items}
    B = A['batas'][lv]
    if len(items) > B['benda']: bad.append(f"benda {len(items)} > {B['benda']}")
    if tri > B['segitiga']: bad.append(f"segitiga {tri} > {B['segitiga']}")
    print(f"Farm Lv{lv}: {len(items)} benda, {len(kinds)} jenis, {tri} segitiga, {len(bad)} pelanggaran")
    for t in dict.fromkeys(bad): print('  -', t)
    total += len(bad)
sys.exit(1 if total else 0)
