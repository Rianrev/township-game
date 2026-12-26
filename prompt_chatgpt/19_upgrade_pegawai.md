# Tugas 19: bentuk upgrade pegawai (gerobak, sepeda kargo, traktor mini, robot, drone, portal), klip, ikon

Di Panen Jaya, pegawai mengantar barang dari tempat produksi ke meja pasar atau toko. Sekarang mereka selalu berjalan kaki dengan barang
di punggung. Dengan upgrade, cara mengantarnya berubah dari desa tradisional sampai canggih:

| Level | Pegawai pengantar (telur, susu, beras, keju, kue, truk) | Pegawai Sawah (memanen padi) |
| --- | --- | --- |
| 1 | jalan kaki (sudah ada) | jalan kaki (sudah ada) |
| 4 | gerobak dorong | gerobak dorong |
| 7 | sepeda kargo | traktor mini |
| 10 | robot, datang berdua | robot yang sama |
| 13 | drone, beberapa sekaligus | drone yang sama |
| 16 | portal di tempat ambil dan tempat taruh | drone memanen, portal di pinggir sawah |

Tugasmu membuat **6 model** (dipakai bersama oleh semua pegawai), **klip gerakan** untuk pegawai yang mendorong atau mengendarai, dan **6 ikon**.
Semua angka di bawah dalam skala paket (meter, sebelum dikali 0,85).

Terlampir sebagai acuan:
- `Pegawai_Sawah.glb` (tugas 03): rig, ukuran, dan klip pegawai. Pegawai lain memakai tulang yang sama.
- `Nara_Mobile.glb`: pemain, acuan skala.
- `Panen_Jaya_05.glb`, `rice_sack.glb`, `cheese.glb`: barang yang diangkut (ikat padi, telur, botol susu, karung beras, roda keju).
- `Panen_Jaya_06.glb`: petak tanah dan tanaman padi. Jarak antar petak di sawah **1,18**.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: gambar konsep keenam model dalam satu lembar, dari kamera game, dengan orang dan barang contoh. Jangan buat GLB dulu.
2. Tahap 2: gerobak, sepeda kargo, traktor mini, dan klip pegawai.
3. Tahap 3: robot, drone, portal, dan ikon.

## A. Aturan semua model
- **Arah:** depan (arah jalan) = **+Z**, +Y ke atas. Kendaraan **berbelok ke semua arah** di game, jadi harus rapi dari semua sisi. Kamera
  melihat dari atas depan 53° dan modelnya kecil di layar HP: pakai bentuk besar dan jelas, bukan detail halus.
- **Dua material:** `WorkerPaint` dan `Fixed`.
  - `WorkerPaint` = bagian warna kerja (bak, badan robot, badan drone, bingkai portal), dengan palet **abu-abu terang**. Game mengalikannya
    dengan warna pegawai: sawah oranye #F28C28, telur hijau #7CB342, susu ungu #8E6BD6, beras biru #3F8ED8, keju kuning #F5C518, truk toska
    #17A398, kue merah muda. Bagian ini harus paling menonjol dilihat dari atas.
  - `Fixed` = sisanya (kayu, ban, logam, kaca buram).
- **Tidak ada barang dagangan dan orang di dalam GLB.** Game yang menaruhnya.
- **Tempat muatan:** Empty `CargoBase` di tengah alas muatan (sumbu Y ke atas), dengan alas datar dan kosong seluas tabel di bawah. Game menumpuk
  barang di atasnya. Ruang di atas alas harus bebas, dan tepi bak maks 0,18 di atas alas supaya isinya terlihat dari kamera.
- **Bagian yang bergerak** = node terpisah, titik asal tepat di porosnya, tanpa animasi di GLB. Game yang memutarnya.
  - `Wheel_1`, `Wheel_2`, ...: roda, berputar pada sumbu **X** lokal. Bagian terbawah roda di y 0.
  - `Spin_1`, `Spin_2`, ...: baling-baling, alat potong, atau cincin portal. Tulis sumbunya di catatan.
