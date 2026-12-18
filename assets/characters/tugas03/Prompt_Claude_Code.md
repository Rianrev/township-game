# Panen Jaya · Integrasi pegawai Tugas 03

Baca Catatan_Teknis.md, Data/Pegawai.json dan Data/Scan.json. Periksa struktur repo Three.js, loader, sistem karakter dan antrean kasir yang ada. Pasang empat GLB di paket ini sesuai peran menggunakan alur pemuatan proyek. Pertahankan tata letak, aturan ekonomi, kecepatan kerja dan aset karakter lain.

1. Petakan Pegawai_Sawah ke padi, Pegawai_Ayam ke telur, Pegawai_Sapi ke susu dan Kasir ke meja kasir. Nara serta Raka tetap sebagai pemain. Jika integrasi Tugas 02 sudah ada, gunakan kembali pengendali rig dan gerak yang sesuai.
2. Ambil instance rig independen untuk tiap orang. Gunakan palet nearest pada material Lambert dan skala grup 0,85 sekali saja. Arah lokal depan +Z. Cari tulang pada instance yang bersangkutan. Untuk mesh badan perhatikan bahwa loader bisa menambahkan akhiran nama bila root dan mesh bernama sama.
3. Gerakkan tiga pegawai lapangan memakai Idle dan Run atau BackIdle dan BackRun sesuai muatan. Pilih Walk hanya untuk gerak lambat. Saat berlari, bagi kecepatan horizontal aktual game dengan 3,825 untuk menentukan timeScale. Tempel muatan pada StackSocket. Cek arah dan skala barang agar tidak terbalik atau mengecil dua kali.
4. Kasir tidak membawa tumpukan. Gunakan Idle saat menunggu dan Scan saat ada barang. Hubungkan satu barang per siklus dengan ItemSocket. Ambil pada awal siklus, pindai pada 0,125 detik, lepas pada 0,250 detik. Pertahankan waktu asli GLB. Cegah transaksi ganda saat loop atau frame terlewati. Bila meja lama belum memiliki ScanPoint, gunakan titik sementara dari catatan teknis, lalu sesuaikan dengan posisi meja aktual.
5. Jalankan build dan tes yang tersedia. Uji pada kamera game, terutama langkah kaki saat berubah kecepatan, muatan setinggi 1 m, peralihan berhenti dan lari, antrean, beberapa kasir sekaligus dan pemindaian barang yang berbeda ukuran. Catat hasil uji serta kendala di perangkat yang tersedia. Sertakan gambar hasil jika memungkinkan.

Batasi pekerjaan pada integrasi empat pegawai. Laporkan file yang berubah dan pengujian yang belum dilakukan.
