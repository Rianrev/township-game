# Tugas 08: kandang ayam (5 tingkat), kandang sapi (5 tingkat), dan ban berjalan

Setiap kandang berdiri di dalam halaman berpagar. Hewan tinggal di dalamnya dan beberapa berkeliaran di halaman. Hasilnya
(telur, susu) keluar dari pintu di tengah depan, berjalan di ban berjalan ke arah depan (+Z), lalu ditata di wadah di tepi
depan halaman (tugas 05). "Upgrade Kandang" mengganti model dengan tingkat berikutnya. Saat jumlah hewan bertambah, game juga
membesarkan bangunan dari skala 0,82 ke 1 di sekitar titik asalnya.

**Kerjakan bertahap dan tunggu saya bilang "lanjut" setelah tiap tahap:** (1) `coop_1`–`coop_5`, (2) `barn_1`–`barn_5`,
(3) ban berjalan.

## A. Aturan semua bangunan
- **Titik asal** di tanah, di tengah depan, tepat di depan pintu. Badan bangunan ke belakang (−Z). Fasad depan kira-kira di
  z −0,09. Tidak ada bagian yang lewat z +0,15, karena ban berjalan keluar dari pintu ke arah +Z.
- **Pintu hasil:** bukaan gelap di tengah depan, alasnya di tanah, lebar minimal 0,7 dan tinggi minimal 0,8 (Lv1 boleh
  berupa lubang atau ram kecil, minimal 0,6 × 0,5). Ban berjalan (lebar 0,6, permukaan di y 0,37) masuk ke bukaan ini.
  Tambahkan Empty `ProductExit` di x 0, y 0,38, z −0,05.
- **Batas tapak** (badan + silo + hiasan; lebar dihitung dari x −L/2 sampai +L/2):

| Aset | Nama di game | Ukuran kira-kira (L × T × D) | Lebar maks | Paling belakang |
| --- | --- | --- | --- | --- |
| `coop_1` | Kandang Kecil | 2,3 × 1,8 × 1,55 | 4,0 | z −1,88 |
| `coop_2` | Kandang Besar | 3,0 × 2,1 × 2,1 | 4,9 | z −2,24 |
| `coop_3` | Lumbung Ayam | 3,5 × 3,8 × 2,55 | 5,9 | z −2,71 |
| `coop_4` | Peternakan Ayam + Silo | 5,2 × 4,1 × 3,1 | 6,8 | z −3,18 |
| `coop_5` | Peternakan Ayam Modern | 6,7 × 4,0 × 3,55 | 7,7 | z −3,65 |
| `barn_1` | Gubuk Sapi | 2,35 × 1,6 × 1,6 | 4,7 | z −1,76 |
| `barn_2` | Kandang Kayu | 3,1 × 2,1 × 2,2 | 5,4 | z −2,12 |
| `barn_3` | Lumbung Sapi | 3,5 × 2,75 × 2,3 | 6,3 | z −2,47 |
| `barn_4` | Lumbung Sapi + Silo | 4,6 × 3,55 × 2,7 | 7,0 | z −2,82 |
| `barn_5` | Peternakan Susu Modern | 6,2 × 3,75 × 3,0 | 7,7 | z −3,06 |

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
  asal di x 0, y 0, z 0. Game meregangkannya di sumbu Z sesuai jarak pintu ke wadah, jadi penampangnya harus sama di
  sepanjang Z (tanpa kaki atau detail yang rusak saat diregangkan).
- `conveyor_leg`: sepasang kaki penyangga terpisah. Game mengulangnya kira-kira tiap 0,8.
- `conveyor_slat`: satu bilah ban (0,42 × 0,014 × 0,04). Game menggerakkan beberapa bilah di permukaan ban.
- Total maks 150 segitiga. Satu material.

## Uji
Untuk tiap tahap: kelima bangunan berjajar dari kamera game dan dari depan, dengan Nara di depan pintu dan ban berjalan
dummy (lebar 0,6, permukaan y 0,37) keluar dari pintu sepanjang 1,8 ke arah +Z.

## Serahkan
Per tahap: `.glb` (node akar dengan nama persis seperti di atas), `.blend` sumber, gambar uji, dan catatan teknis (ukuran
tiap bangunan, z paling belakang, segitiga, posisi `ProductExit`).