- Tanpa transparansi, lampu, asap, bidang tanah, tulisan, atau logo.

| Aset | Nama di game | Lebar maks (X) | Panjang maks (Z) | Tinggi maks | Alas muatan (tepat, X × Z) | Segitiga maks |
| --- | --- | --- | --- | --- | --- | --- |
| `worker_cart` | Gerobak | 1,0 | 1,6 | 1,0 | 0,80 × 0,80 | 500 |
| `worker_bike` | Sepeda Kargo | 1,0 | 2,3 | 1,3 | 0,80 × 0,70 | 1.200 |
| `worker_tractor` | Traktor Mini | 1,1 | 2,4 | 1,6 | 0,90 × 0,80 | 1.500 |
| `worker_robot` | Robot | 0,9 | 0,9 | 1,5 | 0,76 × 0,50 | 1.200 |
| `worker_drone` | Drone | 1,5 | 1,5 | 1,5 | 0,80 × 0,70 | 800 |
| `worker_portal` | Portal | 1,8 | 0,7 | 2,4 | tidak ada | 900 |

Ukuran sudah termasuk semua bagian, tanpa orang dan muatan.

## B. Tiap model
1. **`worker_cart`:** gerobak kayu desa dengan bak `WorkerPaint`, dua roda besar, dan dua gagang ke arah pendorong.
   - **Titik asal = titik di tanah di antara kedua kaki pendorong.** Gerobaknya di depan (+Z), mulai z +0,3.
   - Empty `GripL` dan `GripR` di ujung gagang, tempat tangan memegang.
2. **`worker_bike`:** sepeda roda tiga dengan bak kargo di **depan**, dua roda depan, dan satu roda belakang.
   - Titik asal di tanah, di tengah sepeda.
   - Empty `SeatPoint` = tempat **titik asal pegawai** (telapak kaki pada pose berdiri) diletakkan supaya posenya pas di sadel.
   - Empty `GripL` dan `GripR` di setang. Pedal dan engkolnya node `Pedal`, berputar pada sumbu X.
3. **`worker_tractor`:** traktor mungil yang lucu untuk sawah, dengan alat panen berputar di depan (`Spin_1`) dan bak muatan di belakang kursi.
   - Lewat di antara tanaman: lebar alat panen 1,0–1,1, roda depan dan belakang di tepi satu petak (jarak kiri–kanan ±0,9).
   - Titik asal di tanah, di tengah. Empty `SeatPoint`, `GripL`, dan `GripR` seperti sepeda. Tanpa atap, supaya pegawainya terlihat.
4. **`worker_robot`:** robot pengantar yang ramah dan membulat, dengan wajah sederhana (dua mata besar di layar gelap), antena kecil, dan
   topi petani sebagai penghubung dengan pegawai lama. Bergerak dengan roda atau satu bola, tanpa kaki dan tanpa rig.
   - Muatan ditumpuk di dudukan di punggungnya (`CargoBase`, alas di y 0,5–0,7). Kepala tidak boleh tertutup muatan dari depan.
   - Harus cocok mengantar barang maupun memanen padi.
   - Jangan mirip robot dari film, game, atau merek mana pun.
5. **`worker_drone`:** drone empat baling-baling (`Spin_1`–`Spin_4`, sumbu Y) dengan badan `WorkerPaint` dan mata kecil yang ramah.
   - Di bawah badan tergantung nampan muatan dengan empat tali atau batang di sudutnya. Jarak bebas dari alas nampan ke badan minimal **0,75**.
   - Badan dan lengannya ramping, supaya muatan di nampan tetap terlihat dari atas.
   - **Titik asal di bawah nampan, di tengah** (nampan menyentuh tanah di y 0). Game yang mengatur tinggi terbangnya.
