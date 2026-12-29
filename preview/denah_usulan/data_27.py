"""data_27.json untuk tugas 27, dari hasil zona_27.js dan peta hiasan. Pakai: python3 preview/denah_usulan/data_27.py <folder z6-9.json>"""
import json, math, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/models/tugas21/'
P, U = json.load(open(A + 'Panen_Jaya_23_Peta.json')), json.load(open(A + 'Ukuran.json'))['assets']
DATAR = {'stepping_stones', 'tuft', 'flowers', 'stone'}; KAKI = {'tree_1': .22, 'tree_2': .22, 'tree_3': .2, 'tree_4': .2, 'tree_5': .25, 'lamp_post': .16, 'banner_pole': .2}
def kotak(o):  # tapak hiasan di tanah (kotak yang memuatnya); pohon dan tiang: batangnya
    s = o.get('skala') or 1; a = U[o['model']]; k = KAKI.get(o['model'])
    if k: return [o['x'] - k * s, o['x'] + k * s, o['z'] - k * s, o['z'] + k * s]
    r = math.radians(o.get('rotasi') or 0); c, n = math.cos(r), math.sin(r); S = .85 * s; q = [(x * S * c + z * S * n, -x * S * n + z * S * c) for x in (a['minXYZ'][0], a['maxXYZ'][0]) for z in (a['minXYZ'][2], a['maxXYZ'][2])]
    return [o['x'] + min(p[0] for p in q), o['x'] + max(p[0] for p in q), o['z'] + min(p[1] for p in q), o['z'] + max(p[1] for p in q)]
out = {'catatan': 'Meter game, x ke timur, z ke selatan. Kotak = [x0, x1, z0, z1]. penghalang = semua yang tidak bisa dilewati, selain hiasan. tinggi = tinggi bangunan. hiasan: no = nomor di level itu, datar = boleh diinjak.', 'level': {}}
for n in range(6, 10):
    z = json.load(open(f'{sys.argv[1]}/z{n}.json'))
    z['hiasan'] = [{'no': i, 'model': o['model'], 'taman': o.get('area'), 'kotak': [round(v, 2) for v in kotak(o)], 'datar': o['model'] in DATAR} for i, o in enumerate(P[f'lv{n}'])]
    z['dilarang'] = {'pembeli dan kasir': [-14, 8.2, -11, -1.3], 'truk': [6.9, 12.8, -11, -6.9], **({'lahan festival dan rumah, utara': [12.2, 36, -11, -2.2], 'lahan festival dan rumah, timur': [24.9, 36, -2.2, 9.4], 'petak FESTIVAL': [22.4, 25.1, -3.1, -0.3]} if n == 9 else {})}
    out['level'][str(n)] = z
json.dump(out, open(R + '/prompt_chatgpt/27_kandang/data_27.json', 'w'), separators=(',', ':'))
