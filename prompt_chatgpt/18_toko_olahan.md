# Tugas 18: Toko Olahan (5 tingkat), papan stok, papan upgrade, ikon

Di Panen Jaya, semua barang olahan (beras, keju, kue, dan produk baru nanti) dijual di satu bangunan khusus, **Toko Olahan**, di dekat
gerbang masuk pasar. Ini **bangunan toko sungguhan** dengan dinding, atap, pintu, dan loket, bukan tenda atau stan.

**Model tidak menampilkan stok.** Tidak ada rak, tumpukan, atau tempat khusus untuk produk tertentu. Stok ditampilkan game sebagai
**ikon dan angka di papan stok**, yaitu papan kayu terpisah yang **ditancapkan di tanah** di halaman depan toko. Papan itu bukan bagian dari
bangunan. Karena itu model yang sama harus tetap cocok kalau produknya 3, 5, atau lebih.

Terlampir sebagai acuan:
- `18_skema_toko.png`: skema tampak depan, samping, dan atas. Ikuti susunan dan angkanya; isi papan stok di skema digambar oleh game.
- `18_contoh_kamera.jpg`: uji di game dengan bangunan kotak sementara (tingkat 1 dan 5). Acuan letak dan kamera, **bukan** acuan gaya.
- `creamery_5.glb` dan `bakery_5.glb` (tugas 16 dan 17): gaya, tekstur palet, dan tingkat kerincian bangunan.
- `stall_8.glb` (tugas 07): meja pasar yang sekarang, supaya toko jelas berbeda dari ini.
- `Nara_Mobile.glb`: acuan skala.

Cara kerjanya: pegawai mengantar barang ke **loket barang** di kiri depan, lalu barang terbang masuk ke loket. Pembeli berdiri di depan
**loket pembeli** di kanan, barang keluar dari loket ke keranjang mereka, lalu mereka pergi ke kasir. Orang dan barang dibuat oleh
game, jadi jangan dimasukkan ke model.

Toko **menghadap ke selatan (+Z)**, ke arah kamera. Kamera selalu melihat dari depan (+Z), dari atas dengan sudut 53°. Satuan, sumbu, dan gaya Pasar Pagi sama dengan tugas 16 dan 17.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: gambar konsep kelima tingkat dalam satu lembar, dari kamera game. Jangan buat GLB dulu.
2. Tahap 2: `shop_1`–`shop_5`.
3. Tahap 3: papan stok, papan upgrade, dan ikon.

## A. Aturan semua bangunan
- **Titik asal** di tanah, di tengah **muka depan** (tepi depan meja loket di z 0). Bangunan memanjang ke **belakang** (−Z) dan
  berpusat di x 0, jadi garis depan toko tidak bergeser saat tingkatnya naik.
- Hiasan di depan (pot, peti kayu tertutup) maks sampai z +0,2, dan hanya di ujung kiri dan kanan.
- **Loket barang** (kiri, −X): bukaan gelap dengan meja kecil, lebar minimal 0,9 dan tinggi minimal 0,7, alas bukaan di y 1,0. Beri Empty
  `DropPoint` di tengah bukaan.
- **Loket pembeli** (kanan, +X): bukaan dengan meja loket, lebar minimal 1,4, alas di y 1,0. Beri Empty `PickPoint` di tengah bukaan.
- **Muka toko tidak punya papan stok.** Di antara kedua loket ada pintu atau dinding polos; papan stok yang terpisah akan berdiri di depannya
  (lihat bagian C), jadi jangan taruh detail penting di situ.
- **Teritis pendek:** tepi depan atap maks sampai z 0, supaya kedua loket dan mejanya tetap terlihat dari kamera. Kanopi loket boleh ada, maks
  0,3 ke depan.
- **Papan nama:** bidang kosong `SignArea` di muka atap, di tengah, menghadap +Z, condong ke atas 20°, rasio lebar : tinggi 4 : 1. Lebarnya ada
  di tabel. Game yang menulis namanya.
- `SignArea` adalah mesh terpisah (satu bidang, 2 segitiga) dengan normal ke luar, dan **harus terlihat utuh dari kamera game**. Atap, kanopi,
  tiang, dan hiasan tidak boleh menutupinya.
- **Jangan tampilkan produk tertentu** di model (padi, telur, susu, keju, kue). Hiasannya netral: keranjang tertutup, peti kayu, karung polos,
  bunga, dan bendera kecil.
- **Bagian yang berputar** (opsional, tingkat 4–5): node `Spin` seperti tugas 17, titik asal di porosnya. Tulis sumbunya di catatan.
- Jangan buat lantai halaman, pagar, orang, asap, lampu, atau animasi.
- Satu material per bangunan dengan tekstur palet. Tanpa bagian transparan: kaca memakai warna padat.