6. **`worker_portal`:** gerbang ajaib bergaya desa: bingkai lengkung `WorkerPaint` di atas alas batu rendah, dengan daun, kristal kecil, atau ukiran.
   Dipasang **dua**, satu di tempat ambil dan satu di tempat taruh, dengan model yang sama.
   - Titik asal di tanah, di tengah. Mukanya menghadap +Z.
   - Bidang `PortalArea`: mesh terpisah berbentuk lingkaran atau oval datar mengisi bingkai, minimal 1,2 lebar × 1,5 tinggi, menghadap +Z dan
     **condong ke atas 15°** supaya terlihat dari kamera. Titik asal di tengahnya, UV 0–1 penuh. Game yang menggambar pusaran di sana.
   - Empty `PortalPoint` di tengah bidang itu, sedikit di depannya (+Z 0,1): barang masuk dan keluar dari titik ini.
   - Satu bagian berputar pelan di luar bidang (`Spin_1`), misalnya cincin atau kristal yang mengitari bingkai.

## C. Klip pegawai (tahap 2)
Serahkan sebagai **satu GLB terpisah, `Klip_Pegawai.glb`**: rig `Pegawai_Sawah` dengan klip baru saja. Nama tulang, susunan, dan pose istirahat
**tidak boleh berubah**, karena game memasang klip ini ke semua pegawai (Sawah, Ayam, Sapi). Di tempat, 24 fps, berulang mulus.

| Klip | Durasi | Isi |
| --- | --- | --- |
| `PushIdle` | 3 dtk | berdiri memegang kedua gagang gerobak |
| `PushRun` | 0,55 dtk | berlari mendorong, langkah kaki sama persis dengan `BackRun` |
| `RideIdle` | 3 dtk | duduk di sepeda, berhenti |
| `Ride` | 0,6 dtk | mengayuh tepat **satu putaran** pedal, searah dengan `Pedal` yang berputar maju |
| `Drive` | 2 dtk | duduk di traktor memegang setir, sedikit berguncang |

- Tangan harus tepat di `GripL` / `GripR`, dan kaki tepat di pedal, saat pegawai diletakkan di titik asal gerobak atau di `SeatPoint`.
- Badan tegak sampai condong ringan; punggung **kosong**, muatannya ada di kendaraan.

## D. Ikon (tahap 3)
Aturannya sama dengan ikon tugas 16–18: PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa tulisan.
Nama file: `worker_cart`, `worker_bike`, `worker_tractor`, `worker_robot`, `worker_drone`, `worker_portal`. Ikon memakai warna oranye #F28C28 di
bagian `WorkerPaint`, dan boleh menampilkan sedikit muatan. Portal boleh diberi pusaran biru-ungu.

## Uji
- **Tahap 1 dan 3:** keenam model berjajar dengan Nara di sampingnya, dari kamera game dan dari depan. Beri warna `WorkerPaint` yang berbeda-beda.
- **Tahap 2:** gerobak, sepeda, dan traktor lengkap dengan pegawai dan muatan (12 roda keju, 8 karung beras, atau 6 ikat padi), diputar ke 4 arah
  (0°, 90°, 180°, 270°) dari kamera game. Tambahkan video atau GIF pendek `PushRun`, `Ride`, dan `Drive`.
- **Tahap 2:** traktor di sawah 4 × 4 petak dengan jarak 1,18.
- **Tahap 3:** drone membawa 6 karung beras, dan dua portal dengan pusaran contoh.

## Serahkan
Satu ZIP setelah semua tahap selesai (`Panen_Jaya_19.zip`):
- `GLB/`: satu GLB per aset dengan node akar bernama persis seperti di atas, dan `Klip_Pegawai.glb`;
- `Ikon/`: keenam PNG;
- `Ukuran.json` dengan susunan yang sama seperti tugas 18: ukuran, segitiga, posisi semua penanda (`CargoBase`, `SeatPoint`, `GripL`, `GripR`,
  `PortalPoint`), luas alas muatan, jari-jari tiap roda, dan sumbu tiap `Spin`;
- `.blend` sumber, gambar uji, dan catatan teknis.
