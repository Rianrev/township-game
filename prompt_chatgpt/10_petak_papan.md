# Tugas 10: petak di tanah dan papan nama (gaya tampilan)

**Petak** adalah zona di tanah yang diinjak pemain. Saat ini game menggambarnya sebagai persegi datar bersudut bulat dengan
tulisan. Ada tiga jenis:
1. **Petak tindakan**: TARUH (taruh barang di meja), KASIR (layani pembeli), dan ambil telur 🥚 atau susu 🥛 (di samping wadah).
   Barang hanya terambil kalau pemain berdiri diam sebentar di petak itu, jadi beri tanda kecil yang bisa terisi (misalnya
   lingkaran kemajuan) saat pemain diam. Sekarang: garis tepi putih putus-putus dan isi putih transparan. Saat diinjak, petak berubah biru muda
   menyala. Ukuran 1,1 × 1,35 sampai 2,35 × 1,5.
2. **Petak beli / upgrade**: ikon, nama, info (misalnya "muat 12"), dan harga dengan ikon uang. Latar gelap, garis tepi putih.
   Saat pemain berdiri di atasnya, uangnya mengalir dan isi hijau naik dari bawah sebagai tanda kemajuan. Ukuran 2,0 × 2,0
   sampai 5,2 × 4,2; yang paling sering 2,6 × 2,0.
3. **Petak terkunci**: abu-abu, garis putus-putus, ikon, nama, dan alasannya ("Farm terlalu kecil", "Kandang penuh").

**Papan nama**: game menulis teks di `SignArea` (tugas 07 dan 09):
- Meja pasar: "🌾 PADI" dengan bintang tingkat di bawahnya (★★★☆☆☆☆☆), latar warna produk (padi #D84A3C, telur #F0A030,
  susu #3F8FE0).
- Balai desa: "BALAI DESA", latar kayu cokelat.
- Nomor jalur kasir: "1" sampai "4", latar merah #E8573F.

**Kerjakan dalam dua tahap.** Pertama buat **lembar desain** (bagian A) dan tunggu persetujuan saya. Setelah saya setuju,
baru buat kit 3D dan spesifikasinya (bagian B dan C).

## A. Lembar desain (gambar)
Tampilan dari kamera game, di atas rumput dan jalan tanah, dengan Nara untuk skala:
- Petak tindakan biasa dan saat diinjak, petak beli tanpa kemajuan dan saat isinya 60 %, petak terkunci, masing-masing
  dengan contoh tulisan dan ikon.
- Tiga papan meja pasar (padi Lv3, telur Lv5, susu Lv8), papan BALAI DESA, dan papan nomor kasir "2".
- Opsional: gaya label yang melayang di atas kepala atau bangunan (jumlah barang "🌾 ×12", "+12/detik", "PENUH").

## B. Kit petak 3D (dirakit game ke ukuran berapa pun)
- Datar dan rendah (tinggi maks 0,05) supaya karakter bisa berjalan di atasnya. Titik asal di tengah alas setiap potongan.
- Potongan, dengan nama persis:
  - `pad_corner`: sudut membulat 0,3 × 0,3 untuk sudut kiri belakang (game memutarnya untuk keempat sudut).
  - `pad_edge`: tepi lurus, panjang 1,0 di X × lebar 0,3, penampang sama di sepanjang X (game meregangkannya).
  - `pad_dash`: satu potongan garis putus-putus sepanjang 0,3 untuk petak tindakan dan petak terkunci (game mengulangnya
    tiap 0,5).
  - `pad_fill`: bidang isi 1,0 × 1,0 (game meregangkannya). Tulisan dan ikon tetap digambar game di atas isi ini.
- Material dengan nama persis: `PadRim` (tepi) dan `PadFill` (isi), keduanya bertekstur abu-abu. Game mengganti warnanya
  sesuai keadaan.
- Maks 200 segitiga untuk semua potongan.

## C. Spesifikasi untuk game (file `spesifikasi_petak_papan.md`)
- Warna (hex) `PadRim` dan `PadFill` untuk tiap keadaan: tindakan biasa, tindakan diinjak, beli, isi kemajuan, terkunci.
- Font untuk semua tulisan: font gratis berlisensi SIL OFL yang ada di Google Fonts (sebutkan namanya dan ketebalannya;
  Claude yang mengunduh).
- Untuk tulisan di petak dan papan: warna teks, garis tepi atau bayangan teks, ukuran relatif terhadap tinggi area, radius
  sudut dan tebal bingkai papan (dalam % tinggi), warna latar dan bingkai, serta gaya bintang (terisi dan kosong).

## D. Ikon (opsional)
Game memakai emoji yang tampil berbeda di tiap HP. Buat set ikon dalam gaya Pasar Pagi: PNG 256 × 256 dengan latar
transparan (pengecualian dari aturan tanpa transparansi), bentuk tebal, tetap terbaca di ukuran 48 piksel, tanpa tulisan.
Nama file dan artinya:
`rice` (padi), `egg` (telur), `milk` (susu), `money` (uang), `stall` (meja pasar), `chicken` (ayam / tambah ayam), `cow`
(sapi / tambah sapi), `barn` (upgrade kandang), `farm` (perluas farm, traktor), `bag` (tas besar), `shoes` (sepatu cepat),
`fertilizer` (pupuk), `feed_chicken` (pakan ayam, jagung), `feed_cow` (pakan sapi, jerami), `cashier` (pegawai kasir),
`checkout` (tambah kasir, troli), `speed` (kecepatan, petir), `worker_field` (pegawai sawah), `worker_coop` (pegawai kandang),
`worker_cow` (pegawai sapi), `lock` (terkunci).

## Serahkan
Tahap 1: lembar desain PNG. Tahap 2: `.glb` kit petak, `.blend` sumber, `spesifikasi_petak_papan.md`, dan (kalau dibuat)
ZIP ikon PNG.
