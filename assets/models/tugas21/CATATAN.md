# Panen Jaya 21A • Hiasan lama

Tahap 2 dari 4. Paket ini menggantikan 18 hiasan lama di desa dan farm. Gunakan nama berkas dan nama node yang sama seperti di paket asal. Tidak ada perubahan denah dalam paket ini. Model baru dan denah final menyusul pada tahap 3 dan 4.

## Petunjuk untuk Claude Code

- Setiap berkas GLB berisi satu node akar identitas, satu mesh dan satu material Fixed. Arah depan +Z, atas +Y, pusat tapak di Y = 0. Satuan meter dalam skala paket. Terapkan faktor 0,85 dari game satu kali seperti pada hiasan lama.
- Pertahankan penanda SitPoint di bench (0, 0.4375, 0.037) dan LightPoint di lamp_post (0, 2.925, 0). Posisi tersebut diukur relatif terhadap akar, sebelum faktor skala game.
- Semua berkas memakai salinan tertanam Palet_21.png yang sama. Jika menggunakan material bersama di three.js, gunakan map dari satu GLB untuk semua, dengan kanal UV pertama, nearest, warna dasar putih, kedua sisi terlihat dan tanpa transparansi. Beberapa kelopak dan jari-jari roda memakai bidang dua sisi.
- Untuk mengganti hiasan, ambil hanya GLB yang namanya sama. Jangan pasang galeri Blender sebagai satu objek di dunia game. Lampu taman memakai warna kuning buram. Pencahayaan dinamis tetap diatur game.
- Sumber/Hiasan_21A.blend dibuat dengan Blender 4.3.2. Galeri menampilkan instans koleksi. Untuk mengedit, sembunyikan “01 • Galeri 18 hiasan”, aktifkan “02 • Sumber per aset” dan tampilkan koleksi satu model saja karena seluruh sumber berpusat di origin. Pilih hierarki akar termasuk penanda saat mengekspor ulang.
- Palet 64 × 64 berisi 64 petak warna. Gunakan palet ini kembali untuk tahap berikutnya. Berkas Ukuran.json memuat dimensi, batas koordinat, hitungan segitiga, ukuran berkas dan penanda masing-masing GLB.

## Hasil pengukuran GLB

Angka dalam meter skala paket, memakai titik desimal. Setiap baris mewakili satu mesh.

| Aset | Lebar X | Tinggi Y | Kedalaman Z | Segitiga | Batas |
| --- | ---: | ---: | ---: | ---: | ---: |
| tree_1 | 2.4377 | 3.6341 | 2.4047 | 412 | 420 |
| tree_2 | 2.2435 | 3.8118 | 2.2341 | 412 | 420 |
| tree_3 | 2.1871 | 3.4812 | 2.3035 | 456 | 460 |
| bush_1 | 1.1859 | 0.9282 | 1.0588 | 186 | 200 |
| bush_2 | 1.1859 | 0.9282 | 1.0588 | 184 | 200 |
| hay | 1.1788 | 1.0623 | 1.0612 | 220 | 220 |
| tuft | 0.4976 | 0.1753 | 0.5353 | 64 | 70 |
| flowers | 0.3647 | 0.3153 | 0.3800 | 70 | 70 |
| stone | 0.5482 | 0.1976 | 0.3835 | 60 | 70 |
| lamp_post | 0.7200 | 3.5235 | 0.6235 | 200 | 220 |
| bench | 1.6000 | 0.8059 | 0.5376 | 176 | 200 |
| well | 1.4565 | 2.2471 | 1.4165 | 368 | 380 |
| cart | 1.6094 | 1.3482 | 0.9082 | 372 | 380 |
| bicycle | 1.6706 | 1.0071 | 0.4882 | 340 | 340 |
| planter | 0.6729 | 0.9612 | 0.6365 | 180 | 180 |
| garden_bed | 2.4000 | 0.4247 | 1.2000 | 312 | 320 |
| tree_4 | 3.9094 | 5.3447 | 3.7529 | 396 | 420 |
| tree_5 | 2.4553 | 2.9753 | 2.5565 | 420 | 420 |

Sebanyak 4.828 segitiga untuk satu salinan dari setiap model. Semua batas individu terpenuhi. Tidak ada rig, tulang, klip animasi, kamera, lampu atau bidang tanah di GLB.

## Uji

