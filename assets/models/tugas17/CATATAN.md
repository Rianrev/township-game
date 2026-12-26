# Panen Jaya · Tugas 17 · Dapur Kue

Paket gabungan berisi lima tingkat bangunan, kue bolu, palet kue, tiga ikon antarmuka, satu sumber Blender, pengukuran dan gambar uji. Gunakan paket ini sebagai pengganti cadangan 17A. GLB bangunan tetap identik dengan versi 17A. Isi folder GLB dan Ikon serta Ukuran.json dapat dipakai di game. File sumber dan gambar uji tidak perlu dimuat saat bermain.

## Dimensi dan geometri

Semua angka dalam meter sebelum skala global 0,85. Urutan posisi X / Y / Z, dengan Y ke atas, +Z ke depan, +X ke kanan. Setiap akar bangunan bernama sesuai berkas dan bertransformasi identitas. Titik asal di tengah sisi kiri pada permukaan tanah. Lebar mencakup kanopi dan bingkai pintu. Batas lengkap tercantum pada minXYZ dan maxXYZ di Ukuran.json.

| Akar | Nama | Lebar / tinggi / kedalaman | X minimum | Segitiga / batas |
|---|---|---|---:|---:|
| bakery_1 | Tungku Kue | 2.5475 / 2.0105 / 1.958 | -0.1325 | 1190 / 1200 |
| bakery_2 | Rumah Kue | 3.171 / 2.562 / 2.353517 | -0.1325 | 1171 / 1200 |
| bakery_3 | Dapur Kue | 3.918713 / 3.126 / 2.818 | -0.143357 | 1654 / 1800 |
| bakery_4 | Toko Roti | 4.424765 / 3.715 / 2.955265 | -0.1325 | 2017 / 2500 |
| bakery_5 | Pabrik Kue | 5.1525 / 4.237 / 3.23221 | -0.1325 | 2436 / 2500 |

## Penanda

ProductExit selalu (0.05, 0.38, 0). InputPoint ada di bibir mangkuk, agak ke depan pada tingkat 1 dan 3 agar telur turun di samping pengocok. Spin memakai sumbu lokal GLB di bawah. Putar saat mesin aktif. Di Blender, sumbu Y GLB sesuai +Z Blender dan sumbu Z GLB sesuai −Y Blender.

| Tingkat | InputPoint | Pusat Spin | Sumbu | Bukaan pada 82% (lebar / tinggi) | Segitiga per mesh |
|---|---|---|---|---|---|
| 1 | 1.839 / 0.76 / 0.89788 | 1.839 / 0.775 / 0.727 | Y | 0.7487 / 0.8635 | bakery_1_mesh 1082, Spin 108 |
| 2 | 2.351 / 0.807 / 0.829 | 0.82 / 1.039 / 0.752 | Z | 0.8208 / 0.925 | bakery_2_mesh 992, Spin 179 |
| 3 | 3.033 / 1.061 / 1.26212 | 3.033 / 1.076 / 1.001 | Y | 0.8774 / 0.9676 | bakery_3_mesh 1546, Spin 108 |
| 4 | 3.678 / 1.27 / 0.96 | 1.158 / 2.735 / 1.199 | Z | 0.9086 / 1.0234 | bakery_4_mesh 1894, Spin 123 |
| 5 | 4.197 / 1.208 / 1.136 | 1.568 / 2.564 / 1.336 | Z | 0.9766 / 1.0463 | bakery_5_mesh 2311, SignArea 2, Spin 123 |

Hanya bakery_5 memakai SignArea. Pusatnya (1.555, 1.757, 1.109), lebar 1,85 m, tinggi 0,418 m dan normal +Z. Sembunyikan bidang tersebut saat menempatkan tulisan game. Tidak ada tulisan permanen, asap, kerangka atau klip.

## Pemasangan di Three.js

1. Muat satu tingkat saja. Gunakan material Lambert dengan tekstur warna Fixed dari GLB. Palet PNG 64 × 64 tertanam dengan filter nearest, termasuk merah muda stroberi #F08FB0.
2. Terapkan skala 0,82–1 pada akar bangunan saja. Beri induk bersama skala global 0,85 sekali. Ambil lagi posisi dunia penanda setiap kali skala, tingkat atau orientasi berubah. Putar seluruh tata letak jika arah pintu berubah.
3. Ban 08C terletak dari X 0 ke −1,8 dengan lebar 0,6 dan tinggi permukaan 0,37. Pada skala 0,82, Y lokal ProductExit setelah penskalaan menjadi 0,3116. Pakai X/Z penanda dan sejajarkan alas kue ke permukaan bilah ban yang tetap. Pusat palet di (−2.25, 0, 0), rotasi Y −90°. Tempatkan petak ADON 2,2 × 1,7 di depan mangkuk, mengikuti X InputPoint.
4. Putar node Spin dengan nilai spinAxis di Ukuran.json. Contoh pemanggilan per frame dalam radian dan detik menggunakan variabel root, data, aktif, dt dan laju.

    const cfg = data.assets[root.name]
    const rotor = root.getObjectByName('Spin')
    if (aktif) rotor.rotation[cfg.spinAxis.toLowerCase()] += dt * laju

