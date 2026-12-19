# Tugas 13: desa yang hidup di sekitar farm (rumah, kendaraan, hiasan desa, burung)

Farm Panen Jaya dikelilingi pagar. Di utara farm ada jalan aspal yang membentang ke arah X, dengan trotoar di kedua sisinya.
Di luar pagar sekarang hanya ada rumput, pohon, dan semak. Game akan **menyusun desa secara otomatis (prosedural)** di luar
pagar: deretan rumah di seberang jalan dan di sisi farm, kebun, lampu jalan, bangku, mobil yang lewat di jalan, warga yang
berjalan di trotoar (memakai karakter pembeli yang sudah ada), serta burung dan kupu-kupu. Tujuannya supaya dunia terasa hidup.

Gaya: kampung Indonesia yang ramah dan berwarna, sama dengan paket Pasar Pagi dan tugas 09 (lampirkan
`assets/models/tugas09/GLB/hall.glb`, `truck.glb`, `tree_1.glb` sebagai acuan gaya dan skala, juga gambar contoh susunan
tugas 09). Tidak meniru game, bangunan, kendaraan, atau merek nyata tertentu. Tanpa logo dan tanpa tulisan.

**Hemat itu wajib.** Game berjalan di browser HP dan sudah terasa berat saat banyak benda di layar. Game memakai material
Lambert (tanpa PBR), jadi cukup satu tekstur palet 64 × 64 per aset. Di layar bisa tampil sekitar 20 rumah, 6 mobil, 30 hiasan
desa, dan 10 burung sekaligus. Patuhi anggaran segitiga di bawah.

Semua ukuran dalam skala paket (ukuran game ÷ 0,85), mengikuti `01_prompt_dasar.md` bagian "Aset non-karakter".

## Tahap 1: rumah (`house_1` .. `house_6`)
Enam rumah kecil yang berbeda, bisa diputar game dan diwarnai ulang, misalnya:
1. rumah tembok dengan atap genteng dan teras kecil,
2. rumah panggung kayu dengan tangga,
3. warung kecil dengan etalase dan tenda (kanopi) di depan,
4. rumah dua lantai yang sempit,
5. rumah dengan garasi atau beranda samping,
6. lumbung atau gudang padi kecil.

- Tapak **maks** 7,0 (X) × 6,0 (Z), tinggi kira-kira 4–6. Titik asal di tanah, di tengah tapak. Depan (pintu) menghadap +Z.
  Teras atau tangga boleh menonjol sampai z +1,5 di luar tapak.
- Empty `DoorPoint` di tanah, tepat di depan pintu (tempat warga masuk atau keluar).
- Warung: bidang `SignArea` di papan atas etalase (game menulis nama warung).
- Material: `Fixed` (palet berwarna) + `WallPaint` (dinding, tekstur palet versi abu-abu terang, diwarnai game). Atap dan
  kusen tetap di `Fixed`. Maks 2 material.
- **Maks 1.200 segitiga** per rumah. Jendela boleh dicat di tekstur (tidak perlu dibentuk geometri).
- Sebutkan 6 warna dinding yang disarankan (hex) di `Palet.json` (`wallTint`).

Berhenti setelah tahap 1. Kirim render dari kamera game: deretan 6 rumah di seberang jalan aspal, dengan Nara dan
`truck.glb` sebagai acuan ukuran.

## Tahap 2: kendaraan (`car_1` .. `car_3`, `scooter`)
- `car_1` mobil kota kecil, `car_2` minibus/van keluarga, `car_3` pikap kecil beda dari `truck` tugas 09. `scooter` sepeda
  motor matik tanpa pengendara.
- Mobil: panjang kira-kira 3,6–4,2, **lebar maks 1,65** (satu lajur jalan selebar 1,76), tinggi kira-kira 1,5–1,9.
  Scooter: panjang ±1,8, lebar ±0,7, tinggi ±1,1.
