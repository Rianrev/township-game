"""Periksa denah Farm Lv1-9. Pakai: python3 periksa_denah_26.py Panen_Jaya_26_Denah.json
Butuh ukuran_26.json di folder yang sama. Tidak perlu pustaka tambahan."""
import heapq, json, math, os, sys
U = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ukuran_26.json'), encoding='utf8')); D = json.load(open(sys.argv[1], encoding='utf8'))
bad = []; err = lambda n, t: bad.append(f'Lv{n}: {t}')
hit = lambda a, b, m=0.0: min(a[1], b[1]) - max(a[0], b[0]) > m + 0.01 and min(a[3], b[3]) - max(a[2], b[2]) > m + 0.01
mid = lambda b: ((b[0] + b[1]) / 2, (b[2] + b[3]) / 2)
TETAP = lambda k: k.startswith(('Stan', 'Kasir', 'Meja', 'Penggilingan', 'Pabrik', 'Dapur', 'Toko', 'Truk', 'Petak taruh', 'Petak Papan', 'Petak ISI')) or k in ('Petak ambil Penggilingan', 'Petak ambil Pabrik Keju', 'Petak ambil Dapur Kue')
JANGKAR = {'Sawah': lambda b: (b[1], b[2]), 'Kandang ayam': lambda b: (mid(b)[0], b[2]), 'Kandang sapi': lambda b: (b[0], mid(b)[1])}  # titik yang tidak bergeser saat hanya membesar
# (dari, ke, jarak maksimum di Lv9)
RUTE = [('Sawah', 'Petak taruh Penggilingan', 9), ('Petak ambil Penggilingan', 'Petak taruh Toko Olahan', 9), ('Petak ambil telur', 'Petak taruh Dapur Kue', 8), ('Petak ambil telur', 'Petak taruh Stan Telur', 17), ('Petak ambil Dapur Kue', 'Petak taruh Toko Olahan', 8),
        ('Petak ambil susu', 'Petak taruh Pabrik Keju', 11), ('Petak ambil susu', 'Petak taruh Stan Susu', 19), ('Petak ambil Pabrik Keju', 'Petak taruh Toko Olahan', 21), ('Petak ambil Penggilingan', 'Petak ISI TRUK', 36), ('Petak ambil Dapur Kue', 'Petak ISI TRUK', 33),
        ('Petak ambil Pabrik Keju', 'Petak ISI TRUK', 24), ('Petak ambil telur', 'Petak ISI TRUK', 34), ('Petak ambil susu', 'Petak ISI TRUK', 33), ('Sawah', 'Petak taruh Meja Padi', 99)]

def peta(F, solid, r=0.35, g=0.2):
    W, H = int((F['x1'] - F['x0']) / g) + 1, int((F['z1'] - F['z0']) / g) + 1
    free = [[not any(b[0] - r < F['x0'] + i * g < b[1] + r and b[2] - r < F['z0'] + j * g < b[3] + r for b in solid) for i in range(W)] for j in range(H)]
    def jalan(a, b):  # jarak terpendek antara dua titik; None kalau buntu
        def near(p):
            c = [((F['x0'] + i * g - p[0]) ** 2 + (F['z0'] + j * g - p[1]) ** 2, i, j) for j in range(H) for i in range(W) if free[j][i]]
            q = min(c); return (q[1], q[2]) if q[0] < 1.7 else None
        s, e = near(a), near(b)
        if not s or not e: return None
        dist, heap = {s: 0}, [(0, s)]
        while heap:
            d, (i, j) = heapq.heappop(heap)
            if (i, j) == e: return d
            if d > dist[(i, j)]: continue
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    u, v = i + di, j + dj
                    if (di or dj) and 0 <= u < W and 0 <= v < H and free[v][u] and free[j][u] and free[v][i]:
                        nd = d + g * math.hypot(di, dj)
                        if nd < dist.get((u, v), 1e9): dist[(u, v)] = nd; heapq.heappush(heap, (nd, (u, v)))
        return None
    return jalan

