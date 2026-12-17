# Panen Jaya

Game idle arcade 3D di browser: panen padi, jual di meja, kumpulkan uang, lalu buka kandang, peternakan, dan rekrut pegawai.

- Tiap barang punya meja jual sendiri: meja padi, meja telur (setelah kandang ayam dibuka), dan meja susu (setelah peternakan sapi dibuka). Tiap meja punya petak JUAL, tumpukan uang, dan antrean pembeli sendiri.
- Kandang ayam dan peternakan sapi punya upgrade sendiri: Tambah Ayam / Tambah Sapi (hewan bertambah, peti lebih muat) dan Pakan Ayam / Pakan Sapi (telur dan susu keluar lebih cepat).
- Meja bisa di-upgrade lewat petak di depannya: sampai Lv4 muat lebih banyak, antrean lebih panjang, pembeli datang lebih sering, dan bentuk meja berubah (lapak payung, tenda garis, kios dengan papan nama, toko beratap); harga terus naik tanpa batas.
- Upgrade produksi (Perluas Sawah, Pupuk, Tambah Ayam/Sapi, Pakan Ayam/Sapi, meja) tidak punya batas level. Harga naik tiap level, produksi ×2 di level 10, 25, 50, 100, lalu tiap 100 level. Produksi per detik tampil di bawah uang dan di atas tiap bangunan; angka besar ditulis 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / aa, ab, ...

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

Meja jual punya 4 model, `stall_1` sampai `stall_4`; tiap model punya empty `SignAnchor` (skalanya = ukuran papan nama). Game mewarnai ulang material `StallPaint` dan `Awning` per barang.

Nama objek, tulang, dan animasi seperti `Cap`, `Fringe`, `Apron`, `LongHair`, `Stalks`, `Grains`, `SignAnchor`, `Walk` dipakai oleh game. Jangan diganti namanya.
Warna baju, celana, kulit, rambut, dan topi diatur ulang oleh game lewat nama material (`Shirt`, `Pants`, `Skin`, `Hair`, `Cap`).
