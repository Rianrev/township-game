import denah
from denah import *
denah.X0,denah.X1,denah.Z0,denah.Z1=-17,6,-16,15
def phone(d,px,pz):
    pts=[(px-5,pz-14.1),(px+5,pz-14.1),(px+3,pz+7.7),(px-3,pz+7.7),(px-5,pz-14.1)]
    d.line([P(*p) for p in pts],fill=(255,255,255),width=3)
    c=P(px,pz); d.ellipse([c[0]-6,c[1]-6,c[0]+6,c[1]+6],fill=(0,150,200),outline='white',width=2)
def one(after):
    im,d,H=new('SESUDAH Lv1: 13 x 19 m' if after else 'SEBELUM Lv1: 19 x 24 m')
    grid(d,H); road(d)
    if after:
        box(d,-11.3,-11,2.0,7.8,outline=(90,50,15),width=5)
        lanes_x=[-1.9]
        rect(d,2,-18,7,2.2,fill=(225,110,60))
        field(d,-5.0,12,False,4,4); shelf(d,-3.4,'PADI',(216,74,60)); taruh(d,-3.4,1.6)
        for x,z,n in [(-6.6,-0.95,'Meja Padi'),(-9.6,-0.95,'Perluas\nSawah'),(-9.6,-6.05,'Tas Besar'),(-9.6,-8.6,'Perluas\nFarm')]: pad(d,x,z,n)
    else:
        box(d,-15.5,-11,3.4,13,outline=(90,50,15),width=5)
        rect(d,-8.5,-9.6,7,2.2,fill=(225,110,60),outline=(120,50,20),label='BALAI DESA',font=F(11),col='white')
        field(d,-4.6,12,False,6,6); shelf(d,-3.4,'PADI',(216,74,60)); taruh(d,-3.4,1.6)
        for x,z,w,h,n in [(-8.5,-7.2,2.6,1.7,'Perluas\nFarm'),(-7.8,1.2,2.2,1.6,'Perluas\nSawah'),(-5.4,1.6,1.7,1.2,'Meja\nPadi'),(-5.4,-2.4,2.2,1.7,'Tas Besar')]: pad(d,x,z,n,w,h)
    x=-1.9; rect(d,x+0.5,-7.4,0.6,1.5,fill=(170,120,70),outline=(90,60,30)); rect(d,-1,-11,4,0.35,fill=(255,240,120))
    for q in range(5): c=P(x,-6.6+0.8*q); d.ellipse([c[0]-3,c[1]-3,c[0]+3,c[1]+3],fill=(80,80,200))
    phone(d,-3.0,3.0)
    return im
a,b=one(False),one(True)
W=a.width+b.width+20; im=Image.new('RGB',(W,a.height+52),(255,255,255)); im.paste(a,(0,0)); im.paste(b,(a.width+20,0))
dd=ImageDraw.Draw(im); dd.multiline_text((12,a.height+6),'Garis putih = kira-kira layar HP tegak, petani (titik biru) di depan meja padi.\nSawah: gelap = 4x3 awal, terang = maks di Lv1 (dulu 6x6, usulan 4x4; 6x6 di Lv2 yang murah).',fill='black',font=F(15,False))
im.save('lv1_banding.png'); print(im.size)
