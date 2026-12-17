# Catatan untuk sesi berikutnya

## Status sekarang
- Game: `index.html`, `style.css`, `js/main.js` (three.js 0.187, lokal di `lib/`).
- Model: `blender/build_assets.py` → `blender/panen_jaya_assets.blend` + `assets/models/assets.glb`.
  Jalankan: `blender -b -P blender/build_assets.py -- .` atau `pip install bpy` lalu
  `python3 blender/build_assets.py .` (impor `bpy` sebelum `bmesh`).
- Karakter kartun: kepala bulat besar (`PersonHead`, wajah ada di sini), badan gempal satu mesh
  (Skin + Subdivision), tangan/sepatu/kerah di `PersonBits`. Armature `PersonRig` (11 tulang),
  animasi `Idle`, `Walk`, `CarryIdle`, `CarryWalk`. Game mewarnai ulang lewat nama material
  (`Shirt`, `Pants`, `Skin`, `Hair`, `Cap`, `Apron`) dan menampilkan/menyembunyikan `Cap`, `Fringe`
  (poni, disembunyikan saat pakai topi), `Apron`, `LongHair`.
- Meja jual: kelas `Stall` di `js/main.js`, satu per barang (`STALL_TYPES`: padi, telur, susu),
  masing-masing dengan petak JUAL, tumpukan uang, antrean, dan kasir sendiri. Meja telur dibuat saat
  kandang ayam dibuka, meja susu saat peternakan sapi dibuka. Petak JUAL hanya menerima barangnya
  sendiri (diambil dari mana pun di tumpukan pemain).
- Upgrade meja: `up_rice`, `up_egg`, `up_milk` di `DEFS`; efek per level di `STALL_LEVELS`
  (kapasitas, panjang antrean, kecepatan pembeli datang, pengali harga). Model `stall_1`..`stall_4`.
- Save: `state.tables` dan `state.piles` per barang. Save lama (`table`, `pile`) dipindahkan otomatis.
- Versi online (artifact claude.ai) memakai three.js dari jsDelivr dan model sebagai
  `assets/models/assets.json` (GLB base64), karena `.glb` tidak bisa dilayani di sana.
  Versi online belum diperbarui dengan perubahan ini.

## Permintaan pemilik yang belum dikerjakan
1. Perbesar area gameplay: sekarang terasa sempit sekali. Pagar batas (`BOUNDS`, `fenceLine` di
   `buildWorld`) ada di x -11..11, z -8..7.6; meja, kandang, peternakan, sawah, dan petak upgrade
   saling berdempetan (jarak antar meja hanya 0,45). Beri ruang lebih lega, lalu sesuaikan posisi
   di `DEFS`, `STALL_TYPES`, `WORKER_JOBS`, jalur pembeli di `Customer`, dan patch tanah.

## Ide berikutnya (belum diminta)
- Kasir menghadap pembeli dari samping meja; sekarang berdiri di depan meja agak menyamping.
- Tumpukan barang di punggung tertutup badan saat pemain menghadap kamera.
