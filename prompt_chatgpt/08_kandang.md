# Tugas 08: kandang ayam (5 tingkat), kandang sapi (5 tingkat), dan ban berjalan

Setiap kandang berdiri di dalam halaman berpagar. Hewan tinggal di dalamnya dan beberapa berkeliaran di halaman. Hasilnya
(telur, susu) keluar dari **pintu hasil**, berjalan di ban berjalan, lalu ditata di wadah (tugas 05). Pemain mengambilnya di
wadah dan membawanya ke meja pasar yang sangat dekat. "Upgrade Kandang" mengganti model dengan tingkat berikutnya. Saat jumlah
hewan bertambah, game juga membesarkan bangunan dari skala 0,82 ke 1 di sekitar titik asalnya.

**Letak di denah** (lampirkan `12_usulan_kolom_produk.png`): kamera selalu melihat dari depan (+Z), dari atas.
- **Kandang ayam** berdiri tepat di depan (+Z) meja telur, jadi meja telur ada di **belakang** kandang. Pintu hasil ada di
  **tengah belakang** (−Z): ban berjalan keluar ke belakang menuju wadah di dekat meja telur.
- **Kandang sapi** berdiri di kanan (+X) meja susu. Pintu hasil ada di **sisi kiri** (−X): ban berjalan keluar ke kiri
  menuju wadah di dekat meja susu.
- Fasad depan (+Z) tetap sisi terindah, karena itu yang dilihat kamera.

**Kerjakan bertahap dan tunggu saya bilang "lanjut" setelah tiap tahap:** (1) `coop_1`–`coop_5`, (2) `barn_1`–`barn_5`,
(3) ban berjalan.

## A. Aturan semua bangunan
- **Pintu hasil:** bukaan gelap, alasnya di tanah, lebar minimal 0,7 dan tinggi minimal 0,8 (Lv1 boleh berupa lubang atau
  ram kecil, minimal 0,6 × 0,5). Ban berjalan (lebar 0,6, permukaan di y 0,37) masuk ke bukaan ini. Beri pintu itu kanopi
  atau bingkai berwarna supaya letaknya terbaca dari kamera.
- **Kandang ayam (`coop_*`):** titik asal di tanah, di tengah **belakang**, tepat di luar pintu hasil. Badan bangunan ke
  **depan** (+Z). Dinding belakang kira-kira di z +0,09. Tidak ada bagian yang lewat z −0,15, karena ban berjalan keluar ke
  arah −Z. Empty `ProductExit` di x 0, y 0,38, z +0,05.
  - **Bagian belakang harus rendah**, karena ban berjalan dan wadah di belakang kandang harus tetap terlihat dari kamera:
    dalam 1,2 dari dinding belakang tingginya maks 2,0 (misalnya atap miring yang turun ke belakang). Silo dan bagian
    tinggi diletakkan di depan atau samping, tidak di belakang.
- **Kandang sapi (`barn_*`):** titik asal di tanah, di tengah **sisi kiri**, tepat di luar pintu hasil. Badan bangunan ke
  **kanan** (+X). Dinding kiri kira-kira di x +0,09. Tidak ada bagian yang lewat x −0,15, karena ban berjalan keluar ke arah
  −X. Empty `ProductExit` di x +0,05, y 0,38, z 0. Kedalaman bangunan berpusat di z 0.
- **Batas tapak** (badan + silo + hiasan). Kandang ayam: lebar dari x −L/2 sampai +L/2, kedalaman dari dinding belakang ke
  depan. Kandang sapi: lebar dari dinding kiri ke kanan, kedalaman dari z −D/2 sampai +D/2:

