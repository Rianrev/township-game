# Panen Jaya · pasang meja pasar 1–8

Baca CATATAN.md, Ukuran.json dan kode pasar Three.js yang sudah ada. Integrasikan delapan model GLB ini untuk meja padi, telur, dan susu. Ikuti pola pemuatan aset dan penanganan kegagalan di proyek. Pertahankan gameplay, data simpan, posisi petak, harga, antrean, kapasitas dan aturan upgrade. Meja kasir dikerjakan terpisah.

1. Pilih GLB berdasarkan level visual 1–8. Untuk level yang lebih tinggi gunakan tampilan 8 tanpa membatasi level logika. Gunakan cache per GLB. Buat instans terpisah per meja. Saat upgrade, pertahankan stok dan pastikan hasil muat yang terlambat tidak menimpa model terbaru.
2. Gunakan root stall_N. Pertahankan origin dan skala dunia permainan ×0,85 tepat sekali. Jangan pusatkan ulang lewat bounding box karena ada payung samping. Pastikan +Z menghadap TARUH, −Z menghadap pembeli.
3. Cari material berdasarkan nama pada semua turunan, termasuk mesh hasil pemisahan primitive. Saat dikonversi ke Lambert, pertahankan tekstur warna sRGB dan filter nearest. Kalikan warna StallPaint per produk dengan #D84A3C untuk padi, #F0A030 untuk telur, #3F8FE0 untuk susu. Klon material yang diwarnai agar meja lain tidak ikut berubah. Biarkan Fixed tetap pada warna asal.
4. Susun stok yang sudah ada relatif terhadap StackBase. Jangan tambahkan tinggi meja dua kali. Gunakan clearXZ dari manifest sebagai luas susunan, dengan tinggi tumpukan maksimum 1,70 m. Sesuaikan dengan pivot tiap barang. Perbarui induk atau posisi stok saat mengganti model.
5. Gunakan transform lokal SignArea untuk ikon, nama dan bintang level dari sistem papan game. Buat bidang baru sesuai ukuran di manifest, dengan UV penuh, sebagai anak SignArea pada z lokal +0,003. Biarkan bidang dasar sebagai latar. Gunakan tekstur transparan untuk teks dan ikon. Jangan hapus material Fixed yang dipakai bersama.
6. Uji tiga meja sekaligus, termasuk level berbeda, kondisi kosong, penuh, upgrade 4→5 dan 8→9, muat ulang, ambil barang dan TARUH. Periksa papan dari kamera game serta jalur pembeli di belakang. Bersihkan objek lama dan tekstur papan yang tidak dipakai tanpa membuang resource yang masih dibagikan.

Laporkan file yang diubah, hasil uji, dan hal yang masih perlu diperiksa di HP.
