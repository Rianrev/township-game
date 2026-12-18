# Panen Jaya · 02 / Gerak dan barang bawaan

Keenam file di `GLB/` memakai nama berkas Pasar Pagi. Sumber di `Blender/` dapat diedit di Blender 4.3.2. Buka Nara.blend untuk Nara_Mobile.glb. File asli Pasar Pagi tetap terpisah.

## Pemasangan di Three.js

1. Gunakan satu instance rig per karakter dan jalankan `Idle` sejak awal. Atur skala grup karakter ke 0,85 sekali saja. Satuan sumber 1 m, titik asal di tanah, depan +Z dan atas +Y di GLB. Di Blender depan −Y dan atas +Z. Semua klip berjalan di tempat. Kode game menggerakkan grup.
2. Pilih klip sesuai tabel. Sinkronkan waktu saat berganti antarvarian lari agar kaki yang sedang menapak tetap sama. Gunakan `action.setEffectiveTimeScale(kecepatanHorizontal / 3.825)` untuk ketiga klip lari. Pakai kecepatan aktual dalam m/detik game. Saat berhenti, pindah ke varian Idle yang sesuai.
3. Untuk tumpukan, cari tulang dengan `model.getObjectByName('StackSocket')` atau `model.getObjectByName('BasketTop')`. Jadikan grup barang anak dari tulang. Pusat alas barang pertama berada di (0, 0, 0) lokal. Tumpuk ke +Y. Barang berukuran sumber akan mewarisi skala 0,85 dari karakter. Jangan terapkan skala itu dua kali.
4. Pertahankan tekstur palet bawaan sebagai map warna pada material Lambert putih dengan filter nearest. Tiap GLB memuat satu material, satu PNG 64 × 64, tanpa kamera dan lampu. Akar dan mesh badan sama-sama bernama sesuai karakter. Bila loader menambahkan akhiran untuk nama ganda, cari badan lewat `isSkinnedMesh` dan kecualikan nama berawalan `Harness_`.
5. Saat membuat banyak karakter, klon rig beserta tulangnya secara independen, misalnya dengan `SkeletonUtils.clone`. Cari socket di dalam masing-masing hasil klon.

## Pilihan klip

| Kondisi | Nara dan Raka | Bimo, Lila, Sari dan Joko | Durasi |
|---|---|---|---|
| Diam | Idle | Idle | 3 dtk |
| Jalan | Walk | Walk | 1 dtk |
| Lari | Run | Run | 0,55 dtk |
| Diam membawa barang | BackIdle | BasketIdle | 3 dtk |
| Jalan dengan keranjang | — | BasketWalk | 1 dtk |
| Lari membawa barang | BackRun | BasketRun | 0,55 dtk |
| Membayar | — | Pay | 2 dtk, sekali |

Semua klip dapat diulang dari pose awal yang sama dengan pose akhirnya. Putar Pay dengan LoopOnce lalu kembali ke Idle. Hapus pemanggilan CarryIdle, CarryWalk dan EggCrate dari pemetaan karakter ini. Gerakan Idle dan Walk lama dipertahankan, begitu pula Pay pada pembeli.

| Metrik lari pada 1× | Sumber | Game ×0,85 |
|---|---:|---:|
| Laju | 4,5 m/dtk | 3,825 m/dtk |
| Satu siklus atau dua langkah | 2,475 m | 2,10375 m |
| Satu langkah | 1,2375 m | 1,051875 m |

Rentang 0,8–1,75× setara dengan 3,06–6,694 m/dtk di game. Pada 3 m/dtk, rasio tepat sekitar 0,784×, sedikit di bawah rentang pengujian. Jika game membatasi rasio minimum ke 0,8×, selisih lajunya 0,06 m/dtk. Walk dan BasketWalk dirancang untuk sekitar 0,76 m per siklus dalam skala sumber.

## Titik barang dan tampilan

- **Pemain.** Raka memakai topi kuning berpita hijau kebiruan dan tidak berkumis. Tali serta alas punggung permanen ada di Harness_Nara dan Harness_Raka. Pada BackIdle dan BackRun badan condong sekitar 10°, kedua tangan memegang tali, dan kuncir Nara bergerak ke samping. StackSocket berada di tengah alas, sekitar 0,12 m di belakang bantalan. Posisi saat istirahat pada rig GLB sekitar (0, 1,042, −0,345) m dalam urutan X, Y, Z. Ikuti tulang saat animasi. Tampilkan barang setelah transisi ke pose punggung selesai dan lepaskan sebelum transisi keluar agar kuncir tidak melewati tumpukan.
- **Pembeli.** Alas keranjang sekitar 0,45 × 0,30 m. Pusatnya 0,390–0,394 m di depan sumbu karakter agar pakaian tebal tetap bebas. Basket_Nama sudah mengikuti ItemSocket. BasketTop adalah anak ItemSocket, 0,101 m di atas pusat keranjang. Tempelkan barang di BasketTop hanya selama klip Basket. Pindahkan barang ke kasir sebelum Pay. Di luar klip Basket, ItemSocket mengecil ke 0,0001. Coin_Nama mengikuti CoinSocket dan muncul saat Pay.
- **Barang dagangan.** Game menyediakan isi keranjang dan muatan punggung. Kotak pada gambar serta video hanya digunakan untuk menguji ruang gerak.

