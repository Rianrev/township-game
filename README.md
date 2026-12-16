# Panen Jaya

Game idle arcade 3D di browser: panen padi, jual di meja, kumpulkan uang, lalu buka kandang, peternakan, dan rekrut pegawai.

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

Karakter manusia bergaya semi-realistis: satu mesh badan menyambung (Skin + Subdivision) dengan bobot tulang halus, memakai armature `PersonRig` (11 tulang: Hips, Spine, Head, UpperArm/LowerArm/UpperLeg/LowerLeg .L/.R) dengan animasi `Idle`, `Walk`, `CarryIdle`, `CarryWalk`.

Nama objek, tulang, dan animasi seperti `Cap`, `Apron`, `LongHair`, `Stalks`, `Grains`, `Walk` dipakai oleh game. Jangan diganti namanya.
Warna baju, celana, kulit, rambut, dan topi diatur ulang oleh game lewat nama material (`Shirt`, `Pants`, `Skin`, `Hair`, `Cap`).
