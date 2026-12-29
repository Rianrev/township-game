"""Gambar denah kandang baru di atas sekarang_lv6-9.jpg. Pakai: python3 gambar_denah_27.py Panen_Jaya_27_Kandang.json <folder hasil>   (perlu Pillow)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import periksa_denah_27 as P
S = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(sys.argv[1], encoding='utf8'))['level']; O = sys.argv[2]; os.makedirs(O, exist_ok=True); K, M = 30, 34
def f(s):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'DejaVuSans-Bold.ttf', 'arialbd.ttf'):
        try: return ImageFont.truetype(p, s)
        except OSError: pass
    return ImageFont.load_default()
for n, L in J.items():
    q = P.D[n]; F = q['pagar']; im = Image.open(f'{S}/sekarang_lv{n}.jpg').convert('RGB'); d = ImageDraw.Draw(im); X = lambda x, z: (M + (x - F['x0']) * K, M + (z + 11) * K); r = lambda b: [*X(b[0], b[2]), *X(b[1], b[3])]
    pindah = {int(k): v for k, v in L.get('hiasan_pindah', {}).items()}
    for o in q['hiasan']:
        if o['no'] in pindah:
            b, v = o['kotak'], pindah[o['no']]; d.line(r(b), fill='#d32f2f', width=4); d.line([*X(b[0], b[3]), *X(b[1], b[2])], fill='#d32f2f', width=4)
            if v: c = P.mid(b); e = [b[0] + v[0] - c[0], b[1] + v[0] - c[0], b[2] + v[1] - c[1], b[3] + v[1] - c[1]]; d.rectangle(r(e), outline='#1565c0', width=4); d.line([*X(*c), *X(*v)], fill='#1565c0', width=2)
    for jenis, warna in (('sapi', '#2e7d32'), ('ayam', '#c62828')):
        if jenis not in L: continue
        ts = [t for t in P.T[jenis] if t['farm'] <= int(n)]; b = P.kandang(jenis, L[jenis], ts[-1])
        d.rectangle(r(b['pagar']), fill='#f4e3b5'); d.rectangle(r(b['bangunan']), fill=warna)
        for t in ts: d.rectangle(r(P.kandang(jenis, L[jenis], t)['pagar']), outline='#d81b60', width=6 if t is ts[-1] else 2)
        d.rectangle(r(b['peti']), fill='#8d5524'); d.rectangle(r(b['petak']), fill='#235f58', outline='white', width=2)
        c = X(*P.mid(b['pagar'])); d.text(c, f'{jenis} pabrik\ntingkat 1-{ts[-1]["tingkat"]}', font=f(17), fill='white', anchor='mm', align='center', stroke_width=3, stroke_fill='#333333')
    im.save(f'{O}/denah_kandang_lv{n}.jpg', quality=88)