geser, lama = {}, None
for n in range(1, 10):
    L = D['level'].get(str(n))
    if not L: err(n, 'tidak ada'); continue
    F, B, P, G, need = L['pagar'], L['benda'], L['tempat_pembeli'], L['gerbang'], U['level'][str(n)]
    if abs(F['z0'] + 11) > .01: err(n, 'pagar utara harus di z -11')
    A = U['pagar_akhir']
    if F['x0'] < A['x0'] - .01 or F['x1'] > A['x1'] + .01 or F['z1'] > A['z1'] + .01: err(n, 'pagar keluar dari pagar Lv9')
    if n == 9 and any(abs(F[k] - A[k]) > .01 for k in A): err(n, 'pagar Lv9 harus sama dengan V4')
    if lama and (F['x0'] > lama['pagar']['x0'] + .01 or F['x1'] < lama['pagar']['x1'] - .01 or F['z1'] < lama['pagar']['z1'] - .01): err(n, 'pagar mengecil dari level sebelumnya')
    luas = (F['x1'] - F['x0']) * (F['z1'] - F['z0'])
    if luas > U['luas_maks'][str(n)]: err(n, f"luas pagar {luas:.0f} m2, maksimum {U['luas_maks'][str(n)]}")
    for k, (w, d) in need.items():
        if k not in B: err(n, f'{k} tidak ada'); continue
        b = B[k]
        if b[1] - b[0] < w - .03 or b[3] - b[2] < d - .03: err(n, f'{k} terlalu kecil: {b[1] - b[0]:.2f} x {b[3] - b[2]:.2f}, perlu {w} x {d}')
    for k, b in B.items():
        if k not in need: err(n, f'{k}: nama tidak dikenal atau belum dibuka di level ini')
        if b[0] < F['x0'] + .2 or b[1] > F['x1'] - .2 or b[3] > F['z1'] - .2 or (b[2] < F['z0'] + .2 and k != 'Truk'): err(n, f'{k} keluar pagar')
    # Meja Padi hilang saat Penggilingan dibeli, dan saat itu juga Toko Olahan muncul: keduanya boleh memakai tanah yang sama
    luar = lambda a, b: n == 5 and ('Meja Padi' in a) != ('Meja Padi' in b) and 'Toko Olahan' in a + b
    semua = {**B, **{'tempat pembeli ' + k: b for k, b in P.items()}}; ks = list(semua)
    for i, a in enumerate(ks):
        for b in ks[i + 1:]:
            if hit(semua[a], semua[b]) and not luar(a, b): err(n, f'{a} bertumpuk dengan {b}')
    rak = [k for k in need if k.startswith(('Stan', 'Meja')) or k == 'Toko Olahan']
    for k in rak + ['Antrean kasir']:
        if k not in P: err(n, f'tempat pembeli untuk {k} belum ada'); continue
        w, d = P[k][1] - P[k][0], P[k][3] - P[k][2]
        if k != 'Antrean kasir' and w * d < 7: err(n, f'tempat pembeli {k} hanya {w * d:.1f} m2, perlu 7')
        if k == 'Antrean kasir' and d < 5.6: err(n, f'antrean kasir hanya {d:.1f} m panjangnya, perlu 5,6')
    if G['masuk'][1] - G['masuk'][0] < 2 or G['keluar'][1] - G['keluar'][0] < 2: err(n, 'gerbang pembeli minimal 2 m')
    if 'Truk' in B:
        t, g = B['Truk'], G.get('truk')
        if t[2] > -10.9: err(n, 'Truk harus menempel ke pagar utara')
        if not g or g[1] - g[0] < 2.4 or g[0] < t[0] - .01 or g[1] > t[1] + .01: err(n, 'gerbang truk minimal 2,4 m dan di depan Truk')
    solid = [b for k, b in B.items() if not k.startswith('Petak') and k != 'Sawah' and not (n == 5 and k == 'Meja Padi')]
    jalan = peta(F, solid); hasil = []
    for a, b, most in RUTE:
        if a not in B or b not in B or (n == 5 and 'Meja Padi' in b): continue
        pa = (mid(B[a])[0], B[a][2] + .4) if a == 'Sawah' else mid(B[a])
        d = jalan(pa, mid(B[b])); hasil.append(f"{a.replace('Petak ambil ', '')}>{b.replace('Petak taruh ', '').replace('Petak ', '')} {'BUNTU' if d is None else round(d, 1)}")
        if d is None: err(n, f'{a} ke {b} buntu')
        elif n == 9 and d > most: err(n, f'{a} ke {b} {d:.1f} m, maksimum {most}')
    masuk, keluar = ((G['masuk'][0] + G['masuk'][1]) / 2, -10.6), ((G['keluar'][0] + G['keluar'][1]) / 2, -10.6)
    for k in rak:
        if k in P and 'Antrean kasir' in P and not (n == 5 and 'Meja Padi' in k):
            if jalan(masuk, mid(P[k])) is None or jalan(mid(P[k]), mid(P['Antrean kasir'])) is None: err(n, f'pembeli tidak bisa ke {k} atau dari situ ke kasir')
    if 'Antrean kasir' in P and jalan(mid(P['Antrean kasir']), keluar) is None: err(n, 'pembeli tidak bisa keluar')
    if lama:
        for k, b in B.items():
            o = lama['benda'].get(k)
            if not o: continue
            if k in JANGKAR:
                p, q = JANGKAR[k](o), JANGKAR[k](b)
                if math.dist(p, q) > .3: geser.setdefault(k, []).append(n)
            elif TETAP(k) and math.dist(mid(o), mid(b)) > .1: err(n, f'{k} pindah; benda ini harus tetap di tempatnya')
    if n == 9:
        for k, q in U['v4'].items():
            if k in B and not k.startswith(('Stan', 'Toko', 'Petak taruh Toko', 'Petak Papan', 'Petak ISI')) and math.dist(mid(q), mid(B[k])) > 1.5: err(n, f'{k} lebih dari 1,5 m dari V4')
        fe = D.get('festival', {}).get('stan', [])
        if len(fe) != 9: err(n, 'festival perlu 9 stan')
        for i, b in enumerate(fe):
            if sorted((round(b[1] - b[0], 1), round(b[3] - b[2], 1))) < [1.3, 2.2]: err(n, f'stan festival {i + 1} terlalu kecil')
            for k, q in semua.items():
                if hit(b, q): err(n, f'stan festival {i + 1} bertumpuk dengan {k}')
            if any(hit(b, q) for q in fe[i + 1:]) or hit(b, [24.7, 35.7, -11, -2]): err(n, f'stan festival {i + 1} bertumpuk dengan stan lain atau panggung')
    print(f'Lv{n}  luas {luas:.0f} m2  ' + '  '.join(hasil)); lama = L
for k, ns in geser.items():
    print(f'{k} pindah di Lv', ns)
    if len(ns) > 2: bad.append(f'{k} pindah {len(ns)} kali, maksimum 2')
print('\n'.join(bad)); print('LOLOS' if not bad else f'{len(bad)} pelanggaran'); sys.exit(bool(bad))