- Menghadap +X (depan kendaraan di +X), seperti `truck` tugas 09. Titik asal di tanah, di tengah tapak.
- Roda mesh terpisah dengan titik asal di porosnya (game memutarnya): mobil `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`
  (L di −Z, R di +Z); scooter `Wheel_F`, `Wheel_R`. Sumbu putar roda = Z lokal.
- Material: `Fixed` + `CarPaint` (badan mobil, palet abu-abu terang, diwarnai game). Kaca buram biru muda (tanpa
  transparansi). Sebutkan 6 warna badan yang disarankan di `Palet.json` (`carTint`).
- **Maks 1.200 segitiga** per mobil (roda termasuk), **maks 600** untuk scooter.

Berhenti setelah tahap 2. Kirim render kamera game: keempat kendaraan di jalan aspal (dua lajur), dengan Nara.

## Tahap 3: hiasan desa, pohon tambahan, burung, kupu-kupu
| Aset | Bentuk | Ukuran kira-kira | Segitiga maks |
| --- | --- | --- | --- |
| `lamp_post` | lampu jalan sederhana | tinggi 3,5 | 150 |
| `bench` | bangku kayu taman | 1,6 × 0,5, tinggi 0,8 | 150 |
| `well` | sumur timba dengan atap kecil | 1,4 × 1,4, tinggi 2,2 | 300 |
| `cart` | gerobak dorong pedagang | 1,6 × 0,9, tinggi 1,3 | 300 |
| `bicycle` | sepeda ontel diparkir | panjang 1,7 | 300 |
| `planter` | pot besar dengan tanaman | 0,7 × 0,7, tinggi 0,9 | 120 |
| `garden_bed` | bedeng kebun sayur | 2,4 × 1,2, tinggi 0,4 | 250 |
| `tree_4` | pohon kelapa | tinggi 5,5 | 300 |
| `tree_5` | pohon pisang | tinggi 3,0 | 250 |

- Penanda: `lamp_post` punya Empty `LightPoint` di bola lampunya; `bench` punya Empty `SitPoint` di tengah dudukan.
- Satu material `Fixed` per aset.
- **Burung (`bird`) dan kupu-kupu (`butterfly`) tanpa kerangka (armature).** Game mengepakkan sayap dengan memutar mesh,
  jadi tiap aset terdiri dari mesh terpisah: `bird` = `Body`, `WingL`, `WingR`; `butterfly` = `WingL`, `WingR` (badan kecil
  menyatu dengan salah satu sayap atau mesh `Body` ketiga). Titik asal tiap sayap tepat di sendi bahunya, sumbu kepak = X lokal,
  sayap terbentang ke ±X saat rotasi 0. Menghadap +Z. Burung: rentang sayap ±0,45, **maks 120 segitiga**. Kupu-kupu: rentang
  ±0,18, **maks 40 segitiga**. Tanpa animasi di GLB.

Berhenti setelah tahap 3. Kirim render kamera game: sudut desa dengan dua rumah, lampu jalan, bangku, sumur, gerobak,
sepeda, pot, bedeng, pohon kelapa dan pisang, dua burung dan dua kupu-kupu (sayap sedikit terangkat), dengan Nara.

## Serahkan (satu ZIP `Panen_Jaya_13.zip`)
- `GLB/` satu GLB per aset (nama file = nama aset, node akar dengan nama persis), `.blend` sumber.
- `Ukuran.json` dengan format yang sama seperti tugas 09: daftar `assets` berisi `file`, `material`, `sizeXYZ`, `minXYZ`,
  `maxXYZ`, `triangles`, `limit`, `trianglesPerMesh`, `localMarkers` (posisi tiap penanda dan roda).
- `Palet.json` dengan `wallTint` dan `carTint`.
- `CATATAN.md`: ukuran, segitiga, arah, penanda, dan cara mewarnai ulang.
- Gambar uji tiap tahap.
