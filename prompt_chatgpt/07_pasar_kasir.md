# Tugas 07: meja pasar (8 tingkat), meja kasir, dan uang

Pasar di game bergaya swalayan. Tiga meja (padi, telur, susu) berjejer ke arah X dengan jarak 4,24 m (pusat ke pusat).
Pemain menaruh barang dari **depan** (+Z, di sana ada petak TARUH). Pembeli mengambil barang dari **belakang** (-Z), lalu
membayar di meja kasir. Meja bisa di-upgrade tanpa batas; tingkat 1–8 masing-masing punya model sendiri yang makin besar
dan meriah. Game mewarnai setiap meja sesuai produknya: padi merah #D84A3C, telur jingga #F0A030, susu biru #3F8FE0.

**Kerjakan bertahap dan tunggu saya bilang "lanjut" setelah tiap tahap:** (1) `stall_1`–`stall_4`, (2) `stall_5`–`stall_8`,
(3) meja kasir dan uang.

## A. Aturan semua meja (`stall_1` … `stall_8`)
- **Titik asal** di tanah, di tengah bawah meja. Sisi pemain = depan (+Z), menghadap kamera.
- **Permukaan meja** datar, tingginya **tepat** 1,06. Taruh `StackBase` di x 0, y 1,06, z 0: game menata barang dalam grid
  yang berpusat di titik ini.
- **Area kosong di permukaan meja** (tanpa hiasan atau peti): Lv1–4 minimal 2,2 (X) × 1,05 (Z), Lv5–8 minimal 2,85 × 1,05.
- **Ruang di atas area itu bebas sampai y 2,8**, karena barang bisa ditumpuk setinggi ±1,7. Dari kamera game (depan atas,
  ±53°) seluruh tumpukan harus terlihat: tidak boleh ada papan, tenda, atau atap yang menutupi bagian depan atas meja
  (tiang tipis boleh). Atap yang miring dibuat tinggi di depan dan rendah di belakang, bukan sebaliknya.
- **Badan meja** (bagian yang padat) kira-kira: Lv1–4 x ±1,24, z ±0,66; Lv5–6 x ±1,56, z −0,88 sampai +0,73; Lv7–8 boleh
  dengan tiang sampai x ±1,88.
- **Batas tapak:**
  - Depan: maks z +1,1 (di depan ada petak TARUH).
  - Belakang: di bagian tengah selebar 2,4, maks z −1,05 (pembeli berdiri di z −1,47, tiga berjajar).
  - Lebar total (tiang, atap, tenda): Lv1–6 maks 3,8, Lv7–8 maks 4,1. Hiasan rendah (di bawah 1 m, seperti pot atau peti)
    boleh sampai lebar 5,6 di Lv7–8.
- **Warna produk:** cat meja, tenda, dan bendera utama memakai material `StallPaint` (tekstur abu-abu, diwarnai game).
  Sisanya memakai `Fixed`. Pastikan bagus di ketiga warna: render ketiganya.
- **`SignArea`** = tempat game menulis nama meja: ikon + nama produk + bintang tingkat, misalnya "🌾 PADI ★★★☆☆☆☆☆".
  - Rasio lebar : tinggi ±3,5–4 : 1, menghadap depan (boleh condong ke belakang maks 20°), terbaca dari kamera game, dan
    tidak menutupi barang.
  - Lebar kira-kira naik bertahap dari 1,7 (Lv1) sampai 2,5 (Lv8).
  - Lv1–2 boleh di panel depan meja (di bawah permukaan meja). Mulai Lv3 di papan nama di atas.
