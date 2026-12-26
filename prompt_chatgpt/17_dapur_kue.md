# Tugas 17: dapur kue (5 tingkat), kue, palet kue, ikon

**Semua lampiran ada di dalam satu ZIP yang saya kirim. Ekstrak dulu, lalu periksa isinya sebelum mulai.** Gambar acuan gaya:
`Acuan_gaya.png` (enam karakter dan lima pabrik keju) dan `Contoh_pabrik_keju_di_game.jpg` (tampilan di dalam game).

Produk olahan ketiga di Panen Jaya, dengan pola yang **sama persis dengan tugas 16 (pabrik keju)**. GLB tugas 16 terlampir
(`creamery_1`–`creamery_5`, `cheese`, `cheese_pallet`) sebagai acuan ukuran, gaya, dan aturan. `Panen_Jaya_05.glb` juga
terlampir karena berisi telur (`egg`). `Nara_Mobile.glb` terlampir sebagai acuan skala, `Panen_Jaya_08C.glb` berisi ban
berjalan yang dipakai game.

Alurnya begini. Pemain atau pegawai membawa telur (`egg`, tugas 05) dari kandang ayam, lalu menaruhnya di petak ADON di depan
dapur. Telur masuk ke **mangkuk adonan** dan mesin bekerja. **Kue** keluar dari **pintu hasil**, berjalan di ban berjalan, lalu
ditata di **palet kue**. Dari palet, kue dibawa ke meja pasar.

Telur **tetap dijual mentah** di Meja Telur. Kue dijual di meja baru, Meja Kue. Meja Kue memakai lagi model meja tugas 07, dan
game yang mengganti tulisan papannya. Jadi **jangan membuat meja jualan**.

"Upgrade Dapur" mengganti model dengan tingkat berikutnya. Saat kecepatan memanggang naik, game juga membesarkan bangunan dari
skala 0,82 ke 1 di sekitar titik asalnya, seperti pabrik keju.

Kamera selalu melihat dari depan (+Z), dari atas. Fasad depan (+Z) adalah sisi terindah, dan **atap paling banyak terlihat**.
Game boleh memutar bangunan 90°, jadi tetap buat sesuai aturan di bawah.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: `bakery_1`–`bakery_5`.
2. Tahap 2: kue, palet kue, dan ikon.

## A. Aturan semua bangunan (sama dengan `creamery_*`)
- **Titik asal** di tanah, di tengah **sisi kiri** (−X), tepat di luar pintu hasil.
  - Badan bangunan ke **kanan** (+X). Dinding kiri kira-kira di x +0,09.
  - Tidak ada bagian yang lewat x −0,15, karena ban berjalan keluar ke arah −X.
  - Kedalaman bangunan berpusat di z 0.
- **Pintu hasil** di sisi kiri.
  - Bukaan gelap, alasnya di tanah. Pada skala 0,82 bukaannya masih minimal 0,72 lebar × 0,83 tinggi (seperti `creamery_1`).
  - Ban berjalan (lebar 0,6, permukaan di y 0,37) masuk ke bukaan ini.
  - Beri kanopi atau bingkai berwarna supaya terbaca dari kamera.
  - Empty `ProductExit` tepat di x +0,05, y 0,38, z 0.
- **Mangkuk adonan** (tempat telur masuk) di **fasad depan** (+Z), di bagian kanan.
  - Tingginya maks 1,6 supaya terlihat dari kamera.
  - Bentuknya mangkuk besar terbuka berisi adonan kuning muda. Boleh ada karung tepung dan rak telur di sampingnya.
  - Game menaruh petak ADON tepat di depannya (+Z) dan menerbangkan telur dari petak ke mangkuk.
  - Empty `InputPoint` di mulut mangkuk.
- **Bagian yang berputar** (pengocok adonan, roda engkol, kipas) dibuat sebagai node terpisah.
  - Nama node `Spin` (boleh `Spin_1`, `Spin_2`, ...).
  - Titik asalnya tepat di poros. Poros putarnya sumbu X, Y, atau Z lokal node itu.
  - Dalam satu bangunan, semua `Spin` memakai sumbu yang sama. Tulis sumbunya di catatan.
  - Game memutarnya selama mesin bekerja. Jangan beri animasi di GLB, dan jangan buat asap.
