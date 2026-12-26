# Tugas 18: Toko Olahan (5 tingkat), papan upgrade, ikon

Panen Jaya sekarang punya barang olahan: **keju** (tugas 16) dan **kue** (tugas 17). Keduanya dijual di satu bangunan khusus, **Toko
Olahan**, di dekat gerbang masuk pasar. Ini **bangunan toko sungguhan**, bukan tenda atau stan seperti meja tugas 07: ada
dinding, atap, pintu, dan etalase terbuka di muka depan.

Terlampir sebagai acuan:
- `18_skema_toko.png`: skema tampak atas dan tampak samping (ikuti angkanya, bukan gambarnya).
- `cheese.glb` (tugas 16) dan `cake.glb` (tugas 17): barang yang dijual.
- `creamery_5.glb` dan `bakery_5.glb`: gaya, tekstur palet, dan tingkat kerincian bangunan.
- `stall_8.glb` (tugas 07): meja pasar yang sekarang, supaya toko jelas berbeda dari ini.
- `Nara_Mobile.glb`: acuan skala.

Cara kerjanya: pegawai menaruh keju dan kue dari sisi kiri depan. Pembeli datang dari kanan, berdiri di depan etalase, mengambil
barang, lalu pergi ke kasir. **Barang, pegawai, dan pembeli dibuat oleh game**, jadi jangan dimasukkan ke model.

Kamera selalu melihat dari depan (+Z), dari atas dengan sudut 53°. Yang paling banyak terlihat adalah **atap**, lalu etalase.
Satuan, sumbu, dan gaya Pasar Pagi sama dengan tugas 16 dan 17.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: gambar konsep kelima tingkat dalam satu lembar, dari kamera game. Jangan buat GLB dulu.
2. Tahap 2: `shop_1`–`shop_5`.
3. Tahap 3: papan upgrade dan ikon.

## A. Aturan semua bangunan
- **Titik asal** di tanah, di tengah **muka depan** (tepi depan etalase di z 0). Bangunan memanjang ke **belakang** (−Z), dan
  berpusat di x 0. Karena itu garis depan toko tidak bergeser saat tingkatnya naik.
- Hiasan di depan (pot, papan kapur kecil) maks sampai z +0,2, dan hanya di ujung kiri dan kanan. Game memakai tempat di depannya
  untuk pembeli.
- **Etalase:** dua bidang datar kosong, menyatu dengan muka depan toko. **Kiri (−X) untuk keju, kanan (+X) untuk kue.**
  - Permukaannya datar, tepat di **y 1,06**, bebas hiasan dan tepi yang menonjol di atasnya.
  - Bidang bebas tiap etalase (X × Z): lihat tabel. Pusatnya di z −0,55.
  - Beri Empty `Shelf_1` (kiri) dan `Shelf_2` (kanan) tepat di tengah bidang bebas, di y 1,06.
  - Game menumpuk barang sampai 1,2 di atas permukaan. Di atas etalase harus kosong sampai y 2,35.
- **Etalase tidak boleh tertutup dari kamera.** Atap, kanopi, dan papan nama hanya boleh ada di belakang z −1,1. Di depan garis itu,
  yang boleh lebih tinggi dari 1,06 hanya tiang tipis (maks 0,14) di ujung kiri dan kanan.
- **Dinding di belakang etalase** (z sekitar −1,15) berwarna tenang dan agak gelap, supaya keju kuning dan kue merah muda
  terlihat jelas.
- **Papan nama:** bidang kosong `SignArea` di atas etalase, di z −1,1 atau lebih ke belakang, menghadap +Z, boleh condong ke atas
  maks 20°. Tanpa tulisan; game yang menulis "TOKO OLAHAN" dan levelnya. Rasio lebar : tinggi sekitar 3,8 : 1.
- **Bagian yang berputar** (opsional, tingkat 4–5): node `Spin` seperti tugas 17, titik asal di porosnya. Tulis sumbunya di catatan.
- Jangan buat lantai halaman, pagar, orang, barang dagangan lepas, asap, lampu, atau animasi.
- Satu material per bangunan dengan tekstur palet. Tanpa bagian transparan: kaca memakai warna padat.

