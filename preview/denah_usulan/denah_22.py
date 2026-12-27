"""zona_<n>.json and the maps for ChatGPT, from what zona_22.js wrote. usage: denah_22.py <dir of zona_22.js> [papan]
Task 22: Lv1-7 with the places of the upgrade pads kept free (GROUND_PADS = true). `papan`, task 23: Lv1-9 with upgrades on the board only."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); PAPAN = 'papan' in sys.argv[2:]; NO = '23' if PAPAN else '22'
O = R + ('/prompt_chatgpt/23_hiasan_papan/' if PAPAN else '/prompt_chatgpt/22_hiasan/'); K = 34; MAX = 9 if PAPAN else 7
font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
lv = {str(n): json.load(open(f'{S}/z{n}.json')) for n in range(1, MAX + 1)}
for n in '12': lv[n]['zona'] = [z for z in lv[n]['zona'] if z['jenis'] != 'cadangan']  # their pads come at Lv3
if PAPAN:
    for v in lv.values(): v['zona'] = [z for z in v['zona'] if z['jenis'] != 'cadangan']
    old = json.load(open(R + '/prompt_chatgpt/21_hiasan/zona_21.json'))['level'] # the biggest buildings, the pens and the drones' ways
    for n in '89':
        lv[n]['zona'] = [z for z in old[n]['zona'] if z['jenis'] in ('bangunan', 'kandang', 'barang')] + [z for z in lv[n]['zona'] if z['jenis'] != 'bangunan']
        lv[n]['jalur_drone'] = old[n]['jalur_drone']
blok = {}
for k, *c in lv['7']['petak_sawah']:
    if k >= 12: blok.setdefault(str((k - 12) // 4 + 1), []).append(c)
batas = {str(n): dict(benda=b, segitiga=t) for n, b, t in [(1, 30, 6000), (2, 40, 8000), (3, 50, 11000), (4, 70, 15000), (5, 90, 20000), (6, 95, 22000), (7, 105, 25000)]}
if PAPAN: batas = {str(n): dict(benda=b, segitiga=t) for n, b, t in [(1, 30, 6000), (2, 40, 8000), (3, 55, 12000), (4, 75, 16000), (5, 95, 21000), (6, 105, 24000), (7, 115, 27000), (8, 115, 27000), (9, 150, 36000)]}
kosong = {
    'calon_toko_kecil': dict(kotak=[-10.9, -8.15, -10.4, -2.4], level=[1, 2], tinggi_maks=4.6, batas=dict(benda=14, segitiga=3000), kapan='Farm Lv1-2'),
    'calon_toko_besar': dict(kotak=[-13.8, -5.2, -10.4, -2.4], level=[3, 4, 5], tinggi_maks=4.6, batas=dict(benda=28, segitiga=7000), kapan='Farm Lv3 ke atas, sampai Penggilingan dibeli'),
    'bekas_meja_padi': dict(kotak=[-5.0, -1.8, -0.85, 1.15], level=list(range(5, MAX + 1)), tinggi_maks=1.2, batas=dict(benda=8, segitiga=1500), kapan='sesudah Penggilingan dibeli, seterusnya')}
if PAPAN: # a lot for the next product: its decoration is a list of its own, so it can go without touching the rest
    lot = [25.2, 32.0, -10.4, -2.4]; kosong['lahan_produk_baru'] = dict(kotak=lot, level=[8, 9], tinggi_maks=4.6, batas=dict(benda=24, segitiga=6000), kapan='Farm Lv8-9, sampai bangunan produk baru dibeli')
    for n in '89': lv[n]['zona'].append(dict(nama='Lahan produk baru (daftar sendiri)', jenis='lahan', kotak=lot))
json.dump(dict(catatan='Semua angka meter game. x ke timur, z ke selatan (ke arah kamera). kotak = [x0, x1, z0, z1].', skala_paket_ke_game=0.85,
    kamera=dict(arah='dari selatan menghadap utara, condong 53 derajat', jarak_m=24, fov_vertikal_derajat=36, terlihat_di_hp_tegak_m='kira-kira 14 lebar x 20 dalam di sekitar pemain'),
    aturan=dict(jarak_dari_pagar=0.4, jarak_dari_zona=0.2, jarak_dari_jalur_pegawai=0.4, tinggi_rendah=1.2, bayangan_kamera=0.75, boleh_diinjak=['flowers', 'tuft', 'stone', 'stepping_stones'], **(dict(tinggi_jalur_drone=2.2, jarak_dari_jalur_drone=1.0) if PAPAN else {}), batas=batas),
    level={n: {k: v[k] for k in ('pagar', 'zona', 'jalur_pegawai', 'jalur_drone') if k in v} for n, v in lv.items()}, tempat_kosong=kosong,
    sawah_belum_dibeli=dict(model=['garden_bed', 'flower_bed', 'flower_round', 'flowers', 'tuft', 'stone', 'stepping_stones'], segitiga_per_blok=900, batas=dict(benda=110, segitiga=14000),
        blok_terlihat={'1': '1', '2': '1-6', '3': '1-11 (blok 11 hanya 2 petak pertama)', f'4-{MAX}': '1-18'}, blok=blok)), open(O + f'zona_{NO}.json', 'w'), indent=1, ensure_ascii=False)
COL = dict(jalan=(214, 150, 70), petak=(40, 120, 220), bangunan=(120, 60, 50), barang=(120, 60, 50), pasar=(220, 90, 60), sawah=(190, 170, 30), cadangan=(110, 200, 240), kandang=(120, 60, 50), lahan=(200, 120, 200))
for n, v in lv.items():
    F = v['pagar']; T = lambda x, z: ((x - F['x0'] + 1) * K, (z - F['z0'] + 1) * K); q4 = lambda q: [*T(q[0], q[2]), *T(q[1], q[3])]
    im = Image.open(f'{S}/atas{n}.png').convert('RGBA'); ov = Image.new('RGBA', im.size); d = ImageDraw.Draw(ov)
    for z in v['zona']:
        q = z['kotak']; q = [max(q[0], F['x0']), min(q[1], F['x1']), max(q[2], F['z0']), min(q[3], F['z1'])]
        if q[1] <= q[0] or q[3] <= q[2]: continue
        d.rectangle(q4(q), fill=COL[z['jenis']] + ((70,) if z['jenis'] in ('sawah', 'cadangan') else (105,)), outline=COL[z['jenis']] + (255,), width=2)
    for j in v['jalur_pegawai']: d.line([T(*p) for p in j['titik']], fill=(150, 0, 170, 255), width=4)
    for j in v.get('jalur_drone', []): d.line([T(*p) for p in j['titik']], fill=(0, 150, 160, 255), width=3)
    d.rectangle(q4([F['x0'], F['x1'], F['z0'], F['z1']]), outline=(120, 60, 0, 255), width=4)
    f = font(13)
    for x in range(int(F['x0'] // 2 * 2), int(F['x1']) + 1, 2):
        if x > F['x0']: d.line([*T(x, F['z0']), *T(x, F['z1'])], fill=(0, 0, 0, 60)); d.text((T(x, 0)[0], 16), str(x), font=f, fill='black', anchor='mm', stroke_width=3, stroke_fill='white')
    for z in range(-10, int(F['z1']) + 1, 2): d.line([*T(F['x0'], z), *T(F['x1'], z)], fill=(0, 0, 0, 60)); d.text((17, T(0, z)[1]), str(z), font=f, fill='black', anchor='mm', stroke_width=3, stroke_fill='white')
    for k, t in kosong.items():
        if int(n) in t['level']: d.rectangle(q4(t['kotak']), outline=(230, 0, 90, 255), width=5); a = q4(t['kotak']); d.text(((a[0] + a[2]) / 2, a[1] + 14), k.replace('_', ' '), font=font(15), fill=(200, 0, 80), anchor='mm', stroke_width=3, stroke_fill='white')
    have = {k for k, *_ in v['petak_sawah']}
    for b, cells in blok.items():
        if 12 + 4 * (int(b) - 1) not in have: continue
        for c in cells[:2] if (n, b) == ('3', '11') else cells: d.rectangle(q4(c), outline=(230, 0, 90, 255), width=2); a = q4(c); d.text(((a[0] + a[2]) / 2, (a[1] + a[3]) / 2), b, font=font(15), fill=(200, 0, 80), anchor='mm', stroke_width=3, stroke_fill='white')
    Image.alpha_composite(im, ov).convert('RGB').save(f'{O}denah_lv{n}.jpg', quality=86)
    Image.open(f'{S}/farm_lv{n}_kosong.jpg').save(f'{O}farm_lv{n}_kosong.jpg', quality=84)
print({k: len(v) for k, v in blok.items()})
