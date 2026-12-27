# Tugas 23: denah hiasan Farm Lv1 sampai Lv9, versi "upgrade hanya di papan"

Dulu di farm banyak petak upgrade di tanah, dan hiasan tugas 21 (Lv8–9) serta tugas 22 (Lv1–7) dibuat dengan menyisakan tempat untuk petak itu.
Sekarang **semua upgrade dibeli lewat Papan Upgrade dan petak di tanah tidak ada lagi**. Bekas tempatnya menjadi rumput kosong. Saya butuh denah hiasan kedua, untuk
Farm Lv1 sampai Lv9, yang memanfaatkan tempat itu. Denah lama tetap disimpan sebagai versi terpisah, jadi buat berkas baru.

**Pakai 33 model tugas 21 apa adanya. Jangan membuat atau mengubah model.** Hasil tugas ini adalah satu berkas JSON dan gambar-gambarnya.
Bangunan, petak yang tersisa, jalan tanah, sawah, kandang, dan pagar tidak boleh dipindah atau diubah.

**Titik awal:**
- Lv8 dan Lv9: mulai dari `Panen_Jaya_21_Peta.json` (denah buatanmu). Pertahankan taman yang sudah bagus, lalu isi dan rapikan bekas petak upgrade.
- Lv1–7: kalau hasil tugas 22 (`Panen_Jaya_22_Peta.json`) ada di chat ini atau saya lampirkan, mulai dari situ. Bagian C nomor 1 sampai 3 juga boleh sama persis dengan hasil itu.
  Kalau tidak ada, rancang sendiri dari awal; jangan menunggu.

Isi ZIP ini:
- `denah_lv1.jpg` … `denah_lv9.jpg`: tampak atas, angka di tepi = meter, kisi 2 m. Yang diwarnai harus kosong.
  Garis ungu = jalan pegawai. Garis hijau kebiruan (Lv8–9) = jalur drone. Garis merah muda = tempat kosong di bagian C.
- `farm_lv1_kosong.jpg` … `farm_lv9_kosong.jpg`: farm tanpa hiasan, dari arah kamera game. Sawahnya terlihat penuh; di game petaknya dibeli sedikit demi sedikit.
- `hiasan_sekarang.jpg`: hiasan yang terpasang sekarang. **Lv8 dan Lv9 buatanmu, itu acuan gayanya.** Lv1–7 di gambar ini hanya sementara; jangan ditiru.
- `Panen_Jaya_21_Peta.json`: denah Lv8 dan Lv9 buatanmu.
- `zona_23.json`: semua angka. `periksa_hiasan_23.py`: pemeriksa. `Ukuran.json`, `Palet_21.png`, dan `GLB/`: 33 model tugas 21.

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1, konsep:** gambar denah hiasan Lv1–9 di atas denah terlampir (tiap area diberi nama, bekas petak upgrade yang diisi ditandai), gambar keempat tempat kosong,
   dan gambar suasana dari arah kamera game untuk Lv2, Lv5, dan Lv9.
2. **Tahap 2, denah final:** `Panen_Jaya_23_Peta.json` yang lolos pemeriksa, dan gambar pratinjau memakai model jadi.

## A. Arah desain
- Suasana: kampung pertanian Indonesia yang asri, rapi, dan makmur.
- **Farm tumbuh bersama pemain.** Lv1–2 kebun rumah yang sederhana dan manis. Lv3–4 mulai ada taman bertema. Lv5–7 makin kaya dan menuju susunan Lv8. Lv9 paling mewah.
  Simpan kejutan: air mancur, kolam, saung, dan kincir angin jangan muncul semua sekaligus.
- **Bekas petak upgrade adalah bagian terpenting:** di selatan dan timur kandang ayam, di selatan kandang sapi, di selatan penggilingan, di utara Pabrik Keju, dan di timur Dapur Kue.
  Pemain sering lewat di situ. Hias sesuai bangunannya, misalnya jerami dan bunga dekat kandang, kebun sayur dekat dapur. Jangan membuat bentuk yang mirip petak tombol.
- **Area yang tempatnya tetap kosong di level berikutnya sebaiknya tetap ada di sana**, sama persis atau bertambah mewah. Area yang isinya sama persis
  (nama `area` dan semua bendanya) tidak bergerak saat pemain naik level; yang berubah masuk ke tanah lalu tumbuh lagi.
- Tiap area punya satu pusat perhatian, benda pendamping, dan tepi yang rapi. Susun berkelompok dan bervariasi, jangan disebar rata atau berbaris kaku.
- Tidak boleh ada lapangan rumput luas yang terasa terlupakan, tetapi sisakan kira-kira sepertiga rumput sebagai ruang napas.
- Pemain memakai HP tegak dan hanya melihat kira-kira 14 × 20 m di sekitarnya. Pastikan dari tempat yang sering didatangi (rak, sawah, Papan Upgrade, kandang)
  selalu ada hiasan yang terlihat.

## B. Aturan denah utama (`lv1` … `lv9`)
- Satuan meter game. **x ke timur, z ke selatan**. Kamera dari selatan menghadap utara, condong 53°, jadi benda tinggi menutupi apa pun di utaranya (z lebih kecil)
  sejauh ±0,75 × tingginya.