- **Batas tapak** mencakup badan, oven, cerobong, dan hiasan. Lebar diukur dari dinding kiri ke kanan, kedalaman dari z −D/2
  sampai +D/2.

| Aset | Nama di game | Ukuran kira-kira (L × T × D) | Lebar maks (X) | Kedalaman maks (Z) |
| --- | --- | --- | --- | --- |
| `bakery_1` | Tungku Kue | 2,4 × 1,9 × 1,8 | 3,2 (x 0 sampai +3,2) | 2,2 (z ±1,1) |
| `bakery_2` | Rumah Kue | 3,0 × 2,4 × 2,2 | 3,8 | 2,6 |
| `bakery_3` | Dapur Kue | 3,6 × 3,0 × 2,6 | 4,4 | 3,0 |
| `bakery_4` | Toko Roti | 4,2 × 3,6 × 2,8 | 5,0 | 3,2 |
| `bakery_5` | Pabrik Kue | 5,0 × 4,0 × 3,0 | 5,6 | 3,4 |

- Tinggi maks 4,5. Bagian yang tinggi (cerobong, silo tepung) diletakkan di **kanan atau belakang**, jangan di sisi kiri dekat
  pintu hasil. Dengan begitu ban berjalan, palet, dan pemain di sana tetap terlihat dari kamera.
- Jangan buat lantai halaman, pagar, atau ban berjalan di model. Semua itu sudah dibuat game atau tugas lain.
- **Segitiga** (termasuk node `Spin`): Lv1–2 maks 1.200, Lv3 maks 1.800, Lv4–5 maks 2.500.
- Satu material per bangunan, dengan tekstur palet seperti aset lain. Tanpa bagian transparan: kaca memakai warna padat.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
1. **Tungku Kue:** gubuk kayu kecil beratap rumbia. Dari depan terlihat tungku bata berkubah dengan mulut menyala oranye, meja
   adonan, dan mangkuk kecil dengan pengocok kayu (`Spin`, poros Y).
2. **Rumah Kue:** rumah kayu krem di atas alas batu, beratap merah muda. Ada cerobong bata di kanan belakang, roda engkol
   pengaduk di dinding (`Spin`), dan rak kue di jendela.
3. **Dapur Kue:** dapur luas berdinding krem dan cokelat. Ada dua oven bata di fasad, dua cerobong di belakang, dan mangkuk
   adonan besar dengan pengocok logam (`Spin`, poros Y).
4. **Toko Roti:** bangunan bata krem dengan kanopi bergaris merah muda dan putih, etalase berisi kue, silo tepung di kanan
   belakang, dan kipas ventilasi (`Spin`, poros Z, menghadap kamera).
5. **Pabrik Kue:** gudang modern beratap merah muda, dengan silo tepung dan pipa. Ada kipas ventilasi (`Spin`, poros Z) dan kue
   tar raksasa bertingkat dengan ceri sebagai hiasan di atap kanan. Di fasad depan ada papan kosong: bidang `SignArea`
   berukuran 1,85 × 0,418 tanpa tulisan, game yang menulisnya. Normal papan harus menghadap +Z (kamera).

