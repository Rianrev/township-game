# Panen Jaya 04 • Kit pembeli modular

Model mengikuti proporsi Pasar Pagi. Wajah, pakaian, prop dan gerakan memakai sumber Bimo, Lila, Sari serta Joko dari paket 02, dengan potongan baru dan penyesuaian bentuk. File asli tetap terpisah. Semua ukuran memakai meter sebelum skala global. GLB memakai Y ke atas, +Z ke depan. Di Blender, Z ke atas dan −Y ke depan. Tinggi istirahat 1,763–1,917 m bergantung pada rambut dan topi.

## Mulai

Buka Panen_Jaya_04.blend di Blender 4.3.2 atau versi kompatibel. Contoh pertama sudah dirakit pada pose BasketIdle. Gunakan Material Preview atau F12, lalu Space untuk memutar. Di Outliner samakan ikon mata dan kamera pada potongan yang diaktifkan. Ubah warna di node Warna pada material slot. Sumber berisi satu rig, tujuh aksi, 54 mesh modular serta keranjang dan koin. Di Text Editor tersedia BACA_DULU.txt dan salinan manifest.

Untuk Three.js gunakan GLB per kategori. Jika dibuka sendiri, satu GLB menampilkan seluruh pilihan kategori pada posisi yang sama. Tampilan itu berfungsi sebagai pustaka untuk perakitan saat game berjalan. Untuk melihat satu pembeli, gunakan .blend atau fungsi buat.

| Berkas | Isi |
|---|---|
| Body.glb | Badan M dan F masing-masing 8 potongan. Gerak, keranjang dan koin |
| Head.glb | 6 wajah, termasuk kumis, jenggot, bintik pipi, anting dan variasi mata |
| Hair.glb | 10 pilihan termasuk cepak, ikal, bob, sanggul, kuncir, panjang, botak, kerudung, belah dan kepang |
| Top.glb | Kaus, kemeja, jaket, hoodie, kardigan, kebaya, polo |
| Bottom.glb | Celana panjang, pendek, kargo, rok, sarung |
| Shoes.glb | Kets, sandal tertutup, bot, sepatu kerja |
| Hat.glb | Bucket, baret, peci, jerami, headphone dan kacamata. Pilih maksimal satu |
| manifest.json | Aturan, palet, biaya mesh, daftar tulang, klip dan 12 resep contoh |
| pembeli.mjs | Pemilih acak, pemeriksa aturan, pembuat palet dan penggabung mesh untuk Three.js |

### Aturan perakitan

Pilih M atau F. Pilih satu dari setiap kategori wajib, lalu nol atau satu dari Hat. Acc_ termasuk kategori Hat. Periksa bodies dan incompatible di kedua arah. Nama dalam hide belum memiliki akhiran badan. Tambahkan _M atau _F sesuai pilihan, kemudian hilangkan bagian kulit itu. Bagian badan meliputi torso, lengan atas dan bawah, tangan, paha, betis, kaki, serta leher. Kuncir dan kepang mengikuti tulang kepala. Rok dan sarung memakai lipatan berbobot ke kedua kaki tanpa simulasi kain. Bentuk pangkal dan ketebalan tangan, leher serta anggota badan membedakan M dan F. Semua potongan memakai urutan 19 joint dan matriks bind identik.

Material asal menggunakan Fixed dan satu slot abu-abu 64 × 64 tertanam, nearest. Enam slot adalah Skin, Hair, Top, Bottom, Shoes, Hat. Setiap slot mendapat 10–12 warna. Helper menyatukan palet ke tekstur 8 × 16 per pembeli untuk menggambar semua potongan sebagai satu SkinnedMesh. Properti terpisah. Material Fixed pada keranjang dan koin dipakai bersama. Jangan mengubah material yang dibagikan secara global.

### Contoh pemakaian

Gunakan instance GLTFLoader dan fungsi clone dari SkeletonUtils milik proyek. URL folder harus diakhiri garis miring. Jika game punya loader sendiri, opsi load menerima jalur relatif seperti GLB/Body.glb dan harus mengembalikan hasil GLTFLoader lengkap. Manifest yang sudah dibaca dapat diberikan lewat opsi json.

