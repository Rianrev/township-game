# Integrasi Panen Jaya · Tugas 05

Pasang aset dari Panen_Jaya_05.glb ke game Three.js. Baca Catatan_Teknis.md, Data/Aset.json dan contoh Data/PanenJaya05.mjs. Periksa kode proyek dahulu. Pertahankan tata letak, ekonomi dan logika produksi yang ada.

1. Ambil sembilan aset berdasarkan nama anak langsung scene. Semua akar berada di nol. Gunakan satu material Lambert dengan map palet bawaan dan filter nearest. Terapkan skala 0,85 tepat satu kali.
2. Pasang rice, egg dan milk pada sistem panen, rak, punggung, keranjang serta kasir. Ikuti tinggi lokal 0,31 / 0,35 / 0,42 m. Manfaatkan InstancedMesh untuk ratusan salinan. Untuk pembeli, mulai dari BasketTop dengan offset +0,06 m di Z lokal. Periksa kontak dengan wajah, terutama saat berlari.
3. Ganti wadah keluaran dengan egg_crate dan milk_crate. Temukan StackBase di bawah masing-masing wadah. Terapkan grid yang tertera di manifest. Cegah penambahan tinggi alas dua kali.
4. Klon tiap hewan secara independen dan gunakan klip milik rig yang benar. Nama klip berulang, jadi pakai pemetaan per aset. Sertakan varian cokelat bila sesuai. Sinkronkan Walk dengan kecepatan aktual dan acak fase awal. Peck dan Graze berlangsung di tempat.
5. Jalankan build serta tes yang tersedia. Periksa kamera game, tumpukan 10 tingkat, wadah enam lapis, arah ban berjalan, serah terima di kasir, maksimal 6 ayam dan 3 sapi, dan kinerja hingga 250 produk per meja. Laporkan perubahan, hasil uji dan yang belum bisa diverifikasi. Jangan mengubah cakupan ke pembuatan sawah atau kandang baru.
