# Panen Jaya · 07C · Meja kasir

Gunakan satu checkout.glb untuk semua jalur. Panen_Jaya_07C.blend memuat model yang dapat disunting di Blender 4.3.2. Untuk memilih komponen di Edit Mode, gunakan grup vertex pada checkout_mesh. Kamera dan lampu studio hanya ada di Blender.

## Ukuran dan orientasi

Satuan meter sebelum pengali global game ×0,85. Koordinat lokal GLB berurutan X, Y, Z. Arah atas +Y dan depan +Z. Antrean datang dari depan. Root checkout berada di tengah tapak pada permukaan tanah.

| Bagian | Ukuran atau posisi |
|---|---|
| Meja | Lebar 0,64 × panjang 1,51. Permukaan Y 0,99. Ujung depan Z 0,75 dan belakang Z −0,76 |
| Kabinet | Badan bawah termasuk gagang di dalam X ±0,31. Bibir atas mencapai X ±0,32 |
| Ban | Lebar 0,40 × panjang 0,87. Pusat permukaan (0, 1,02, 0,24). Ujung depan Z 0,675 dan belakang −0,195 |
| ScanPoint | Empty (0, 1,105, −0,281), sekitar 7,7 cm di atas garis pemindai |
| Mesin | Dudukan di belakang pemindai. Layar mengarah ke sisi kanan, sedikit ke depan dan ke atas |
| Tiang | X 0,24 dan Z −0,73. Tinggi total beserta bingkai dan ujung hias 2,834 |
| SignArea | Bidang persegi 0,54 × 0,54 di (0,24, 2,41, −0,615), menghadap +Z. Bidang berada di muka bingkai, di depan sumbu tiang |
| Empat jalur | Jarak antarpusat 2,24 di sumbu X. Uji memakai X −3,36, −1,12, 1,12 dan 3,36 |

## Model

- checkout_mesh menggunakan 1.400 segitiga dan SignArea 2 segitiga. Total 1.402 dari batas 1.500.
- Keduanya berbagi material Fixed dengan palet sRGB PNG 64 × 64 tertanam, filter nearest, dan aksen #E8573F.
- Bentuk statis tanpa rig, klip, tumpukan uang, barang, karakter, nomor permanen atau lantai. Angka dan alas hijau hanya untuk pratinjau. Jalankan perpindahan barang dan animasi tangan lewat kode game.
- Posisi Z karakter pada pengujian mengikuti pusat ban untuk pembeli dan pemindai untuk kasir. Angka ini merupakan acuan visual. Pertahankan titik antre yang sudah benar di proyek.

## Pemeriksaan

GLB dibaca ulang di Blender dan Godot. Uji 875 titik di ban memeriksa tinggi permukaan 1,02 m dan ruang di atasnya. Uji 324 titik memeriksa pandangan ke papan dari empat posisi jalur. Pose Nara pada kedua sisi diperiksa terhadap geometri meja dan karakter jalur sebelah. Tidak ditemukan perpotongan dalam pose itu. Sudut kamera uji 53°, jarak 24 m, FOV vertikal 36°, gambar dipotong untuk menampilkan area kasir.

Belum ada pengujian transaksi, navigasi, perpindahan barang, jangkauan tangan sepanjang animasi atau performa di HP dalam game Three.js.