```js
import { muatKit } from './pembeli.mjs'
const kit = await muatKit({
  THREE, loader, clone: SkeletonUtils.clone,
  url: new URL('./assets/characters/tugas04/', document.baseURI)
})
const p = kit.buat(kit.manifest.examples[0]) // atau kit.buat() untuk mengacak
scene.add(p.model)
p.model.scale.setScalar(0.85) // hanya jika induk belum memperkecil karakter
p.aksi.Idle.stop()
p.aksi.BasketWalk.reset().play()
// Di loop gambar yang sudah ada, gunakan delta dalam detik
p.mixer.update(dt)
// Tempel barang pada p.basketTop selama klip Basket.
// Panggil p.dispose() ketika pembeli dikeluarkan permanen.
```

Jangan mengubah resep pembeli aktif tiap frame. Gunakan ulang model melalui pool untuk mengurangi alokasi pada HP. Fungsi buat mengembalikan model, mesh, mixer, aksi, basketTop, pilihan dan dispose. Fungsi acak dapat menggunakan RNG yang mengembalikan nilai dari 0 hingga kurang dari 1. Fungsi daftar mengembalikan nama mesh setelah filter. Clip lari berada di tempat, satu siklus 0,55 detik. Laju nominal skala game 3,825 m/detik pada 1×. Kecepatan pemutaran mengikuti laju horizontal aktual dibagi 3,825.

| Klip | Detik | Awal strip Blender, 24 fps |
|---|---:|---:|
| Idle | 3 | 1 |
| Walk | 1 | 73 |
| Run | 0,55 | 121 |
| BasketIdle | 3 | 187 |
| BasketWalk | 1 | 259 |
| BasketRun | 0,55 | 307 |
| Pay | 2 | 373 |

Gunakan Pay satu kali. Basket_Pembeli mengikuti ItemSocket, isi keranjang mengikuti BasketTop. Coin_Pembeli mengikuti CoinSocket. Pakai nama socket apa adanya. Nama tulang kiri dan kanan memakai titik di GLB. GLTFLoader dapat menghapus titik saat mengurai nama. Helper memakai urutan indeks tulang. Tekukan lutut dikurangi pada fase ayun lari untuk mengurangi perpotongan betis dengan pakaian. Durasi klip dan gerakan keranjang dipertahankan.

## Verifikasi dan batas uji

- Ketujuh file di bawah 700 KB dan lolos Khronos glTF Validator tanpa error maupun peringatan. Bobot skin, indeks tulang, matriks bind, palet, awal dan akhir loop, serta segitiga dibaca ulang dari file ekspor.
- Enumerasi menemukan 61.680 kombinasi yang sah menurut manifest sebelum variasi warna. Rentang 5.160–8.476 segitiga per karakter lengkap sudah menghitung 540 segitiga keranjang dan 224 koin. Batas 8.500. Rincian setiap potongan ada dalam manifest.
- Contoh 01–12 menggunakan pengacakan terarah dengan seed 408 agar seluruh kategori terwakili. Pada 12 contoh dilakukan pemeriksaan geometri di Blender pada tujuh klip, termasuk 61 sampel per siklus lari. Pemeriksaan berfokus pada telapak, lengan bawah dan betis terhadap bagian utama atasan dan bawahan. Bidang sambungan lengan, ujung pakaian dan leher dikecualikan. Tidak terdeteksi perpotongan dalam sampel akhir yang diperiksa.
- Three.js r187 di Node.js memuat rig untuk 24 instance, menguji 1.000 pilihan acak, dan memeriksa pose animasi pada 12 contoh. Uji WebGL Chromium terpisah memperlihatkan empat pembeli per adegan. Gambar kamera Blender menggunakan 53°, jarak 24 m dan FOV vertikal 36°, dengan potongan tengah. Gambar serta video disediakan terpisah.
- Seluruh kombinasi dihitung untuk anggaran dan kompatibilitas, tetapi pemeriksaan visual gerak hanya memakai sampel. Integrasi proyek, transisi animasi dalam game, benturan seluruh kombinasi, perangkat Android dan laju frame 20+ pembeli pada HP belum diuji.
