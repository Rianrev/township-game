# Panen Jaya

Game idle arcade 3D di browser: panen padi, taruh di meja, layani pembeli di kasir, kumpulkan uang, lalu buka kandang, peternakan, dan rekrut pegawai.

- Desa berjualan seperti pasar swalayan. Tiap barang punya meja sendiri tempat barang ditaruh (petak TARUH): meja padi, meja telur (setelah kandang ayam dibuka), dan meja susu (setelah peternakan sapi dibuka). Pembeli membawa daftar belanja (1–3 jenis barang), mengambil sendiri dari belakang meja, lalu membayar di area kasir dekat gerbang.
- Kandang ayam dan peternakan sapi punya upgrade sendiri: Tambah Ayam / Tambah Sapi (hewan bertambah, peti lebih muat), Pakan Ayam / Pakan Sapi (telur dan susu keluar lebih cepat), dan Upgrade Kandang (5 level: bangunan baru yang muat lebih banyak hewan, sampai 250 ayam / 100 sapi). Kalau kandang penuh, Tambah Ayam/Sapi menunggu Upgrade Kandang.
- Hewan tinggal di bangunan yang makin besar tiap ada hewan baru. Papan di atasnya menunjukkan jumlahnya ("🐔 ×128"); hanya beberapa hewan berkeliaran di halaman. Telur dan susu keluar dari pintu bangunan lewat ban berjalan ke peti.
- Meja bisa di-upgrade lewat petak di depannya: sampai Lv8 muat lebih banyak (12 sampai 250 barang), pembeli lebih ramai, datang lebih sering dan membeli lebih banyak, dan bentuk meja berubah (lapak payung, tenda garis, kios dengan papan nama, toko beratap, kios besar, kios beratap, los pasar, los pasar beratap besar); harga terus naik tanpa batas.
- Kasir: jalur 1 ada sejak awal dan dilayani pemain (berdiri di petak KASIR) sampai **Pegawai Kasir** dibeli. **Tambah Kasir** membuka jalur 2–4 lengkap dengan pegawainya, **Kecepatan Kasir** (5 level) mempercepat semua kasir. Uang menumpuk di tiap jalur kasir.
- Pegawai Sawah, Pegawai Kandang, dan Pegawai Sapi masing-masing punya upgrade Kecepatan (sampai 2×) dan Tas Pegawai (6 sampai 150 barang); petaknya ada di dekat tempat kerjanya. Tas pemain bisa dibesarkan sampai 150 barang.
- Bawaan di punggung menumpuk sampai keluar layar; angka di atas kepala ("🌾 ×87") menunjukkan jumlahnya. Meja dan peti yang sangat penuh juga menampilkan angka jumlah.
- Upgrade produksi (Perluas Sawah, Pupuk, Tambah Ayam/Sapi, Pakan Ayam/Sapi, meja) tidak punya batas level. Harga naik tiap level, produksi ×2 di level 10, 25, 50, 100, lalu tiap 100 level. Produksi per detik tampil di bawah uang dan di atas tiap bangunan; angka besar ditulis 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / aa, ab, ...

- Farm mulai kecil (sawah dan meja padi). **Perluas Farm** (petak di depan Balai Desa, 8 level) memundurkan pagar ke timur dan selatan: Lv2 membuka lahan kandang ayam, Lv3 lahan peternakan sapi, Lv4–8 lahan lebih luas. Upgrade Kandang yang lebih besar butuh level farm tertentu.

- Kontrol: geser layar (HP) atau WASD / tombol panah (komputer).
- Progres tersimpan otomatis di browser.
- Jalankan: buka `index.html` lewat server lokal, misalnya `python3 -m http.server`, lalu buka `http://localhost:8000`.

Dibuat dengan [three.js](https://threejs.org) (lisensi MIT, ada di `lib/`).

## Model 3D (Blender)

Semua model dibuat di Blender lewat script `blender/build_assets.py`:

- `blender/panen_jaya_assets.blend`: file Blender yang bisa dibuka dan diedit.
- `assets/models/assets.glb`: hasil ekspor yang dipakai game.

Membuat ulang model setelah script diubah:

```
blender -b -P blender/build_assets.py -- .
```

Karakter manusia bergaya kartun (kepala besar, badan gempal, mata besar, pipi merah, senyum): satu mesh badan menyambung (Skin + Subdivision) dengan bobot tulang halus, memakai armature `PersonRig` (11 tulang: Hips, Spine, Head, UpperArm/LowerArm/UpperLeg/LowerLeg .L/.R) dengan animasi `Idle`, `Walk`, `CarryIdle`, `CarryWalk`.

Kandang punya 5 model per hewan: `coop_1`..`coop_5` (kandang kecil, kandang besar, lumbung ayam, lumbung dengan silo, peternakan modern) dan `barn_1`..`barn_5` (gubuk sapi sampai peternakan susu modern), plus `conveyor` (ban berjalan, panjang 1, direntangkan oleh game). Titik asal tiap kandang ada di pintunya (depan tengah), bangunan memanjang ke belakang.

Meja jual punya 8 model, `stall_1` sampai `stall_8` (`stall_5`..`stall_8` memakai meja lebar 2,5 m); tiap model punya empty `SignAnchor` (skalanya = ukuran papan nama). Game mewarnai ulang material `StallPaint` dan `Awning` per barang.

Nama objek, tulang, dan animasi seperti `Cap`, `Fringe`, `Apron`, `LongHair`, `Stalks`, `Grains`, `SignAnchor`, `Walk` dipakai oleh game. Jangan diganti namanya.
Warna baju, celana, kulit, rambut, dan topi diatur ulang oleh game lewat nama material (`Shirt`, `Pants`, `Skin`, `Hair`, `Cap`).
