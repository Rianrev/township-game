# PANEN JAYA — Tugas 10 / Petak dan papan nama
Art direction Pasar Pagi: 3D hangat, bentuk bulat, tepi rendah, warna bersih. Aset lama tidak diubah. Semua tulisan/icon/progress dinamis dibuat game.

## 1. Aset dan koordinat
glTF +Y up, +Z depan, 1 m/unit; Blender +Z atas, -Y depan. Root identity. Ukuran skala paket; gunakan faktor global 0,85 **sekali**. Jika footprint sudah unit dunia game, bagi dahulu dengan faktor tersebut atau konversi semua ukuran kit secara konsisten. Jangan mengubah trigger/collider existing.
| Root / file | Ukuran X × Z (m) | Tinggi (m) | Segitiga |
|---|---|---|---|
| pad_corner.glb | 0,30 × 0,30 | 0,032 | 56 |
| pad_edge.glb | 1,00 × 0,30 | 0,032 | 8 |
| pad_dash.glb | 0,30 × 0,057 | 0,007 | 28 |
| pad_fill.glb | 1,00 × 1,00 | 0,016 | 12 |
Total 104 segitiga, ≤200 batas brief. Material PadRim dan PadFill, palet netral #E6E6E6 (PNG 64×64 embedded, nearest/nearest). Mesh terpisah akhiran _rim dan _fill. Origin tengah alas; atas rim 0,032, fill 0,016. Tidak transparan. Potongan modular tidak perlu kedap air sebagai mesh individual.

### Perakitan
W=lebar X, D=panjang Z, pusat (0,0,0); W,D >= 0,6. Pertahankan radius 0,30 dan tebal rim 0,057. Posisi/yaw Three.js (radian; yaw positif memutar +X ke -Z):
- Isi: pad_fill (0,0,0), scale (W-0,6;1;D-0,6).
- NW: corner (-W/2+0,15,0,-D/2+0,15), yaw 0.
- NE: (+W/2-0,15,0,-D/2+0,15), yaw -π/2.
- SE: (+W/2-0,15,0,+D/2-0,15), yaw π.
- SW: (-W/2+0,15,0,+D/2-0,15), yaw +π/2.
- North: edge (0,0,-D/2+0,15), yaw 0, scale.x W-0,6.
- East: (+W/2-0,15,0,0), yaw -π/2, scale.x D-0,6.
- South: (0,0,+D/2-0,15), yaw π, scale.x W-0,6.
- West: (-W/2+0,15,0,0), yaw +π/2, scale.x D-0,6.
- Dashed: warna rim dasar = fill. Untuk tiap edge, L=panjang straight, N=max(0,floor((L-0,30)/0,50)+1). Dash pada u=(i-(N-1)/2)×0,50 (i 0..N-1), y=0,034, z lokal=-0,1215 terhadap pusat edge. Rotasikan offset (u,0,-0,1215) dengan yaw edge sebelum menambah pusat edge. Jangan warisi scale edge untuk dash. Sisakan radius corner tanpa dash. Tinggi total 0,041. Untuk garis solid, tidak perlu dash.
- Cache geometri/tekstur; material individu per state/pad, bukan modifikasi global. Gabungkan/instance potongan per material dan warna untuk jumlah besar. Jangan rebuild GLB tiap frame.

## 2. Warna dan state (target sRGB)
| State | PadRim tampilan | PadFill | Rim dasar | Motif |
|---|---|---|---|---|
| Tindakan normal | #FFF4DE | #387188 | #387188 | putus-putus krem |
| Tindakan diinjak | #B2FFFA | #25B9D9 | #25B9D9 | putus-putus aqua |
| Beli 0% | #FFF1D1 | #234C45 | #FFF1D1 | solid |
| Beli berprogres | #FFF1D1 | #234C45 | #FFF1D1 | solid + #4CAE67 |
| Terkunci | #CDD4CC | #687773 | #687773 | putus-putus abu |
Jika mempertahankan map #E6E6E6, hasil sedikit lebih gelap (Lambert × tekstur × cahaya). Untuk target warna dasar yang sama, klon material Lambert per state dan gunakan warna target dengan map=null khusus kit petak (tekstur masih tertanam di GLB), atau kompensasi warna linear terhadap palet abu-abu. Jangan tint Fixed atau SignArea. Tidak perlu bloom mahal; warna kontras cukup.

### Indikator & kemajuan
- Action: track lingkaran #1C3E49, garis #A8D6CF, arc #FFF5C7 searah jarum jam mulai jam 12. Diameter 23,4% min(W,D), tebal arc 3,5%, track 1,9%. Pusat x50% dan y80% canvas. 0% titik tengah, 100% arc penuh. Gunakan progress waktu existing.
- Beli: p=clamp(dana aktual/biaya,0,1). Bentuk rounded rectangle interior (W-0,114)×(D-0,114), radius 0,243, 8 segmen per 90°. Bidang kemajuan di Y=0,023, warna #4CAE67; clip terhadap z >= D/2-0,057-p×(D-0,114). +Z depan = bawah layar. 0% overlay hilang, 60% terisi 60% tinggi interior, 100% penuh. Update vertex/shader; tidak menutupi rim dan label.
- Terkunci: ikon lock dan alasan aktual (Farm terlalu kecil/Kandang penuh). Tidak tampilkan harga atau progress interaktif.
- Plane label Y=0,045, normal +Y; top image=-Z, bottom=+Z. Depth test, render order konsisten, depthWrite=false. Pakai MeshBasicMaterial transparan khusus gambar label. Jangan melebihi tinggi petak 0,05 m. Update CanvasTexture hanya jika data berubah.

