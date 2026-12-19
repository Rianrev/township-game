# Panen Jaya 06 — Sawah

Di Blender, koleksi 00 memperlihatkan tiga petak berdampingan. Untuk mengedit, nonaktifkan koleksi 00 dan aktifkan 01. Pilih satu tahap di dalam rice_plant dan sembunyikan dua tahap lain. Contoh di 00 berbagi data mesh dengan aset asli. Saat ekspor ulang, pilih kedua akar di koleksi 01 beserta seluruh anaknya, tanpa studio atau contoh petak. Gunakan format GLB dengan sumbu Y ke atas dan pertahankan filter nearest.

## Isi GLB

| Akar | Mesh anak langsung | X × Y × Z dalam meter | Segitiga | Batas |
| --- | --- | --- | ---: | ---: |
| soil | SoilMesh | 1,080 × 0,140 × 1,080 | 116 | 120 |
| rice_plant | Sprout | 0,325 × 0,207 × 0,268 | 80 | 350 |
| rice_plant | Young | 0,777 × 0,710 × 0,782 | 288 | 350 |
| rice_plant | Ripe | 0,830 × 0,812 × 0,762 | 342 | 350 |

Ukuran di atas memakai orientasi asal. Ukuran.json berisi batas geometri hasil ekspor. Akar dan mesh memiliki transformasi identitas. Titik asal berada di tengah dasar tanah dan dasar rumpun. Kedua akar berada di tempat yang sama pada GLB. Game mengangkat tanaman dan menampilkan tepat satu tahap. Jika semua mesh ditampilkan langsung oleh penampil GLB, ketiga tahap akan bertumpuk.

Tanah memiliki tiga alur cekung sepanjang X dengan kedalaman 0,036 m. Padi matang mempunyai lima malai emas merunduk. Semua tangkai, daun, dan bulir sudah menyatu dalam mesh tahapnya. Satu material bersama Fixed menggunakan palet PNG tertanam 64 × 64 dengan nearest untuk filter minifikasi dan magnifikasi. Warna memakai UV palet. Tanpa rig, klip, objek penanda, lampu, kamera, karakter, atau tekstur eksternal. Game mengendalikan waktu tumbuh dan ayunan.

## Pemasangan

Semua ukuran sebelum skala global 0,85. Pasang soil pada tanah dan rice_plant di Y 0,14 relatif ke posisi petak. Pertahankan orientasi tanah, acak rotasi Y rumpun satu kali per petak. Jarak pusat petak 1,18 m menghasilkan celah 0,10 m. Jika skala global sudah diterapkan di induk, gunakan angka paket apa adanya.

| Grid | Tapak total X × Z | Segitiga saat semua matang, termasuk tanah |
| --- | --- | ---: |
| 4 × 3 | 4,62 × 3,44 m | 5.496 |
| 6 × 6 | 6,98 × 6,98 m | 16.488 |
| 9 × 9 | 10,52 × 10,52 m | 37.098 |

- Sprout tampil setelah panen dan selama progres kurang dari 30%.
- Young tampil mulai 30% sampai sebelum matang. Selama tahap ini, naikkan skala lokal Y dari 0,5 ke 1. Tinggi berubah dari 0,355 m menjadi 0,710 m.
- Ripe tampil pada 100%. Goyangkan mesh lokal di Z hingga ±2° dari dasar rumpun. Bungkus rotasi acak di induk agar orientasinya tetap. Gunakan durasi produksi game yang sedang berlaku, termasuk efek Pupuk.
- Setelah panen, gunakan ikat padi dari Tugas 05 untuk barang bawaan. Petak langsung kembali ke Sprout.

## Yang sudah diuji

- Blender 4.3.2 membuka ulang BLEND dan mengimpor GLB. Geometri sumber tertutup, semua segitiga ekspor memiliki luas, nama dan jumlah segitiga sesuai tabel. Godot 4.8 membaca semua nama, transformasi, ukuran dan palet.
- Simulasi terpisah di Godot pada 81 rumpun menguji progres 0%, 29,9%, 30%, 65%, 99,9%, 100%, lalu 0%. Satu tahap aktif per rumpun pada setiap langkah.
- Batas diameter konservatif untuk semua rotasi Y dihitung dari jarak vertex ke sumbu tumbuh. Untuk Ripe, tambahan simpangan dihitung dari tinggi tiap vertex dikalikan sin(2°). Hasil maksimum Sprout 0,382 m, Young 0,893 m dan Ripe 0,912 m. Semua di bawah 0,95 m.
- Render Blender menampilkan petak campuran 9 × 9 di atas rumput #86D063, dengan Nara di tepi jalan #E3B877. Kamera perspektif di depan +Z, elevasi 53°, jarak 24 m, FOV vertikal 36°. Bingkai render dipotong di atas dan bawah. Tampak dekat, depan dan samping dikirim terpisah di chat.
- Belum diuji dalam proyek Three.js yang sebenarnya, termasuk performa di HP, ekonomi produksi, penempatan di denah dan interaksi panen.
