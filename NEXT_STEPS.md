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
- Upgrade kandang/peternakan: `more_hen`, `hen_feed`, `more_cow`, `cow_feed` di `DEFS`; efek per level di
  `HENS`, `TRAY_CAPS`, `COWS`, `CRATE_CAPS`, `FEED_MULTS`. `syncAnimals()` menambah hewan sampai jumlahnya
  sesuai level. Hewan di kandang yang sama saling menjaga jarak (`updateAnimals`).
  Petak upgrade ayam di selatan kandang, petak upgrade sapi di utara peternakan.
- Save: `state.tables` dan `state.piles` per barang. Save lama (`table`, `pile`) dipindahkan otomatis.
- Versi online (artifact claude.ai) memakai three.js dari jsDelivr dan model sebagai
  `assets/models/assets.json` (GLB base64), karena `.glb` tidak bisa dilayani di sana.
  Versi online sudah diperbarui (meja per barang + tata letak diperbesar). Untuk memperbaruinya lagi:
  salin `index.html` (ganti importmap ke jsDelivr three@0.187.0), `style.css`, `js/main.js`, dan buat
  `assets/models/assets.json` = `{"glb": "<base64 dari assets.glb>"}`.

## Tata letak (diperbesar)
- Konstanta di awal `js/main.js`: `FENCE` (pagar x -15,5..15,5, z -11..8,5), `GATE` (celah pagar atas
  untuk pembeli), `ROAD_Z`, `COOP`, `PASTURE`, `FIELD_COLS`. Kandang, peternakan, petak ambil telur/susu,
  jalur pegawai, dan jalur pembeli dihitung dari konstanta ini.
- Meja di z = 0, x = -2,4 / 1,2 / 4,8 (jarak 3,6). Sawah di barat (x -10,5..-7,5), petak upgrade di
  barat laut, balai desa di pojok kiri atas, kandang dan peternakan di timur.
- `LAYOUT_VERSION`: save dari tata letak lama memindahkan posisi pemain ke titik awal.

## Permintaan pemilik yang belum dikerjakan
- (tidak ada)

## Ide berikutnya (belum diminta)
- Kasir menghadap pembeli dari samping meja; sekarang berdiri di depan meja agak menyamping.
- Tumpukan barang di punggung tertutup badan saat pemain menghadap kamera.
