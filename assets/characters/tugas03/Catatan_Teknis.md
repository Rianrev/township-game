# Panen Jaya · 03 / Empat pegawai

Buka **Preview/06_Perbandingan.png** untuk melihat ukuran dan warna tim di samping Nara dan Raka dari Tugas 02. Video **Preview/Gerak_Pegawai.mp4** menunjukkan lari biasa, lari dengan muatan uji dan gerakan kasir. Pemain, kotak, meja dan latar hanya tampil di pratinjau. Paket model memuat empat pegawai.

## Aset dan warna kerja

Setiap nama di bawah ini adalah nama file tanpa ekstensi, nama node akar dan nama mesh badan di GLB. Sumber berada di `Blender/`, hasil ekspor di `GLB/`. Tinggi pose istirahat termasuk topi 1,8525 m untuk semua peran, atau sekitar 1,575 m setelah skala game.

| Aset | Peran dan ciri | Topi serta celemek | Segitiga badan | Mesh tambahan dan segitiga | GLB (byte) |
|---|---|---|---:|---|---:|
| Pegawai_Sawah | Perempuan, dua ikat rambut, padi | #F28C28 | 8.030 | Harness_Pegawai_Sawah · 772 | 432.956 |
| Pegawai_Ayam | Laki-laki, rambut keriting, telur | #7CB342 | 7.729 | Harness_Pegawai_Ayam · 772 | 422.828 |
| Pegawai_Sapi | Laki-laki, kumis, botol susu | #8E6BD6 | 7.444 | Harness_Pegawai_Sapi · 772 | 412.384 |
| Kasir | Perempuan, kacamata, koin, kaus putih | #E8573F | 8.262 | Tanpa gendongan | 417.892 |

- **Gaya.** Topi kerja bulat berlis putih, kaus lengan pendek, celemek saku dengan pena, celana biru tua dan sepatu cokelat. Warna utama menunjukkan tugas dari kamera atas. Ikon topi membantu saat kamera mendekat.
- **Koordinat.** Satu unit sumber = 1 m. Depan −Y di Blender dan +Z di GLB. Sumbu atas GLB +Y. Akar tanpa transform di tengah kedua kaki pada permukaan tanah. Terapkan skala 0,85 pada grup karakter satu kali saja.
- **Material.** Satu material per GLB dengan satu PNG palet 64 × 64 tertanam. Untuk Lambert gunakan map asli, filter nearest serta warna pengali putih. GLB tidak berisi lampu, kamera atau barang dagangan.
- **Rig.** Semua aset memiliki 19 tulang dengan nama yang sama. Daftar per file, hash SHA-256 dan hasil pemeriksaan gerak tersedia di `Data/Pegawai.json`.

```text
Root   Hips   Spine   Head   CoinSocket   ItemSocket   StackSocket
UpperArm.L  Forearm.L  Hand.L  UpperArm.R  Forearm.R  Hand.R
Thigh.L     Shin.L     Foot.L  Thigh.R     Shin.R     Foot.R
```

## Klip dan penggunaan

| Klip | Durasi satu siklus | Frame awal NLA | Pemakaian |
|---|---:|---:|---|
| Idle | 3 dtk | 1 | Berdiri |
| Walk | 1 dtk | 73 | Berjalan perlahan |
| Run | 0,55 dtk | 121 | Berlari tanpa muatan |
| BackIdle | 3 dtk | 187 | Diam sambil memegang tali |
| BackRun | 0,55 dtk | 259 | Berlari membawa muatan |
| Scan | 0,5 dtk | 325 | Khusus Kasir, berulang selama ada transaksi |

Empat rig menyertakan lima klip dasar untuk kompatibilitas dengan Tugas 02. Kasir memiliki klip keenam, Scan. Saat kasir bertugas, gunakan Idle dan Scan. Jangan pasang tumpukan atau aktifkan klip Back pada kasir.

**Kecepatan.** Semua klip berjalan di tempat. Game mengatur gerak horizontal. Satu siklus Run atau BackRun berisi dua langkah sepanjang total 2,475 m dalam skala sumber, yaitu 1,2375 m per langkah. Setelah diperkecil, satu siklus menempuh 2,10375 m. Untuk laju aktual dalam m/dtk game, gunakan `action.setEffectiveTimeScale(speed / 3.825)`. Rentang laju pegawai 3,3–6,6 m/dtk setara sekitar 0,863–1,725×. Saat beralih antara dua klip lari, cocokkan fase langkah.

**Punggung.** Pasang grup muatan di tulang StackSocket pada masing-masing instance. Pusat alas muatan berada di titik lokal (0, 0, 0). Tambahkan tinggi ke +Y. Gunakan ukuran sumber agar barang mewarisi skala karakter. Tampilkan barang ketika pose Back sudah aktif. Lepaskan barang sebelum kembali ke pose biasa. Mesh Harness mengikuti rig.

