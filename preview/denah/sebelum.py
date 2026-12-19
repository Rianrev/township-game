from denah import *
im,d,H=new('SEBELUM (sekarang), semua petak dibuka. Angka = meter, utara = atas')
grid(d,H); road(d)
lv=[(1,(3.4,13)),(2,(15.5,13)),(3,(25,13)),(4,(25,15)),(5,(30,15)),(6,(30,19)),(7,(35,19)),(8,(35,23))]
fences(d,lv,[-15.5]*8)
rect(d,-8.5,-9.6,7,2.2,fill=(225,110,60),outline=(120,50,20),label='BALAI DESA',font=F(11),col='white')
lanes(d)
for x,n,c in [(-3.4,'PADI',(216,74,60)),(1.2,'TELUR',(240,160,48)),(5.8,'SUSU',(63,143,224))]: shelf(d,x,n,c); taruh(d,x,1.6)
field(d,-4.6,36)
pen(d,-0.7,4.6,3.1,7.9,-2.3,4.6,4.7,9.4,(120,90,30),'KANDANG\nAYAM')
pen(d,9,2.8,13.4,6.4,9,2.25,16,6.95,(60,110,40),'KANDANG\nSAPI')
rect(d,1.2,4.0,1.82,0.74,fill=(150,100,50)); rect(d,8.4,4.6,0.72,1.52,fill=(150,100,50))
pick(d,2.96,4.0,1.4,1.0,'AMBIL\nTELUR'); pick(d,8.4,3.19,1.0,1.1,'AMBIL\nSUSU')
for x,z,w,h,n in [(-8.5,-7.2,2.6,1.7,'Perluas\nFarm'),(-7.8,1.2,2.2,1.6,'Perluas\nSawah'),(-5.4,1.6,1.7,1.2,'Meja\nPadi'),(-0.8,1.6,1.7,1.2,'Meja\nTelur'),(3.8,1.6,1.7,1.2,'Meja\nSusu'),
  (-5.4,-2.4,2.2,1.7,'Tas Besar'),(-5.4,-7.5,2.2,1.7,'Pegawai\nKasir'),(-5.4,-5,2.2,1.7,'Pegawai\nSawah'),(-8.4,-2.4,2.2,1.7,'Sepatu'),(-10.3,1.2,2.2,1.6,'Pupuk'),
  (-8.4,-5,2.2,1.7,'Pegawai\nKandang'),(-11.4,-5,2.2,1.7,'Pegawai\nSapi'),(-13.9,-5,2.2,1.7,'Kec.Peg\nSawah'),(-13.9,-2.4,2.2,1.7,'Tas Peg\nSawah'),
  (-1.3,11,2.2,1.7,'Tambah\nAyam'),(1.2,11,2.2,1.7,'Pakan\nAyam'),(3.7,11,2.2,1.7,'Naik\nKandang'),(-0.05,13,2.2,1.7,'Kec.Peg'),(2.45,13,2.2,1.7,'Tas Peg'),
  (10,8.6,2.2,1.7,'Tambah\nSapi'),(12.5,8.6,2.2,1.7,'Pakan\nSapi'),(15,8.6,2.2,1.7,'Naik\nKandang'),(11.25,10.6,2.2,1.7,'Kec.Peg'),(13.75,10.6,2.2,1.7,'Tas Peg'),(0.45,-5.5,1.7,1.5,'Tambah\nKasir')]:
    pad(d,x,z,n,w,h)
# jalur sering
arrow(d,[(-7.5,4.5),(-4.4,2.6)],GREEN,5); arrow(d,[(2.4,3.2),(1.6,2.3)],GREEN,5)
arrow(d,[(8.0,2.8),(6.3,2.2)],GREEN,5); arrow(d,[(-2.6,2.5),(0.4,2.5),(4.9,2.6)],GREEN,4); arrow(d,[(1.8,2.8),(7.6,3.3)],GREEN,4)
arrow(d,[(-11,6.5),(-9,2.4),(-4.4,2.4)],GREEN,4)
for x,z in [(-0.8,1.6),(3.8,1.6),(2.96,4.0),(-7.8,1.2),(-5.4,1.6)]: cross(d,x,z,0.55)
text(d,17.5,-9.5,'Masalah:\n• pagar Lv1 19 x 24 m, isinya sedikit\n  (lihat foto game) -> banyak kosong\n• Lv8 sampai x 35, z 23: lahan\n  kosong besar untuk "nanti"\n• X merah = petak bayar/ambil\n  di jalur yang sering dilewati:\n  - Meja Telur/Susu di antara TARUH\n  - Perluas Sawah/Meja Padi di jalur\n    dari sawah ke TARUH padi\n  - AMBIL TELUR di jalur ke sapi\n• panah hijau = jalur yang sering',font=F(15))
im.save('sebelum.png'); print(im.size)