| Aset | Nama di game | Lebar maks (X) | Kedalaman maks (ke −Z) | Tinggi maks | Bidang bebas tiap etalase | Segitiga maks |
| --- | --- | --- | --- | --- | --- | --- |
| `shop_1` | Warung Olahan | 4,2 | 2,6 | 2,9 | 1,5 × 1,05 | 1.500 |
| `shop_2` | Kedai Olahan | 4,8 | 3,0 | 3,3 | 1,8 × 1,05 | 1.500 |
| `shop_3` | Toko Olahan | 5,6 | 3,6 | 3,8 | 2,1 × 1,05 | 2.200 |
| `shop_4` | Toko Oleh-Oleh | 6,4 | 4,2 | 4,2 | 2,1 × 1,05 | 3.000 |
| `shop_5` | Pusat Oleh-Oleh | 7,0 | 4,6 | 4,5 | 2,1 × 1,05 | 3.000 |

Lebar dan kedalaman sudah termasuk atap, talang, dan hiasan.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
1. **Warung Olahan:** warung kayu mungil berdinding papan, atap genteng sederhana, dan etalase kayu.
2. **Kedai Olahan:** alas batu, dinding krem, jendela kecil di antara kedua etalase, dan pot bunga.
3. **Toko Olahan:** toko desa dengan pintu kayu di tengah, dua etalase, atap pelana lebar, dan jendela loteng.
4. **Toko Oleh-Oleh:** dua lantai kecil dengan balkon berbunga, kanopi bergaris di belakang garis z −1,1, dan jendela besar.
5. **Pusat Oleh-Oleh:** toko besar yang megah. Atapnya bertingkat dengan menara kecil di tengah, dan ada hiasan keju dan kue raksasa
   di atap, di kiri dan kanan.

**Warna:** atap **ungu anggur** (#7A4B9A), dinding krem hangat, kayu cokelat, sedikit aksen emas. Atapnya harus langsung beda dari
bangunan lain: kandang ayam merah, kandang sapi hijau, pabrik keju biru, dapur kue merah muda, dan meja pasar merah/oranye/biru.

Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada tingkat sebelumnya.

## C. Papan upgrade dan ikon (tahap 3)
- `upgrade_board`: papan pengumuman kayu desa dengan dua tiang dan atap genteng kecil. Pemain berdiri di depannya untuk membuka daftar
  upgrade.
  - Lebar maks 3,6, tinggi maks 2,7, dan kedalaman maks 0,8. Segitiga maks 500.
  - Titik asal di tanah, di tengah.
  - Bidang kosong `SignArea` 2,9 × 1,5 menghadap +Z, condong ke atas 15–20° supaya terbaca dari kamera. Atapnya tidak boleh
    menutupi bidang ini dari kamera.
- Ikon PNG 256 × 256, aturannya sama dengan tugas 17: `shop` (bangunan Toko Olahan) dan `upgrade` (papan dengan panah ke atas).

## Uji
- **Tahap 2:** kelima toko berjajar dari kamera game dan dari depan. Isi etalase kiri dengan keju dan kanan dengan kue (hanya untuk
  gambar), jarak 0,36, tumpuk 4 lapis. Tempatkan tiga orang berdiri di z +1,2 dan Nara di kiri depan. **Semua barang di baris belakang
  etalase harus terlihat dari kamera game.**
- **Tahap 3:** papan upgrade dengan Nara berdiri di depannya, dari kamera game.

## Serahkan
Satu ZIP setelah semua tahap selesai (`Panen_Jaya_18.zip`):
- `GLB/`: satu GLB per aset, dengan node akar bernama persis seperti di atas;
- `Ikon/`: `shop.png`, `upgrade.png`;
- `Ukuran.json` dengan susunan yang sama seperti tugas 17, ditambah posisi `Shelf_1`, `Shelf_2`, `SignArea`, dan ukuran bidang bebas;
- `.blend` sumber, gambar uji, dan catatan teknis.
