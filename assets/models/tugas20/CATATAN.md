# Panen Jaya 20 • UFO Panen

Gunakan satu model untuk semua jenis pegawai tingkat tertinggi. Muat GLB/worker_ufo.glb dan ambil node worker_ufo. Ikon menu tersedia di Ikon/worker_ufo.png (RGBA 256 × 256, satu ikat padi). Sumber model ada di Sumber/worker_ufo.blend, dibuat dengan Blender 4.3.2. Palet sudah tertanam.

## Skala dan geometri

Satuan meter, +Y ke atas, muka +Z. Di Blender arah atas +Z dan muka −Y. Akar bertransformasi identitas dengan titik asal di tengah tanah. Terapkan pengali 0,85 milik game sekali saja pada induk bersama, termasuk muatan. Seluruh angka di bawah memakai ukuran asli sebelum pengali tersebut.

Ukuran X × Y × Z saat awal 1,625486 × 1,945 × 1,688111 m. Saat berputar, sediakan diameter 1,689 m. Batas bawah badan Y = 1,008 m. Berkas GLB berukuran 58.640 byte.

| Mesh | Segitiga | Fungsi |
| --- | ---: | --- |
| worker_ufo_mesh | 716 | Badan, kubah buram, caping dan wajah |
| Spin_1 | 340 | Cincin dan sepuluh lampu hias selang-seling |
| BeamArea | 32 | Selubung sorotan terbuka |
| Total | 1.088 | Batas 1.100 |

Tidak ada tulang, klip animasi, kamera, sumber cahaya, lantai, orang atau muatan dalam GLB. Durasi klip tidak berlaku. Angka lengkap ada di Ukuran.json.

## Integrasi three.js

1. Duplikasi node worker_ufo untuk setiap pegawai. Pertahankan tekstur palet PNG 64 × 64 dan filter nearest. Saat membuat material Lambert, teruskan map beserta kanal UV-nya. Fixed memakai TEXCOORD_1. WorkerPaint memakai TEXCOORD_0. Klon material WorkerPaint per warna agar satu pegawai tidak mengubah warna pegawai lain. Kalikan warna dasar abu-abu dengan warna tugas. Contoh pada gambar uji memakai #F28C28 untuk padi, #3F8ED8 untuk beras dan #F5C518 untuk keju.
2. Putar Spin_1 pada Y lokal berdasarkan waktu. Poros ada di (0, 1.269, 0). Jangan ikut memutar CargoBase atau wajah. Atur arah perjalanan lewat rotasi Y pada akar.
3. Ganti material mesh BeamArea saja sebelum tampil, atau sembunyikan mesh sampai material sorotan siap. Fixed juga dipakai oleh bagian lain. Material bawaan GLB buram. Untuk meniru gambar uji, gunakan sorotan kuning pucat tembus pandang dua sisi dengan depthWrite nonaktif. Kilau dan lingkaran pada gambar uji merupakan contoh efek dari game. Geometri sorotan memiliki 16 sisi tanpa tutup, diameter bawah 1,30 m di Y = 0 dan diameter atas 0,50 m di Y = 1,008. Pada TEXCOORD_0, U mengelilingi kerucut dan V naik dari 0 ke 1. Di Blender, BeamArea ditampilkan sebagai rangka agar badan mudah diedit.
4. Jadikan barang anak dari Empty CargoBase di (0, 0.05, 0) relatif terhadap akar. Ruang muat 0,80 × 0,80 m dengan tinggi maks. 0,85 m. Ruang bebas hingga badan 0,958 m dari CargoBase. Gerakan mengangkat dan menurunkan barang diatur oleh game.

## Susunan muatan yang diuji

Koordinat berikut relatif terhadap CargoBase, dengan titik sebagai desimal. Pakai semua kombinasi tanda X dan Z pada tiap lapis. Posisi Y sudah relatif, jadi offset 0,05 m tidak perlu ditambahkan lagi.

| Barang | X | Z | Y per lapis | Jarak ke badan |
| --- | ---: | ---: | --- | ---: |
| 8 rice_sack | ±0.172 | ±0.158 | 0, 0.36 | 0,238 m |
| 12 cheese | ±0.172 | ±0.172 | 0, 0.20, 0.40 | 0,358 m |

Untuk beras, gunakan rotasi Y 0° pada Z negatif dan 180° pada Z positif. Untuk keju, gunakan sudut 0°, 90°, 180°, 270° berturut-turut pada (X,Z) (+,+), (+,−), (−,−), (−,+). Gunakan skala asli barang. Bagian atas karung sangat dekat dengan sisi sorotan, sehingga goyangan terpisah pada karung dapat melewati sisi tersebut. Gerakkan sorotan dan tumpukan bersama saat berbelok.

## Pemeriksaan

- GLB hasil ekspor diimpor ulang ke Blender. Sumber .blend dibuka ulang dan keberadaan palet tertanam diperiksa.
- Uji/Skala.png memperlihatkan Nara, robot, drone dan tiga warna UFO dari kamera game (perspektif 53°, jarak 24 m, FOV vertikal 36°), depan serta samping. Uji/Kamera_HP.png adalah cuplikan skala kecil. Ikon juga diperiksa pada 48 piksel.
- Uji/Muatan.png memperlihatkan dua jenis muatan di empat arah. Pemeriksaan koordinat pada 0°, 90°, 180°, 270° menunjukkan seluruh muatan masuk di dalam sorotan dan bebas dari badan. Dari atas, bagian atas tumpukan tertutup piring, sedangkan bagian bawah masih terlihat.
- Render memakai simulasi material sorotan di Blender. Integrasi shader, gerak dalam game, dan performa di HP fisik belum diuji.
