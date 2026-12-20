# Draws the two scaled plans for prompt 14 from zona.json (run from the repo root: python3 prompt_chatgpt/14_peta/gambar_denah.py)
import json, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
Z = json.load(open(os.path.join(HERE, 'zona.json')))
def font(s):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, s)
    return ImageFont.load_default()

def plan(out, X0, X1, Z0, Z1, ppm, title, village=False):
    M = 46
    W, H = int((X1 - X0) * ppm) + 2 * M, int((Z1 - Z0) * ppm) + 2 * M + 30
    img = Image.new('RGB', (W, H), (122, 176, 74)); d = ImageDraw.Draw(img, 'RGBA')
    px = lambda x, z: (M + (x - X0) * ppm, M + 30 + (z - Z0) * ppm)
    def rect(b, fill=None, outline=None, w=1):
        x0, x1, z0, z1 = b; a, c = px(max(x0, X0), max(z0, Z0)), px(min(x1, X1), min(z1, Z1))
        if a[0] < c[0] and a[1] < c[1]: d.rectangle([a, c], fill=fill, outline=outline, width=w)
    f_s, f_m, f_b = font(max(9, int(ppm * 0.38))), font(13), font(17)
    # grid: 1 m (farm plan) / 5 m lines, labels every 5 m (10 m on the village plan)
    step = 1 if ppm >= 20 else 5
    for x in range(int(X0), int(X1) + 1):
        if x % step: continue
        major = x % (5 if step == 1 else 10) == 0
        d.line([px(x, Z0), px(x, Z1)], fill=(255, 255, 255, 90 if major else 35), width=1)
        if major: d.text((px(x, Z0)[0] - 8, M + 12), str(x), fill='white', font=f_m)
    for z in range(int(Z0), int(Z1) + 1):
        if z % step: continue
        major = z % (5 if step == 1 else 10) == 0
        d.line([px(X0, z), px(X1, z)], fill=(255, 255, 255, 90 if major else 35), width=1)
        if major: d.text((4, px(X0, z)[1] - 8), str(z), fill='white', font=f_m)
    J = Z['jalan']
    rect([X0, X1, J['trotoar_utara_z'][0], J['trotoar_selatan_z'][1]], fill=(225, 205, 160))
    rect([X0, X1, J['aspal_z'][0], J['aspal_z'][1]], fill=(95, 95, 100))
    last = Z['pagar_farm']['level'][-1]
    if village:  # band where the automatic border trees stand at the largest farm
        for b in [[last['x0'] - 6.5, last['x0'], -11, last['z1'] + 6.5], [last['x1'], last['x1'] + 6.5, -11, last['z1'] + 6.5], [last['x0'], last['x1'], last['z1'], last['z1'] + 6.5]]:
            rect(b, fill=(230, 140, 40, 90))
        for v in Z['desa_sekarang']['rumah']:
            m = next(m for m in Z['model'] if m['model'] == v[0]); k = m['kotak_lokal']
            rect([v[1] + k[0], v[1] + k[1], v[2] + k[2], v[2] + k[3]], fill=(255, 255, 255, 60), outline=(255, 255, 255, 140))
    # farm land of the largest level
    rect([last['x0'], last['x1'], -11, last['z1']], fill=(150, 200, 95, 120))
    for i, b in enumerate(Z['dicadangkan_nanti']):
        rect(b['kotak'], fill=(255, 215, 0, 110), outline=(150, 110, 0, 200))
        if not village and b['kotak'][1] - b['kotak'][0] < 15:
            x0, x1, z0, z1 = b['kotak']; d.text(px(x0 + 0.1, z0 + 0.05), 'K%d' % (i + 1), fill=(80, 50, 0), font=f_s)
    for i, b in enumerate(Z['selalu_terpakai']):
        if b['nama'].startswith('Jalan aspal'): continue  # the road itself is drawn grey
        boxes = [b['kotak']] if b['kotak'] else b['petak']
        for bb in boxes: rect(bb, fill=(200, 40, 40, 120), outline=(120, 20, 20, 200))
        if b['kotak'] and not village and b['kotak'][1] - b['kotak'][0] < 30:
            x0, x1, z0, z1 = b['kotak']; d.text(px(x0 + 0.1, z0 + 0.05), 'T%d' % (i + 1), fill='white', font=f_s)
    for b in Z['jalur_ramai']:
        x0, x1, z0, z1 = b['kotak']
        rect(b['kotak'], fill=(40, 120, 255, 70), outline=(20, 60, 200, 220), w=2)
    # fences of each level
    for L in Z['pagar_farm']['level']:
        col = (90, 50, 20, 255) if L['level'] in (1, 9) else (90, 50, 20, 120)
        a, c = px(L['x0'], -11), px(L['x1'], L['z1'])
        d.rectangle([a, c], outline=col, width=3 if L['level'] in (1, 9) else 1)
        if not village or L['level'] in (1, 9):
            d.text((c[0] - 34, c[1] - 16), 'Lv%d' % L['level'], fill=(60, 30, 10), font=f_m)
    g = Z['pagar_farm']['gerbang_x']; d.line([px(g[0], -11), px(g[1], -11)], fill=(122, 176, 74), width=5)
    h = Z['balai_desa']['pusat']; rect([h[0] - 3.5, h[0] + 3.5, h[1] - 1.3, h[1] + 1.3], fill=(169, 107, 61), outline='black')
    d.text(px(h[0] - 1.6, h[1] - 0.4), 'BALAI', fill='white', font=f_m)
    rect([-10.1, -7.1, -19.3, -17.7], fill=(40, 150, 130), outline='black')  # the parked truck
    d.text((M, 8), title, fill='white', font=f_b)
    # legend
    lg = [((200, 40, 40), 'T = selalu terpakai (dilarang)'), ((255, 215, 0), 'K = dicadangkan nanti (hanya tanaman kecil)'), ((40, 120, 255), 'jalur ramai (kosongkan)'), ((150, 200, 95), 'lahan farm Lv9')]
    if village: lg = [((200, 40, 40), 'terpakai'), ((255, 215, 0), 'cadangan'), ((230, 140, 40), 'pohon pembatas otomatis'), ((255, 255, 255), 'rumah sekarang (boleh diganti)')]
    yy = H - 22
    xx = M
    for c, t in lg:
        d.rectangle([xx, yy, xx + 14, yy + 14], fill=c); d.text((xx + 18, yy - 1), t, fill='white', font=f_m); xx += 30 + int(d.textlength(t, font=f_m))
    img.save(out)
plan(os.path.join(HERE, 'denah_farm.png'), -17, 28, -22, 24, 26, 'Panen Jaya - farm (meter; x ke timur, z ke selatan; kamera di selatan)')
plan(os.path.join(HERE, 'denah_desa.png'), -62, 78, -48, 38, 9, 'Panen Jaya - desa dan farm (meter; x ke timur, z ke selatan)', village=True)
print('ok')