Seluruh model dibuka ulang di Blender dan dibandingkan dengan GLB awal. Pemeriksaan meliputi tampak depan, samping, sudut kamera game 53° bersama Nara, dimensi terhadap zona_21.json, kesamaan palet, nama akar, penanda dan jumlah segitiga. Pratinjau dikirim terpisah.

Simulasi denah menggunakan 18 hasil ekspor dan 15 ukuran konsep beserta batas segitiga dari prompt. Hasil sementara periksa_hiasan.py adalah sebagai berikut.

```
Farm Lv8: 106 benda, 33 jenis, 25280 segitiga, 0 pelanggaran
Farm Lv9: 148 benda, 33 jenis, 34732 segitiga, 0 pelanggaran
```

Denah perlu diuji kembali setelah 15 GLB tambahan selesai. Integrasi di game, titik interaksi saat dimainkan dan performa HP fisik belum diuji.

# Panen Jaya 21B · 15 hiasan baru

## Memasang di Three.js

Setiap berkas dalam GLB/ berisi satu aset. Ambil node akar berdasarkan nama berkas tanpa ekstensi. Semua akar memiliki posisi nol, rotasi nol dan skala satu. Titik asal berada di tengah tapak, pada tanah. Arah depan +Z, atas +Y. Angka di Ukuran.json memakai meter skala paket, dalam urutan X, Y, Z. Saat menempatkan objek, kalikan skala paket dengan 0,85 satu kali dan terapkan pengali skala dari denah. Posisi denah sudah dalam meter game.

- Gunakan satu material Lambert bersama untuk semua bagian dengan tekstur palet sRGB, filter nearest, dua sisi, buram. Tiap GLB menyematkan PNG 64 × 64 yang identik dengan Palet_21.png di 21A. Satukan referensi material Fixed setelah pemuatan agar tidak membuat salinan material untuk setiap model.
- Untuk menyambung hedge, garden_fence dan stepping_stones, geser pusat berikutnya sejauh 2,40 m sepanjang X lokal. Dalam game jaraknya 2,04 m pada pengali skala 1. Putar seluruh deret 90° untuk jalur utara–selatan.
- Bukaan garden_arch selebar 1,616 m hingga ketinggian 2 m pada skala paket. Jika memakai collider, pisahkan kedua tiang supaya bagian tengah dapat dilalui. Pada pengali 1 lebarnya sekitar 1,374 m di game. Sesuaikan dengan lebar collider pemain.
- Jika menggabungkan geometri statis, pisahkan Spin_1 agar baling-baling tetap dapat berputar. Titik poros lokal berada di (0, 4.427, 0.881). Nilai ini sudah tersimpan pada mesh Spin_1. Jangan menambahkan offset kedua.

Contoh putaran kincir 6 rpm. Panggil fungsi putar dari loop game dengan selang waktu dalam detik.

```js
const rotor = windmill.getObjectByName('Spin_1')
function putar(dt) {
  rotor.rotation.z = (rotor.rotation.z + Math.PI * 0.2 * dt) % (2 * Math.PI)
}
```

## Sumber dan ukuran

Buka Sumber/Hiasan_21B.blend di Blender 4.3.2 atau versi yang kompatibel. Galeri menampilkan 15 instans. Untuk menyunting satu model, sembunyikan galeri lalu aktifkan hanya subkoleksi yang diperlukan di “02 • Sumber per aset”. Aset asli berada di titik nol. Ekspor akar beserta anaknya menggunakan glTF Binary dengan +Y ke atas. Seluruh hiasan tanpa tulang dan tanpa klip animasi.

