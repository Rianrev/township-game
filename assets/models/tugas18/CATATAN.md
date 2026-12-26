# Panen Jaya · 18 · Toko Olahan

## Pemasangan toko

Gunakan satu tingkat per toko. Ganti akar shop_1 hingga shop_5 pada transformasi dunia yang sama. Posisi (0, 0, 0) berada di tengah muka depan, setinggi tanah. Tepi meja di Z 0. Bangunan memanjang ke −Z. Hanya pot bunga di ujung yang menonjol, maksimum 0,184 m. Angka di Ukuran.json dalam meter sebelum skala dunia. Urutan sumbu XYZ dengan +Y ke atas dan +Z ke depan. Pada Blender, +Z ke atas dan −Y ke depan.

| Akar | Nama | Segitiga / batas | Papan stok (m) | Papan nama (m) |
|---|---|---:|---|---|
| shop_1 | Warung Olahan | 890 / 1500 | 3,6 × 0,9 | 1,78 × 0,445 |
| shop_2 | Kedai Olahan | 1256 / 1500 | 4,2 × 1 | 2,196 × 0,549 |
| shop_3 | Toko Olahan | 1650 / 2200 | 4,8 × 1,1 | 2,384 × 0,596 |
| shop_4 | Toko Oleh-Oleh | 2482 / 3000 | 5,2 × 1,2 | 2,594 × 0,6485 |
| shop_5 | Pusat Oleh-Oleh | 2842 / 3000 | 5,6 × 1,2 | 2,945 × 0,73625 |

## Loket dan papan

- DropPoint di kiri menerima barang dari pegawai. PickPoint di kanan menjadi titik awal barang menuju keranjang. Gunakan getWorldPosition setelah transformasi dunia diperbarui. Jangan pakai koordinat lokal sebagai posisi dunia. Alas bukaan Y 1,0. Nilai openingWH menyatakan lebar dan tinggi bersih.
- StockArea dan SignArea masing-masing berisi dua segitiga. Titik asal lokal di tengah papan dan normal lokal +Z. Kemiringan ke atas 25° dan 22° sudah diterapkan lewat rotasi node. Setiap posisi pusat di localMarkers. Lebar dan tinggi fisik bidang sebelum proyeksi ada di stockAreaWH dan signAreaWH.
- Satu material Fixed dan satu palet tertanam 64 × 64 dengan filter nearest per GLB. Tidak ada stok, tulisan, pembeli atau animasi bawaan. Jam dan pita tetap diam.
- Untuk menggambar UI, ganti material masing-masing papan secara terpisah agar bahan bangunan tidak berubah. TEXCOORD_0 menunjuk warna palet. TEXCOORD_1 berisi seluruh rentang UV 0–1. Alternatif yang mudah untuk Three.js adalah mengganti geometri kedua papan dengan PlaneGeometry sesuai WH sambil mempertahankan transformasi node. Dengan cara ini, CanvasTexture biasa dapat menggunakan UV standar. Simpan referensi geometri asli jika ingin mengembalikan tampilan kosong. Jangan membuang material atau geometri yang dipakai instance lain.

## Pemeriksaan tahap 2

Kelima GLB diimpor ulang di Blender dan Godot. Pengukuran mencakup jumlah segitiga, dimensi dan titik asal, bukaan loket, rotasi, UV kedua, dan warna atap #7A4B9A. Uji visibilitas dari +Z dan sudut elevasi 53° memakai 61 × 21 titik per bidang dengan Nara di kiri serta Sari, Joko, Lila di kanan pada Z +1,2. Tidak ada titik sampel tertutup. Gambar 01 menunjukkan papan kosong. Pada gambar 02 dan 03, teks dan ikon disimulasikan sesuai proyeksi bidang dari Blender. Telur dan susu hanya contoh tambahan untuk menguji muatan lima produk. Integrasi game Three.js dan performa di HP belum diuji.

## Papan upgrade dan ikon

Tempatkan akar upgrade_board di tanah pada pusat papan, dengan muka ke +Z. Dimensi X × Y × Z sebesar 3,56 × 2,692 × 0,7324 m. Model memakai 494 segitiga dari batas 500. SignArea berukuran 2,9 × 1,5 m, berpusat pada (0, 1.46, 0.146), dan sudah condong 16° ke atas. Gunakan cara yang sama dengan papan toko untuk mengisi bidang. Contoh resolusi kanvas yang mempertahankan proporsi adalah 1160 × 600 piksel.

Pada gambar 04, Nara berdiri di (0, 0, 1.82) menghadap papan, sebelum skala dunia. Posisi ini bisa menjadi titik awal untuk menguji lokasi interaksi. Game menangani pemicu dan daftar upgrade. Pada model yang diimpor ulang, seluruh 7.381 titik sampel SignArea terlihat dari kamera 53° dengan Nara di posisi tersebut. Uji tambahan pada 49° dan 57° juga lolos.

Kedua ikon PNG berukuran 256 × 256 dengan latar transparan dan telah ditinjau pada 48 × 48 piksel. Gunakan shop untuk toko dan upgrade untuk aksi peningkatan. Tas belanja dan panah hanya muncul di ikon.

## Sumber Blender

Buka Panen_Jaya_18.blend di Blender 4.3.2. Koleksi 00 menampilkan enam model yang berbagi data mesh dengan sumbernya. Sembunyikan 00, lalu aktifkan satu subkoleksi model di 01 untuk menyunting di titik asal. Kamera dan lampu studio ada di 02. Hiasan ikon ada di 03 di dalam 01. Gunakan GLB siap pakai di folder GLB untuk integrasi. Bila mengekspor ulang satu model, pilih hanya akar model dan anak-anaknya. Hapus akhiran angka otomatis Blender pada nama node GLB dan pertahankan filter nearest pada palet. Untuk contoh susunan nama node dan posisi, lihat Ukuran.json.

Keenam GLB berhasil dibaca di Blender dan Godot. Jumlah segitiga pada sumber Blender cocok dengan data ekspor. Untuk game cukup salin GLB, Ikon dan Ukuran.json. Gambar uji, sumber Blender, dan catatan ini hanya untuk pengembangan.
