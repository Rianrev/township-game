"""Periksa letak kandang baru, Farm Lv6-9. Pakai: python3 periksa_denah_27.py Panen_Jaya_27_Kandang.json
Butuh data_27.json dan tingkat_27.json di folder yang sama. Tidak perlu pustaka tambahan."""
import heapq, json, math, os, sys
S = os.path.dirname(os.path.abspath(__file__)); buka = lambda n: json.load(open(os.path.join(S, n), encoding='utf8')); D, T = buka('data_27.json')['level'], buka('tingkat_27.json')
JARAK, JARAK_PETAK, JARAK_PAGAR, JARAK_SAWAH, HAPUS = 1.0, 0.6, 0.6, 0.6, 8
KE = {'sapi': ('Petak taruh Pabrik Keju', 3, 12), 'ayam': ('Petak taruh Dapur Kue', 3, 14)}
mid = lambda b: ((b[0] + b[1]) / 2, (b[2] + b[3]) / 2)
def sela(a, b):  # jarak antara dua kotak (0 = bersentuhan atau bertumpuk)
    return math.hypot(max(0, a[0] - b[1], b[0] - a[1]), max(0, a[2] - b[3], b[2] - a[3]))
def kandang(jenis, k, t):
    """kotak pagar, bangunan, peti, dan petak ambil untuk satu tingkat. titik = tengah sisi pagar tempat peti berdiri; pagar tumbuh menjauhi titik itu"""
    x, z = k['titik']; w, d = t['pagar']; bw, bd = t['bangunan']
    if jenis == 'ayam':
        s = -1 if k['petak'] == 'barat' else 1
        return {'pagar': [x - w / 2, x + w / 2, z, z + d], 'bangunan': [x - bw / 2, x + bw / 2, z + 1.25, z + 1.25 + bd], 'peti': [x - .91, x + .91, z - .97, z], 'petak': [x + s * 1.76 - .7, x + s * 1.76 + .7, z - 1.1, z - .1]}
    s, u = (1 if k['pintu'] == 'barat' else -1), (-1 if k['petak'] == 'utara' else 1); r = lambda a, b: [min(x + s * a, x + s * b), max(x + s * a, x + s * b)]
    return {'pagar': r(0, w) + [z - d / 2, z + d / 2], 'bangunan': r(1.25, 1.25 + bw) + [z - bd / 2, z + bd / 2], 'peti': r(-.96, 0) + [z - .76, z + .76], 'petak': r(-1.15, -.05) + [z + u * 1.41 - .5, z + u * 1.41 + .5]}
def tertutup(b, t, q):  # berapa bagian kotak q yang tertutup bangunan setinggi t di selatannya (kamera dari selatan, condong 53 derajat)
    zc = (b[2] + b[3]) / 2; h = [b[0], b[1], min(b[2], zc - .75 * t), b[2]]
    a = max(0, min(h[1], q[1]) - max(h[0], q[0])) * max(0, min(h[3], q[3]) - max(h[2], q[2])); return a / ((q[1] - q[0]) * (q[3] - q[2]))
class Jalan:
    def __init__(self, F, solid, r=.35, g=.25):
        self.F, self.g = F, g; self.W, self.H = int((F['x1'] - F['x0']) / g) + 1, int((F['z1'] - F['z0']) / g) + 1; self.stop = bytearray(self.W * self.H)
        for b in solid:
            for j in range(max(0, math.floor((b[2] - r - F['z0']) / g) + 1), min(self.H, math.ceil((b[3] + r - F['z0']) / g))):
                for i in range(max(0, math.floor((b[0] - r - F['x0']) / g) + 1), min(self.W, math.ceil((b[1] + r - F['x0']) / g))): self.stop[j * self.W + i] = 1
    def near(self, p):
        F, g = self.F, self.g; ci, cj = round((p[0] - F['x0']) / g), round((p[1] - F['z0']) / g); best = None
        for j in range(max(0, cj - 5), min(self.H, cj + 6)):
            for i in range(max(0, ci - 5), min(self.W, ci + 6)):
                if not self.stop[j * self.W + i] and (best is None or (i - ci) ** 2 + (j - cj) ** 2 < best[0]): best = ((i - ci) ** 2 + (j - cj) ** 2, i, j)
        return best and best[1:]
    def jarak(self, a, b):  # jalan terpendek, None kalau buntu
        s, e = self.near(a), self.near(b)
        if not s or not e: return None
        est = lambda p: self.g * math.hypot(p[0] - e[0], p[1] - e[1]); dist, heap = {s: 0}, [(est(s), 0, s)]; W, H, st = self.W, self.H, self.stop
        while heap:
            _, d, p = heapq.heappop(heap)
            if p == e: return d
            if d > dist[p]: continue
            i, j = p
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                u, v = i + di, j + dj
                if 0 <= u < W and 0 <= v < H and not st[v * W + u] and not st[j * W + u] and not st[v * W + i]:
                    nd = d + self.g * math.hypot(di, dj)
                    if nd < dist.get((u, v), 1e9): dist[(u, v)] = nd; heapq.heappush(heap, (nd + est((u, v)), nd, (u, v)))
        return None