## Kasir dan pemindai

Klip Scan berlangsung 12 frame di 24 fps. Tangan kanan kasir bergerak dari kiri kasir ke kanan kasir. ItemSocket menjadi titik tengah alas paket kecil selama sapuan. Jangan menempelkan barang selama tangan kembali. Posisi berikut adalah koordinat lokal relatif terhadap akar kasir di GLB, sebelum skala game.

| Kejadian | Detik | Frame relatif | X (m) | Y (m) | Z (m) |
|---|---:|---:|---:|---:|---:|
| Ambil dari kiri | 0,000 | 0 | +0,133 | 1,020 | +0,524 |
| Lewati pemindai | 0,125 | 3 | −0,025 | 1,038 | +0,553 |
| Lepaskan di kanan | 0,250 | 6 | −0,183 | 1,020 | +0,524 |
| Tangan kembali tanpa barang | 0,375 | 9 | −0,025 | 1,061 | +0,492 |
| Awal siklus berikutnya | 0,500 | 12 | +0,133 | 1,020 | +0,524 |

- Gunakan waktu lokal animasi, termasuk saat kecepatannya berubah. Deteksi saat waktu melintasi penanda agar event tetap diproses bila frame terlewati. Picu efek pemindai sekali per barang dan lepaskan barang sebelum tangan kembali. File `Data/Scan.json` berisi 13 sampel termasuk pose penutup.
- Untuk rencana meja Tugas 07, letakkan kasir di (0,73 / 0 / 0) terhadap pusat meja dan putar −90° terhadap Y hingga menghadap −X. Pada 0,125 detik pusat alas paket berada di sekitar (0,177 / 1,038 / −0,025) dalam koordinat meja. Ini usulan posisi ScanPoint jika kasir sejajar dengan pusat Z meja. Sesuaikan jika titik berdiri berpindah.
- Kotak pratinjau berukuran sekitar 0,11 × 0,10 × 0,11 m (X, Y, Z). Tangan menyapu bagian atas kotak. Untuk barang yang jauh lebih tinggi, gunakan representasi kecil saat dipindai atau sesuaikan lintasan barang dengan bentuk aslinya. Di luar Scan, ItemSocket mengecil. Aktifkan Scan sepenuhnya sebelum memasang barang.

## Blender dan pengujian

Buka file di Blender 4.3.2. Tekan Space untuk memutar rangkaian NLA. Untuk menyunting, pilih strip dalam Nonlinear Animation lalu tekan Tab. Pada 24 fps, siklus lari memakai 13,2 frame, diulang lima kali dalam 66 frame. GLB menyimpan 61 sampel per siklus lari termasuk kedua ujungnya. Jika mengekspor ulang, pertahankan durasi 0,55 detik serta waktu pecahan agar langkah tidak bergeser. Gunakan aksi terpisah untuk tiap klip.

- Keempat sumber dibuka ulang di Blender. Palet tertanam dan setiap strip NLA terbaca. Pemeriksaan GLB mencakup nama, material, warna, jumlah segitiga, durasi dan pose awal/akhir.
- Blender menguji 121 titik waktu per klip. Tangan tidak memotong permukaan kepala atau badan yang diuji. Pada tiga pegawai lapangan, kotak 0,72 m lebar × 0,33 m dalam × 1 m tinggi di StackSocket tidak memotong badan dalam BackIdle dan BackRun. Jarak minimum ke bagian kepala sekitar 2,3 cm. Sol sepatu sesekali masuk lantai hingga sekitar 1,3 mm saat interpolasi.
- Pada laju 0,8×, 1× dan 1,75×, pergeseran horizontal titik tumpu virtual ujung sepatu selama fase menapak kurang dari 0,8 mm untuk Run dan BackRun. Pengukuran memakai data GLB, skala sumber dan lintasan lurus.
- Godot 4.8 berhasil memuat empat GLB dan memutar 21 klip. Pengujian menggunakan sampling impor 120 Hz untuk menjaga penanda Scan tetap tepat. Konversi otomatis ke 30 Hz menggeser posisi lepas sekitar 9 mm. Pertahankan waktu asli GLB di Three.js.
- Pratinjau kamera memakai jarak 24 m, kemiringan 53° dan FOV vertikal 36°. Gambar 03 menunjukkan bingkai penuh. Gambar 05 memperbesar tampilan dari atas secara ortografis. Gambar 06 memadukan tampak depan dan potongan kamera game.
- Belum diuji di proyek Three.js atau HP. Periksa transisi klip, belokan, muatan sebenarnya, posisi akhir meja serta kinerja saat banyak karakter tampil.
