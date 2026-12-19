from denah import *
im,d,H=new('SESUDAH (usulan), semua petak dibuka. Angka = meter, utara = atas')
grid(d,H); road(d)
# desa (kasar): rumah di utara jalan & di luar pagar barat/timur
for x in [-17,-11,-5,9,15,21,27,33]: rect(d,x,-18.3,5,3.6,fill=(240,225,200),outline=(150,110,80),label='rumah',font=F(9),col=(120,80,50))
rect(d,2,-18.0,7,2.2,fill=(225,110,60),outline=(120,50,20),label='BALAI DESA (pindah ke seberang gerbang)',font=F(9),col='white')
for z in [-6,1]: rect(d,-17,z,3.6,5,fill=(240,225,200),outline=(150,110,80),label='rumah',font=F(9),col=(120,80,50))
for x,z in [(-6,-13.6),(14,-12.8)]: rect(d,x,z,3.4,1.4,fill=(230,80,70),outline=(90,20,20),label='mobil',font=F(8),col='white')
for x in [-12,6,24]: c=P(x,-11.45); d.ellipse([c[0]-4,c[1]-4,c[0]+4,c[1]+4],fill=(40,40,40))
text(d,22.5,-12.0,'• = warga di trotoar',font=F(11))
lv=[(1,(2.0,7.8)),(2,(2.0,10.0)),(3,(6.4,12.4)),(4,(18.0,15.0)),(5,(18.0,17.0)),(6,(21.0,17.0)),(7,(21.0,19.0)),(8,(24.0,19.0)),(9,(24.0,21.0))]
x0s=[-11.3,-11.3,-14.2]+[-14.2]*6
fences(d,lv,x0s)
lanes(d)
for x,n,c in [(-3.4,'PADI',(216,74,60)),(1.2,'TELUR',(240,160,48)),(5.8,'SUSU',(63,143,224))]: shelf(d,x,n,c); taruh(d,x,1.6)
field(d,-5.0,16)
pen(d,-0.7,4.6,3.1,7.9,-2.3,4.6,4.7,9.4,(120,90,30),'KANDANG\nAYAM')
pen(d,10,2.8,14.4,6.4,10,2.25,17,6.95,(60,110,40),'KANDANG\nSAPI')
rect(d,1.2,4.0,1.82,0.74,fill=(150,100,50)); rect(d,9.4,4.6,0.72,1.52,fill=(150,100,50))
pick(d,-0.56,4.0,1.4,1.0,'AMBIL\nTELUR'); pick(d,9.4,3.19,1.0,1.1,'AMBIL\nSUSU')
A,B,C=-6.6,-9.6,-12.6; R1,R2,R3,R4=-8.6,-6.05,-3.5,-0.95
for x,z,n in [(A,R4,'Meja Padi'),(A,R3,'Meja Telur'),(A,R2,'Meja Susu'),(A,R1,'Pegawai\nKasir'),
              (B,R4,'Perluas\nSawah'),(B,R3,'Pupuk'),(B,R2,'Tas Besar'),(B,R1,'Perluas\nFarm'),
              (C,R4,'Pegawai\nSawah'),(C,R3,'Sepatu'),(C,R2,'Pegawai\nKandang'),(C,R1,'Pegawai\nSapi'),
              (-6.6,13.6,'Kec.Peg\nSawah'),(-9.6,13.6,'Tas Peg\nSawah'),
              (-1.8,10.9,'Tambah\nAyam'),(1.2,10.9,'Pakan\nAyam'),(4.2,10.9,'Naik\nKandang'),(-0.3,13.5,'Kec.Peg'),(2.7,13.5,'Tas Peg'),
              (10.5,8.6,'Tambah\nSapi'),(13.5,8.6,'Pakan\nSapi'),(16.5,8.6,'Naik\nKandang'),(12,11.1,'Kec.Peg'),(15,11.1,'Tas Peg')]: pad(d,x,z,n)
pad(d,0.45,-5.5,'Tambah\nKasir',1.7,1.5)
dashed(d,-13.9,-9.6,-5.3,0.1,(255,255,255),2); text(d,-13.8,-10.9,'PLAZA UPGRADE (buntu)',col='white',font=F(12))
# jalur sering
arrow(d,[(-8,4.6),(-4.6,2.6)],GREEN,5); arrow(d,[(-0.4,3.4),(0.7,2.4)],GREEN,5); arrow(d,[(8.9,2.8),(6.5,2.2)],GREEN,5)
arrow(d,[(-2.6,2.5),(0.4,2.5),(4.9,2.6)],GREEN,4); arrow(d,[(-12,6.5),(-10,2.4),(-4.6,2.4)],GREEN,4)
arrow(d,[(-3.4,2.8),(-3.4,12.4)],(0,90,160),3); arrow(d,[(6.9,2.8),(6.9,8.2)],(0,90,160),3)
text(d,19.5,-8.5,'Perubahan:\n• pagar Lv1 13 x 19 m (dulu 19 x 24),\n  hanya sawah 4x4, meja padi, kasir 1,\n  4 petak awal. Balai desa ke seberang jalan\n• Perluas Farm lebih sering di awal:\n  Lv2 sawah 6x6, Lv3 kandang ayam,\n  Lv4 sapi; pagar juga tumbuh ke barat\n• Lv5-9 hanya jalur 2-3 m (dulu sampai\n  x 35, z 23), disiapkan untuk penggilingan\n• semua upgrade umum + Meja di PLAZA\n  barat laut (jalan buntu, jarak 0,7-0,8 m)\n• upgrade ayam/sapi/pegawai di belakang\n  bangunannya; AMBIL TELUR pindah ke barat\n  peti; kandang sapi geser 1 m ke timur\n• hijau = jalur sering: tidak ada petak\n  bayar/ambil lain di jalur itu\n• biru = jalan ke petak upgrade belakang',font=F(14))
im.save('sesudah.png'); print(im.size)
