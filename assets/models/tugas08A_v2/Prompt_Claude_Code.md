# Integrasi kandang ayam 08A v2 — Panen Jaya

Gunakan Panen_Jaya_08A_v2.glb sebagai pengganti kandang ayam versi pertama. Baca CATATAN.md, Ukuran.json, dan denah 12_usulan_kolom_produk.png dari kumpulan prompt terbaru yang sudah ada di repo. Model ini dibuat untuk lokasi kandang ayam di depan (+Z) meja telur. Jangan memakai lagi asumsi lama bahwa pintu produksi menghadap +Z.

1. Gunakan sistem pemuatan aset yang ada. Ambil hanya node `coop_1` hingga `coop_5` sesuai level. Semuanya memiliki titik asal di tanah/tengah belakang, badan ke +Z, dan fasad tetap menghadap +Z. Jangan recenter mesh atau memutar kandang 180°. Ganti instans saat upgrade. Pertahankan geometri dan material bersama antar klon.
2. Terapkan faktor skala paket 0,85 tepat sekali sesuai hierarki game. Faktor jumlah ayam 0,82 hingga 1 diterapkan hanya pada bangunan dari titik asalnya. Jangan ikut memperkecil ban, wadah atau barang karena perubahan jumlah ayam.
3. Temukan anak langsung `ProductExit` di dalam akar terpilih. Posisi lokal GLB (0, 0,38, +0,05). Sebagian loader memberi sufiks angka pada nama duplikat, jadi cari dengan `o.name.startsWith('ProductExit') || o.userData.name === 'ProductExit'`. Pastikan matrix dunia terbaru sebelum mencocokkan posisi penanda ke ruang lokal induk ban.
4. Arah keluaran telur kini −Z. Putar ban standar +Z sebesar π pada sumbu Y, atau gunakan arah −Z pada sistem pergerakan yang sudah ada. Ban tetap menuju lokasi wadah pada denah versi baru. Kalau tinggi permukaan ban tetap, gunakan komponen X/Z penanda dan tempatkan alas telur di 0,01 m di atas permukaan ban (dalam unit paket), agar telur tidak ikut turun saat bangunan mengecil.
5. Putar wadah telur bila perlu sehingga sisi masuk menghadap +Z. Gunakan `StackBase` lama. Tempat ambil di samping wadah dan aktif setelah pemain diam sebentar, sesuai prompt baru. Pertahankan aturan produksi, kapasitas, ekonomi, data simpanan dan tata halaman.
6. Material Fixed memakai palet PNG 64 × 64 sRGB, nearest min/mag, warna dasar putih pada Lambert. Model tanpa bayangan yang dibakar ke tanah.
7. Uji kelima level pada skala populasi 0,82 dan 1. Periksa geometri di dalam batas kandang dan pagar, hasil keluar ke belakang, telur masuk wadah, widget ambil bisa diinjak tanpa konflik dengan pagar atau zona lain, dan kompatibilitas save sebelumnya. Dari kamera game, periksa khusus visibilitas wadah serta karakter di belakang bangunan.

Kerjakan hanya integrasi kandang ayam pada tahap ini. Laporkan perubahan, hasil test/build, serta masalah visual atau teknis yang belum bisa dipastikan di perangkat HP.
