"""Gambar denah Farm Lv1-9 dari JSON-nya. Pakai: python3 gambar_denah_26.py Panen_Jaya_26_Denah.json <folder hasil>   (perlu Pillow)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D = json.load(open(sys.argv[1], encoding='utf8')); O = sys.argv[2]; os.makedirs(O, exist_ok=True); K = 26
def f(s):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'DejaVuSans-Bold.ttf', 'arialbd.ttf'):
        try: return ImageFont.truetype(p, s)
        except OSError: pass
    return ImageFont.load_default()
WARNA = [('Sawah', '#d9b52c'), ('Kandang', '#b0653a'), ('Penggilingan', '#4c9a58'), ('Pabrik', '#3f7fc4'), ('Dapur', '#e58bb0'), ('Toko', '#8656b8'), ('Stan', '#e8923a'), ('Meja', '#e8923a'), ('Kasir', '#555555'), ('Truk', '#2f8f8a'), ('Petak', '#235f58')]
W, H = int(56 * K), int(41.5 * K)
for n, L in D['level'].items():
    im = Image.new('RGB', (W, H), '#6fae3c'); d = ImageDraw.Draw(im); T = lambda x, z: ((x + 18.9) * K, (z + 12.5) * K); q = lambda b: [*T(b[0], b[2]), *T(b[1], b[3])]
    F = L['pagar']; d.rectangle([0, 0, W, 1.3 * K], fill='#8a8a8a'); d.rectangle(q([F['x0'], F['x1'], F['z0'], F['z1']]), fill='#a5d06a', outline='#7a4a1c', width=5)
    for x in range(-18, 37, 2): d.line([*T(x, -11), *T(x, 28.5)], fill='#8fbf58'); d.text(T(x, -11.9), str(x), font=f(12), fill='white', anchor='mm')
    for z in range(-10, 29, 2): d.line([*T(-18, z), *T(36, z)], fill='#8fbf58'); d.text(T(-18.4, z), str(z), font=f(12), fill='white', anchor='mm')
    for k, b in L['tempat_pembeli'].items(): d.rectangle(q(b), fill='#ffe9b8', outline='#d08a20'); d.text(T((b[0] + b[1]) / 2, (b[2] + b[3]) / 2), 'antrean' if 'kasir' in k else 'pembeli', font=f(11), fill='#8a5200', anchor='mm')
    for k, b in L['benda'].items():
        d.rectangle(q(b), fill=next((c for s, c in WARNA if k.startswith(s)), '#999999'), outline='#222222')
        t = k.replace('Petak taruh ', 'taruh ').replace('Petak ambil ', 'ambil ').replace('Petak ', '').replace(' (ban dan palet)', '') if '(' not in k else ''
        if t and not t.startswith('Kasir'): d.text(T((b[0] + b[1]) / 2, (b[2] + b[3]) / 2), t, font=f(10 if k.startswith('Petak') else 14), fill='white', anchor='mm', stroke_width=2, stroke_fill='#222222')
    if n == '9':
        d.rectangle(q([24.7, 35.7, -11, -2]), outline='#c02020', width=4); d.text(T(30.2, -6.5), 'panggung / rumah', font=f(14), fill='#c02020', anchor='mm')
        for b in D['festival']['stan']: d.rectangle(q(b), fill='#e04848', outline='#222222')
    for k, g in L['gerbang'].items(): d.line([*T(g[0], -11), *T(g[1], -11)], fill='white', width=9); d.text(T((g[0] + g[1]) / 2, -10.5), k, font=f(11), fill='#222222', anchor='mm', stroke_width=2, stroke_fill='white')
    d.text((W - 12, H - 12), f'Farm Lv{n}', font=f(30), fill='white', anchor='rs', stroke_width=3, stroke_fill='#333333'); im.save(f'{O}/denah_lv{n}.png')
