# Tugas 21: denah hiasan farm, hiasan baru, dan perombakan hiasan lama serta pohon

Farm Panen Jaya di level 8 dan 9 jadi luas, dan bangunannya sudah punya tempat tetap. Rumput kosong di antaranya perlu dihias. Saya sudah mencoba satu
susunan (`hiasan_sekarang.jpg`), tetapi **saya kurang suka**: hiasannya jarang, berbaris kaku, dan terasa ditempel. Pohon dan hiasan lamanya juga terlalu sederhana.

Tugasmu:
1. **Merancang denah hiasan** untuk Farm Lv8 dan Lv9.
2. **Merombak hiasan lama dan semua pohon** (18 model, nama tetap).
3. **Membuat hiasan baru** (15 model).

Bangunan, petak, jalan tanah, sawah, kandang, dan pagar **tidak boleh dipindah atau diubah**.

Terlampir:
- `denah_lv8.png`, `denah_lv9.png`: tampak atas, berskala meter dengan kisi 2 m. Yang diwarnai harus kosong.
- `farm_lv8_kosong.jpg`, `farm_lv9_kosong.jpg`: farm tanpa hiasan, dilihat dari arah kamera game.
- `hiasan_sekarang.jpg`: susunan yang kurang saya suka. Jangan ditiru.
- `zona_21.json`: semua angka (pagar, zona, jalur drone, ukuran model lama, batas). `periksa_hiasan.py`: pemeriksa denah.
- `Model_lama.zip`: 18 model lama yang dirombak, `bakery_5.glb` dan `Nara_Mobile.glb` sebagai acuan gaya dan skala.

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1, konsep:** (a) gambar denah hiasan Lv8 dan Lv9 di atas denah terlampir, tiap area diberi nama; (b) gambar suasana Lv9 dari arah kamera game;
   (c) lembar konsep semua model, lama dan baru, di samping Nara. Jangan buat GLB dulu.
2. **Tahap 2:** 18 model lama yang dirombak.
3. **Tahap 3:** 15 model baru.
4. **Tahap 4:** denah final dalam JSON, diperiksa dengan `periksa_hiasan.py`, dan gambar pratinjau memakai model jadi.

## A. Arah desain
- Suasana: **kampung pertanian Indonesia yang asri, rapi, dan makmur**. Hangat dan berwarna, tetapi lebih tenang daripada bangunan, barang, dan petak.
- Bagi rumput menjadi **beberapa area bertema yang jelas**, bukan benda yang disebar rata. Tiap area punya satu pusat perhatian, benda pendamping, dan tepi yang rapi
  (pagar rendah, tanaman pagar, atau bunga). Contoh tema: taman desa dengan air mancur, kolam ikan dengan saung, kebun buah, kebun sayur dengan orang-orangan sawah,
  sudut lebah dan bunga, kincir angin. Kamu bebas mengubah atau menambah tema.
- Tepi jalan tanah juga dihias dengan benda rendah supaya jalan terasa dirancang.
- Susun **berkelompok dan bervariasi** (ukuran, putaran, jarak). Kebun boleh berbaris, tetapi beri selingan. Sisakan rumput kosong sebagai ruang napas, kira-kira sepertiga.
- **Lv9 adalah lanjutan Lv8:** area yang tempatnya tetap kosong di kedua denah sebaiknya sama, lalu Lv9 lebih mewah. Kandang dan Pabrik Keju pindah di antara kedua level.
- Orisinal. Jangan meniru game, tempat, atau merek tertentu.

## B. Koordinat dan aturan denah
- Satuan meter game. **x ke timur, z ke selatan**. Kamera dari selatan menghadap utara, condong 53°, jadi benda tinggi menutupi apa pun di **utaranya** (z lebih kecil)
  sejauh ±0,75 × tingginya.
- `rotasi` dalam derajat, 0 = depan menghadap selatan (kamera), 90 = timur. `skala` 0,8 sampai 1,3 (bawaan 1).
- Tidak boleh menyentuh `zona` di `zona_21.json`, dan minimal 0,4 m di dalam pagar.
- Benda lebih tinggi dari 1,2 m tidak boleh menutupi petak, barang, atau sawah dari kamera. Taruh pohon dan bangunan hias di utara atau di sisi luar lahan.
- Benda lebih tinggi dari 2,2 m minimal 1 m dari `jalur_drone`.
- Benda tidak bertumpuk, kecuali yang sengaja disusun rapat: beri `gabung` dengan nama yang sama (misalnya rumpun bunga atau pagar yang mengelilingi satu taman).
- Batas supaya lancar di HP: **Lv8 maks 110 benda dan 26.000 segitiga; Lv9 maks 150 benda dan 36.000 segitiga.** Pakai benda yang sama berulang kali.
- Pemain bisa berjalan di rumput: sisakan celah minimal 1,2 m ke setiap taman, dan jangan mengurung jalan.

