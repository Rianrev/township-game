# Tugas 16: pabrik keju (5 tingkat), roda keju, palet keju, ikon

Produk olahan kedua di Panen Jaya, dengan pola yang **sama persis dengan tugas 15 (penggilingan padi)**. GLB tugas 15
terlampir (`mill_1`–`mill_5`, `rice_sack`, `rice_pallet`) sebagai acuan ukuran, gaya, dan aturan. `Panen_Jaya_05.glb`
juga terlampir karena berisi botol susu (`milk`). `Nara_Mobile.glb` terlampir sebagai acuan skala.

Alurnya begini. Pemain atau pegawai membawa botol susu (`milk`, tugas 05) dari kandang sapi, lalu menaruhnya di petak OLAH di
depan pabrik. Susu masuk ke **tong susu** pabrik dan mesin bekerja. **Roda keju** keluar dari **pintu hasil**, berjalan di ban
berjalan (`conveyor` tugas 08C, sudah ada), lalu ditata di **palet keju**. Dari palet, keju dibawa ke meja pasar.

Susu **tetap dijual mentah** di Meja Susu. Keju dijual di meja baru, Meja Keju. Meja Keju memakai lagi model meja tugas 07,
dan game yang mengganti tulisan papannya.

"Upgrade Pabrik" mengganti model dengan tingkat berikutnya. Saat kecepatan olah naik, game juga membesarkan bangunan dari
skala 0,82 ke 1 di sekitar titik asalnya, seperti kandang tugas 08 dan penggilingan tugas 15.

Pabrik berdiri di lahan rumput di utara peternakan sapi. Kamera selalu melihat dari depan (+Z), dari atas. Fasad depan (+Z)
adalah sisi terindah. Game boleh memutar bangunan 90°, jadi tetap buat sesuai aturan di bawah.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: `creamery_1`–`creamery_5`.
2. Tahap 2: roda keju, palet keju, dan ikon.

## A. Aturan semua bangunan (sama dengan `mill_*`)
- **Titik asal** di tanah, di tengah **sisi kiri** (−X), tepat di luar pintu hasil.
  - Badan bangunan ke **kanan** (+X). Dinding kiri kira-kira di x +0,09.
  - Tidak ada bagian yang lewat x −0,15, karena ban berjalan keluar ke arah −X.
  - Kedalaman bangunan berpusat di z 0.
- **Pintu hasil** di sisi kiri.
  - Bukaan gelap, alasnya di tanah, lebar minimal 0,7 dan tinggi minimal 0,8. Lv1 boleh 0,6 × 0,5.
  - Ban berjalan (lebar 0,6, permukaan di y 0,37) masuk ke bukaan ini.
  - Beri kanopi atau bingkai berwarna supaya terbaca dari kamera.
  - Empty `ProductExit` di x +0,05, y 0,38, z 0.
- **Tong susu** (tempat susu masuk) di **fasad depan** (+Z), di bagian kanan.
  - Tingginya maks 1,6 supaya terlihat dari kamera.
  - Bentuknya tong kayu atau logam terbuka berisi susu putih, atau corong dengan beberapa milk can di sampingnya.
  - Game menaruh petak OLAH tepat di depannya (+Z) dan menerbangkan botol susu dari petak ke tong.
  - Empty `InputPoint` di mulut tong.
- **Bagian yang berputar** (pengaduk, roda engkol, baling-baling, kipas) dibuat sebagai node terpisah.
  - Nama node `Spin` (boleh `Spin_1`, `Spin_2`, ...).
  - Titik asalnya tepat di poros. Poros putarnya sumbu X, Y, atau Z lokal node itu (pengaduk boleh berputar di sumbu Y).
  - Tulis di catatan sumbu mana yang dipakai tiap `Spin`.
  - Game memutarnya selama mesin bekerja. Jangan beri animasi di GLB.
- **Batas tapak** mencakup badan, tangki, silo, dan hiasan. Lebar diukur dari dinding kiri ke kanan, kedalaman dari z −D/2
  sampai +D/2.

| Aset | Nama di game | Ukuran kira-kira (L × T × D) | Lebar maks (X) | Kedalaman maks (Z) |
| --- | --- | --- | --- | --- |
| `creamery_1` | Pondok Keju | 2,4 × 1,9 × 1,8 | 3,2 (x 0 sampai +3,2) | 2,2 (z ±1,1) |
| `creamery_2` | Rumah Keju | 3,0 × 2,4 × 2,2 | 3,8 | 2,6 |
| `creamery_3` | Lumbung Keju | 3,6 × 3,0 × 2,6 | 4,4 | 3,0 |
| `creamery_4` | Pabrik Susu | 4,2 × 3,6 × 2,8 | 5,0 | 3,2 |
| `creamery_5` | Pabrik Keju | 5,0 × 4,0 × 3,0 | 5,6 | 3,4 |

- Tinggi maks 4,5. Bagian yang tinggi (tangki, silo, cerobong) diletakkan di **kanan atau belakang**, jangan di sisi kiri dekat
  pintu hasil. Dengan begitu ban berjalan, palet, dan pemain di sana tetap terlihat dari kamera.
