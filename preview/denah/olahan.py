# Proposal plan for processed products (20 Dec 2026) over a top-down render of Farm Lv9.
# usage: python3 olahan.py top9.png out.jpg
import sys
import math
from PIL import Image, ImageDraw, ImageFont
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F=lambda n: ImageFont.truetype(FB,n)
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size; S=W/46; X0=3.5-23; Z0=4-23*H/W
P=lambda x,z:((x-X0)*S,(z-Z0)*S)
d=ImageDraw.Draw(im,'RGBA')
def rect(x,z,w,h,fill,line,label=None,size=26):
    a,b=P(x-w/2,z-h/2),P(x+w/2,z+h/2); d.rounded_rectangle([a,b],12,fill=fill,outline=line,width=6)
    if label:
        f=F(size); ls=label.split('\n'); lh=size+5; y=(a[1]+b[1])/2-len(ls)*lh/2
        for ln in ls:
            tw=d.textlength(ln,font=f); d.text(((a[0]+b[0])/2-tw/2,y),ln,fill='white',font=f,stroke_width=3,stroke_fill=(0,0,0)); y+=lh
def arrow(pts,col,w=10):
    q=[P(*p) for p in pts]; d.line(q,fill=col,width=w,joint='curve'); (ax,ay),(bx,by)=q[-2],q[-1]; a=math.atan2(by-ay,bx-ax); s=34
    d.polygon([(bx,by),(bx-s*math.cos(a-0.45),by-s*math.sin(a-0.45)),(bx-s*math.cos(a+0.45),by-s*math.sin(a+0.45))],fill=col)
def text(x,z,t,size=28,col='white'):
    px,py=P(x,z)
    for i,ln in enumerate(t.split('\n')): d.text((px,py+i*(size+6)),ln,fill=col,font=F(size),stroke_width=4,stroke_fill=(0,0,0))
Y=(255,205,40,255); C=(255,170,60,255); PU=(190,120,255,255); WH=(255,255,255,255)
# A. Pabrik Keju, north of the pasture (land there since Farm Lv4)
rect(17.0,-4.6,4.2,3.4,(150,90,230,190),WH,'PABRIK\nKEJU',30)
rect(14.2,-2.4,1.4,1.6,(60,140,255,210),WH,'OLAH\n(susu)',20)
rect(17.0,-1.2,1.8,1.0,(60,140,255,210),WH,'AMBIL\nKEJU',18)
for i,z in enumerate([0.9,2.9]): pass
rect(21.6,-6.0,2.2,1.6,(20,70,40,220),WH,'Upgrade\nPabrik',18); rect(21.6,-3.9,2.2,1.6,(20,70,40,220),WH,'Kecepatan\nOlah',18)
rect(21.6,-1.8,2.2,1.6,(20,70,40,220),WH,'Pegawai\nKeju',18); rect(21.6,0.3,2.2,1.6,(20,70,40,220),WH,'Kec./Tas\nPeg. Keju',17)
arrow([(12.5,4.2),(12.6,-1.4),(13.6,-2.4)],PU)   # Pegawai Sapi: susu -> OLAH
arrow([(16.6,-0.6),(14.0,-0.8),(9.2,-2.6),(7.2,-4.6)],Y) # keju -> Meja Keju
text(13.0,-9.6,'A. SUSU → KEJU  (Farm Lv6)\nMeja Susu jadi Meja Keju',30,(235,215,255))
# B. Dapur Kue, south of the coop (Farm Lv7 land, z 17-19)
rect(1.2,17.6,4.6,2.6,(240,140,40,200),WH,'DAPUR\nKUE',30)
rect(4.6,16.2,1.4,1.6,(60,140,255,210),WH,'OLAH\n(telur)',20)
rect(-2.2,16.6,1.8,1.0,(60,140,255,210),WH,'AMBIL\nKUE',18)
for i,x in enumerate([-12.8,-10.4,-8.0,-5.6]):
    rect(x,17.9,2.2,1.6,(20,70,40,220),WH,['Upgrade\nDapur','Kecepatan\nPanggang','Pegawai\nKue','Kec./Tas\nPeg. Kue'][i],17)
arrow([(4.0,8.6),(5.6,12.6),(4.8,15.3)],(120,230,90,255))  # Pegawai Kandang: telur -> OLAH
arrow([(-2.4,16.0),(-3.4,11.8),(-1.0,1.6),(-0.4,-4.0)],C)   # kue -> Meja Kue (meja telur)
text(-17.0,13.6,'B. TELUR → KUE  (Farm Lv7)\nMeja Telur jadi Meja Kue',30,(255,225,170))
text(-18.6,21.3,'Panah ungu/hijau: pegawai sapi/kandang membawa bahan ke petak OLAH.  Panah kuning/oranye: Pegawai Keju/Kue membawa hasil ke meja.',22)
im.resize((1350,1125),Image.LANCZOS).save(sys.argv[2],quality=86)
