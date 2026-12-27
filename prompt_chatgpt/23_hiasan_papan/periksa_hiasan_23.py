"""Periksa denah hiasan Farm Lv1-9 (upgrade hanya di papan). Pakai: python3 periksa_hiasan_23.py Panen_Jaya_23_Peta.json
Butuh zona_23.json dan Ukuran.json (tugas 21) di folder yang sama."""
import json, math, os, sys
here = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: json.load(open(n, encoding='utf8'))
Z, U, peta = rd(os.path.join(here, 'zona_23.json')), rd(os.path.join(here, 'Ukuran.json'))['assets'], rd(sys.argv[1])
S, A = Z['skala_paket_ke_game'], Z['aturan']
size = {k: ([a * S for a in v['minXYZ']], [a * S for a in v['maxXYZ']], v['triangles']) for k, v in U.items()}
DATAR = set(A['boleh_diinjak'])

def box(o, crown=False):
    lo, hi, _ = size[o['model']]; s = o.get('skala', 1); x, z = o['x'], o['z']
    if o['model'].startswith('tree_'):
        r = max(hi[0], -lo[0], hi[2], -lo[2]) * s if crown else 0.35 * s
        return [x - r, x + r, z - r, z + r]
    a = math.radians(o.get('rotasi', 0)); c, n = math.cos(a), math.sin(a)
    xs = [(p * c + q * n) * s for p in (lo[0], hi[0]) for q in (lo[2], hi[2])]; zs = [(-p * n + q * c) * s for p in (lo[0], hi[0]) for q in (lo[2], hi[2])]
    return [x + min(xs), x + max(xs), z + min(zs), z + max(zs)]
hit = lambda a, b, m=0: a[0] < b[1] + m and a[1] > b[0] - m and a[2] < b[3] + m and a[3] > b[2] - m
inside = lambda a, b, m=0.02: a[0] >= b[0] - m and a[1] <= b[1] + m and a[2] >= b[2] - m and a[3] <= b[3] + m
height = lambda o: size[o['model']][1][1] * o.get('skala', 1)
nama = lambda o: f"{o['model']} ({o['x']}, {o['z']})"

def way(b, j):  # jarak terdekat kotak ke jalur
    d = 9
    for p, q in zip(j['titik'], j['titik'][1:]):
        n = max(1, math.ceil(math.hypot(q[0] - p[0], q[1] - p[1]) / 0.1))
        for i in range(n + 1):
            x, z = p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n
            d = min(d, math.hypot(max(b[0] - x, 0, x - b[1]), max(b[2] - z, 0, z - b[3])))
    return d

def clean(items, bad):
    ok = []
    for o in items:
        if o.get('model') not in size: bad.append(f"model tidak dikenal: {o.get('model')}")
        elif not 0.8 <= o.get('skala', 1) <= 1.3: bad.append(f'{nama(o)}: skala di luar 0,8-1,3')
        elif not o.get('area'): bad.append(f'{nama(o)}: tanpa area')
        else: ok.append(o)
    return ok

def stacked(items, bad):
    for i, a in enumerate(items):
        for c in items[i + 1:]:
            if not (a.get('gabung') and a.get('gabung') == c.get('gabung')) and hit(box(a), box(c), -0.01): bad.append(f'{nama(a)} bertumpuk dengan {nama(c)}')

def report(judul, items, batas, bad):
    tri = sum(size[o['model']][2] for o in items)
    if len(items) > batas['benda']: bad.append(f"benda {len(items)} > {batas['benda']}")
    if tri > batas['segitiga']: bad.append(f"segitiga {tri} > {batas['segitiga']}")
    print(f'{judul}: {len(items)} benda, {tri} segitiga, {len(bad)} pelanggaran')
    for t in dict.fromkeys(bad): print('  -', t)
    return len(bad)

total = 0; done = {}
for lv in Z['level']:  # daftar utama
    L, bad = Z['level'][lv], []; F = L['pagar']; m = A['jarak_dari_pagar']
    items = done[lv] = clean(peta.get('lv' + lv, []), bad)
    if not items: bad.append('daftar kosong')
    for o in items:
        b, k, h = box(o), box(o, True), height(o)
        if k[0] < F['x0'] + m or k[1] > F['x1'] - m or k[2] < F['z0'] + m or k[3] > F['z1'] - m: bad.append(f'{nama(o)}: terlalu dekat atau di luar pagar')
        for z in L['zona']:
            q, j = z['kotak'], z['jenis']
            if hit(b, q, 0 if j == 'jalan' else A['jarak_dari_zona']): bad.append(f"{nama(o)}: menyentuh {z['nama']}")
            elif j in ('petak', 'sawah', 'pasar') and h > A['tinggi_rendah'] and k[0] < q[1] and k[1] > q[0] and k[3] > q[3] and k[2] - A['bayangan_kamera'] * h < q[3] - 0.15 * (q[3] - q[2]):
                bad.append(f"{nama(o)}: menutupi {z['nama']} dari kamera (tinggi {h:.1f} m)")
        if o['model'] not in DATAR:
            for j in L['jalur_pegawai']:
                if way(b, j) < A['jarak_dari_jalur_pegawai']: bad.append(f"{nama(o)}: menghalangi {j['nama']}")
        if h > A['tinggi_jalur_drone']:
            for j in L.get('jalur_drone', []):
                if way([o['x'], o['x'], o['z'], o['z']], j) < A['jarak_dari_jalur_drone']: bad.append(f"{nama(o)}: di bawah jalur drone {j['nama']}")
    stacked(items, bad); total += report(f'Farm Lv{lv}', items, A['batas'][lv], bad)
for key, T in Z['tempat_kosong'].items():  # calon toko, bekas meja padi
    bad = []; items = clean(peta.get(key, []), bad)
    if not items: bad.append('daftar kosong')
    for o in items:
        if not inside(box(o, True), T['kotak']): bad.append(f'{nama(o)}: keluar dari tempatnya')
        if height(o) > T['tinggi_maks']: bad.append(f"{nama(o)}: lebih tinggi dari {T['tinggi_maks']} m")
        for lv in T['level']:
            for c in done[str(lv)]:
                if hit(box(o), box(c), -0.01): bad.append(f'{nama(o)} bertumpuk dengan {nama(c)} di Lv{lv}')
    stacked(items, bad); total += report(key, items, T['batas'], bad)
bad, semua, G = [], [], Z['sawah_belum_dibeli']
for no, cells in G['blok'].items():
    items = clean(peta.get('sawah', {}).get(no, []), bad); semua += items
    if not items: bad.append(f'blok {no}: kosong')
    if sum(size[o['model']][2] for o in items) > G['segitiga_per_blok']: bad.append(f"blok {no}: segitiga lebih dari {G['segitiga_per_blok']}")
    for o in items:
        if o['model'] not in G['model']: bad.append(f'blok {no}: {nama(o)} tidak boleh di sawah')
        b = box(o); pts = [(b[i], b[j]) for i in (0, 1) for j in (2, 3)] + [((b[0] + b[1]) / 2, (b[2] + b[3]) / 2)]
        if not all(any(c[0] - 0.1 <= x <= c[1] + 0.1 and c[2] - 0.1 <= z <= c[3] + 0.1 for c in cells) for x, z in pts): bad.append(f'blok {no}: {nama(o)} keluar dari bloknya')
stacked(semua, bad); total += report('sawah', semua, G['batas'], bad)
print('TOTAL', total, 'pelanggaran'); sys.exit(1 if total else 0)