| Aset | Tapak X × Z (m) | Tinggi (m) | Segitiga per mesh | Total / batas |
| --- | --- | ---: | --- | ---: |
| `fountain` | 2,8 × 2,8 | 2,4 | `fountain_mesh` 448 | 448 / 450 |
| `pond` | 5 × 3,6 | 0,4 | `pond_mesh` 389 | 389 / 400 |
| `gazebo` | 3,2 × 3 | 3,4 | `gazebo_mesh` 632 | 632 / 650 |
| `windmill` | 2 × 2,114 | 5,351 | `Spin_1` 200 + `windmill_mesh` 330 | 530 / 550 |
| `scarecrow` | 1,4 × 0,5 | 2 | `scarecrow_mesh` 256 | 256 / 260 |
| `flower_bed` | 2,4 × 1,2 | 0,5 | `flower_bed_mesh` 268 | 268 / 280 |
| `flower_round` | 2,2 × 2,2 | 0,6 | `flower_round_mesh` 299 | 299 / 300 |
| `hedge` | 2,4 × 0,6 | 0,9 | `hedge_mesh` 108 | 108 / 120 |
| `garden_fence` | 2,4 × 0,15 | 0,65 | `garden_fence_mesh` 86 | 86 / 90 |
| `garden_arch` | 2,4 × 0,7 | 2,8 | `garden_arch_mesh` 312 | 312 / 320 |
| `stepping_stones` | 2,4 × 0,9 | 0,06 | `stepping_stones_mesh` 80 | 80 / 90 |
| `fruit_crates` | 1,4 × 1 | 1 | `fruit_crates_mesh` 260 | 260 / 280 |
| `beehives` | 1,7 × 0,8 | 1,1 | `beehives_mesh` 212 | 212 / 220 |
| `banner_pole` | 0,9 × 0,5 | 3,4 | `banner_pole_mesh` 144 | 144 / 160 |
| `log_seat` | 2,2 × 2,2 | 0,8 | `log_seat_mesh` 240 | 240 / 260 |

Jumlah 4.264 segitiga untuk masing-masing satu instans dari 15 model. Ukuran windmill pada tabel diukur saat diam. Untuk seluruh putaran, cadangkan lebar 2,112 m dan tinggi 5,483 m pada skala paket.

## Pemeriksaan

- Kelima belas GLB lolos batas ukuran dan segitiga masing-masing. Nama akar, transformasi, UV palet, segitiga, sumbu putar dan dimensi diperiksa dari berkas ekspor. Tidak ada kamera atau lampu dalam GLB.
- Baling-baling diuji pada 360 posisi berjarak 1°. Ruang bebas pada arah Z dari badan dan atap minimal 0,031 m di luar sambungan poros.
- Ketiga modul sepanjang 2,40 m memiliki ujung X di −1,20 dan +1,20 m. Posisi sambungan diperiksa dalam contoh jalur taman.
- GLB diimpor kembali ke Blender untuk tampak depan, samping serta simulasi kamera 53°, jarak 24 m, FOV 36° bersama Nara. Lembar koleksi menyesuaikan ukuran per gambar. Gunakan lembar kamera untuk membandingkan skala.
- Belum diuji dalam aplikasi Three.js Panen Jaya, termasuk tabrakan karakter, performa HP dan kendali putaran saat bermain. Denah Lv8 dan Lv9 beserta pemeriksaannya masuk Tahap 4.

Simpan Ukuran.json dari 21A dan 21B secara terpisah hingga penggabungan. Masing-masing hanya memuat aset tahapnya sendiri. Gambar pratinjau disediakan terpisah.

# Panen Jaya 21C · Denah Farm Lv8 dan Lv9

## Pemasangan untuk Claude Code

1. Gunakan 18 GLB dari 21A dan 15 GLB dari 21B. Paket 21C menyediakan data penempatan untuk kedua level dan sumber Blender denah. Gunakan Ukuran.json dari 21C untuk pemeriksaan karena mencakup semua 33 model. Jangan ubah lokasi bangunan, petak, pagar utama, jalan, sawah atau kandang.
2. Baca Panen_Jaya_21_Peta.json. Pilih satu daftar lengkap, lv8 atau lv9. Saat berganti level, bersihkan grup hiasan lama lalu pasang daftar baru atau gunakan kembali 84 entri identik. Lv9 memiliki 64 entri baru atau berpindah dan 22 entri Lv8 tidak dipakai lagi.
3. Gunakan X ke timur, Y ke atas, Z ke selatan. Arah depan +Z. Posisi sudah dalam meter game. Terapkan faktor 0,85 hanya pada ukuran model. Jika prefab sudah diperkecil oleh loader, cukup kalikan dengan skala entri.
4. Setiap GLB memakai material Fixed buram dua sisi dan palet sRGB 64 × 64 tertanam yang sama. Gunakan satu MeshLambertMaterial bersama, filter nearest, warna dasar putih. Gunakan geometri bersama untuk pengulangan aset identik. Pertahankan penanda lokal SitPoint pada bench dan LightPoint pada lamp_post. Semua GLB tanpa tulang, klip animasi, kamera dan lampu.
5. Pisahkan rotor kincir dari penggabungan mesh statis. Spin_1 berada di poros lokal (0, 4.427, 0.881). Putar terhadap Z lokal. Ukuran diam ada di Ukuran.json. Lebar sapuan 2,112 m dan tinggi maksimum 5,483 m dalam skala paket.
6. Batu pijakan dapat diinjak. Gunakan dua collider untuk tiang garden_arch agar lorong tengah terbuka. Lebar bersih 1,616 m pada skala paket. Properti gabung hanya menandai pertemuan sengaja antara gerbang dan dua sisi pagar Taman Pancuran. Pasang ketiganya.

