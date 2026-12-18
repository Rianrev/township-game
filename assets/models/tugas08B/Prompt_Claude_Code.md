# Integrasi tahap 08B — Kandang sapi Panen Jaya

Pasang lima kandang sapi dari Panen_Jaya_08B.glb menggunakan denah kolom produk terbaru (12_usulan_kolom_produk.png), di kanan (+X) meja susu. Baca CATATAN.md dan Ukuran.json. Pertahankan mekanik game, karakter, kandang ayam 08A v2, tata pagar, kapasitas, ekonomi, dan data simpan yang sudah ada.

1. Gunakan pemuatan GLB bersama. Pilih akar `barn_1` sampai `barn_5` sesuai tingkat. Jangan menampilkan semua akar sekaligus. Ganti instans lama saat upgrade dan pertahankan resource yang masih dipakai tempat lain. Titik asal tiap bangunan berada di tanah di tengah sisi kiri, badan bangunan +X, fasad utama +Z. Jangan recenter atau memutar model untuk menghadap pintu hasil.
2. Faktor paket 0,85 diterapkan tepat sekali sesuai struktur skala proyek. Faktor jumlah sapi 0,82–1 hanya mengubah bangunan di sekitar titik asal. Ban, botol susu dan wadah tidak ikut berubah skala karena jumlah sapi.
3. Setiap akar memiliki satu anak mesh dan satu Empty `ProductExit` lokal (0.05, 0.38, 0). Sebagian loader menambahkan sufiks nama untuk penanda duplikat. Cari di dalam akar aktif.

```js
const source = gltf.scene.getObjectByName('barn_' + level);
if (!source) throw new Error('Aset kandang sapi tidak ditemukan');
const barn = source.clone(true);
const exit = barn.children.find(o =>
  o.name.startsWith('ProductExit') || o.userData.name === 'ProductExit'
);
if (!exit) throw new Error('ProductExit tidak ditemukan');
```

4. Produksi susu bergerak menuju −X. Jika menggunakan model ban standar +Z, putar −π/2 pada sumbu Y. Panjang ban diatur sesuai jarak pintu ke wadah, titik asal berada di sisi kiri kandang. Sebelum membaca ProductExit, perbarui transformasi matriks dunia dan konversikan ke ruang lokal induk ban. Pakai posisi horizontal dari penanda. Jika tinggi ban tetap, alas botol susu dipertahankan 0,01 unit paket di atas permukaannya (Y 0,37 sebelum faktor paket), agar tidak ikut turun saat ukuran kandang berubah.
5. Wadah susu paket 05 semula menghadap +Z. Putar −π/2 pada sumbu Y sehingga sisi belakang masuk ban menghadap +X dan bagian panjang wadah melintang Z. Gunakan StackBase lama. Zona ambil di samping wadah sesuai prompt baru, produksi diambil setelah pemain diam sebentar. Pastikan tidak bertabrakan dengan zona TARUH atau upgrade.
6. Material Fixed memakai tekstur palet 64 × 64, sRGB, nearest untuk min/mag, Lambert dengan warna dasar putih. Jangan ikut memasang studio, alas, ban dummy, sapi atau Nara dari pratinjau. Video/gambar pratinjau bukan bagian dari zip.
7. Uji level 1–5 pada skala 0,82 dan 1. Periksa asal bangunan tetap, pintu sejajar 60 cm dengan ban, susu keluar −X menuju wadah, pagar dan zona ambil terbebas dari tubrukan, serta save lama tetap bisa dilanjutkan. Jalankan build dan tes tersedia.

Laporkan bagian yang berhasil dipasang, file yang berubah, pengujian dan temuan yang masih perlu diperiksa pada HP. Model ban berjalan final akan dibuat dalam tahap 08C tersendiri.
