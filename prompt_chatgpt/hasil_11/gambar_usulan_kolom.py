from PIL import Image, ImageDraw, ImageFont
S=26; X0,X1,Z0,Z1=-17,27,-15,21
W,H=int((X1-X0)*S),int((Z1-Z0)*S)+176
im=Image.new('RGB',(W,H),(120,196,96)); d=ImageDraw.Draw(im)
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
f1,f2,f3=F(12),F(14),F(16)
P=lambda x,z:((x-X0)*S,(z-Z0)*S)
def rect(x,z,w,dd,fill,outline=None,label=None,font=f1,col=(0,0,0),width=2):
    a=P(x-w/2,z-dd/2); b=P(x+w/2,z+dd/2); d.rectangle([a,b],fill=fill,outline=outline,width=width)
    if label:
        lines=label.split('\n'); y=(a[1]+b[1])/2-len(lines)*7
        for ln in lines:
            tw=d.textlength(ln,font=font); d.text(((a[0]+b[0])/2-tw/2,y),ln,fill=col,font=font); y+=14
def dashed(x0,z0,x1,z1,col,w=2,seg=8):
    pts=[(x0,z0),(x1,z0),(x1,z1),(x0,z1),(x0,z0)]
    for (ax,az),(bx,bz) in zip(pts,pts[1:]):
        A=P(ax,az);B=P(bx,bz); L=max(abs(B[0]-A[0]),abs(B[1]-A[1])); n=int(L//seg)
        for i in range(0,n,2):
            t0=i/n;t1=min(1,(i+1)/n)
            d.line([(A[0]+(B[0]-A[0])*t0,A[1]+(B[1]-A[1])*t0),(A[0]+(B[0]-A[0])*t1,A[1]+(B[1]-A[1])*t1)],fill=col,width=w)
def arrow(pts,col,w=4):
    d.line([P(*p) for p in pts],fill=col,width=w)
    import math
    (ax,az),(bx,bz)=P(*pts[-2]),P(*pts[-1]); ang=math.atan2(bz-az,bx-ax)
    for s in(0.5,-0.5):
        d.line([(bx,bz),(bx-14*math.cos(ang+s),bz-14*math.sin(ang+s))],fill=col,width=w)
# pagar
for i,(x1,z1) in enumerate([(3.4,12),(15.5,12),(25,12),(25,15),(30,15),(30,19)]):
    a=P(-15.5,-11); b=P(min(x1,X1-0.2),z1)
    d.rectangle([a,b],outline=(90,60,30) if i==0 else (150,110,60),width=3 if i==0 else 1)
    if x1<X1: d.text((b[0]-40,b[1]-16),f'Lv{i+1}',fill=(80,50,20),font=f1)
a=P(X0,-14.2);b=P(X1,-12.2); d.rectangle([a,b],fill=(110,110,115)); d.text(P(6,-13.9),'JALAN (pembeli datang dari barat)',fill='white',font=f2)
a=P(-3,-11.15);b=P(1,-10.85); d.rectangle([a,b],fill=(255,240,120)); d.text(P(-2.8,-10.7),'GERBANG',fill=(60,40,0),font=f1)
rect(-8.5,-9.4,4.2,2.6,(230,215,180),(120,90,60),'BALAI DESA')
for i,x in enumerate([-1.9,0.0,1.9,3.8]):
    rect(x+0.5,-7.4,0.5,1.2,(170,120,70),(90,60,30))
    d.text(P(x+0.25,-8.7),f'K{i+1}',fill='black',font=f1)
    for q in range(4):
        c=P(x,-7.4+0.8*q); d.ellipse([c[0]-4,c[1]-4,c[0]+4,c[1]+4],fill=(80,80,200))
d.text(P(5,-8.2),'KASIR 1-4 tetap',fill='black',font=f1)
# petak upgrade umum (barat laut), tambah kolom x -13.9
for x,z,n in [(-8.5,-7.2,'Perluas\nFarm'),(-5.4,-2.4,'Tas Besar'),(-5.4,-7.5,'Pegawai\nKasir'),(-5.4,-5,'Pegawai\nSawah'),(-8.4,-2.4,'Sepatu\nCepat'),(-8.4,-5,'Pegawai\nKandang'),(-11.4,-5,'Pegawai\nSapi'),(-13.9,-5,'Kec. Peg.\nSawah'),(-13.9,-2.4,'Tas Peg.\nSawah')]:
    rect(x,z,2.1,1.6,(255,236,170),(170,130,40),n,font=F(10))
# jalur pembeli
arrow([(-2.5,-12.4),(-2.5,-10.3),(-3.7,-9.6),(-3.7,-1.95),(7.4,-1.95),(7.4,-4.6),(4.6,-5.4)],(50,50,220),3)
d.text(P(-4.4,-1.6),'',fill=(40,40,200),font=f1)
d.text(P(7.8,-3.6),'jalur pembeli: hanya\n±3 m lebih panjang',fill=(30,30,190),font=f2)
# pasar
cols={'rice':(216,74,60),'egg':(240,160,48),'milk':(63,143,224)}
for k,x,n,ux in [('rice',-3.4,'RAK PADI',-5.4),('egg',1.2,'RAK TELUR',-0.8),('milk',5.8,'RAK SUSU',3.8)]:
    rect(x,0,2.1,1.1,cols[k],(60,40,20),n,col='white')
    rect(x,1.6,1.6,1.2,(255,255,255),(150,150,150),'TARUH')
    rect(ux,1.6,1.7,1.2,(255,236,170),(170,130,40),'Meja',font=F(10))
# sawah barat daya
a=P(-13,3);b=P(-4,12); d.rectangle([a,b],fill=(170,120,70),outline=(110,70,30),width=2)
a=P(-8,3);b=P(-4,6); d.rectangle([a,b],fill=(140,95,50),outline=(90,55,25),width=2)
dashed(-10,3,-4,9,(255,215,60),3)
d.text(P(-12.6,9.3),'SAWAH maks 9x9 (81 petak)\nmulai 4x3 (gelap) -> 6x6 (kuning)\n-> 9x9. Petak terjauh ±12 m',fill='white',font=F(13))
rect(-7.6,1.2,2.1,1.6,(255,236,170),(170,130,40),'Perluas\nSawah',font=F(10))
rect(-10.1,1.2,2.1,1.6,(255,236,170),(170,130,40),'Pupuk',font=F(10))
# kandang ayam tepat di selatan rak telur, sisi ambil menghadap utara
dashed(1.2-3.5,5.0,1.2+3.5,9.8,(120,90,30))
rect(1.2,5.0+1.65,3.8,3.3,(232,207,122),(120,90,30),'KANDANG AYAM\n(diputar, pintu\nambil di utara)')
rect(1.2,4.15,2.0,1.0,(255,250,220),(200,150,40),'AMBIL TELUR',font=F(10))
d.text(P(4.9,8.3),'garis putus =\nmaks 7x4.8',fill=(90,60,20),font=F(11))
for x,n in [(-1.3,'Tambah\nAyam'),(1.2,'Pakan\nAyam'),(3.7,'Naik\nKandang')]:
    rect(x,11.6,2.1,1.6,(255,236,170),(170,130,40),n,font=F(10))
for x,n in [(-0.05,'Kec.\nPegawai'),(2.45,'Tas\nPegawai')]:
    rect(x,13.5,2.1,1.6,(255,236,170),(170,130,40),n,font=F(10))
# peternakan sapi tenggara, pintu ambil di barat
dashed(9.6,2.2,16.6,6.9,(60,110,40))
rect(9.6+2.2,2.2+1.8,4.4,3.6,(154,212,110),(60,110,40),'PETERNAKAN\nSAPI')
rect(8.7,4.0,1.0,2.0,(220,240,255),(60,120,200),'AMBIL\nSUSU',font=F(9))
d.text(P(11.5,7.2),'garis putus = maks 7x4.7',fill=(40,80,20),font=F(11))
for i,n in enumerate(['Tambah\nSapi','Pakan\nSapi','Naik\nKandang']):
    rect(10.8+2.5*i,9.0,2.1,1.6,(255,236,170),(170,130,40),n,font=F(10))
for i,n in enumerate(['Kec.\nPegawai','Tas\nPegawai']):
    rect(12.05+2.5*i,10.9,2.1,1.6,(255,236,170),(170,130,40),n,font=F(10))
# rute pemain
G=(0,110,0)
arrow([(-4.6,3.4),(-3.6,2.3)],G,5); d.text(P(-3.3,2.9),'±2,5 m',fill=G,font=f3)
arrow([(1.2,3.6),(1.2,2.35)],G,5); d.text(P(1.6,2.7),'±2,6 m',fill=G,font=f3)
arrow([(8.1,3.6),(6.5,2.2)],G,5); d.text(P(7.5,1.0),'±3,5 m',fill=G,font=f3)
# layar HP
dashed(-5.5,-6,8.5,6,(255,255,255),3,10)
d.text(P(-15.2,-1.0),'kotak putus putih =\nkira-kira 1 layar HP (14 m)',fill='white',font=f1)
for gx in range(-15,27,5):
    d.text((P(gx,Z0)[0]+2,P(gx,Z0)[1]+2),f'x{gx}',fill='black',font=f1)
for gz in range(-10,21,5):
    d.text((P(X0,gz)[0]+2,P(X0,gz)[1]-14),f'z{gz}',fill='black',font=f1)
y=H-166
for t in ['USULAN "KOLOM PRODUK" (tampak atas, angka = meter, utara = atas, kamera dari selatan).',
          'Gerbang, kasir, dan pasar tetap ringkas. Sawah, kandang ayam, dan peternakan sapi menempel di belakang raknya.',
          'Sawah maks 9x9, upgrade utamanya kecepatan tumbuh (Pupuk). Pagar Lv1 diperpanjang sampai z 12.',
          'Panah hijau = rute pemain. Dulu: padi 5,5 m, telur 10,5 m, susu 15,5 m (lewat petak telur).',
          'Tidak ada rute yang melewati petak ambil produk lain. Petak kuning = petak upgrade/beli.',
          'Tambahan: petak AMBIL hanya mengambil kalau pemain diam sebentar, tidak saat sekadar lewat.']:
    d.text((12,y),t,fill='black',font=f3); y+=26
im.save('/home/user/township-game/prompt_chatgpt/12_usulan_kolom_produk.png'); print(im.size)