Cari node sekali per pergantian model. Pertahankan penjualan telur mentah. Gunakan kembali model meja 07 untuk Meja Kue.

## Sumber Blender

Buka sumber Blender 4.3.2. Koleksi 00 menampilkan salinan yang berbagi data dengan model asli. Sembunyikan 00 dan aktifkan satu subkoleksi di 01 untuk menyunting model di titik asal. Studio di 02. Saat ekspor ulang hilangkan akhiran numerik dari nama node yang ditambahkan Blender lalu pertahankan filter nearest.


Model topping_ikon dan ikon_mangkuk digunakan untuk render ikon saja. Rak dan dekorasi tar merupakan bagian dari bangunan. Model cake yang dijual mempunyai alas dan tutup datar untuk ditumpuk.

## Kue bolu dan palet

| Akar | Mesh | X × Y × Z (m) | Segitiga / batas | Penanda |
|---|---|---|---|---|
| cake | cake_mesh | 0,336 × 0,220 × 0,336 | 220 / 220 | — |
| cake_pallet | cake_pallet_mesh | 1,950 × 0,290 × 0,900 | 280 / 300 | StackBase (0, 0.2, 0) |

Kedua titik asal di tengah alas pada Y nol. Palet beralas kain kotak stroberi. Bibir paling tinggi 0,09 m di atas StackBase. Ban masuk dari belakang (−Z) melalui celah selebar 0,706 m. Jangan menambah skala upgrade dapur ke palet.

Susun dari baris depan. Setiap lapis berisi empat kolom X dan dua baris Z. Isi delapan lapis dengan 64 kue. Pusat kolom X berada di −0,69, −0,23, 0,23 dan 0,69. Pusat baris Z berada di 0,20 dan −0,20. Tinggi tiap kue 0,22 m. Ketinggian maksimal dari tanah 1,96 m termasuk palet, atau 1,666 m pada skala global 0,85.

Contoh penempatan lokal sebagai anak StackBase dalam Three.js. Jangan tambahkan 0,20 m lagi. Untuk tampilan dengan banyak kue, gunakan posisi yang sama untuk matriks InstancedMesh.

~~~js
function slotKue(index) {
  if (!Number.isInteger(index) || index < 0 || index >= 64) {
    throw new RangeError('Indeks kue harus 0 hingga 63')
  }
  const kolom = index % 4
  const baris = Math.floor(index / 4) % 2
  const lapis = Math.floor(index / 8)
  return [(kolom - 1.5) * 0.46, lapis * 0.22, (0.5 - baris) * 0.40]
}
~~~

## Ikon antarmuka

Semua ikon berformat PNG transparan 256 × 256. Gunakan cake untuk produk, bakery untuk membuka atau meningkatkan dapur dan bakery_speed untuk kecepatan memanggang. Stroberi pada ikon produk hanya hiasan untuk tampilan antarmuka.

## Pemeriksaan

Ketujuh GLB diimpor ulang di Blender dan Godot. Ukuran, nama node, tekstur, jumlah segitiga, orientasi papan dan area pintu diperiksa dari data ekspor. Mesin diputar per 2° di luar sambungan poros. Pengujian kontak mencakup 64 posisi kue dan semua pasangan dengan toleransi pemisahan 0,02 mm. Jalur keluar diuji pada Y 0,386 di 27 posisi, tiga orientasi dan tiga skala bangunan (0,82, 0,91 dan 1) untuk masing-masing tingkat.

Gambar uji 01 dan 02 menampilkan kelima tingkat dengan Nara, ban 08C, palet contoh serta petak ADON. Gambar 03 dan 04 menampilkan Toko Roti dengan palet penuh. Tampilan kamera game dirender di Blender pada sudut 53°, jarak 24 m dan FOV vertikal 36°. Perbandingan produk menggunakan padi, telur dan susu dari 05, karung beras dari 15B serta keju dari 16B. Aset pembanding tidak disertakan sebagai GLB dalam paket.

Integrasi proyek Three.js, waktu produksi, perpindahan dinamis ke slot palet, dan performa HP belum diuji.
