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
- Upgrade meja: `up_rice`, `up_egg`, `up_milk` di `DEFS` (tanpa batas). Lv1–4 punya model sendiri
  (`stall_1`..`stall_4`) dan isi `STALL_LEVELS` (kapasitas, antrean, kecepatan pembeli); di atas Lv4 hanya
  harga yang naik (`stallMult`). Papan nama menampilkan bintang sampai Lv4, lalu "★ Lv N ★".
- Upgrade kandang/peternakan: `more_hen`, `hen_feed`, `more_cow`, `cow_feed` di `DEFS` (tanpa batas).
  `syncAnimals()` menambah hewan sampai jumlah yang ditampilkan (`PRODUCERS.egg().shown`, maks 10 ayam /
  5 sapi). Hewan di kandang yang sama saling menjaga jarak (`updateAnimals`).
  Petak upgrade ayam di selatan kandang, petak upgrade sapi di utara peternakan.

## Ekonomi incremental (Tahap 1, selesai)
- Bagian "Incremental economy" di awal `js/main.js`:
  - `fmt(n)`: 999 / 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / aa, ab, ... Dipakai di HUD, petak, popup, label produksi.
  - Upgrade dengan `inf: true` tanpa batas: harga = `base × growth^level` (`first` = harga pembelian pertama).
    Upgrade jumlah (Perluas Sawah, Tambah Ayam/Sapi) ×1,15; pengali (Pupuk, Pakan, Meja) ×1,9 / ×2.
    `prod` = produk yang dinaikkan; `off: 1` = sudah ada di level 0 (sawah, meja), jadi levelnya tampil +1.
    `next` = posisi petak setelah pembelian pertama (Perluas Sawah pindah ke selatan sawah).
  - `PRODUCERS.rice/egg/milk()` menghitung `rate` (barang/detik sebenarnya) dan `phys` (yang tampil di layar,
    dibatasi: 24 petak sawah, 10 ayam, 5 sapi, kecepatan maks ×2,5 / ×2). Sisanya dibawa oleh nilai barang:
    `itemValue = nilai dasar × pengali × rate / phys`. Jadi uang per detik tetap benar walau hewan/petak dibatasi.
  - `productionOf(type)` = uang/detik kalau semua terjual (termasuk harga meja); total tampil di HUD di bawah uang
    (`#rate`), per bangunan sebagai label "🥚 +X/detik" (`rateLabels`).
  - Milestone ×2 di level 10, 25, 50, 100, lalu tiap 100 level (`MILESTONES`, `milestoneCount`). Petak menampilkan
    "Lv N · ×2 di Lv M"; saat milestone tercapai muncul toast + confetti di bangunannya.
  - Petak tanpa batas tetap di tempatnya setelah dibeli (`completeUnlock` menggambar ulang level dan harga), jeda
    0,4 detik sebelum lanjut membayar level berikutnya. Panah pemandu hanya menunjuk petak yang baru (level 0).
- Keseimbangan dicek dengan simulasi beli-paling-untung: penghasilan naik cepat di menit awal, melambat di
  20–45 menit (tunggu 1–2 menit per upgrade), cocok untuk prestise di Tahap 3. Uang disimpan sebagai float.
- Save lama tetap jalan (level lama dipakai apa adanya; angka efeknya sedikit berubah).
- Save: `state.tables` dan `state.piles` per barang. Save lama (`table`, `pile`) dipindahkan otomatis.
- Versi online (artifact claude.ai) memakai three.js dari jsDelivr dan model sebagai
  `assets/models/assets.json` (GLB base64), karena `.glb` tidak bisa dilayani di sana.
  Versi online belum memuat Tahap 1 (masih meja per barang + tata letak diperbesar). Untuk memperbaruinya lagi:
  salin `index.html` (ganti importmap ke jsDelivr three@0.187.0), `style.css`, `js/main.js`, dan buat
  `assets/models/assets.json` = `{"glb": "<base64 dari assets.glb>"}`.

## Tata letak (diperbesar)
- Konstanta di awal `js/main.js`: `FENCE` (pagar x -15,5..15,5, z -11..8,5), `GATE` (celah pagar atas
  untuk pembeli), `ROAD_Z`, `COOP`, `PASTURE`, `FIELD_COLS`. Kandang, peternakan, petak ambil telur/susu,
  jalur pegawai, dan jalur pembeli dihitung dari konstanta ini.
- Meja di z = 0, x = -2,4 / 1,2 / 4,8 (jarak 3,6). Sawah di barat (x -10,5..-7,5), petak upgrade di
  barat laut, balai desa di pojok kiri atas, kandang dan peternakan di timur.
- `LAYOUT_VERSION`: save dari tata letak lama memindahkan posisi pemain ke titik awal.

## Permintaan pemilik yang belum dikerjakan: jadikan game hybrid incremental
Pemilik memilih arah **hybrid**: tetap 3D dengan karakter yang berjalan, panen, dan mengangkut, ditambah
sistem incremental. Awalnya terasa arcade, lama-lama otomatis. Kerjakan bertahap:

