# Panen Jaya • 08B — Kandang Sapi

Lima aset asli untuk denah "Kolom Produk" di Prompt_ChatGPT_05-10(1).zip. Palet hijau, krem, kayu hangat, logam biru pucat, serta belang sapi dipakai untuk membedakan kelompok ini dari kandang ayam merah.

| Akar | Desain | L × T × D (m) | X min–maks (m) | Z min–maks (m) | Segitiga / batas |
|---|---|---|---|---|---|
| barn_1 | Gubuk terbuka, palung air, jerami dan tempat perah | 2,508 × 1,609 × 1,669 | -0,140 … 2,368 | -0,835 … 0,835 | 1108 / 1200 |
| barn_2 | Kandang kayu, pintu silang dan atap hijau | 3,285 × 2,132 × 2,139 | -0,140 … 3,145 | -1,056 … 1,084 | 1172 / 1200 |
| barn_3 | Lumbung gambrel, jendela loteng dan pintu geser | 3,674 × 2,737 × 2,424 | -0,140 … 3,533 | -1,179 … 1,244 | 1286 / 1800 |
| barn_4 | Lumbung bersilo pakan dan jerami | 4,701 × 3,550 × 2,808 | -0,140 … 4,560 | -1,371 … 1,437 | 1946 / 2500 |
| barn_5 | Peternakan susu modern, motif belang, kipas, panel surya dan tangki pendingin susu | 6,326 × 3,735 × 3,042 | -0,140 … 6,186 | -1,514 … 1,528 | 2366 / 2500 |

## Spesifikasi koordinat

- Ukuran di atas adalah unit paket, sebelum faktor 0,85 game. Angka dibulatkan. Ukuran.json berisi nilai lebih presisi. Kelima model masuk ke batas tapak, tinggi, toleransi ukuran, dan anggaran segitiga pada prompt terbaru.
- GLB +Y ke atas, +Z ke depan kamera. Titik asal di tanah, tengah sisi kiri persis di luar pintu hasil. Akar `barn_1` hingga `barn_5` memiliki transformasi identitas. Tubuh bangunan memanjang ke +X dan berpusat sekitar Z = 0. Dinding kiri sekitar X = +0,09 dan kanopi/bingkai tidak melewati X = −0,15.
- Setiap akar mengandung satu mesh dan satu Empty langsung bernama `ProductExit`. Posisi lokal GLB **(0,05, 0,38, 0)** atau (X=0,05; Y=0; Z=0,38) di Blender. Produksi keluar menuju −X. Pintu di fasad +Z merupakan akses dekoratif sapi, terpisah dari pintu hasil.
- Satu material bersama `Fixed`, palet PNG 64 × 64 tertanam, nearest untuk filter min/mag, UV berada di tengah sel warna. Tanpa transparansi, kamera, lampu, tulang dan animasi dalam GLB. Kandang bersifat statis.
- Model tidak berisi pagar, tanah halaman, ban berjalan, wadah lepas, Nara, sapi hidup atau botol susu produk. Palung, bangku perah, jerami, silo dan tangki susu adalah bagian permanen bangunan sesuai tingkatnya.

## Pemeriksaan ruang bebas pintu hasil

Uji konservatif batas setiap segitiga di jalur X −1,80 sampai +0,05, pada faktor populasi 0,82. Lebar dan tinggi dalam satuan paket. Dengan lebar ban 0,60 m, permukaan Y 0,37 dan botol susu tugas 05 setinggi 0,42 m, alas botol Y 0,38 membuat tinggi total Y 0,80.

| Akar | Lebar bersih pada 82% | Tinggi bersih pada 82% |
|---|---|---|
| barn_1 | 0,705 m | 0,855 m |
| barn_2 | 0,754 m | 0,877 m |
| barn_3 | 0,833 m | 0,918 m |
| barn_4 | 0,886 m | 0,976 m |
| barn_5 | 1,017 m | 1,099 m |

## Hasil uji

- Dibuka ulang dan diperiksa di Blender 4.3.2. GLB diimpor ulang di Blender dan Godot 4.8. Kelima akar, mesh, tekstur 64 × 64, titik asal dan koordinat penanda terbaca.
- Perhitungan dari buffer GLB menunjukkan tidak ada segitiga tanpa luas, seluruh ukuran memenuhi batas, serta semua bukaan cukup untuk jalur ban dan produk pada ukuran minimum.
- Render pengujian memakai kamera perspektif dari +Z, elevasi 53°, jarak 24 m, FOV vertikal 36°. Nara dan wadah susu dari tugas 05 terlihat di kiri tiap kandang. Ban uji 1,8 m berada pada sumbu −X. Tampak depan dan tampak kiri juga disediakan terpisah di chat.
- Uji dilakukan pada model terpisah dari proyek Three.js. Belum dilakukan pengujian di dalam denah permainan, perangkat HP, animasi produksi maupun benturan pagar ketika level berubah. Kandang kecil merupakan tempat berteduh terbuka yang sengaja ringkas sesuai batas tinggi, sehingga sapi ukuran penuh terutama terlihat di halaman.

## Penyuntingan Blender

Koleksi 00 berisi lima instans untuk tampilan awal. Untuk menyunting aset asli, sembunyikan 00, aktifkan 01, dan sisakan level yang ingin diedit. Aset sumber berada pada titik asal yang sama. Grup vertex menandai komponen. Ekspor ulang kelima akar dari 01 saja, +Y up, tanpa 00 atau 02. Blender mewajibkan nama objek unik sehingga penanda berikutnya memakai sufiks. GLB di dalam paket sudah menormalkan semua penanda menjadi ProductExit. Jika mengekspor ulang, normalkan lagi nama di JSON glTF dan pertahankan filter nearest.
