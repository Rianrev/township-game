# Tugas 15: penggilingan padi (5 tingkat), karung beras, palet beras, ikon

Produk olahan pertama di Panen Jaya. Pemain (atau pegawai) membawa ikat padi (`rice`, tugas 05) dari sawah dan menaruhnya di
petak GILING di depan penggilingan. Padi masuk ke **corong** penggilingan, mesin bekerja, lalu **karung beras** keluar dari
**pintu hasil**, berjalan di ban berjalan (`conveyor` tugas 08C, sudah ada), dan ditata di **palet beras**. Dari palet, beras
dibawa ke meja pasar. Setelah penggilingan dibuka, padi tidak dijual lagi: meja padi menjadi meja beras (model meja tugas 07
dipakai lagi, game yang mengganti tulisan papannya).

"Upgrade Penggilingan" mengganti model dengan tingkat berikutnya. Game juga membesarkan bangunan dari skala 0,82 ke 1 di
sekitar titik asalnya saat kecepatan giling naik (seperti kandang tugas 08).

Kamera selalu melihat dari depan (+Z), dari atas. Fasad depan (+Z) adalah sisi terindah. Letak pastinya di farm ditentukan
belakangan, jadi game boleh memutar bangunan 90° (dengan bingkai seperti kandang sapi); tetap buat sesuai aturan di bawah.

**Kerjakan bertahap dan tunggu saya bilang "lanjut" setelah tiap tahap:** (1) `mill_1`–`mill_5`, (2) karung beras, palet
beras, dan ikon.

## A. Aturan semua bangunan
- **Titik asal** di tanah, di tengah **sisi kiri** (−X), tepat di luar pintu hasil. Badan bangunan ke **kanan** (+X). Dinding
  kiri kira-kira di x +0,09. Tidak ada bagian yang lewat x −0,15, karena ban berjalan keluar ke arah −X. Kedalaman bangunan
  berpusat di z 0 (sama seperti `barn_*` tugas 08).
- **Pintu hasil** di sisi kiri: bukaan gelap, alasnya di tanah, lebar minimal 0,7 dan tinggi minimal 0,8 (Lv1 boleh 0,6 ×
  0,5). Ban berjalan (lebar 0,6, permukaan di y 0,37) masuk ke bukaan ini. Beri kanopi atau bingkai berwarna supaya terbaca
  dari kamera. Empty `ProductExit` di x +0,05, y 0,38, z 0.
- **Corong padi** (tempat padi masuk) di **fasad depan** (+Z), di bagian kanan, tingginya maks 1,6 supaya terlihat dari
  kamera: corong kayu/logam berisi gabah kuning, atau bak terbuka. Game menaruh petak GILING tepat di depannya (+Z) dan
  menerbangkan ikat padi dari petak ke corong. Empty `InputPoint` di mulut corong.
- **Bagian yang berputar** (kincir air, baling-baling kincir angin, roda gigi, kipas) dibuat sebagai node terpisah bernama
  `Spin` (boleh `Spin_1`, `Spin_2`, ...), titik asalnya tepat di poros, dan **poros putarnya sumbu X atau Z lokal node itu**.
  Tulis di catatan sumbu mana yang dipakai tiap `Spin`. Game memutarnya selama mesin bekerja. Tanpa animasi di GLB.
- **Batas tapak** (badan + kincir + silo + hiasan): lebar dari dinding kiri ke kanan, kedalaman dari z −D/2 sampai +D/2.

| Aset | Nama di game | Ukuran kira-kira (L × T × D) | Lebar maks (X) | Kedalaman maks (Z) |
| --- | --- | --- | --- | --- |
| `mill_1` | Gubuk Giling | 2,4 × 1,9 × 1,8 | 3,2 (x 0 sampai +3,2) | 2,2 (z ±1,1) |
| `mill_2` | Rumah Giling | 3,0 × 2,4 × 2,2 | 3,8 | 2,6 |
| `mill_3` | Kincir Air | 3,6 × 3,0 × 2,6 | 4,6 | 3,0 |
| `mill_4` | Kincir Angin | 4,2 × 4,3 × 2,8 | 5,2 | 3,2 |
| `mill_5` | Pabrik Beras | 5,4 × 4,2 × 3,2 | 6,2 | 3,6 |

  Tinggi maks 4,5. Bagian yang tinggi (kincir angin, silo, cerobong) diletakkan di **kanan atau belakang**, jangan di sisi
  kiri dekat pintu hasil, supaya ban berjalan, palet, dan pemain di sana tetap terlihat dari kamera.
