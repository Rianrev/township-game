# Tugas 08A • Integrasi kandang ayam Panen Jaya

Tolong pasang lima kandang ayam dari Panen_Jaya_08A.glb di proyek Three.js ini. Baca CATATAN.md dan Ukuran.json lalu periksa pemuat aset, sistem level, titik produksi, dan pengaturan skala yang sudah ada. Batasi perubahan pada visual kandang ayam dan penyelarasan titik keluarnya. Pertahankan tata halaman, pagar, ban, wadah, ayam, ekonomi dan data simpanan yang ada.

1. Muat GLB satu kali melalui sistem aset yang sudah ada. Ambil hanya akar sesuai level, mulai dari coop_1 hingga coop_5. Gunakan klon dengan geometri dan material bersama. Jangan menampilkan seluruh scene GLB sekaligus. Lepas instans lama saat upgrade tanpa membuang resource yang masih dipakai instans lain.
2. Pertahankan titik asal di depan pintu. Terapkan skala paket 0,85 tepat satu kali sesuai hierarki game. Terapkan skala populasi 0,82–1 hanya pada bangunan. Hindari memusatkan geometri secara otomatis.
3. Setiap akar mempunyai anak langsung bernama ProductExit. Sebagian pemuat menambahkan akhiran angka. Cari di dalam akar aktif saja, misalnya dengan kode berikut.

```js
const source = gltf.scene.getObjectByName('coop_' + level);
if (!source) throw new Error('Level kandang ayam tidak tersedia');
const coop = source.clone(true);
const exit = coop.children.find(o =>
  o.name.startsWith('ProductExit') || o.userData.name === 'ProductExit'
);
if (!exit) throw new Error('ProductExit tidak ditemukan');
```

4. Tempatkan kandang di dunia sebelum membaca koordinat penanda. Sesuaikan posisi telur ke ruang lokal induk ban dengan transformasi dunia terbaru. Jika tinggi ban tetap, gunakan X dan Z penanda lalu atur alas telur 0,01 m di atas permukaan ban dalam unit paket. Jangan ikut menurunkan telur atau ban bersama skala populasi. Pertahankan arah gerak lokal +Z.
5. Pertahankan palet sRGB, nearest dan warna dasar putih pada Lambert. Jangan menambahkan lampu, alas, dekorasi pratinjau atau material per level.
6. Uji semua level di skala populasi 0,82 dan 1. Cek tidak ada bangunan rangkap, pintu tetap sejajar dengan ban, telur bebas dari ambang, dan silo tidak bertabrakan dengan pagar. Jalankan build dan tes yang tersedia. Laporkan file yang berubah, hasil tes, serta bagian yang belum bisa diverifikasi.
