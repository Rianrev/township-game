"""ukuran_26.json and the labelled maps of the farm as it is now, for ChatGPT task 26. usage: ukuran_26.py <dir of zona_26.js> <V4 html of ChatGPT>"""
import base64, io, json, os, re, sys
from PIL import Image, ImageDraw, ImageFont
S, H = sys.argv[1:3]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../prompt_chatgpt/26_peta/'); K = 34
html = open(H, encoding='utf8').read(); V4 = json.JSONDecoder().raw_decode(html[html.index('const latest=') + 13:])[0]
lv = {n: json.load(open(f'{S}/z{n}.json')) for n in range(1, 10)}
new = {k: b for g in V4['kelompok'].values() for k, b in g['kotakBaru'].items()}
size = lambda b: [round(b[1] - b[0], 2), round(b[3] - b[2], 2)]
FINAL = ('Penggilingan', 'Pabrik Keju', 'Dapur Kue', 'Toko Olahan') # bought once, never moved: they get their land of Lv9 at once
out = dict(catatan='Meter game, x ke timur, z ke selatan. ukuran = [lebar x, dalam z] terkecil yang harus muat di level itu (bangunan paling besar yang bisa dibeli di level itu).',
    pagar_sekarang={n: v['pagar'] for n, v in lv.items()}, pagar_akhir=V4['pagar'],
    luas_maks={n: round((v['pagar']['x1'] - v['pagar']['x0']) * (v['pagar']['z1'] + 11) * 1.4) if n < 9 else 9999 for n, v in lv.items()},
    petak_sawah={n: v['petak_sawah'] for n, v in lv.items()}, level={})
for n, v in lv.items():
    E = {}
    for k, b in v['benda'].items():
        base = k.split(' (')[0]
        if base in FINAL or k.startswith('Petak') and any(k.endswith(f) for f in FINAL): continue
        E[k] = [1.0, 1.0] if k.startswith('Petak ambil') else size(b)
    for f, at in (('Penggilingan', 5), ('Toko Olahan', 5), ('Pabrik Keju', 6), ('Dapur Kue', 7)):
        if n >= at:
            E[f] = size(new[f])
            if f != 'Toko Olahan': E[f + ' (ban dan palet)'] = size(new[f + ' (ban dan palet)']); E['Petak ambil ' + f] = size(new['Petak ambil ' + f])
            E['Petak taruh ' + f] = size(new['Petak taruh ' + f]) if f != 'Toko Olahan' else [1.6, 1.2]
    if n == 5: E.update({k: lv[4]['benda'] and size(lv[4]['benda'][k]) for k in ('Meja Padi', 'Petak taruh Meja Padi')})
    if n >= 4: E['Truk'] = [3.0, 3.4]
    out['level'][n] = E
out['v4'] = {**new, 'Kasir': V4['titik']['kasir'], 'Stan Telur': V4['titik']['rakTelur'], 'Stan Susu': V4['titik']['rakSusu']}
json.dump(out, open(O + 'ukuran_26.json', 'w'), indent=1, ensure_ascii=False)
json.dump(V4, open(O + 'Panen_Jaya_V4.json', 'w'), indent=1, ensure_ascii=False)
for i, name in ((0, 'V4_rumah'), (1, 'V4_festival')):
    Image.open(io.BytesIO(base64.b64decode(re.findall(r'src="data:image/webp;base64,([^"]+)"', html)[i]))).convert('RGB').save(f'{O}{name}.jpg', quality=88)
f = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
for n, v in lv.items():
    F = v['pagar']; T = lambda x, z: ((x - F['x0'] + 1) * K, (z - F['z0'] + 1) * K); im = Image.open(f'{S}/atas{n}.png').convert('RGBA'); ov = Image.new('RGBA', im.size); d = ImageDraw.Draw(ov)
    for x in range(int(F['x0'] // 2 * 2) + 2, int(F['x1']) + 1, 2): d.line([*T(x, F['z0']), *T(x, F['z1'])], fill=(0, 0, 0, 60)); d.text((T(x, 0)[0], 16), str(x), font=f(13), fill='black', anchor='mm', stroke_width=3, stroke_fill='white')
    for z in range(-10, int(F['z1']) + 1, 2): d.line([*T(F['x0'], z), *T(F['x1'], z)], fill=(0, 0, 0, 60)); d.text((17, T(0, z)[1]), str(z), font=f(13), fill='black', anchor='mm', stroke_width=3, stroke_fill='white')
    for k, b in v['benda'].items():
        pad = k.startswith('Petak'); d.rectangle([*T(b[0], b[2]), *T(b[1], b[3])], outline=(30, 110, 230, 255) if pad else (200, 0, 80, 255), width=3)
        if not pad and '(' not in k: d.text(T((b[0] + b[1]) / 2, (b[2] + b[3]) / 2), k.replace('Kasir ', 'K') if 'Kasir' in k else k, font=f(14), fill=(200, 0, 80), anchor='mm', stroke_width=3, stroke_fill='white')
    Image.alpha_composite(im, ov).convert('RGB').save(f'{O}sekarang_lv{n}.jpg', quality=84)
print({n: len(e) for n, e in out['level'].items()}, out['luas_maks'])