| Aset | Nama di game | Lebar maks (X) | Kedalaman maks (ke −Z) | Tinggi maks | Lebar `SignArea` | Segitiga maks |
| --- | --- | --- | --- | --- | --- | --- |
| `shop_1` | Warung Olahan | 4,4 | 2,6 | 3,4 | 2,6 | 1.500 |
| `shop_2` | Kedai Olahan | 5,0 | 3,0 | 3,7 | 2,8 | 1.500 |
| `shop_3` | Toko Olahan | 5,6 | 3,6 | 4,0 | 3,0 | 2.200 |
| `shop_4` | Toko Oleh-Oleh | 6,2 | 4,0 | 4,3 | 3,2 | 3.000 |
| `shop_5` | Pusat Oleh-Oleh | 6,6 | 4,4 | 4,5 | 3,4 | 3.000 |

Lebar, kedalaman, dan tinggi sudah termasuk atap dan hiasan.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
1. **Warung Olahan:** warung kayu mungil berdinding papan dengan atap genteng sederhana.
2. **Kedai Olahan:** alas batu, dinding krem, daun jendela di kedua loket, dan pot bunga.
3. **Toko Olahan:** toko desa dengan pintu kayu di antara kedua loket, atap lebar, dan jendela loteng.
4. **Toko Oleh-Oleh:** bangunan lebih tinggi dengan balkon berbunga di belakang papan nama dan jendela besar.
5. **Pusat Oleh-Oleh:** toko megah beratap bertingkat, dengan menara kecil dan keranjang hadiah raksasa berpita sebagai hiasan atap.

**Warna:** atap **ungu anggur** (#7A4B9A), dinding krem hangat, kayu cokelat, sedikit aksen emas. Atapnya harus langsung beda dari
bangunan lain: kandang ayam merah, kandang sapi hijau, pabrik keju biru, dan dapur kue merah muda.

Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada tingkat sebelumnya.

## C. Papan stok, papan upgrade, dan ikon (tahap 3)
- `stock_board`: papan pengumuman kayu yang ditancapkan di tanah dengan dua tiang. Satu model untuk semua tingkat toko.
  - Lebar maks 2,5, tinggi maks 2,5, dan kedalaman maks 0,8. Segitiga maks 300.
  - Titik asal di tanah, di tengah di antara kedua tiang.
  - Bidang kosong `StockArea` **tepat 2,2 × 1,6**, menghadap +Z, **condong ke atas 25°**, tepi bawahnya sekitar 0,7 di atas tanah. Mesh terpisah
    (2 segitiga), polos, tanpa tulisan, garis, atau ikon, dengan bingkai kayu tebal.
  - **Tanpa atap**, dan tidak ada bagian yang menonjol di depan bidang itu: di uji coba game, atap kecil di atas papan menutupi baris teratas
    kalau dilihat dari kamera.
  - Pangkal tiang diberi gundukan tanah kecil atau batu, supaya jelas ditancapkan.
- `upgrade_board`: papan pengumuman kayu desa dengan dua tiang dan atap genteng kecil. Pemain berdiri di depannya untuk membuka daftar
  upgrade.
  - Lebar maks 3,6, tinggi maks 2,7, dan kedalaman maks 0,8. Segitiga maks 500.
  - Titik asal di tanah, di tengah.
  - Bidang kosong `SignArea` 2,9 × 1,5 menghadap +Z, condong ke atas 15–20°. Atapnya tidak boleh menutupi bidang ini dari kamera.
- Ikon PNG 256 × 256, aturannya sama dengan tugas 17: `shop` (bangunan Toko Olahan) dan `upgrade` (papan dengan panah ke atas).

## Uji
- **Tahap 1 dan 2:** kelima toko berjajar dari kamera game dan dari depan. Tempatkan kotak 2,2 × 1,6 sebagai
  pengganti papan stok di x 0, z +1,7, tiga orang di z +0,8 di depan loket pembeli, dan Nara di z +1,0 di depan loket barang.
- **Tahap 3:** `shop_1` dan `shop_5` dengan `stock_board` di x 0, z +1,7, dari kamera game. Isi `StockArea` dengan contoh ikon dan angka (hanya
  untuk gambar uji, jangan di GLB): sekali 3 produk dalam 3 baris, sekali 5 produk dalam 2 kolom. Lalu papan upgrade dengan Nara di depannya.

## Serahkan
Satu ZIP setelah semua tahap selesai (`Panen_Jaya_18.zip`):
- `GLB/`: satu GLB per aset, dengan node akar bernama persis seperti di atas;
- `Ikon/`: `shop.png`, `upgrade.png`;
- `Ukuran.json` dengan susunan yang sama seperti tugas 17, ditambah posisi `DropPoint` dan `PickPoint`, serta posisi, ukuran, dan
  kemiringan setiap `StockArea` dan `SignArea`;
- `.blend` sumber, gambar uji, dan catatan teknis.
