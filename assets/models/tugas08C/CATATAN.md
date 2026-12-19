# Panen Jaya • 08C — Ban Berjalan Modular

Aset asli untuk tahap ketiga Tugas 08, mengikuti brief terbaru dan gaya Pasar Pagi. Rangka biru-sabak, rel kuning hangat, bilah metal terang. Satu model dipakai untuk telur maupun susu; seluruh panjang ban dapat diatur oleh game.

| Node akar GLB | Ukuran X × Y × Z (m) | Segitiga | Titik asal |
|---|---|---:|---|
| conveyor | 0,600 × 0,157 × 1,000 | 68 | tengah awal ban, tanah |
| conveyor_leg | 0,548 × 0,255 × 0,182 | 52 | tengah pasangan kaki, tanah |
| conveyor_slat | 0,420 × 0,014 × 0,040 | 20 | tengah bawah bilah |
| **Total mesh unik** | | **140 / 150** | |

Semua akar identitas, setiap akar berisi satu mesh. GLB +Y ke atas, +Z arah gerak lokal produk. Satuan paket, sebelum faktor 0,85 global. Model badan min/max X ±0,30; Y 0,255–0,412; Z 0–1 tepat. Penampang tidak berubah sepanjang Z; permukaan sabuk Y 0,370. Rel tidak bergerak, kaki dan bilah tidak menjadi bagian dari badan. Gunakan ukuran presisi dalam Ukuran.json.

## Material dan Blender

Satu material `Fixed` bersama, satu palet PNG tertanam 64 × 64 piksel, filter nearest untuk minifikasi/magnifikasi, UV di tengah sel warna. Tanpa kamera, lampu, tekstur eksternal, skeleton, animasi atau data uji dalam GLB. Geometri berwarna asli, tanpa mereproduksi aset game lain. Pada BLEND, koleksi 00 berisi contoh perakitan panjang 1 dan 2,8 meter serta komponen lepas. Untuk mengedit, sembunyikan 00 dan aktifkan 01; koleksi 01 memiliki sumber tiga mesh asli yang saling menumpuk di origin. Ekspor ulang hanya 01 sebagai GLB Y-up, tanpa koleksi 00/02. Jika ekspor ulang, pertahankan nearest pada sampler glTF.

## Pemasangan pada skala paket

- Buat grup per mesin, asal tanah di titik awal ban. Orientasi lokal +Z ke arah keluaran. Tingkat 1–5 kandang ayam: rotasi Y = π menuju −Z, awal (0, 0, +0,05) dari marker. Kandang sapi: rotasi Y = −π/2 ke −X, awal (+0,05, 0, 0).
- Penanda ProductExit kandang ada pada tinggi 0,38. Saat kandang berubah skala 0,82–1, ambil posisi X/Z aktual marker sesudah transform kandang; gunakan tanah sebagai Y=0 untuk origin ban. Jangan mewarisi skala populasi kandang ke ban. Hindari menambahkan faktor 0,85 dua kali. Ukur jarak ke tepi masuk wadah, bukan pusat wadah; hitung dalam koordinat satuan paket, gunakan panjang itu untuk scale.z badan. Pastikan crate tidak diikat ke skala populasi kandang.
- Gunakan satu pasangan kaki per posisi, dengan jarak kira-kira 0,8 m. Pada panjang L ≥ 1 gunakan offset 0,14 m dari dua ujung lalu bagi interval secara seragam sehingga jarak antarkaki ≤0,8. Kaki tidak ikut diskalakan Z. Untuk panjang pendek hitung jaraknya agar kaki tidak menjorok (kedalaman 0,182 m); pengujian panjang 1–4,6 m.
- Pusat bilah diletakkan di Y=0,370, X=0; tinggi permukaan akhirnya 0,384. Jarak contoh antarbilah 0,11 m. Bilah bergerak +Z dengan fase modulo jarak; tampilkan hanya bila pusatnya berada dalam 0,02–(L−0,02). Gunakan mesh instancing atau clone yang berbagi geometry/material.
- Alas barang Y=0,386 (6 mm di atas penanda lama untuk menghindari penetrasi ke bilah); tinggi telur sebenarnya 0,35 m, botol susu 0,42 m. Produk bergerak di tengah, lalu dipindah ke slot yang tersedia pada wadah seperti mekanik sebelumnya, bukan ditumpuk di ban selamanya. Kecepatan dapat diatur sesuai laju produksi. ProductExit bangunan tidak perlu diubah.
- Faktor paket 0,85 diterapkan satu kali pada sistem keseluruhan. Contoh: panjang aktual 1,53 m di dunia setelah faktor 0,85 setara dengan scale.z = 1,8 jika kelompoknya ikut faktor ini. Jangan merentangkan X/Y.
- Lantai, kandang, karakter, botol, telur dan wadah pada render hanya konteks uji. Tidak disertakan lagi dalam paket agar aset lama tidak tertimpa.

## Validasi

- Blender 4.3.2 membuka ulang sumber dan GLB; Godot 4.8 mengimpor seluruh akar beserta satu tekstur 64 × 64 dan AABB sesuai ukuran. Perhitungan buffer memastikan tidak ada segitiga berluas nol; jumlah segitiga tepat 140.
- Penampang dan panjang 1 / 1,8 / 3,2 / 4,6 diuji secara numerik. Pemeriksaan bilah pada 80 fase memastikan bilah tidak melewati ujung.
- Jalur penampang bukaan diperiksa pada kelima kandang ayam versi 08A_v2 dan kelima kandang sapi 08B, masing-masing pada ukuran bangunan 82% dan 100%: 20 pemeriksaan. Pada 82%, lebar minimum ayam 0,70028 m, sapi 0,70520 m, dibanding ban 0,60 m. Tinggi minimum ayam 0,7954 m dibanding telur di atas bilah 0,736 m; sapi 0,85526 m dibanding botol 0,806 m.
- Render memakai aset nyata 05, 08A_v2, 08B, Nara, ban 1,8 m, kamera +Z elevasi 53°, jarak 24 m, FOV 36°. Susunan tampak belakang ayam dan sisi kiri sapi memperjelas jalur hasil; ujung ban ayam yang tepat di pintu tertutup sebagian oleh atap bila dilihat dari depan.
- Validasi offline aset dan geometri, bukan pengujian animasi maupun performa di proyek Three.js atau HP. Jumlah segitiga dalam adegan meningkat sesuai pengulangan bilah/kaki. Belum menguji benturan dengan pagar dan meja pada denah aktual. Claude perlu menguji integrasi tersebut.