- Jangan buat lantai halaman, pagar, atau ban berjalan di model. Semua itu sudah dibuat game atau tugas lain.
- **Segitiga** (termasuk node `Spin`): Lv1–2 maks 1.200, Lv3 maks 1.800, Lv4–5 maks 2.500.
- Satu material per bangunan, dengan tekstur palet seperti aset lain.

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
1. **Pondok Keju:** gubuk kayu kecil beratap rumbia. Dari depan terlihat panci tembaga besar di atas tungku bata, dengan
   pengaduk kayu (`Spin`, poros Y). Ada tong susu kecil di depan dan beberapa roda keju di rak samping.
2. **Rumah Keju:** rumah kayu bercat krem di atas alas batu, beratap biru. Ada tong pengaduk besar dengan roda engkol di
   dinding (`Spin`), dan rak roda keju terlihat di jendela.
3. **Lumbung Keju:** lumbung kayu krem dan biru. Di sisi kanan ada rak terbuka berisi roda keju yang sedang dimatangkan. Di
   kanan belakang ada menara kecil dengan baling-baling pompa angin (`Spin`, poros Z, menghadap kamera).
4. **Pabrik Susu:** bangunan bata krem dengan dua tangki susu stainless di kanan belakang dan pipa ke badan bangunan. Ada
   kipas ventilasi (`Spin`) dan beberapa milk can di dekat tong.
5. **Pabrik Keju:** gudang modern beratap logam biru, dengan tangki susu besar dan pipa. Ada kipas ventilasi (`Spin`) dan roda
   keju raksasa sebagai hiasan di atap kanan. Di fasad depan ada papan kosong: bidang `SignArea` tanpa tulisan, game yang
   menulisnya. Normal papan harus menghadap +Z (kamera).

**Warna:** krem/putih susu, **biru susu** (#3F8FE0), **kuning keju**, dan kayu hangat. Warnanya harus beda dari kandang ayam
(merah/kuning), kandang sapi (hijau/putih belang), dan penggilingan (hijau daun).

Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada tingkat sebelumnya.

## C. Barang dan wadah (tahap 2)
Game menumpuk barang berdasarkan **tinggi** masing-masing. Karena itu tingginya harus tepat dan alasnya datar, seperti tugas 05.

| Aset | Bentuk | Tinggi (tepat) | Tapak maks (X × Z) | Segitiga maks |
| --- | --- | --- | --- | --- |
| `cheese` | roda keju utuh berbaring: silinder pendek bertepi membulat, kulit kuning-oranye, satu potongan baji terbuka yang menampilkan isi kuning muda dengan 2–3 lubang | 0,20 | 0,36 × 0,34 | 200 |

- Titik asal di tengah alas, dan alas datar di y 0.
- Dari atas, keju harus langsung terbedakan dari karung beras krem (`rice_sack`), botol susu putih (`milk`), telur, dan ikat
  padi kuning (`rice`).

| Aset | Bentuk | Tapak (tepat, X × Z) | `StackBase` | Tataan barang per lapis | Segitiga maks |
| --- | --- | --- | --- | --- | --- |
| `cheese_pallet` | palet kayu rendah dengan tepi kecil, memanjang ke X, boleh beralas papan krem atau kain kotak-kotak biru | 1,95 × 0,9 | tengah, y 0,2 | 4 keju ke X (jarak 0,46) × 2 ke Z (jarak 0,40) | 300 |

- Ban berjalan datang dari belakang (−Z), tepat di tengah, dengan permukaan di y 0,37. Jadi bagian tengah tepi belakang palet
  tidak boleh lebih tinggi dari 0,37.
- Tepi palet maks 0,1 di atas `StackBase`, karena keju bisa ditumpuk sampai 8 lapis.
- Game memutar palet sesuai letak pabrik, jadi palet harus rapi dari semua sisi.
- Titik asal di tengah alas, dengan Empty `StackBase`.

## D. Ikon (tahap 2)
Aturannya sama dengan ikon tugas 10 dan 15: PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa
tulisan, gaya Pasar Pagi.
- `cheese`: roda keju dengan potongan baji (untuk keju).
- `creamery`: pabrik keju (untuk buka dan upgrade pabrik).
- `creamery_speed`: tong pengaduk dengan petir kecil (untuk kecepatan olah).

## Uji
- **Tahap 1:** kelima bangunan berjajar, dilihat dari kamera game dan dari depan. Tambahkan:
  - ban berjalan dummy (lebar 0,6, permukaan y 0,37) yang keluar dari pintu hasil sepanjang 1,8 ke −X;
  - palet dummy 1,95 × 0,9 di ujung ban berjalan;
  - petak dummy 2,2 × 1,7 di depan tong susu;
  - Nara berdiri di samping palet.

  Dari kamera game, ban berjalan, palet, tong susu, petak, dan Nara harus terlihat jelas dan tidak tertutup bangunan.
- **Tahap 2:** tumpukan 4 × 2 × 8 keju di palet, dan satu keju di samping karung beras, botol susu, telur, dan ikat padi.

## Serahkan
Setiap tahap diserahkan dalam **satu ZIP** berisi:
- `.glb`: satu GLB per aset, dengan node akar bernama persis seperti di atas (boleh juga satu GLB berisi semua);
- `.blend` sumber;
- gambar uji;
- catatan teknis.

Catatan teknis tahap 1: ukuran tiap bangunan, x paling kiri, jumlah segitiga, posisi `ProductExit` dan `InputPoint`, serta
daftar node `Spin` dengan sumbu putarnya. Catatan teknis tahap 2: tinggi keju dan posisi `StackBase` palet.