## C. Aturan semua model
- Ukuran di bawah dalam **skala paket** (ukuran game ÷ 0,85). Ikuti arahan "Aset non-karakter" di atas.
- Titik asal di tanah, di tengah tapak. Depan = +Z. Harus bagus dari semua arah kecuali disebut lain.
- **Satu material `Fixed` dan satu tekstur palet 64 × 64 yang SAMA untuk ke-33 model**, supaya game bisa menggambarnya sekaligus. Tertanam di tiap GLB dan disertakan sebagai PNG.
- Tanpa transparansi (air dan kaca buram), tanpa tulisan, logo, orang, hewan bergerak, lampu, bidang tanah, atau animasi di dalam GLB.
- Warna daun dan rumput harus jelas berbeda dari rumput farm (#96CB65) supaya bentuknya terbaca.

## D. Hiasan lama yang dirombak (nama tetap, game langsung menggantinya di farm dan di desa)
Tapak dan tinggi maksimal ±10% dari ukuran lama di `zona_21.json` (di sana sudah skala game), karena letak di desa tidak berubah.

| Aset | Arah perombakan | Segitiga maks |
| --- | --- | --- |
| `tree_1`, `tree_2` | pohon rindang: tajuk beberapa gumpal dengan 2–3 warna hijau, batang berbentuk | 420 |
| `tree_3` | pohon buah, buahnya jelas terlihat dari atas | 460 |
| `tree_4`, `tree_5` | kelapa dan pisang dengan daun yang lebih indah dan berisi | 420 |
| `bush_1`, `bush_2` | semak bergumpal; `bush_2` berbunga | 200 |
| `tuft`, `flowers`, `stone` | rumpun rumput, rumpun bunga 2–3 warna, kelompok batu | 70 |
| `hay` | gulungan jerami, sumbu ke X | 220 |
| `lamp_post` | lampu taman kayu dan logam yang hangat; pertahankan Empty `LightPoint` | 220 |
| `bench` | bangku taman; pertahankan Empty `SitPoint` | 200 |
| `well` | sumur timba beratap genteng | 380 |
| `cart` | gerobak hias berisi bunga atau hasil panen | 380 |
| `bicycle` | sepeda ontel dengan keranjang | 340 |
| `planter`, `garden_bed` | pot gerabah berbunga; bedeng sayur dengan 2–3 jenis sayur yang jelas | 180 / 320 |

## E. Hiasan baru
| Aset | Bentuk | Ukuran kira-kira (X × Z, tinggi) | Segitiga maks |
| --- | --- | --- | --- |
| `fountain` | air mancur batu, pusat taman desa | 2,8 × 2,8, 2,4 | 450 |
| `pond` | kolam ikan bertepi batu, teratai dan ikan koi dilukis atau dibentuk datar | 5,0 × 3,6, 0,4 | 400 |
| `gazebo` | saung bambu beratap ijuk atau genteng, dengan tikar | 3,2 × 3,0, 3,4 | 650 |
| `windmill` | kincir angin kayu di menara; baling-baling = node `Spin_1`, titik asal di porosnya, berputar pada sumbu Z, menghadap +Z | 2,0 × 2,0, 5,5 | 550 |
| `scarecrow` | orang-orangan sawah lucu bertopi caping | 1,4 × 0,5, 2,0 | 260 |
| `flower_bed` | petak bunga persegi panjang | 2,4 × 1,2, 0,5 | 280 |
| `flower_round` | petak bunga bundar | ⌀ 2,2, 0,6 | 300 |
| `hedge` | tanaman pagar, bisa disambung di sumbu X | tepat 2,4 × 0,6, 0,9 | 120 |
| `garden_fence` | pagar kayu rendah, bisa disambung di sumbu X | tepat 2,4 × 0,15, 0,65 | 90 |
| `garden_arch` | gerbang taman dengan tanaman rambat, bisa dilewati (lubang ≥ 1,5) | 2,4 × 0,7, 2,8 | 320 |
| `stepping_stones` | batu pijakan datar, bisa disambung di sumbu X | 2,4 × 0,9, 0,06 | 90 |
| `fruit_crates` | tumpukan peti kayu berisi buah dan sayur | 1,4 × 1,0, 1,0 | 280 |
| `beehives` | dua kotak lebah berwarna di atas kaki | 1,7 × 0,8, 1,1 | 220 |
| `banner_pole` | umbul-umbul bambu berwarna, tanpa tulisan | 0,9 × 0,5, 3,4 | 160 |
| `log_seat` | tunggul meja dengan tiga dudukan kayu | 2,2 × 2,2, 0,8 | 260 |

Kamu boleh mengganti paling banyak 3 aset baru dengan usul yang lebih cocok untuk denahmu. Tunjukkan di tahap 1.

## F. Format denah final: `Panen_Jaya_21_Peta.json`
```json
{
  "versi": 1,
  "lv8": [ { "model": "fountain", "x": 1.0, "z": 7.4, "rotasi": 0, "skala": 1, "area": "Taman Desa" },
           { "model": "flowers", "x": 2.8, "z": 8.1, "rotasi": 40, "skala": 1.2, "area": "Taman Desa", "gabung": "bunga1" } ],
  "lv9": [ ],
  "catatan": "ringkasan tiap area"
}
```
`lv8` dan `lv9` masing-masing daftar **lengkap** untuk level itu. Benda yang tetap di tempatnya ditulis sama persis di keduanya.

## Uji
- Jalankan `python3 periksa_hiasan.py Panen_Jaya_21_Peta.json Ukuran.json` dan perbaiki sampai **0 pelanggaran**. Kirim keluarannya apa adanya.
- Render dari kamera game: tiap area denah dengan Nara, dan seluruh farm Lv8 dan Lv9.
- Render 18 model lama: sebelum dan sesudah, berdampingan.

## Serahkan
Satu ZIP (`Panen_Jaya_21.zip`): `GLB/` (33 berkas, node akar sama dengan nama aset), `Panen_Jaya_21_Peta.json`, `Palet_21.png`, `Ukuran.json` dengan susunan
`{"assets": {"tree_1": {"sizeXYZ": [], "minXYZ": [], "maxXYZ": [], "triangles": 0, "localMarkers": {}}}}` (skala paket), hasil pemeriksa, gambar denah Lv8 dan Lv9, gambar uji,
`.blend` sumber, dan catatan teknis.
