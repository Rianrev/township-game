# Integrasi Panen Jaya · Tugas 02

Pasang enam karakter dari folder GLB ke proyek Panen Jaya. Baca Catatan_Teknis.md dan Data/Karakter.json, lalu periksa loader, animasi dan sistem barang bawaan yang sudah ada. Pertahankan struktur proyek serta tata letak farm. Batasi perubahan pada integrasi karakter tugas 02.

- Gunakan GLB yang disediakan langsung. Jaga nama file, palet nearest, skala 0,85 dan arah hadap +Z. Buat instance rig independen bagi pembeli yang muncul bersamaan.
- Ganti pemetaan CarryIdle dan CarryWalk sesuai peran. Gunakan BackIdle dan BackRun serta StackSocket pada Nara dan Raka. Gunakan BasketIdle, BasketWalk, BasketRun dan BasketTop pada pembeli. Pertahankan Pay sekali main dan waktu transaksi yang ada.
- Sesuaikan laju Run, BackRun dan BasketRun dengan kecepatan aktual horizontal dibagi 3,825. Cocokkan fase langkah saat berganti klip lari. Sinkronkan pemasangan dan pelepasan barang dengan transisi pose. Cegah skala ganda dan benda yang tertinggal setelah transaksi.
- Jalankan build dan pengujian yang tersedia. Periksa pergantian pemain, antrean pembeli, keranjang kosong dan terisi, pembayaran, tumpukan setinggi 1 m, berhenti, belokan dan lari pada 3,0–6,6 m/detik. Cek kaki, kuncir, topi dan arah barang dari kamera game. Uji performa di perangkat yang tersedia.
- Laporkan file yang berubah, hasil uji dan bagian yang belum bisa diuji. Sertakan tangkapan layar jika memungkinkan. Jangan lanjut ke tugas 03–10.