- **Segitiga:** Lv1–2 maks 1.500, Lv3–4 maks 3.000, Lv5–8 maks 4.500.
- Jangan menaruh padi, telur, atau susu di model. Peti hiasan boleh berisi sayur atau buah lain.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
| Lv | Nama | Isi | Ukuran kira-kira (L × T × D) |
| --- | --- | --- | --- |
| 1 | Meja Kayu | meja kayu sederhana, payung pasar di samping, peti kayu di bawah | 3,5 × 2,7 × 2,2 |
| 2 | Meja Bercat | meja bercat, tenda belang di dua tiang belakang | 2,6 × 3,0 × 1,7 |
| 3 | Lapak Bertenda | meja lebih besar, empat tiang, tenda berjumbai, papan nama di atas, dua kotak bunga | 3,6 × 3,7 × 1,7 |
| 4 | Toko Kecil | atap genteng, lampu untai, bendera segitiga, list emas, pot tanaman | 3,8 × 3,9 × 2,2 |
| 5 | Kios Besar | meja lebar (Lv5–8), rak di belakang meja, empat tiang, tenda panjang, papan di atas, peti hasil bumi | 4,2 × 4,2 × 1,9 |
| 6 | Kios Beratap | atap genteng miring (tinggi di depan), list emas, lampu, bendera, peti | 4,35 × 4,7 × 2,3 |
| 7 | Los Pasar | aula terbuka beratap pelana di enam tiang, lampion, peti di samping | 4,6 × 5,0 × 2,3 |
| 8 | Los Pasar Besar | atap tumpang dua bergaya joglo di tiang beralas batu, list emas, umbul-umbul, lampion, pot palem | 5,6 × 5,1 × 2,9 |

Setiap tingkat harus terasa jelas lebih "naik kelas" daripada tingkat sebelumnya, juga dari kamera game.

## C. Meja kasir (`checkout`)
Saat ini meja kasir hanya kotak-kotak sederhana. Ada sampai 4 jalur kasir berjejer ke X (jarak pusat 2,24).
- **Titik asal** di tanah, di tengah meja. Meja memanjang ke Z: badan 0,64 (X) × 1,51 (Z), permukaan atas di y 0,99.
  Bagian padat di dalam x ±0,31, z −0,80 sampai +0,75.
- **Pembeli** antre dari depan (+Z) dan berdiri di sisi kiri (−X, di x −0,59). Mereka menaruh barang di ban berjalan pada
  bagian depan meja: pusat z +0,24, ukuran 0,40 × 0,87, permukaan di y 1,02.
- **Kasir** berdiri di sisi kanan (+X, di x +0,73) menghadap −X. Mesin kasir dengan layar ada di ujung belakang (z −0,42).
  Tambahkan Empty `ScanPoint` di atas pemindai (tempat tangan kasir memindai).
- **Tiang nomor jalur** di sudut kanan belakang (x +0,24, z −0,73), tinggi ±2,4, dengan `SignArea` persegi 0,54 × 0,54 di
  y 2,41 menghadap depan. Game menulis angka 1–4 di sana.
- Aksen merah #E8573F (sama dengan seragam kasir). Satu material. Maks 1.500 segitiga.

## D. Uang (`money`)
Uang dari pembeli terbang ke tumpukan uang di samping kasir, lalu pemain mengambilnya. Tumpukan berupa grid 2 ke X (jarak
0,61) × 4 ke Z (jarak 0,33), sampai 15 lapis.
- Satu gepok uang kertas diikat pita, berbaring. Tapak maks 0,59 (X) × 0,31 (Z), tinggi **tepat** 0,10. Titik asal di tengah
  alas. Satu material. Maks 60 segitiga.
- Hijau cerah (warna lama #4CB83C) supaya langsung terbaca sebagai uang. Desainnya umum: jangan meniru uang kertas negara
  mana pun, tanpa angka atau tulisan. Simbol sederhana (koin, daun) boleh.

## Uji
- Tiga meja berjejer (jarak 4,24) dengan warna padi, telur, dan susu, untuk setiap tahap (Lv1–4, lalu Lv5–8), dengan kotak
  dummy setinggi 1,7 di `StackBase` dan Nara berdiri di depan. Render dari kamera game dan dari depan.
- Meja kasir dengan Nara di posisi pembeli dan di posisi kasir, plus tumpukan uang 2 × 4 × 5 lapis.

## Serahkan
Per tahap: `.glb` (node akar dengan nama persis seperti di atas), `.blend` sumber, gambar uji, dan catatan teknis (ukuran,
segitiga per aset, posisi `StackBase`, `SignArea`, `ScanPoint`).