- `rotasi` dalam derajat, 0 = depan menghadap selatan, 90 = timur. `skala` 0,8 sampai 1,3.
- `Ukuran.json` memakai skala paket: ukuran di game = angka itu × 0,85.
- Tidak menyentuh `zona`, dan minimal 0,4 m di dalam pagar.
- Benda lebih tinggi dari 1,2 m tidak boleh menutupi petak, rak, atau sawah dari kamera.
- **Benda padat minimal 0,4 m dari `jalur_pegawai`.** Kalau terhalang, pegawainya tersangkut. Hanya `flowers`, `tuft`, `stone`, dan `stepping_stones` yang bisa diinjak.
- Lv8–9: benda lebih tinggi dari 2,2 m minimal 1 m dari `jalur_drone`.
- Benda tidak bertumpuk, kecuali yang sengaja disusun rapat: beri `gabung` dengan nama yang sama.
- Sisakan celah minimal 1,2 m ke setiap taman, dan jangan mengurung petak atau jalan.
- Batas supaya lancar di HP:

| Farm | Lv1 | Lv2 | Lv3 | Lv4 | Lv5 | Lv6 | Lv7 | Lv8 | Lv9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Benda maks | 30 | 40 | 55 | 75 | 95 | 105 | 115 | 115 | 150 |
| Segitiga maks | 6.000 | 8.000 | 12.000 | 16.000 | 21.000 | 24.000 | 27.000 | 27.000 | 36.000 |

## C. Empat tempat yang kosong sementara
Ini daftar terpisah, karena muncul dan hilangnya tidak bergantung pada level farm.

1. **Calon Toko Olahan.** Tanah cokelat luas di barat laut, kosong sampai pemain membeli Penggilingan. Game akan mengganti tanahnya dengan rumput. Buat taman yang
   membuat pemain senang, karena letaknya dekat Papan Upgrade. Saat Penggilingan dibeli, tamannya hilang dan toko muncul di situ. Jadi jangan taruh yang sama persis
   di area lain pada level yang sama.
   - `calon_toko_kecil`: Farm Lv1–2, x −10,9 sampai −8,15, z −10,4 sampai −2,4. Maks 14 benda, 3.000 segitiga.
   - `calon_toko_besar`: Farm Lv3 ke atas, x −13,8 sampai −5,2, z −10,4 sampai −2,4. Maks 28 benda, 7.000 segitiga.
2. **`bekas_meja_padi`.** Sesudah Penggilingan dibeli, meja padi pindah dan tempatnya kosong: x −5,0 sampai −1,8, z −0,85 sampai 1,15. Di sekelilingnya tetap tanah cokelat
   dan ramai dilewati. Buat satu hiasan kecil yang manis, tinggi maks 1,2 m, maks 8 benda, 1.500 segitiga.
3. **`sawah`: petak yang belum dibeli.** Sawah mulai dari 12 petak, lalu bertambah 4 petak (satu **blok**) tiap kali dibeli. Nomor blok 1 sampai 18 tertulis di denah dan
   kotaknya ada di `zona_23.json`. Hiasan sebuah blok hilang saat blok itu dibeli, jadi:
   - setiap benda harus berada di dalam bloknya sendiri, dan tiap blok tetap bagus walaupun tetangganya sudah menjadi sawah;
   - pakai hanya `garden_bed`, `flower_bed`, `flower_round`, `flowers`, `tuft`, `stone`, `stepping_stones`. Pegawai dan pemain berjalan melewatinya seperti melewati padi;
   - harus jelas berbeda dari petak padi, misalnya kebun sayur dan bunga dengan sela rumput;
   - maks 900 segitiga per blok, 14.000 dan 110 benda untuk semua blok;
   - blok yang terlihat: Lv1 blok 1; Lv2 blok 1–6; Lv3 blok 1–11 (blok 11 hanya dua petak pertama); Lv4 ke atas semua blok.
4. **`lahan_produk_baru`** (Farm Lv8–9): x 25,2 sampai 32, z −10,4 sampai −2,4. Nanti di sini berdiri bangunan produk baru. Buat satu taman yang utuh, maks 24 benda, 6.000 segitiga.
   `lv8` dan `lv9` tidak boleh memakai lahan ini. Benda denah Lv8–9 lama yang ada di situ dipindahkan ke daftar ini atau ke tempat lain.

## D. Format `Panen_Jaya_23_Peta.json`
```json
{
  "versi": 1,
  "lv1": [ { "model": "tree_2", "x": -6.6, "z": -9.2, "rotasi": 0, "skala": 1, "area": "Kebun Depan" },
           { "model": "flowers", "x": 1.2, "z": 5.0, "rotasi": 40, "skala": 1.2, "area": "Taman Kecil", "gabung": "bunga1" } ],
  "lv2": [], "lv3": [], "lv4": [], "lv5": [], "lv6": [], "lv7": [], "lv8": [], "lv9": [],
  "calon_toko_kecil": [], "calon_toko_besar": [], "bekas_meja_padi": [], "lahan_produk_baru": [],
  "sawah": { "1": [], "2": [], "18": [] },
  "catatan": "ringkasan tiap area dan bagaimana area itu tumbuh"
}
```
Tiap `lv` berisi daftar **lengkap** untuk level itu, bukan hanya tambahannya. Benda yang tetap ditulis sama persis. `area` wajib diisi. `sawah` berisi blok "1" sampai "18".

## E. Uji
- Jalankan `python3 periksa_hiasan_23.py Panen_Jaya_23_Peta.json` dan perbaiki sampai **TOTAL 0 pelanggaran**. Kirim keluarannya apa adanya.
- Render dari arah kamera game memakai GLB terlampir: seluruh farm Lv1–9, keempat tempat kosong, dan sawah Lv4 saat baru blok 1–4 yang dibeli.

## Serahkan
Satu ZIP (`Panen_Jaya_23.zip`): `Panen_Jaya_23_Peta.json`, hasil pemeriksa, gambar denah Lv1–9, gambar uji, dan catatan teknis. GLB tidak perlu dikirim lagi.
