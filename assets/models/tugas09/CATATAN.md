# Panen Jaya · 09 · Lingkungan

Gunakan GLB/ untuk runtime dan Tekstur/ untuk permukaan tanah. Buka Panen_Jaya_09.blend di Blender 4.3.2 untuk menyunting model. Koleksi 00 berisi contoh susunan. Untuk melihat warna pagar gunakan Rendered atau F12. Sembunyikan 00, aktifkan 01 dan pilih satu subkoleksi saat menyunting karena seluruh root asli berada di origin. Ekspor akar dan semua anaknya tanpa kamera atau lampu.

## Ukuran aktual GLB

Sumbu Y ke atas, 1 unit = 1 meter. Ukuran mencakup semua hiasan. Gunakan angka presisi, batas XYZ dan nama tiap mesh di Ukuran.json. Kolom terakhir menunjukkan jumlah segitiga seluruh aset beserta batasnya.

| Aset | X × Y × Z (m) | Segitiga / batas |
|---|---|---|
| hall | 8.180 × 4.409 × 3.043 | 2778 / 3000 |
| truck | 3.453 × 1.839 × 1.958 | 1464 / 1500 |
| tree_1 | 2.438 × 3.634 × 2.404 | 300 / 300 |
| tree_2 | 2.243 × 3.812 × 2.235 | 290 / 300 |
| tree_3 | 2.187 × 3.481 × 2.303 | 294 / 300 |
| bush_1 | 1.186 × 0.928 × 1.059 | 138 / 150 |
| bush_2 | 1.186 × 0.928 × 1.059 | 146 / 150 |
| hay | 1.178 × 1.062 × 1.062 | 188 / 200 |
| fence_post | 0.170 × 0.990 × 0.170 | 44 / 60 |
| fence_rail | 1.000 × 0.110 × 0.070 | 12 / 12 |
| tuft | 0.497 × 0.175 × 0.535 | 48 / 60 |
| flowers | 0.364 × 0.315 × 0.380 | 54 / 60 |
| stone | 0.549 × 0.198 × 0.384 | 58 / 60 |

Setiap GLB memuat satu material dengan tekstur PNG 64 × 64 tertanam. Model statis tanpa kerangka atau klip. Skala di atas berlaku sebelum pengali 0,85 dari game.

## Penempatan

- Balai Desa menghadap +Z. Badan dan atap berada di dalam batas 8,20 × 2,60 m. Tangga rendah mencapai Z +1,78 m. Mesh hall_mesh memakai 2.776 segitiga, SignArea 2. Bidang nama 3,65 × 0,73 m berpusat di (0, 2,35, 1,284) menghadap +Z. Game mengisi papan. Jangan pusatkan ulang menggunakan keseluruhan batas model.
- Pikap toska beratap krem menghadap +X. Lebar termasuk spion 1,958 m. truck_mesh memakai 1.000 segitiga dan empat roda masing-masing 116. Wheel_FL dan Wheel_RL di −Z, Wheel_FR dan Wheel_RR di +Z. Sumbu lokal putaran roda Z. F berarti depan dan R pada huruf pertama berarti belakang.
- Dasar bak StackBase ada di (−0,753, 1,13, 0). Area bebas minimal 1,60 × 1,40 m. Untuk tiga ikat padi, gunakan offset lokal X sebesar −0,464, 0 dan +0,464 m dari StackBase dengan Y dan Z nol. Putar ikat 90° pada Y. Aset rice berukuran 0,72 × 0,31 × 0,328 m dengan pivot di dasar. Padi dan Nara hanya dipakai dalam uji.
- Tiang pagar berjarak 1,18 m. Palang berpusat di origin pada sumbu X. Kalikan skala X dengan jarak antartiang dalam meter, tempatkan di titik tengah pada Y 0,38 dan 0,71. Pagar memakai tekstur serat kayu abu-abu. Kalikan Paint dengan #C58247 untuk pagar luar dan halaman ayam atau #FFF9E9 untuk pagar sapi.
- Pohon dan semak dapat diputar pada Y dan diberi skala seragam 0,9–1,3. Gulungan jerami bersumbu X. Hiasan kecil pada lembar katalog diperbesar 1,5 kali agar jelas. Pratinjau kamera memperlihatkan contoh penataan sudut farm, bukan denah level lengkap.

## Tekstur permukaan

Delapan ubin PNG 256 × 256 sudah berwarna. Gunakan pengali putih dengan tekstur, atau warna dasar berikut tanpa tekstur. Satu pengulangan mewakili 2,35 × 2,35 m sebelum pengali skala dunia. Untuk aspal selebar 3,5 m arah X, jumlah pengulangan melintang sekitar 1,49. Gambar garis putus-putus di tengah jalan dengan bahan marking.

| Permukaan | Tekstur | Warna dasar |
|---|---|---|
| Rumput luar | Tekstur/grass_outer.png | #7EBA59 |
| Rumput dalam | Tekstur/grass_inner.png | #96CB65 |
| Jalan tanah | Tekstur/dirt.png | #E9BB79 |
| Aspal | Tekstur/asphalt.png | #78828B |
| Marka jalan | Tekstur/marking.png | #FFF2CF |
| Trotoar | Tekstur/sidewalk.png | #D7CEB8 |
| Halaman ayam | Tekstur/chicken_yard.png | #EACD82 |
| Padang sapi | Tekstur/pasture.png | #A1CF70 |

## Verifikasi

Semua 13 GLB diimpor ulang di Blender dan Godot. Pemeriksaan meliputi batas segitiga, satu material per model, tekstur tertanam, identitas root, dimensi, posisi penanda, pusat roda, ruang muat dan ukuran pagar. Pratinjau Blender menggunakan kamera perspektif 53°, jarak 24 m dan FOV vertikal 36°. Belum diuji di proyek Three.js atau perangkat HP. Pratinjau dikirim terpisah dari ZIP.