def rute(B):  # semua jalan angkut yang sudah ada
    A = [('Petak ambil telur lama', 'Petak taruh Stan Telur'), ('Petak ambil susu lama', 'Petak taruh Stan Susu'), ('Petak ambil telur lama', 'Petak taruh Dapur Kue'), ('Petak ambil susu lama', 'Petak taruh Pabrik Keju')]
    A += [('Petak ambil ' + p, 'Petak taruh Toko Olahan') for p in ('Penggilingan', 'Pabrik Keju', 'Dapur Kue')] + [('Petak ambil ' + p, 'Petak ISI TRUK') for p in ('telur lama', 'susu lama', 'Penggilingan', 'Pabrik Keju', 'Dapur Kue')]
    return [(a, b) for a, b in A if a in B and b in B]
def periksa(n, L, jalan=True):
    """daftar pelanggaran dan jarak antar untuk satu level farm"""
    q, bad, info = D[str(n)], [], {}; B, F = q['benda'], q['pagar']; petak = {k: b for k, b in B.items() if k.startswith('Petak')}
    pindah = {int(k): v for k, v in L.get('hiasan_pindah', {}).items()}; H = {}
    for o in q['hiasan']:
        b = o['kotak']
        if o['no'] in pindah:
            if pindah[o['no']] is None: continue
            (x, z), (cx, cz) = pindah[o['no']], mid(b); b = [b[0] + x - cx, b[1] + x - cx, b[2] + z - cz, b[3] + z - cz]
        H[o['no']] = (o, b)
    if sum(v is None for v in pindah.values()) > HAPUS: bad.append(f'{sum(v is None for v in pindah.values())} hiasan dihapus, maksimum {HAPUS}')
    baru = {}
    for jenis, buka_di in (('sapi', 6), ('ayam', 7)):
        if n < buka_di: continue
        if jenis not in L: bad.append(f'kandang {jenis} tidak ada'); continue
        t = [t for t in T[jenis] if t['farm'] <= n][-1]; baru[jenis] = K = kandang(jenis, L[jenis], t); nama = f'kandang {jenis} tingkat {t["tingkat"]}'
        p = K['pagar']; s = min(p[0] - F['x0'], F['x1'] - p[1], p[2] - F['z0'], F['z1'] - p[3])
        if s < JARAK_PAGAR - .01: bad.append(f'{nama}: {s:.2f} m dari pagar farm, perlu {JARAK_PAGAR}')
        for bag in ('pagar', 'peti', 'petak'):
            for k, z in q['dilarang'].items():
                if sela(K[bag], z) < .01: bad.append(f'{nama} ({bag}) masuk ke tempat {k}')
        for bag in ('pagar', 'peti'):
            for b in q['penghalang']:
                if sela(K[bag], b) < JARAK - .01: bad.append(f'{nama} ({bag}) hanya {sela(K[bag], b):.2f} m dari {next((k for k, c in B.items() if not k.startswith("Petak") and sela(b, c) < .01), "penghalang")} {b}, perlu {JARAK}')
            if sela(K[bag], B['Sawah']) < JARAK_SAWAH - .01: bad.append(f'{nama} ({bag}) terlalu dekat dengan Sawah')
        for b in q['penghalang']:
            if sela(K['petak'], b) < JARAK_PETAK - .01: bad.append(f'petak ambil {jenis} hanya {sela(K["petak"], b):.2f} m dari penghalang {b}, perlu {JARAK_PETAK}')
        for k, b in petak.items():
            for bag in ('pagar', 'peti', 'petak'):
                if sela(K[bag], b) < JARAK_PETAK - .01: bad.append(f'{nama} ({bag}) hanya {sela(K[bag], b):.2f} m dari {k}, perlu {JARAK_PETAK}')
            if tertutup(K['bangunan'], t['tinggi'], b) > .25: bad.append(f'{nama} menutupi {k} dari kamera')
        for k, t2 in q['tinggi'].items():
            if tertutup(B[k], t2, K['petak']) > .25: bad.append(f'petak ambil {jenis} tertutup {k} dari kamera')
        for i, (o, b) in H.items():
            for bag in ('pagar', 'peti', 'petak'):
                if sela(K[bag], b) < (.2 if o['model'].startswith('tree') else .01): bad.append(f'hiasan {i} ({o["model"]}, {o["taman"]}) kena {nama} ({bag}): pindahkan')
    if len(baru) == 2:
        a, b = baru.values()
        if min(sela(a[i], b[j]) for i in ('pagar', 'peti', 'petak') for j in ('pagar', 'peti', 'petak')) < JARAK - .01: bad.append('dua kandang baru terlalu dekat')
    for i in pindah:
        if i not in H: continue
        o, b = H[i]
        if b[0] < F['x0'] + .3 or b[1] > F['x1'] - .3 or b[2] < F['z0'] + .3 or b[3] > F['z1'] - .3: bad.append(f'hiasan {i} keluar pagar')
        if any(sela(b, c) < .01 for c in [*B.values(), *q['penghalang'], *q['dilarang'].values()]): bad.append(f'hiasan {i} dipindah ke atas benda lain')
        if any(j != i and not e['datar'] and not o['datar'] and sela(b, c) < .01 for j, (e, c) in H.items()): bad.append(f'hiasan {i} bertumpuk dengan hiasan lain')
    if jalan and len(baru) == (2 if n > 6 else 1):
        lama = Jalan(F, q['penghalang'] + [o['kotak'] for o in q['hiasan'] if not o['datar']]); kini = Jalan(F, q['penghalang'] + [K[s] for K in baru.values() for s in ('pagar', 'peti')] + [b for o, b in H.values() if not o['datar']])
        for a, b in rute(B):
            d0, d1 = lama.jarak(mid(B[a]), mid(B[b])), kini.jarak(mid(B[a]), mid(B[b]))
            if d1 is None: bad.append(f'{a} ke {b} buntu')
            elif d0 is not None and d1 > d0 + 2.5: bad.append(f'{a} ke {b} jadi {d1:.1f} m, sekarang {d0:.1f} m (paling banyak +2,5)')
        for jenis, K in baru.items():
            ke, lo, hi = KE[jenis]; d = kini.jarak(mid(K['petak']), mid(B[ke])); info[jenis] = d
            if d is None: bad.append(f'petak ambil {jenis} ke {ke} buntu')
            elif not lo <= d <= hi: bad.append(f'petak ambil {jenis} ke {ke} {d:.1f} m, harus {lo} sampai {hi}')
    return bad, info