| Aset | Nama di game | Ukuran kira-kira (L × T × D) | Lebar maks (X) | Kedalaman maks (Z) |
| --- | --- | --- | --- | --- |
| `coop_1` | Kandang Kecil | 2,3 × 1,8 × 1,55 | 4,0 | 1,9 (z 0 sampai +1,9) |
| `coop_2` | Kandang Besar | 3,0 × 2,1 × 2,1 | 4,9 | 2,25 |
| `coop_3` | Lumbung Ayam | 3,5 × 3,8 × 2,55 | 5,9 | 2,7 |
| `coop_4` | Peternakan Ayam + Silo | 5,2 × 4,1 × 3,1 | 6,8 | 3,2 |
| `coop_5` | Peternakan Ayam Modern | 6,7 × 4,0 × 3,55 | 7,7 | 3,65 |
| `barn_1` | Gubuk Sapi | 2,35 × 1,6 × 1,6 | 4,7 (x 0 sampai +4,7) | 1,8 (z ±0,9) |
| `barn_2` | Kandang Kayu | 3,1 × 2,1 × 2,2 | 5,4 | 2,2 |
| `barn_3` | Lumbung Sapi | 3,5 × 2,75 × 2,3 | 6,3 | 2,5 |
| `barn_4` | Lumbung Sapi + Silo | 4,6 × 3,55 × 2,7 | 7,0 | 2,9 |
| `barn_5` | Peternakan Susu Modern | 6,2 × 3,75 × 3,0 | 7,7 | 3,1 |

  Ukuran kira-kira adalah ukuran model sekarang (yang sudah pas di game). Lebih kecil dari batas maks itu baik, karena
  halaman juga butuh ruang untuk hewan. Tinggi maks 4,2.
- Lantai halaman dibuat game (ayam: jerami #E8CF7A, sapi: rumput #9AD46E). Pagar dari tugas 09. Jangan buat lantai atau
  pagar di model.
- **Segitiga:** Lv1–2 maks 1.200, Lv3 maks 1.800, Lv4–5 maks 2.500. Satu material per bangunan.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
**Kandang ayam:**
1. Kandang Kecil: rumah ayam kayu panggung, ram naik, kotak sarang di samping.
2. Kandang Besar: kandang kayu di atas alas batu, sisi panjang menghadap depan, jendela, kotak sarang.
3. Lumbung Ayam: lumbung beratap gambrel merah, pintu geser terbuka, jendela loteng berisi jerami, kubah kecil dengan
   penunjuk angin berbentuk ayam.
4. Peternakan Ayam + Silo: lumbung lebih besar dengan silo di belakang kanan.
5. Peternakan Ayam Modern: gudang logam, panel surya di atap, pintu gulung, kipas ventilasi, dua silo.

**Kandang sapi:**
1. Gubuk Sapi: los terbuka beratap miring, tumpukan jerami, palung air, tempat perah.
2. Kandang Kayu: istal kayu beratap hijau, pintu bersilang.
3. Lumbung Sapi: lumbung beratap gambrel hijau, pintu geser terbuka.
4. Lumbung Sapi + Silo: lumbung lebih besar dengan silo di samping.
5. Peternakan Susu Modern: gudang logam bermotif belang sapi, tangki susu, silo.

Kandang ayam dan kandang sapi harus terbedakan dari jauh: kandang ayam beraksen merah/kuning hangat, kandang sapi beraksen
hijau/putih dengan motif belang. Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada sebelumnya.

## C. Ban berjalan
- `conveyor`: badan ban berjalan, panjang **tepat** 1,0 dari z 0 sampai z +1,0, lebar 0,6, permukaan ban di y 0,37. Titik
  asal di x 0, y 0, z 0. Game memutarnya sesuai arah pintu hasil. Game meregangkannya di sumbu Z sesuai jarak pintu ke wadah, jadi penampangnya harus sama di
  sepanjang Z (tanpa kaki atau detail yang rusak saat diregangkan).
- `conveyor_leg`: sepasang kaki penyangga terpisah. Game mengulangnya kira-kira tiap 0,8.
- `conveyor_slat`: satu bilah ban (0,42 × 0,014 × 0,04). Game menggerakkan beberapa bilah di permukaan ban.
- Total maks 150 segitiga. Satu material.

## Uji
Untuk tiap tahap: kelima bangunan berjajar dari kamera game dan dari depan, dengan ban berjalan dummy (lebar 0,6,
permukaan y 0,37) keluar dari pintu hasil sepanjang 1,8 (kandang ayam ke −Z, kandang sapi ke −X), wadah dummy di ujungnya,
dan Nara berdiri di samping wadah. Dari kamera game, ban berjalan, wadah, dan Nara harus terlihat jelas, tidak tertutup
bangunan.

## Serahkan
Per tahap: `.glb` (node akar dengan nama persis seperti di atas), `.blend` sumber, gambar uji, dan catatan teknis (ukuran
tiap bangunan, z paling belakang, segitiga, posisi `ProductExit`).
