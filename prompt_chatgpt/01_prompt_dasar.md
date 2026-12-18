# Arahan seni dan syarat teknis: aset untuk game "Panen Jaya"

Bertindaklah sebagai 3D artist dan technical artist untuk game arcade idle pertanian saya, "Panen Jaya" (three.js, dimainkan
di HP). Enam karakter terlampir (Nara, Raka, Bimo, Lila, Sari, Joko dari paket "Pasar Pagi" yang kamu buat sebelumnya)
adalah acuan gaya untuk SEMUA aset baru: karakter, hewan, barang, bangunan, dan lingkungan harus terasa satu dunia.
Jangan mengubah enam aset asli kecuali saya minta. Jawab dalam bahasa Indonesia.

## Gaya (sama dengan paket Pasar Pagi)
- Kartun 3D hangat, berisi, membulat; siluet sederhana, bidang lebar, sudut tumpul, permukaan halus.
- Manusia: tinggi total ±3,2 × jarak dagu–puncak kepala/topi. Mata oval besar dengan bagian putih, iris gelap dan titik
  pantul, alis tebal, hidung kecil, senyum tipis, pipi bulat. Rambut dari beberapa massa besar, bukan helaian.
- Setiap karakter punya SATU ciri yang terbaca dari atas (topi, rambut, aksesori, warna). Satu warna dominan, satu
  pendamping, aksen kecil. Harus menonjol di atas rumput hijau (#7CC95A) dan tanah cokelat.
- Material matte, warna lokal bersih. Volume dari bentuk, bukan dari bayangan yang dilukis. Tanpa garis tepi hitam,
  tanpa tekstur foto.
- Jangan meniru karakter, logo, atau desain dari game/film/merek yang sudah ada. Kalau sebuah desain mulai mirip tokoh
  terkenal, ubah kombinasi warna, topi, atau rambutnya.

## Syarat teknis WAJIB (supaya bisa langsung dipasang di game)
1. **Format:** satu `.glb` per aset + `.blend` sumbernya. glTF Y ke atas, 1 unit = 1 meter. Karakter menghadap +Z di GLB
   (-Y di Blender). Titik asal di tanah, di tengah antara kedua kaki (bangunan: lihat tugas).
2. **Skala:** sama dengan paket Pasar Pagi (karakter dewasa ±1,85 m). Game memperkecil semuanya ×0,85, jadi jangan
   mengubah skala sendiri. Selalu cek berdampingan dengan minimal satu dari enam karakter acuan.
3. **Material:** SATU material dengan tekstur palet PNG 64 × 64 tertanam (filter nearest), seperti paket Pasar Pagi.
   Game menggambar dengan material Lambert (hanya warna difus): roughness, specular, normal map, emissive, dan vertex
   color DIABAIKAN. Semua warna harus ada di tekstur palet. Jangan memakai tekstur lain.
4. **Rig karakter:** nama tulang sama dengan Bimo/Lila/Sari/Joko: Root, Hips, Spine, Head, CoinSocket, ItemSocket,
   UpperArm/Forearm/Hand.L/.R, Thigh/Shin/Foot.L/.R, ditambah StackSocket atau BasketTop (lihat poin 6). Tulang aksesori
   boleh ditambah (seperti Ponytail pada Nara) asal yang lain tetap.
5. **Klip animasi (nama persis, huruf besar-kecil sama, di tempat/in place, 24 fps, berulang mulus):**
   - Semua orang: Idle (3 dtk), Walk (1 dtk), **Run** (lihat tugas 02).
   - Pemain dan pegawai (barang ditumpuk di PUNGGUNG): **BackIdle** dan **BackRun**.
   - Pembeli (barang ditumpuk di KERANJANG BELANJA yang dibawa di depan): **BasketIdle**, **BasketWalk**, **BasketRun**,
     dan Pay (2 dtk, sekali main).
   Mulai dan akhiri setiap klip di pose yang sama.
6. **Barang bawaan:** game membuat tumpukan barangnya sendiri (ikat padi, telur, botol susu), jadi model TIDAK boleh berisi
   barang dagangan.
   - Pemain dan pegawai: tambahkan tulang **StackSocket** di punggung atas (titik dasar tumpukan, sumbu Y ke atas, ±0,12 m
     di belakang punggung). Saat BackIdle/BackRun badan condong ke depan ±10° dan kedua tangan memegang tali ransel di
     bahu. Tidak ada peti di tangan.
   - Pembeli: keranjang belanja kosong (mesh terpisah, akhiran `Basket_`) di **ItemSocket**, dipegang kedua tangan di depan
     perut, ±0,3 m di depan badan, alas datar ±0,45 × 0,3 m. Tambahkan tulang **BasketTop** di tengah mulut keranjang
     (sumbu Y ke atas): game menumpuk barang mulai dari titik itu. Koin terpisah di **CoinSocket**.
7. **Anggaran:** badan berpakaian ≤ 8.300 segitiga, properti terpisah ≤ 1.500. Ukuran `.glb` ≤ 700 KB. Puluhan karakter
   tampil bersamaan di HP.
8. **Nama:** node akar = nama aset (mis. `Kasir_Rina`), mesh badan = nama yang sama tanpa spasi, properti diberi akhiran
   nama aset (mis. `Basket_Rina`).

## Aset non-karakter (barang, hewan, bangunan, lingkungan, petak: tugas 05–10)
Poin 4–6 di atas (rig, klip, dan barang bawaan orang) tidak berlaku untuk aset ini, kecuali tugasnya menyebut.
- **Arah:** depan aset (sisi yang dilihat kamera dan pemain) menghadap +Z di GLB (-Y di Blender); +X = kanan di layar.
  Kamera melihat dari arah +Z, dari atas depan.
- **Skala:** semua ukuran di tugas sudah dalam skala paket (ukuran game ÷ 0,85). Kalau `assets.glb` (model lama) dilampirkan,
  ukurannya ukuran game: kalikan 1,18 untuk membandingkan. Pakai model lama hanya sebagai acuan ukuran dan tata letak,
  bukan gaya.
  - Ukuran bertanda **tepat** wajib diikuti (±2 cm): game menumpuk dan menaruh barang berdasarkan ukuran itu.
  - Ukuran **kira-kira** boleh bergeser ±10 %.
  - Ukuran **maks** tidak boleh dilewati.
- **Titik asal:** di tanah, di tengah tapak, kecuali tugas menyebut lain. Node akar tanpa transform (posisi 0, rotasi 0,
  skala 1); game yang menaruhnya.
- **Penanda untuk game:** Empty (Plain Axes) dengan nama persis seperti di tugas, anak dari node akar, tanpa spasi atau
  titik di nama. Contoh: `StackBase` = titik dasar tempat game menata atau menumpuk barang (sumbu Y ke atas).
- **Tulisan:** jangan menulis huruf, angka, atau logo di model maupun tekstur. Semua tulisan dibuat game. Area tulisan dibuat
  sebagai bidang persegi tipis bernama `SignArea` seukuran area tulisan, menghadap keluar dari papan. Game menyembunyikan
  bidang itu dan menaruh tulisannya di tempat yang sama.
- **Warna yang diganti game:** sebagian aset dipakai dengan beberapa warna (misalnya meja padi merah, telur jingga, susu
  biru). Bagian itu memakai material kedua dengan nama persis seperti di tugas (misalnya `StallPaint`) dan tekstur palet
  versi abu-abu terang (game mengalikannya dengan warna). Detail lain tetap di material `Fixed`. Maksimal 2 material per
  aset.
- Tanpa transparansi (kaca dibuat buram berwarna biru muda), tanpa bayangan yang dilukis di tanah (game punya bayangan
  sendiri), tanpa bidang tanah di bawah bangunan kecuali diminta.
- Satu GLB per tugas berisi semua asetnya boleh, asal setiap aset punya node akar sendiri dengan nama persis seperti di
  tugas. Tanpa kamera dan lampu di GLB.
- Anggaran segitiga ada di tiap tugas. Aset yang tampil puluhan atau ratusan kali harus sangat hemat.
- Uji dari kamera game (lihat di bawah) dengan Nara berdiri di sampingnya sebagai acuan ukuran.

## Pemeriksaan sebelum diserahkan
- Render berdampingan dengan minimal satu karakter acuan: tampak depan, samping, dan kamera game (perspektif, dari atas
  depan ±53° di bawah horizontal, jarak ±24 m, FOV 36°; karakter hanya ±60–80 piksel tinggi). Pada ukuran itu peran,
  arah hadap, dan ciri utama harus tetap terbaca.
- Putar setiap klip: kaki tidak tergelincir, tangan tidak menembus badan/beban, bahu tidak robek.
- Serahkan dalam satu ZIP: `.blend`, `.glb`, pratinjau PNG, dan catatan berisi tinggi (m), jumlah segitiga per mesh,
  daftar tulang, daftar klip dan durasinya. Sebutkan bagian yang belum sempat diuji.

## Tugas
(Tempel file tugas di bawah ini.)