- Jangan buat lantai halaman, pagar, atau ban berjalan di model (sudah dibuat game / tugas lain).
- **Segitiga:** Lv1–2 maks 1.200, Lv3 maks 1.800, Lv4–5 maks 2.500 (termasuk node `Spin`). Satu material per bangunan
  (tekstur palet seperti aset lain).

## B. Isi tiap tingkat (boleh ditafsirkan ulang dalam gaya Pasar Pagi)
1. **Gubuk Giling:** gubuk kayu kecil beratap rumbia/seng, mesin giling kecil terlihat dari depan, corong kayu, beberapa
   karung di samping.
2. **Rumah Giling:** rumah kayu di atas alas batu, atap genteng merah, corong lebih besar, roda gigi besar di dinding (`Spin`).
3. **Kincir Air:** rumah giling dengan kincir air kayu di sisi kanan (`Spin`, poros sumbu X), parit air pendek di bawah kincir
   (bagian dari model, tetap di dalam batas tapak).
4. **Kincir Angin:** bangunan bata/kayu dengan menara kincir angin di kanan belakang, empat baling-baling kain (`Spin`, poros
   sumbu Z, menghadap kamera), corong besar di depan.
5. **Pabrik Beras:** gudang modern beratap logam hijau, dua silo gabah di kanan belakang, pipa/elevator gabah, kipas
   ventilasi (`Spin`), papan kosong di fasad depan (bidang `SignArea`, tanpa tulisan; game yang menulis).

Warna: kayu hangat, gabah kuning keemasan, aksen **hijau daun** dan krem (beda dari kandang ayam merah/kuning dan kandang sapi
hijau/putih belang). Setiap tingkat harus terasa jelas lebih besar dan lebih maju daripada sebelumnya.

## C. Barang dan wadah (tahap 2)
Game menumpuk barang berdasarkan **tinggi** masing-masing, jadi tingginya harus tepat dan alasnya datar (seperti tugas 05).

| Aset | Bentuk | Tinggi (tepat) | Tapak maks (X × Z) | Segitiga maks |
| --- | --- | --- | --- | --- |
| `rice_sack` | karung beras putih/krem berdiri, ujung atas diikat, cap/pita hijau polos (tanpa tulisan) | 0,36 | 0,46 × 0,36 | 150 |

- Titik asal di tengah alas, alas datar di y 0. Harus langsung terbedakan dari atas dengan ikat padi kuning (`rice`), telur,
  dan susu.

| Aset | Bentuk | Tapak (tepat, X × Z) | `StackBase` | Tataan barang per lapis | Segitiga maks |
| --- | --- | --- | --- | --- | --- |
| `rice_pallet` | palet kayu rendah dengan tepi kecil, memanjang ke X | 1,95 × 0,9 | tengah, y 0,2 | 4 karung ke X (jarak 0,46) × 2 ke Z (jarak 0,38) | 300 |

- Ban berjalan datang dari belakang (−Z) tepat di tengah dengan permukaan di y 0,37, jadi bagian tengah tepi belakang palet
  tidak boleh lebih tinggi dari 0,37. Tepi palet maks 0,1 di atas `StackBase` (karung bisa sampai 6 lapis). Game memutar palet
  sesuai letak penggilingan, jadi palet harus rapi dari semua sisi. Titik asal di tengah alas, Empty `StackBase`.

## D. Ikon (tahap 2)
Sama dengan ikon tugas 10: PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa tulisan, gaya Pasar Pagi.
`rice_sack` (beras), `mill` (buka / upgrade penggilingan), `mill_speed` (kecepatan giling, corong + petir kecil).

## Uji
Tahap 1: kelima bangunan berjajar dari kamera game dan dari depan, dengan ban berjalan dummy (lebar 0,6, permukaan y 0,37)
keluar dari pintu hasil sepanjang 1,8 ke −X, palet dummy 1,95 × 0,9 di ujungnya, petak dummy 2,2 × 1,7 di depan corong, dan
Nara berdiri di samping palet. Dari kamera game: ban berjalan, palet, corong, petak, dan Nara harus terlihat jelas, tidak
tertutup bangunan. Tahap 2: tumpukan 4 × 2 × 6 karung di palet, dan satu karung di samping ikat padi, telur, dan susu.

## Serahkan
Per tahap dalam satu ZIP: `.glb` (satu GLB per aset, node akar dengan nama persis seperti di atas; boleh juga satu GLB berisi
semua), `.blend` sumber, gambar uji, dan catatan teknis (ukuran tiap bangunan, x paling kiri, segitiga, posisi `ProductExit`
dan `InputPoint`, daftar node `Spin` dengan sumbu putarnya; untuk tahap 2: tinggi karung, `StackBase` palet).
