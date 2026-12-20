# Proposal plan for the rice mill (21 Dec 2026): draws pads, routes and notes over a top-down render of the game
# with the mill placed by hand. usage: python3 penggilingan.py top.png cam.png out.png
import math, sys
from PIL import Image, ImageDraw, ImageFont
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = lambda n: ImageFont.truetype(FB, n)
top, cam, out = sys.argv[1:4]
im = Image.open(top).convert('RGB'); W, H = im.size
CX, CZ, HALF = -8.5, 4.6, 13
S = H / (2 * HALF)
P = lambda x, z: (W / 2 + (x - CX) * S, H / 2 + (z - CZ) * S)
d = ImageDraw.Draw(im, 'RGBA')
def rect(x, z, w, h, fill, line, label=None, size=15, col='white'):
    a, b = P(x - w / 2, z - h / 2), P(x + w / 2, z + h / 2)
    d.rounded_rectangle([a, b], 8, fill=fill, outline=line, width=4)
    if label:
        f = F(size); lines = label.split('\n'); lh = size + 3; y = (a[1] + b[1]) / 2 - len(lines) * lh / 2
        for ln in lines:
            tw = d.textlength(ln, font=f); d.text(((a[0] + b[0]) / 2 - tw / 2, y), ln, fill=col, font=f, stroke_width=2, stroke_fill=(0, 0, 0)); y += lh
def arrow(pts, col, w=7, dash=False):
    q = [P(*p) for p in pts]
    if dash:
        for (ax, ay), (bx, by) in zip(q, q[1:]):
            L = math.hypot(bx - ax, by - ay); n = max(2, int(L // 16))
            for i in range(0, n, 2):
                t0, t1 = i / n, min(1, (i + 1) / n)
                d.line([(ax + (bx - ax) * t0, ay + (by - ay) * t0), (ax + (bx - ax) * t1, ay + (by - ay) * t1)], fill=col, width=w)
    else: d.line(q, fill=col, width=w, joint='curve')
    (ax, ay), (bx, by) = q[-2], q[-1]; a = math.atan2(by - ay, bx - ax); s = 22
    d.polygon([(bx, by), (bx - s * math.cos(a - 0.45), by - s * math.sin(a - 0.45)), (bx - s * math.cos(a + 0.45), by - s * math.sin(a + 0.45))], fill=col)
def text(x, z, t, size=17, col='white', anchor='la'):
    f = F(size); px, py = P(x, z)
    for i, ln in enumerate(t.split('\n')): d.text((px, py + i * (size + 4)), ln, fill=col, font=f, stroke_width=3, stroke_fill=(0, 0, 0), anchor=anchor)
YEL, WHT, BLU = (255, 205, 40, 255), (255, 255, 255, 255), (60, 140, 255, 255)
# new west strip (Farm Lv5)
a, b = P(-17.8, -11), P(-14.2, 17)
d.rectangle([a, b], outline=(255, 80, 80, 255), width=4)
text(-17.6, -7.6, 'LAHAN BARU\nFarm Lv5:\npagar maju\n3,6 m\nke barat', 15)
# pads
rect(-13.1, -0.2, 1.4, 1.8, (40, 110, 200, 200), (255, 255, 255, 255), 'GILING\n(padi)', 13)
rect(-15.45, 4.95, 1.6, 1.0, (40, 110, 200, 200), (255, 255, 255, 255), 'AMBIL\nBERAS', 12)
ups = [('Upgrade\nPenggilingan', 6.8), ('Kecepatan\nGiling', 8.9), ('Pegawai\nGiling', 11.0), ('Kec. Peg.\nGiling', 13.1), ('Tas Peg.\nGiling', 15.2)]
for t, z in ups: rect(-15.8, z, 2.2, 1.7, (20, 70, 50, 215), (255, 220, 120, 255), t, 13)
text(-15.45, -3.0, 'PENGGILINGAN', 18, (255, 235, 120), 'ma')
# routes
arrow([(-11.0, 5.0), (-12.0, 2.4), (-13.0, 0.9)], YEL)
text(-11.6, 4.6, 'padi', 18, (255, 225, 80))
arrow([(-14.6, 5.2), (-9.5, 2.25), (-4.0, 1.9)], WHT)
text(-10.0, 1.55, 'beras → meja BERAS', 17)
arrow([(-15.45, 2.3), (-15.45, 3.45)], (255, 160, 60, 255), 6)
text(-3.4, 2.4, 'TARUH\n(beras)', 14, 'white', 'ma')
text(-3.4, -3.1, 'meja PADI\n→ BERAS', 15, (255, 235, 120), 'ma')
rect(-6.6, -0.95, 2.2, 1.7, (0, 0, 0, 0), (255, 235, 120, 255))
text(-6.6, 0.15, '"Meja Beras"', 13, (255, 235, 120), 'ma')
# camera view on the right
c = Image.open(cam).convert('RGB'); c = c.crop((150, 120, 1250, 1100)).resize((int(1100 * H / 980 * 0.62), int(H * 0.62)))
outim = Image.new('RGB', (W + c.width + 20, H), (250, 248, 240)); outim.paste(im, (0, 0)); outim.paste(c, (W + 10, 0))
dd = ImageDraw.Draw(outim, 'RGBA'); dd.text((W + 20, c.height + 16), 'Dari kamera game:\npintu hasil, ban berjalan dan palet\nmenghadap kamera; corong (GILING)\ndi sisi kanan bangunan.', fill='black', font=F(22))
f = F(19); lx, ly = W + 24, c.height + 150
rows = [(YEL, 'padi: sawah → petak GILING', '(pemain + Pegawai Sawah)'), ((120, 120, 120, 255), 'beras: AMBIL BERAS → meja beras', '(pemain + Pegawai Giling)'),
        ((255, 160, 60, 255), 'karung: pintu → ban berjalan → palet', ''), ((255, 80, 80, 255), 'pagar baru Farm Lv5 (dulu x −14,2)', '')]
for i, (col, t, t2) in enumerate(rows):
    y = ly + i * 52; dd.line([(lx, y + 12), (lx + 46, y + 12)], fill=col, width=8); dd.text((lx + 58, y), t, fill='black', font=f)
    if t2: dd.text((lx + 58, y + 24), t2, fill=(80, 80, 80), font=F(16))
dd.text((lx, ly + 4 * 52 + 8), 'Gambar: Pabrik Beras (Lv5). Lv1 = gubuk kecil\ndi tempat yang sama, bangunan tumbuh tiap upgrade.', fill=(60, 60, 60), font=F(16))
outim.save(out, quality=88); print(outim.size)
