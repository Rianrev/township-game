# Panen Jaya / 13A / Rumah desa

Paket tahap 1 untuk tinjauan desain dan integrasi enam rumah. Model asli berdiri sendiri. Jalan, Nara, pikap, pagar dan pohon pada render adalah acuan skala dari paket lain dan tidak ikut diekspor dalam rumah.

| Nama | Bentuk | Ukuran luar X × Y × Z (m) | Segitiga | DoorPoint XYZ lokal (m) |
|---|---|---|---:|---|
| house_1 | Rumah teras genteng | 6.316 × 4.535 × 5.599 | 1156 | [0.0, 0.0, 3.38] |
| house_2 | Rumah panggung | 5.804 × 5.524 × 6.787 | 1012 | [-0.612, 0.0, 4.189] |
| house_3 | Warung buah | 5.968 × 4.299 × 5.112 | 1087 | [-1.777, 0.0, 2.389] |
| house_4 | Rumah tingkat | 4.605 × 5.982 × 5.350 | 1118 | [0.738, 0.0, 2.675] |
| house_5 | Rumah beranda samping | 6.947 × 4.751 × 5.218 | 1086 | [-0.41, 0.0, 2.967] |
| house_6 | Lumbung padi | 4.950 × 5.531 × 5.790 | 1058 | [0.0, 0.0, 3.421] |

## Pemakaian

- GLB memakai meter, Y ke atas, +Z menghadap jalan, root identity di pusat tapak utama. Pusat tapak tidak termasuk tonjolan teras, etalase dan tangga. Ukuran.json mencatat batas luar lengkap termasuk atap dan tangga. House_2 mempunyai tangga yang menjorok hingga Z +3,976 m, sekitar 0,976 m di depan batas tapak utama Z +3 m, dalam izin 1,5 m. Sisakan akses untuk karakter di depannya.
- Gunakan skala paket ×0,85 tepat sekali di game. Untuk jalan di utara farm dengan rumah menghadap +Z, berikan jarak dari pusat rumah ke tepi jalan sesuai maxXYZ[2], DoorPoint dan lebar trotoar. Contoh jarak antarpusat pada pratinjau 7,335 m sebelum skala. Gunakan koordinat marker dunia sesudah rotasi dan skala, jangan menambah koordinat lokal langsung ke dunia.
- DoorPoint merupakan Empty di tanah pada garis tengah pintu. Untuk bangunan tinggi, titik ini di depan anak tangga pertama. Jalur mendaki tangga, warga dan interaksi diatur sistem game.
- Hanya house_3 memiliki SignArea. Bidang kosong 2,695 × 0,532 m, normal +Z, pusat lokal [0.323, 3.315, 2.183]. Sembunyikan atau ganti material bidang untuk papan dinamis. Jangan menambah teks permanen ke aset. Buah pajangan adalah bagian dekoratif tetap.
- Dua material dengan palet PNG 64×64 tertanam dan filter nearest. Pertahankan Fixed untuk atap, pintu, kusen, kaca, tiang, pondasi dan trim. Ganti warna WallPaint dengan mengalikan tekstur abu-abu sRGB terhadap warna dari Palet.json. Untuk Lambert, salin map dari material asal dan berikan color berupa nilai sRGB hex. Clone material WallPaint per variasi warna atau pakai cache berdasar tint, jangan mengubah material bersama untuk semua rumah. Material dapat berada pada mesh anak berbeda sesudah pemuatan Three.js. Gunakan nama material, bukan urutannya.
- Palet.json memuat enam usulan warna dinding, berurutan sesuai contoh house_1 hingga house_6. Semua bisa dipertukarkan. Atap dan kusen tetap.
- File Panen_Jaya_13A.blend dibuat di Blender 4.3.2. Koleksi 00 berisi contoh berwarna untuk Rendered/F12. Untuk menyunting, buka koleksi 01 dan tampilkan satu rumah. Nama Empty DoorPoint dapat berakhiran nomor di satu berkas Blender karena nama obyek unik. Semua GLB telah dinormalisasi ke DoorPoint. Saat ekspor ulang, pertahankan nama node persis pada GLB.
- Tidak ada armature, animasi, kamera, lampu atau bidang tanah dalam GLB. Aset statis. Simpan geometri bersama untuk instans yang berulang.
- Diperiksa pada keenam GLB berupa jumlah segitiga, ukuran, palet, marker, material, root serta impor ulang Blender dan Godot. Render referensi dari depan, samping dan perspektif kamera 53°, jarak 24 m, FOV vertikal 36°. Kinerja dan navigasi di game Three.js pada HP belum diuji.