Contoh Three.js dengan prefab mentah dan grup khusus hiasan yang masih kosong. Ambil prefab dari cache GLB yang sudah dimuat. Simpan daftar rotor per level.

```js
const rotors = []
for (const o of plan['lv' + level]) {
  const item = prefabs.get(o.model).clone(true)
  item.position.set(o.x, 0, o.z)
  item.rotation.y = THREE.MathUtils.degToRad(o.rotasi)
  item.scale.setScalar(0.85 * o.skala)
  decorations.add(item)
  if (o.model === 'windmill') rotors.push(item.getObjectByName('Spin_1'))
}
function updateDecorations(dtSeconds) {
  for (const rotor of rotors) rotor.rotation.z += 0.2 * Math.PI * dtSeconds
}
```

## Denah dan pengujian

Lv8 memuat 106 dari 110 benda dan 24.849 dari 26.000 segitiga. Lv9 memuat 148 dari 150 benda dan 34.065 dari 36.000 segitiga. Angka ini khusus hiasan. Kedua level memakai semua 33 jenis model.

Jalankan dari direktori hasil ekstraksi dengan Python 3.

```
python3 periksa_hiasan.py Panen_Jaya_21_Peta.json Ukuran.json
```

Keluaran asli tersimpan dalam Hasil_Pemeriksaan.txt.

Uji akses tambahan memakai kisi 2,5 cm, empat arah, dari (4,725, 11,60) dengan radius bebas 0,613 m untuk koridor 1,2 m. Uji menganggap jalan, petak dan batu pijakan dapat dilalui, pohon menghalangi selebar batang sesuai pemeriksa, gapura menghalangi hanya pada tiang. Batas hiasan lain memakai persegi panjang berotasi. Tabel memuat jumlah per area dan satu titik yang terjangkau di masing-masing area dalam meter game. Koordinat ditulis (x, z) dengan titik desimal.

| Area | Lv8 | Titik Lv8 | Lv9 | Titik Lv9 |
| --- | ---: | --- | ---: | --- |
| Serambi Toko | 6 | (-14.8, -6.1) | 6 | (-14.8, -6.1) |
| Taman Pancuran | 14 | (1.0, 8.225) | 14 | (1.0, 8.225) |
| Saung Teratai | 16 | (18.475, -6.35) | 22 | (18.475, -6.35) |
| Kebun Jeruk | 22 | (27.575, -4.575) | 35 | (27.575, -4.575) |
| Kebun Dapur | 17 | (-10.95, 24.0) | 23 | (-10.95, 24.0) |
| Pelataran Sumur | 13 | (-2.2, 24.3) | 13 | (-2.2, 24.3) |
| Kampung Madu | 10 | (17.65, 23.6) | 10 | (20.8, 26.05) |
| Bukit Kincir | 8 | (29.35, 22.5) | 16 | (29.35, 22.5) |
| Taman Singgah | 0 | — | 9 | (8.475, 8.5) |

## Sumber Blender

- Sumber/Denah_21.blend memiliki scene Farm Lv8 dan Farm Lv9. Pilih scene di bilah atas dan lihat koleksi per area. Bidang acuan memakai batas zona, hijau untuk lahan, kuning untuk jalan, biru untuk barang dan petak, serta cokelat untuk fasilitas. Seluruh hiasan adalah instans yang merujuk pada GLB terimpor. Koordinat Blender adalah (x, −z, 0) dengan rotasi di sumbu Z. Perubahan di Blender tidak otomatis memperbarui JSON.

Gambar denah tersedia terpisah. Pengujian langsung di game dan perangkat HP belum dilakukan.
