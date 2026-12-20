# Panen Jaya 15B • Beras

Aset pendamping lima bangunan penggilingan 15A. Semua ukuran dalam meter sebelum faktor global 0,85. Arah GLB memakai +Y ke atas dan +Z ke depan. Di Blender, +Z ke atas dan −Y ke depan.

| Akar GLB | Mesh | X × Y × Z (m) | Segitiga | Batas |
|---|---|---|---:|---:|
| rice_sack | rice_sack_mesh | 0,34 × 0,36 × 0,31 | 146 | 150 |
| rice_pallet | rice_pallet_mesh | 1,95 × 0,293 × 0,90 | 300 | 300 |

Kedua akar berada di tengah alas, tepat di Y = 0. Masing-masing GLB memiliki satu material Fixed dengan palet PNG 64 × 64 tertanam dan filter nearest. Pertahankan peta warna saat memasang Lambert. Aset statis tanpa tulang, klip, kamera atau lampu.

## Susunan palet

- StackBase terletak di (0, 0.20, 0) pada GLB. Setiap karung berdiri dengan dasar rata. Tepi tertinggi berada 0,093 m di atas dek. Tengah tepi belakang terbuka selebar 0,698 m untuk ban 0,60 m.
- Susun 4 kolom × 2 baris × 6 lapis. Pusat X di −0,69, −0,23, 0,23, 0,69. Pusat Z di ±0,19. Diukur dari StackBase, Y dasar setiap lapis adalah 0, 0,36, 0,72, 1,08, 1,44 dan 1,80. Tinggi total saat penuh 2,36 m dari permukaan tanah. Jangan menambahkan 0,20 lagi bila karung sudah menjadi anak StackBase.
- Contoh opsional di susunan_beras.mjs mengisi baris depan dahulu. Panggil tempatkanBeras(palet, karung, indeks) sekali setelah karung tiba. Indeks 0–47. Saat penuh, hentikan pengiriman atau tunggu slot kosong. Untuk 48 karung identik pertimbangkan InstancedMesh dengan matriks dari slotBeras. Total palet penuh 7.308 segitiga.
- Susunan pratinjau menggunakan mill_3, conveyor 08C dari X = 0 ke −1,8 dan palet di (−2.25, 0, 0) dengan rotasi Y = −π/2. Dengan demikian sisi belakang palet (−Z lokal) menghadap ujung ban. Jika lokasi diputar, putar seluruh kelompok. Terapkan faktor global sekali. Peningkatan 0,82–1 hanya pada bangunan.
- Gunakan posisi mendatar ProductExit dan ketinggian permukaan ban aktual. Dasar karung pada contoh berada di Y = 0,386 di atas tanah untuk melewati rusuk ban. Saat menuju lapis atas, angkat karung terlebih dahulu hingga melewati tumpukan lalu turunkan ke slot. Jaga agar karung di jalur tidak menembus yang sudah tersusun.

## Ikon dan berkas kerja

Ikon/rice_sack.png untuk beras, Ikon/mill.png untuk penggilingan, Ikon/mill_speed.png untuk kecepatan giling. Ketiganya RGBA 256 × 256 tanpa teks. Bentuk bangunan pada ikon mengacu ke Rumah Giling tingkat 2.

Panen_Jaya_15B.blend dibuat di Blender 4.3.2. Koleksi 00 menunjukkan contoh satu karung, palet kosong dan muatan penuh dengan mesh tertaut. Sembunyikan 00, aktifkan 01 dan pilih satu subkoleksi sumber untuk diedit atau diekspor. Koleksi 02 untuk studio. Palet warna tersimpan di dalam berkas. Gunakan GLB terpisah di folder GLB saat memasang ke game.

## Uji

Kedua GLB dibaca ulang di Blender dan Godot. Uji geometri di Blender memeriksa 48 karung terhadap palet dan satu sama lain, dengan toleransi kontak vertikal 0,02 mm per lapis. Uji batas dari vertex GLB memakai tinggi lapis tepat 0,36 m. Jalur pintu terhadap badan setiap mill diperiksa pada skala 0,82, 0,91 dan 1, dengan orientasi karung 0° dan 90° di 27 titik per orientasi. Tidak ditemukan perpotongan pada sampel ini.

Pratinjau diberikan terpisah. Tampilan kamera memakai 53°, jarak 24 m, FOV vertikal 36° dengan potongan tengah untuk melihat detail. Produk pembanding dari tugas 05. Palet, ban, Nara dan penggilingan pada gambar adalah contoh tata letak. Fungsi slot diperiksa di Node.js. Integrasi, performa HP, animasi dari ban ke slot dan ekonomi game belum diuji di proyek Three.js.
