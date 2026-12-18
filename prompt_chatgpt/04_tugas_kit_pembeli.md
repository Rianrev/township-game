# Tugas 04: kit pembeli modular (diacak oleh game)

Pasar di game bisa berisi lebih dari 20 pembeli sekaligus, jadi pembeli harus dirakit acak dari potongan: badan, wajah,
rambut, baju, celana, sepatu, topi/aksesori, warna kulit, dan warna pakaian. Buat kit ini dalam gaya Pasar Pagi, dengan
klip dan keranjang pembeli seperti di prompt dasar (Idle, Walk, Run, BasketIdle, BasketWalk, BasketRun, Pay; ItemSocket,
BasketTop, CoinSocket).

## Struktur
- **Dua badan dasar** (laki-laki dan perempuan dewasa, tinggi ±1,85 m skala paket) dengan SATU rig yang sama persis
  (nama tulang, posisi sendi, dan animasi sama), supaya semua potongan cocok di kedua badan. Kalau bentuk badan berbeda
  terlalu jauh untuk satu rig, buat potongan per badan dan beri akhiran `_M` / `_F`.
- **Badan dibagi menjadi bagian kulit** yang bisa disembunyikan saat tertutup pakaian: `Body_Torso`, `Body_UpperArms`,
  `Body_LowerArms`, `Body_Hands`, `Body_UpperLegs`, `Body_LowerLegs`, `Body_Feet`, `Body_Neck`.
- **Potongan** (masing-masing mesh terpisah, sudah di-skin ke rig yang sama, nama berawalan kategorinya):
  - `Head_` wajah: 4–6 variasi (bentuk mata, alis, hidung, senyum, kumis/jenggot tipis, kacamata sebagai potongan sendiri).
  - `Hair_`: 8–10 gaya (cepak, ikal, sanggul, kuncir, bob, panjang, botak, kerudung sebagai pengganti rambut).
  - `Top_`: 6–8 (kaus, kemeja, jaket, sweter berkerudung, kardigan, kebaya sederhana).
  - `Bottom_`: 4–6 (celana panjang, celana pendek, rok, sarung, celana kerja).
  - `Shoes_`: 3–4 (sepatu kets, sandal, sepatu bot, sepatu kerja).
  - `Hat_` / `Acc_`: 5–6 (topi bucket, baret, peci, topi jerami, headphone, ransel kecil).
- **Warna yang bisa diacak:** setiap potongan memakai dua material, `Fixed` (tekstur palet untuk detail yang warnanya
  tetap: mata, kancing, motif) dan satu material **slot** dengan tekstur palet versi abu-abu terang (warna asli dikali
  warna material di game). Nama material slot persis: `Skin`, `Hair`, `Top`, `Bottom`, `Shoes`, `Hat`. Game mengganti warna
  material slot saja, jadi bayangan lembut dan jahitan harus ada di tekstur abu-abunya.
- **manifest.json** di dalam ZIP: daftar setiap potongan dengan kategori, badan yang cocok (M, F, atau keduanya), bagian
  kulit yang disembunyikan (mis. `Top_Hoodie` menyembunyikan Body_Torso, Body_UpperArms, Body_LowerArms), potongan yang
  tidak boleh dipakai bersamaan (mis. `Hat_` dengan `Hair_Sanggul` atau kerudung), dan usulan palet warna per slot
  (8–12 warna kulit, rambut, dan pakaian yang serasi dengan gaya Pasar Pagi).

## Anggaran dan uji
- Satu pembeli lengkap (badan yang terlihat + semua potongan yang dipakai + keranjang) ≤ 8.500 segitiga.
- Tidak boleh ada kulit yang menembus pakaian saat semua klip diputar, termasuk BasketRun dan Pay.
- Rakit 12 pembeli acak dari kit ini dan render bersama keempat pembeli Pasar Pagi dari kamera game dan dari depan.
  Mereka harus terasa satu keluarga gaya, tapi tidak ada dua yang terlihat kembar.

Serahkan: satu `.glb` berisi badan dasar + semua potongan (atau satu `.glb` per kategori), `.blend` sumber,
`manifest.json`, gambar 12 pembeli acak, dan catatan teknis.
