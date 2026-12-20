# Panen Jaya · 16A · Bangunan pengolah susu

Ukuran dalam meter pada skala aset 1. Koordinat lokal GLB berurutan X / Y / Z. Y ke atas, depan +Z, kanan +X. Asal berada di tanah tepat di sisi kiri. Akar bertransformasi identitas. Ukuran mencakup seluruh hiasan.

| Akar | Nama | Lebar / tinggi / kedalaman | X min | Segitiga / batas | Bukaan pada 82% (lebar / tinggi) |
|---|---|---|---:|---:|---|
| creamery_1 | Pondok Keju | 2.5055 / 1.972 / 1.9783 | -0.1375 | 1117 / 1200 | 0.7249 / 0.8315 |
| creamery_2 | Rumah Keju | 3.0729 / 2.4415 / 2.4057 | -0.1375 | 1154 / 1200 | 0.8003 / 0.8872 |
| creamery_3 | Lumbung Keju | 3.9325 / 3.053 / 2.8344 | -0.1375 | 1675 / 1800 | 0.8823 / 0.966 |
| creamery_4 | Pabrik Susu | 4.5295 / 3.677 / 2.9471 | -0.1375 | 2469 / 2500 | 0.8905 / 1.0012 |
| creamery_5 | Pabrik Keju | 5.1305 / 4.056 / 3.129 | -0.1375 | 2444 / 2500 | 1.0037 / 1.0447 |

ProductExit selalu (0.05, 0.38, 0). InputPoint berada di mulut tong susu. Ambil posisi dunia kedua objek setelah mengganti model, mengubah skala atau memutar pabrik.

| Akar | InputPoint | Pusat Spin | Sumbu lokal | Segitiga per mesh |
|---|---|---|---|---|
| creamery_1 | 1.963 / 0.757 / 0.75 | 0.62 / 0.812 / 0.735 | Y | creamery_1_mesh 1029, Spin 88 |
| creamery_2 | 2.093 / 0.739 / 0.89 | 0.898 / 0.962 / 0.861 | Z | creamery_2_mesh 950, Spin 204 |
| creamery_3 | 2.642 / 1.048 / 1.134 | 3.004 / 2.485 / 0.016 | Z | creamery_3_mesh 1507, Spin 168 |
| creamery_4 | 3.583 / 1.296 / 0.97 | 1.079 / 2.101 / 1.238 | Z | creamery_4_mesh 2313, Spin 156 |
| creamery_5 | 3.963 / 1.317 / 1.124 | 1.3425 / 2.55 / 1.238 | Z | creamery_5_mesh 2286, SignArea 2, Spin 156 |

## Pemasangan

- Muat satu GLB per tingkat. Gunakan siapkanPabrik(root, data.assets[root.name]) dari pabrik_keju.mjs dengan isi Ukuran.json. Panggil putar(dt, kecepatan) dalam detik dan radian per detik. Masukkan 0 saat berhenti. Tidak ada rig atau klip bawaan.
- Terapkan skala global 0,85 sekali pada induk bersama. Skala upgrade 0,82–1 hanya untuk pabrik. ProductExit ikut turun hingga Y 0,3116 pada skala 0,82. Gunakan X dan Z penanda, lalu sesuaikan alas keju dengan permukaan bilah ban pada koordinat induk bersama. Uji memakai Y 0,386 pada ban 08C dengan badan setinggi 0,37.
- Letakkan ban sepanjang 1,8 m ke kiri (−X). Pusat palet berada di (−2,25, 0, 0), berputar −90° pada Y sehingga sisi masuk −Z menghadap pabrik. Petak OLAH mengikuti X tong di luar fasad. Saat pabrik diputar, putar tata letak bersama.
- Hanya tingkat 5 memakai SignArea dengan pusat (1.344, 1.811, 1.222), ukuran 1,85 × 0,418 m dan normal +Z. Sembunyikan bidang penanda ketika menampilkan tulisan game.
- Fixed memakai satu palet PNG 64 × 64 tertanam, filter nearest. Gunakan tekstur warna yang sama pada Lambert. Blender 4.3.2 memisahkan contoh di koleksi 00, aset di 01 dan studio di 02. Edit model dari 01. GLB tidak menyertakan properti uji.

## Pemeriksaan

Semua GLB lolos validator glTF tanpa galat atau peringatan. Impor ulang di Blender dan Godot berhasil. Struktur dan transform diuji di Three.js r187 lewat Node dengan pembaca dimensi PNG pengganti ImageBitmap. Putaran diperiksa setiap 2° di luar sambungan poros. Tinggi maksimum tingkat 3 saat berputar 3,0571 m. Batas gerak tersedia di Ukuran.json.

Render uji Blender memakai Nara, ban 08C, palet contoh dan petak contoh 2,2 × 1,7 m. Kamera perspektif 53°, jarak 24 m, FOV vertikal 36°. Gambar dan video disediakan terpisah. Belum diuji di proyek asli atau HP.