## Rincian GLB

Tinggi diukur pada mesh badan saat pose istirahat, termasuk rambut dan topi. Ukuran file memakai kB desimal. Angka dalam kurung menunjukkan jumlah segitiga per properti.

| Nama file | Tinggi (m) | Segitiga badan | Properti | kB |
|---|---:|---:|---|---:|
| Nara_Mobile.glb | 1,8341 | 7950 | Harness_Nara (772) | 439,2 |
| Raka.glb | 1,8362 | 7056 | Harness_Raka (772) | 402,8 |
| Bimo.glb | 1,9070 | 7128 | Coin_Bimo (224), Basket_Bimo (540) | 426,8 |
| Lila.glb | 1,8872 | 7106 | Coin_Lila (224), Basket_Lila (540) | 423,9 |
| Sari.glb | 1,9169 | 7060 | Coin_Sari (224), Basket_Sari (540) | 418,6 |
| Joko.glb | 1,8595 | 8254 | Coin_Joko (224), Basket_Joko (540) | 467,4 |

Semua rig memiliki 18 tulang dasar. Nara memiliki tambahan StackSocket dan Ponytail, Raka memiliki StackSocket, setiap pembeli memiliki BasketTop. Daftar lengkap per file, waktu klip dan hash SHA-256 tersedia di `Data/Karakter.json`.

```text
Root  Hips  Spine  Head  CoinSocket  ItemSocket
UpperArm.L  Forearm.L  Hand.L  UpperArm.R  Forearm.R  Hand.R
Thigh.L  Shin.L  Foot.L  Thigh.R  Shin.R  Foot.R
```

## Pratinjau dan penyuntingan

Di Blender tekan Space untuk memutar. Gunakan penanda timeline atau pilih strip di Nonlinear Animation dan tekan Tab untuk mengedit aksi. Semua file memakai 24 fps.

| Frame awal | Pemain | Pembeli |
|---:|---|---|
| 1 | Idle | Idle |
| 73 | Walk | Walk |
| 121 | Run | Run |
| 187 | BackIdle | BasketIdle |
| 259 | BackRun | BasketWalk |
| 307 | BackRun masih berjalan | BasketRun |
| 373 | Selesai | Pay |

Satu siklus lari berlangsung 13,2 frame. Setiap strip lari menampilkan lima siklus dalam 66 frame. GLB memuat 61 sampel per siklus termasuk kedua ujungnya. Jika mengekspor ulang, pertahankan keyframe pecahan atau sampel ulang dan normalkan waktu siklus ke 0,55 detik. Pembulatan ke 13 atau 14 frame mengubah laju.

Di `Preview/01_Panen_Jaya.png` urutannya Nara, Raka, Bimo, Lila, Sari dan Joko. Tiga gambar berikutnya menambahkan Nara lama dengan peti telur di paling kiri sebagai pembanding skala. Kamera game memakai perspektif dari atas depan 53°, jarak 24 m, FOV vertikal 36°. Video memperlihatkan lima siklus per klip dengan lantai bergerak sebagai acuan.

## Hasil pemeriksaan dan batas uji

- Keenam GLB terbaca di Godot 4.8. Pemeriksaan 21 titik waktu per klip mencakup durasi, arah socket dan skala properti. Pose awal dan akhir setiap klip GLB tepat sama. Selisih maksimum komponen kanal lama terhadap paket asli di bawah 0,000001.
- Sampel Blender di 121 titik tiap klip baru tidak menemukan perpotongan badan dengan balok uji 0,72 × 0,33 × 1 m (lebar × kedalaman × tinggi) pada BackIdle dan BackRun. Jarak minimum terhadap kepala beserta topi sekitar 1,37 cm pada Nara dan 1,14 cm pada Raka. Jarak minimum terhadap kuncir Nara sekitar 3,21 cm. Ukuran muatan yang lebih dalam perlu diuji kembali.
- Pada klip Basket, tidak ditemukan perpotongan keranjang dengan tubuh di luar area tangan yang menggenggamnya. Kontak jari dan gagang dikecualikan dari pengukuran.
- Pada 0,8×, 1× dan 1,75×, pergeseran horizontal titik tumpu virtual ujung sepatu selama fase menapak di bawah 0,8 mm dalam skala sumber. Uji memakai interpolasi GLB dan gerak maju lurus sesuai laju klip. Pada sampel Blender, sol sesekali masuk ke lantai sampai sekitar 1,3 mm pada klip baru.
- Pengujian di proyek Three.js, perpindahan antarklip dalam game, barang sebenarnya, belokan dan performa banyak karakter di HP masih perlu dilakukan di repo game.