### Tahap 1: angka dan upgrade tanpa batas (SELESAI, lihat "Ekonomi incremental" di atas)
- Format angka besar: 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / lalu aa, ab, ... (dipakai di HUD, petak, dan popup).
- Upgrade produksi (Tambah Ayam/Sapi, Pakan, Pupuk, Perluas Sawah, meja) tanpa batas level:
  harga = dasar × 1,15^level (atur per upgrade). Petak tetap di tempatnya dan menampilkan level serta harga berikutnya.
- Tiap bangunan punya angka produksi "+X/detik"; total produksi per detik tampil di HUD di bawah uang.
- Milestone ×2 produksi di level 10, 25, 50, 100, 200, ...

### Tahap 2: hewan sebagai bangunan bertingkat (permintaan khusus pemilik)
- Jangan menampilkan ratusan hewan. **Kandang menjadi bangunan yang besarnya ditentukan oleh jumlah hewan**
  (permintaan pemilik): makin banyak hewan, makin besar bangunannya.
  - Pertumbuhan halus: tiap tambah hewan, bangunan sedikit membesar (skala mengikuti log jumlah hewan, supaya
    tetap muat di lahannya) dengan animasi "membengkak" kecil yang memuaskan.
  - **Dua upgrade terpisah per hewan (keputusan pemilik):**
    - **Upgrade Kandang** (baru, misalnya `coop_lv` / `barn_lv`): 5 level dengan level maksimal = kandang terbesar.
      Tiap level mengganti model dan menaikkan daya tampung hewan, misalnya 10 → 25 → 50 → 100 → 250 hewan.
      Model: kandang kecil → kandang besar → lumbung ayam → peternakan dengan silo → peternakan modern
      (`coop_1..5`, `barn_1..5`, dibuat di Blender). Naik level dirayakan (confetti, toast, bangunan berdenyut).
    - **Tambah Ayam / Tambah Sapi** (sudah ada): menambah hewan sampai daya tampung kandang. Kalau penuh, petaknya
      menampilkan "Kandang penuh, upgrade kandang dulu". Di kandang terbesar, Tambah Ayam berhenti di 250 hewan;
      produksi tetap bisa naik lewat Pakan, meja, dan milestone ×2 (tanpa batas).
  - Di dalam satu level kandang, bangunan tetap sedikit membesar tiap tambah hewan (lihat atas).
  - Sediakan lahan cukup untuk ukuran maksimal; pagar, petak ambil, dan jalur pegawai mengikuti ukuran bangunan.
- Hanya **beberapa hewan berkeliaran di luar** (maksimal sekitar 6 ayam / 3 sapi) sebagai hiasan hidup.
- Papan angka di atas bangunan: "🐔 ×128". Produk keluar dari pintu bangunan (ban berjalan/seluncuran) ke peti.
- Pola yang sama untuk sapi dan hewan ternak baru nanti (kambing, ikan, dan lain-lain).

### Tahap 3: penghasilan offline dan prestise
- Penghasilan offline saat game dibuka lagi (batas awal 2 jam, bisa di-upgrade), tampil di panel "Selama kamu pergi...".
- Prestise "Panen Raya": reset desa untuk mendapat **Bibit Emas** (+10% semua produksi per bibit) dan pohon skill.
  Target: prestise pertama sekitar 30–60 menit main.

### Tahap 4: visual yang memuaskan ("juice"), permintaan pemilik
Main harus terasa memuaskan. Terapkan di semua tahap, bukan di akhir saja:
- Popup angka yang ukuran dan warnanya ikut besar nilainya; uang di HUD bergulir naik; air mancur koin saat ambil uang.
- Squash & stretch saat barang diambil/ditaruh, barang memantul masuk ke tumpukan, tumpukan bergoyang.
- Partikel: debu saat berjalan, kilau di padi matang dan bangunan yang siap di-upgrade, confetti dan getar layar kecil
  saat milestone atau naik tier.
- Perayaan milestone: bangunan "berdenyut", kilatan cahaya, spanduk "×2!".
- Suara: nada naik saat mengisi petak bayar, nada combo naik saat menjual beruntun, bunyi koin renyah.
- Getar HP (`navigator.vibrate`, bungkus try/catch; di artifact claude.ai kemungkinan diblokir).
- Bar progres siklus produksi di atas bangunan; petak yang terjangkau bersinar.
- Kamera pelan-pelan menjauh saat kebun makin besar.

### Tahap 5: konten
- Rantai olahan (penggilingan padi → beras, pabrik keju, toko kue) sebagai lapisan produksi dengan angka lebih besar.
- Truk pesanan, event, hadiah harian, misi.

## Ide berikutnya (belum diminta)
- Kasir menghadap pembeli dari samping meja; sekarang berdiri di depan meja agak menyamping.
- Tumpukan barang di punggung tertutup badan saat pemain menghadap kamera.
