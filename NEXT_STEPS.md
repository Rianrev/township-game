# Catatan untuk sesi berikutnya

## Status sekarang
- Game: `index.html`, `style.css`, `js/main.js` (three.js 0.187, lokal di `lib/`).
- Model: `blender/build_assets.py` → `blender/panen_jaya_assets.blend` + `assets/models/assets.glb`.
  Jalankan: `blender -b -P blender/build_assets.py -- .` (atau pip `bpy`, impor `bpy` sebelum `bmesh`).
- Karakter: mesh badan menyambung (Skin + Subdivision), armature `PersonRig` (11 tulang),
  animasi `Idle`, `Walk`, `CarryIdle`, `CarryWalk`. Game mewarnai ulang lewat nama material
  (`Shirt`, `Pants`, `Skin`, `Hair`, `Cap`, `Apron`) dan menampilkan/menyembunyikan `Cap`, `Apron`, `LongHair`.
- Versi online (artifact claude.ai) memakai three.js dari jsDelivr dan model sebagai
  `assets/models/assets.json` (GLB base64), karena `.glb` tidak bisa dilayani di sana.

## Permintaan pemilik yang belum dikerjakan
1. Karakter bergaya kartun seperti iklan Township (orisinal, bukan salinan): kepala lebih besar,
   badan agak gempal, wajah ramah, baju berwarna. Skeleton dan animasi tetap dipakai.
2. Pisahkan tempat jual: meja padi dan meja telur (dan susu setelah peternakan sapi dibuka),
   masing-masing dengan petak JUAL sendiri; pembeli antre per meja.
3. Tempat jual bisa di-upgrade: kapasitas lebih besar, lebih banyak pembeli, harga lebih tinggi,
   tampilan meja berubah per level.
