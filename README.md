# Panen Jaya

Game idle arcade 3D di browser: panen padi, taruh di meja, layani pembeli di kasir, kumpulkan uang, lalu buka kandang, peternakan, dan rekrut pegawai.

- Desa berjualan seperti pasar swalayan. Tiap barang punya meja sendiri tempat barang ditaruh (petak TARUH): meja padi, meja telur (setelah kandang ayam dibuka), dan meja susu (setelah peternakan sapi dibuka). Pembeli membawa daftar belanja (1–3 jenis barang), mengambil sendiri dari belakang meja, lalu membayar di area kasir dekat gerbang.
- Kandang ayam dan peternakan sapi punya upgrade sendiri: Tambah Ayam / Tambah Sapi (setiap hewan menambah telur atau susu yang keluar, peti lebih muat), Pakan Ayam / Pakan Sapi (hanya menaikkan harga telur dan susu), dan Upgrade Kandang (5 level: bangunan baru yang muat lebih banyak hewan, sampai 250 ayam / 100 sapi). Kalau kandang penuh, Tambah Ayam/Sapi menunggu Upgrade Kandang.
- Hewan tinggal di bangunan yang makin besar tiap ada hewan baru. Label di atasnya menunjukkan jumlah dan penghasilannya ("🐔 128 · +5,2 rb/detik"); hanya beberapa hewan berkeliaran di halaman. Telur dan susu keluar dari pintu bangunan lewat ban berjalan ke peti.
- **Papan Upgrade** (di kiri meja padi): berdiri di petak UPGRADE untuk membuka daftar semua upgrade, dengan penghasilan sebelum → sesudah, lama balik modal, tanda "paling cepat balik modal", dan beli ×1 / ×10 / maksimal. Petak upgrade di tanah disembunyikan untuk dicoba (`GROUND_PADS` di `js/main.js`); bangunan baru tetap dibeli di lahannya.
- **Pesanan truk** (Pangkalan Truk, setelah peternakan sapi dibuka): truk datang sendiri membawa pesanan, misalnya 50 telur + 30 keju. Penuhi dalam 4 menit untuk 1,5× harga jual + 20 detik penghasilan. Kalau terlambat, barang yang sudah dimuat dibayar harga biasa. Pegawai Truk membantu mengisi. Produk baru cukup satu baris di `TRUCK_GOODS`.
- **Yang menghambat**: satu pesan di bawah layar kalau ada yang macet lebih dari 20 detik (misalnya susu menumpuk), lengkap dengan upgrade yang mengatasinya.
- **Toko Olahan** (dekat gerbang MASUK): muncul sendiri saat Penggilingan dibuka dan menjual semua produk olahan (beras, keju dari Pabrik Keju, dan kue dari Dapur Kue). Semua ditaruh di satu petak TARUH di depan toko; papan stok di muka toko menunjukkan sisa barang, "HABIS" merah kalau kosong. Rak Beras dan Rak Keju di-upgrade sendiri-sendiri, dan bangunannya naik tingkat (Warung Olahan sampai Pusat Oleh-Oleh) mengikuti level rak tertinggi. Produk baru cukup satu baris di `SHOP_GOODS`.
- **Dapur Kue** (di antara Penggilingan dan Pabrik Keju, Farm Lv7, setelah Pegawai Kandang direkrut): taruh telur di petak ADON, 2 telur menjadi 1 kue yang dijual di Rak Kue di Toko Olahan. Lima tingkat bangunan (Tungku Kue sampai Pabrik Kue), Pegawai Kue mengantar ke toko, dan Pengantar Telur membawa telur khusus ke ADON.
- Meja bisa di-upgrade lewat Papan Upgrade: sampai Lv8 muat lebih banyak (12 sampai 250 barang), pembeli lebih ramai, datang lebih sering dan membeli lebih banyak, dan bentuk meja berubah (lapak payung, tenda garis, kios dengan papan nama, toko beratap, kios besar, kios beratap, los pasar, los pasar beratap besar); harga terus naik tanpa batas.
- Kasir: jalur 1 ada sejak awal dan dilayani pemain (berdiri di petak KASIR) sampai **Pegawai Kasir** dibeli. **Tambah Kasir** membuka jalur 2–4 lengkap dengan pegawainya, **Kecepatan Kasir** (5 level) mempercepat semua kasir. Uang menumpuk di tiap jalur kasir.
- **Upgrade Pegawai**: setiap pegawai (Sawah, Kandang, Sapi, Giling, Keju, Kue, Truk) punya satu upgrade, Lv 1–19. Tiap level bergantian lebih cepat atau lebih muat, dan tiap 3 level bentuknya berubah: jalan kaki, gerobak (Lv4), sepeda kargo (Lv7, Pegawai Sawah: traktor mini), robot (Lv10, satu lebih banyak), drone (Lv13, dua lebih banyak, terbang di jalurnya masing-masing), lalu Drone Emas (Lv16, barang yang diantarnya laku +50%, sampai +75% di Lv18), dan UFO Panen (Lv19, yang terakhir: barang yang diantarnya laku 2×, dan di sawah cahayanya memanen beberapa petak sekaligus). Untuk Pegawai Truk, bonusnya menambah hadiah pesanan: +35% dengan Drone Emas sampai +70% dengan UFO. Robot, drone, dan UFO menyisakan sampai 20 barang di peti untuk pemain. Dibeli di Papan Upgrade atau di petak dekat tempat kerjanya. Tas pemain bisa dibesarkan sampai 150 barang.
- Bawaan di punggung menumpuk sampai keluar layar; kalau tas penuh, muncul tanda PENUH di atas kepala pemain (tanpa angka). Bawaan pegawai juga tanpa angka. Meja dan peti yang sangat penuh juga menampilkan angka jumlah.
- Upgrade produksi (Perluas Sawah, Pupuk, Tambah Ayam/Sapi, Pakan Ayam/Sapi, meja) tidak punya batas level. Harga naik tiap level, produksi ×2 di level 10, 25, 50, 100, lalu tiap 100 level. Produksi per detik tampil di bawah uang dan di atas tiap bangunan; angka besar ditulis 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / aa, ab, ...