**Warna:** **merah muda stroberi** (#F08FB0), krem mentega, dan cokelat hangat. Warnanya harus beda dari kandang ayam
(merah/kuning), kandang sapi (hijau/putih), penggilingan (hijau daun), dan pabrik keju (biru/krem). Kandang ayam bisa terlihat
di layar yang sama, jadi atapnya harus jelas merah muda, bukan merah.

Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada tingkat sebelumnya.

## C. Barang dan wadah (tahap 2)
Game menumpuk barang berdasarkan **tinggi** masing-masing. Karena itu tingginya harus tepat, dan alas serta bagian atasnya datar.

| Aset | Bentuk | Tinggi (tepat) | Tapak maks (X × Z) | Segitiga maks |
| --- | --- | --- | --- | --- |
| `cake` | kue bolu bundar kecil: badan cokelat muda, satu lapis krim di tengah, krim merah muda di atas yang menetes di sisi, 4–6 titik krim putih atau stroberi pipih di tepi | 0,22 | 0,34 × 0,34 | 220 |

- Titik asal di tengah alas, dan alas datar di y 0.
- Hiasan sudah termasuk dalam tinggi 0,22. **Jangan ada ceri atau lilin yang menonjol**, karena kue lain ditumpuk di atasnya.
- Dari atas, kue harus langsung terbedakan dari roda keju kuning (`cheese`), telur, botol susu, karung beras, dan ikat padi.

| Aset | Bentuk | Tapak (tepat, X × Z) | `StackBase` | Tataan barang per lapis | Segitiga maks |
| --- | --- | --- | --- | --- | --- |
| `cake_pallet` | palet kayu rendah dengan tepi kecil, memanjang ke X, beralas kain kotak-kotak merah muda dan putih | 1,95 × 0,9 | tengah, y 0,2 | 4 kue ke X (jarak 0,46) × 2 ke Z (jarak 0,40) | 300 |

- Ban berjalan datang dari belakang (−Z), tepat di tengah, dengan permukaan di y 0,37. Jadi bagian tengah tepi belakang palet
  (lebar 0,7) tidak boleh lebih tinggi dari 0,37.
- Tepi palet maks 0,1 di atas `StackBase`, karena kue bisa ditumpuk sampai 8 lapis.
- Game memutar palet sesuai letak dapur, jadi palet harus rapi dari semua sisi.
- Titik asal di tengah alas, dengan Empty `StackBase`.

## D. Ikon (tahap 2)
Aturannya sama dengan ikon tugas 10, 15, dan 16: PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa
tulisan, gaya Pasar Pagi.
- `cake`: kue bolu merah muda (di ikon boleh ada stroberi di atasnya).
- `bakery`: pabrik kue (untuk buka dan upgrade dapur).
- `bakery_speed`: mangkuk adonan dengan petir kecil (untuk kecepatan memanggang).

## Uji
- **Tahap 1:** kelima bangunan berjajar, dilihat dari kamera game dan dari depan. Tambahkan:
  - ban berjalan (lebar 0,6, permukaan y 0,37) yang keluar dari pintu hasil sepanjang 1,8 ke −X;
  - palet dummy 1,95 × 0,9 di ujung ban berjalan, berpusat di x −2,25 dan diputar −90°;
  - petak dummy 2,2 × 1,7 di depan mangkuk adonan;
  - Nara berdiri di samping palet.

  Dari kamera game, ban berjalan, palet, mangkuk, petak, dan Nara harus terlihat jelas dan tidak tertutup bangunan.
- **Tahap 2:** tumpukan 4 × 2 × 8 kue di palet, dan satu kue di samping roda keju, karung beras, botol susu, telur, dan ikat padi.

## Serahkan
Hasil akhirnya **SATU ZIP saja**, `Panen_Jaya_17.zip`, berisi semua file dari kedua tahap:
- `GLB/`: satu GLB per aset (`bakery_1`–`bakery_5`, `cake`, `cake_pallet`), dengan node akar bernama persis seperti di atas;
- `Ikon/`: `cake.png`, `bakery.png`, `bakery_speed.png`;
- satu `Ukuran.json` untuk semua aset dan ikon, dengan susunan yang sama seperti `Ukuran_16A.json` dan `Ukuran_16B.json`;
- `.blend` sumber, gambar uji, dan satu catatan teknis.

Setelah tahap 1, tunjukkan gambar ujinya di chat dan beri ZIP sementara sebagai cadangan. Setelah tahap 2, gabungkan semuanya
ke `Panen_Jaya_17.zip`. Jangan memecahnya menjadi beberapa ZIP.

Catatan teknis tahap 1: ukuran tiap bangunan, x paling kiri, jumlah segitiga, posisi `ProductExit` dan `InputPoint`, serta
daftar node `Spin` dengan sumbu putarnya. Catatan teknis tahap 2: tinggi kue dan posisi `StackBase` palet.