## 3. Tipografi petak
Poppins Bold 700 untuk judul, harga, angka, info di kamera; Poppins Regular 400 untuk informasi sekunder di panel UI besar. Font tersedia di Google Fonts berlisensi SIL OFL 1.1 (Claude unduh lokal beserta lisensi; tunggu font siap). Canvas rekomendasi 384 px/m skala paket, antialias, linear/mipmap; text-fit, padding interior 7–8%. Semua posisi persen dari kiri-atas canvas. Font size relatif adalah ukuran em.
- Warna teks #FFF8E4, outline #25414A tebal 0,8% sisi pendek. Info beli #D1EBC4, alasan lock #E3E7DE, harga #FFE26E; judul uppercase, alasan sentence case.
- Action W/D>1,2: ikon x21,5%/y40%, ukuran 52% tinggi; teks x66,5%/y43%, max font 25% tinggi, max lebar 61%. Action sempit: ikon x50%/y27%, 46% sisi pendek; teks x50%/y56%, font 22% sisi pendek, max lebar 83%.
- Beli: ikon 43% sisi pendek, pusat 50%/24,5%; judul font 15% tinggi/y48%; info 10,3% tinggi/y61,5%; harga bold 19% tinggi + ikon money 20,5% tinggi, grup tengah y80%. Max lebar judul/info 85%.
- Lock: ikon 35% sisi pendek (y22,5%); judul 14,6% tinggi (y47%); alasan 10,4% tinggi (y66%). Max lebar 85%.
- Pertahankan ukuran/kelengkapan teks; jika terlalu panjang, pilih singkatan bermakna dan tooltip UI.

## 4. Papan nama dinamis
Gunakan SignArea asli Tugas 07AB, 07C, 09. Sembunyikan mesh placeholder, buat plane dengan dimensi/transform yang sama, offset 0,003 m ke normal lokal depan. Papan stall miring 18°; jangan menggantinya dengan plane vertikal generik. Gunakan canvas RGBA tinggi 300 px, lebar sesuai rasio SignArea aktual. Material teks tidak dipengaruhi lampu. 
| Papan | Latar | Bingkai | Teks |
|---|---|---|---|
| Padi | #D84A3C | #FFF0CA | #FFF9E7 |
| Telur | #F0A030 | #FFF0CA | #FFF9E7 |
| Susu | #3F8FE0 | #FFF0CA | #FFF9E7 |
| Balai Desa | #A96B3D | #70402B | #FFF8E0 |
| Kasir 1–4 | #E8573F | #FFF0CA | #FFF8E0 |
Radius sudut luar 12% tinggi, radius dalam 9%; bingkai tebal 3,8% tinggi. Rounded rect transparan sudut. Outline teks market #60412E; hall/kasir #754430, tebal 1,2% tinggi. Poppins Bold.
- Market: ikon x22%/y33,5%, ukuran 58% tinggi; nama produk x59%/y33,5%, font 43% tinggi, max lebar 63%. Delapan bintang, baris y76,5%, 5 ujung, radius luar 10,3% tinggi, radius dalam 47% radius luar, jarak pusat 2,39×radius luar. Aktif #FFE080/outline #6C4834, kosong #6D493E/outline #FFF1C2, outline 0,9% tinggi. PADI Lv3=3/8, TELUR Lv5=5/8, SUSU Lv8=8/8 adalah contoh saja; ikuti level aktual.
- BALAI DESA font 53% tinggi, center, max lebar 90%.
- Kasir angka lane aktual 1–4, font 73% tinggi, center, max lebar 90%.
- Opsional label melayang jika sudah dipakai game: pill #234C45, padding 12% tinggi, Poppins 700 #FFF8E4 outline #25414A 1,2% tinggi; ikon + ×12, rate +12/detik #D1EBC4, penuh #FFE26E. Tidak perlu menambah label permanen yang tidak digunakan gameplay.

## 5. Ikon
Folder Ikon/ berisi 21 file RGBA 256×256 transparan, tanpa tulisan, margin seragam. Gunakan pada semua HP, atlas internal jika perlu. Tampil minimal 48px di UI yang tidak terikat perspektif; petak di dunia 3D mengikuti jarak kamera.
rice, egg, milk, money, stall, chicken, cow, barn, farm, bag, shoes, fertilizer, feed_chicken, feed_cow, cashier, checkout, speed, worker_field, worker_coop, worker_cow, lock.
Pegawai dibedakan warna dan badge: kasir merah+koin, sawah toska+padi, ayam kuning+telur, sapi biru+susu.

## 6. Uji integrasi
Uji kamera 53°, FOV vertikal 36°, jarak ±24m; ukuran terkecil/terbesar pada rumput/tanah; puluhan petak; Nara melintasi petak, kasir 1–4, semua tingkat papan. Periksa harga panjang, perubahan 0/60/100%, draw call/FPS/memori HP. Jangan mengubah gameplay/ekonomi/hitbox. Render desain merupakan referensi, belum tangkapan game aktual.