- Farm mulai kecil (sawah dan meja padi). **Perluas Farm** (di Papan Upgrade, 8 level) memundurkan pagar ke timur dan selatan: Lv2 membuka lahan kandang ayam, Lv3 lahan peternakan sapi, Lv4–9 lahan lebih luas. Pasar tetap di tempat yang sama sejak Lv1; sawah (Lv5), kandang sapi (Lv6) dan kandang ayam (Lv7) mundur ke selatan supaya ada tempat untuk Penggilingan, Pabrik Keju dan Dapur Kue. Ada pesan sebelum membelinya, karena jalan kaki jadi lebih jauh. Mulai Lv8 semua bangunan membesar. Upgrade Kandang yang lebih besar butuh level farm tertentu.

- **Hiasan farm**: taman, kolam, saung, kebun jeruk, kebun sayur, dan kincir angin muncul sendiri setiap Farm naik level (Lv1–9). Hiasan yang menutupi pemain menjadi tembus pandang.
- Kontrol: geser layar (HP) atau WASD / tombol panah (komputer).
- Progres tersimpan otomatis di browser.
- Jalankan: buka `index.html` lewat server lokal, misalnya `python3 -m http.server`, lalu buka `http://localhost:8000`.

Dibuat dengan [three.js](https://threejs.org) (lisensi MIT, ada di `lib/`).

## Musik
Lagu latar `assets/audio/Sunny_Market_Morning.mp3` dibuat pemilik dengan Gemini. Lagu mulai setelah sentuhan pertama, berulang tanpa jeda, dan
ikut tombol 🔊. Volumenya di `MUSIC.vol` (`js/main.js`).

Lagu festival `assets/audio/Festival_Under_The_Canopy.mp3` juga dibuat pemilik dengan Gemini. Diputar sekali saat acara Festival Panen Raya, dan
acaranya mengikuti ketukan lagu itu (`T` di `js/festival.js`). Volumenya di `FEST.vol` (`js/main.js`).

## Model 3D

Semua model dibuat di ChatGPT dalam paket per tugas (prompt di `prompt_chatgpt/`), disimpan di `assets/models/tugasNN/`
dan `assets/characters/tugas02`, `tugas03` (GLB + `.blend` sumber + catatan). Tiap `.glb` punya `.json` (GLB base64) di
sampingnya untuk host yang tidak bisa melayani `.glb` (versi online). Kalau sebuah `.glb` diganti, buat ulang `.json`-nya.

- Karakter: `tugas02` (Nara, Raka, pembeli), `tugas03` (pegawai, kasir), `tugas04` (kit pembeli bongkar pasang, dirakit oleh `js/buyers.js`).
- Barang dan hewan: `tugas05`. Sawah: `tugas06`. Meja pasar `stall_1..8`: `tugas07AB`. Meja kasir: `tugas07C`.
- Kandang ayam `coop_1..5`: `tugas08A_v2`. Kandang sapi `barn_1..5`: `tugas08B`. Ban berjalan: `tugas08C`.
- Lingkungan (balai desa, truk, pagar, tekstur tanah): `tugas09`. UFO Panen: `tugas20`.
- Hiasan farm (`assets/models/tugas21/`): 33 model dengan satu palet. 18 di antaranya (pohon, semak, jerami, rumput, bunga, batu, lampu taman, bangku, sumur,
  gerobak, sepeda, pot, bedeng sayur) menggantikan model lama di `tugas09` dan `tugas13`, juga di desa. Letaknya di
  `Panen_Jaya_26_Peta.json` (Lv1–9), dibuat oleh `preview/buat_hiasan_26.py`; peta 21–23 di folder yang sama milik peta farm yang lama. `preview/uji_rute.js` memeriksa jalan pegawai dan pemain, `preview/uji_hiasan.js` pergantian taman saat bermain.
- Festival Panen Raya (`assets/models/tugas24/`, kode `js/festival.js`): panggung `stage_1..5`, stan `stall_1..3`, `festival_board`, ikon. Uji: `preview/uji_festival.js`.
- Hutan dan bukit di belakang desa (`assets/forest/`, kode `js/forest.js`): gambar 2D berlapis, dipotret dari model pohon game oleh `preview/buat_hutan.js`. Uji: `preview/uji_hutan.js`.
- Efek grafis (`js/gfx.js`, menu ☰ → Grafis). Uji: `preview/uji_grafis.js`. Cutscene pembangunan festival: `js/festbuild.js`, uji: `preview/uji_festival.js bangun`.
- Rumah Petani (`assets/models/tugas25/`, kode `js/house.js`): `farmhouse_1..5`, `yard_1..5`, `house_board`, ikon. Uji: `preview/uji_rumah.js`, harga: `preview/uji_harga.js`.
- Desa di luar pagar dan hiasan (`assets/models/tugas13/`, paket lengkap 13A+13B+13C, satu salinan per model): rumah `house_1..6`,
  kendaraan `car_1..3` + `scooter`, satwa `bird`, `butterfly` (sayap mengepak).
- Peta penempatan desa dan tanaman dalam farm dari ChatGPT: `assets/models/tugas14/Panen_Jaya_14_Peta.json`.
- Petak dan papan nama (`assets/models/tugas10/`): `pad_corner/edge/dash/fill` dirakit per ukuran petak, 21 ikon PNG (`Ikon/`).
  Font Poppins 400/700 di `assets/fonts/` (lisensi SIL OFL 1.1, `OFL-Poppins.txt`).

Nama objek dan penanda di GLB (`StackBase`, `SignArea`, `ScanPoint`, `ProductExit`, `StackSocket`, ...) dan nama klip
animasi dipakai oleh game. Jangan diganti namanya.