if __name__ == '__main__':
    J = json.load(open(sys.argv[1], encoding='utf8'))['level']; semua, geser, lama = [], {}, {}
    for n in range(6, 10):
        if str(n) not in J: semua.append(f'Lv{n} tidak ada'); continue
        bad, info = periksa(n, J[str(n)]); semua += [f'Lv{n}: {t}' for t in bad]; print(f'Lv{n}  ' + '  '.join(f'{k} ke pabrik {d:.1f} m' for k, d in info.items() if d), f'  hiasan dipindah {len(J[str(n)].get("hiasan_pindah", {}))}')
        for jenis in ('sapi', 'ayam'):
            k = J[str(n)].get(jenis)
            if k and jenis in lama and (math.dist(k['titik'], lama[jenis]['titik']) > .05 or k.get('pintu') != lama[jenis].get('pintu') or k['petak'] != lama[jenis]['petak']):
                geser.setdefault(jenis, []).append(n)
                if n == 7: semua.append(f'kandang {jenis} pindah di Lv7; hanya boleh di Lv8 dan Lv9')
            if k: lama[jenis] = k
    for jenis, ns in geser.items(): print(f'kandang {jenis} pindah di Lv', ns)
    if len(geser.get('ayam', [])) > 1: semua.append('kandang ayam pindah 2 kali, maksimum 1')
    print('\n'.join(semua)); print('LOLOS' if not semua else f'{len(semua)} pelanggaran'); sys.exit(bool(semua))
