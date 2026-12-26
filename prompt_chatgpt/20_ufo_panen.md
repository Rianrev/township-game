# Tugas 20: UFO Panen (bentuk terakhir pegawai) dan ikon

Di Panen Jaya, bentuk pegawai berubah saat di-upgrade: jalan kaki, gerobak, sepeda kargo, robot, drone, Drone Emas, lalu **UFO Panen**
sebagai level maksimal. UFO melayang di atas peti, menyorotkan cahaya, dan barangnya terangkat ke dalam cahaya. Ia terbang ke meja atau toko
sambil membawa barang di dalam cahaya itu, lalu menurunkannya. Di sawah, cahayanya memanen beberapa petak sekaligus.

Tugasmu membuat **1 model** (dipakai semua pegawai) dan **1 ikon**. Angka di bawah dalam skala paket (meter, sebelum dikali 0,85).

Terlampir sebagai acuan:
- `worker_drone.glb` dan `worker_robot.glb` (tugas 19): gaya, mata, dua material, dan ukuran. UFO harus terlihat satu keluarga dengan keduanya.
- `Nara_Mobile.glb`: pemain, acuan skala.
- `Panen_Jaya_05.glb`, `rice_sack.glb`, `cheese.glb`: barang yang diangkut.

**Kerjakan bertahap. Setelah tiap tahap, tunggu sampai saya bilang "lanjut".**
1. Tahap 1: gambar konsep dari kamera game, dari depan, dan dari samping, dengan Nara, drone, dan barang contoh. Jangan buat GLB dulu.
2. Tahap 2: `worker_ufo.glb` dan ikon.

## A. Bentuk
- Piring terbang mungil yang **lucu dan ramah**, bukan menakutkan: badan bulat gemuk, kubah di atas, dan dua mata besar di layar gelap seperti robot dan drone.
- Sentuhan desa: topi petani kecil di puncak kubah, atau tepi piring berpola anyaman. Pilih satu, jangan berlebihan.
- Jangan mirip UFO atau tokoh dari film, game, atau merek mana pun. Tanpa makhluk atau orang di dalamnya.
- Harus terlihat lebih istimewa daripada drone, juga saat kecil di layar HP. Kamera melihat dari atas depan 53°, jadi **bagian atas** paling penting.

## B. Aturan teknis
- **Arah:** depan (mata) = **+Z**, +Y ke atas. UFO berbelok ke semua arah, jadi harus rapi dari semua sisi.
- **Titik asal di tanah, tepat di bawah pusat UFO** (y 0 = dasar barang yang dibawa). Badan UFO melayang di atasnya. Game yang mengatur tinggi terbang.
- **Dua material** seperti tugas 19:
  - `WorkerPaint` = badan piring, palet **abu-abu terang**. Game mengalikannya dengan warna pegawai: sawah oranye #F28C28, telur hijau #7CB342, susu ungu
    #8E6BD6, beras biru #3F8ED8, keju kuning #F5C518, truk toska #17A398, kue merah muda. Harus paling menonjol dari atas.
  - `Fixed` = sisanya (kubah, mata, lampu, topi atau anyaman). Kubah **buram**, bukan kaca transparan.
- **Node terpisah:**
  - `Spin_1`: cincin lampu di tepi piring, titik asal di porosnya, berputar pada sumbu **Y**. Minimal 6 lampu bulat dengan 2 warna bergantian supaya
    putarannya terlihat. Tanpa animasi di GLB; game yang memutarnya.
  - `BeamArea`: kerucut cahaya, mesh terpisah **tanpa tutup atas dan bawah**, dari perut UFO sampai y 0. Garis tengah atas 0,50, garis tengah bawah 1,30, 16 sisi,
    UV: V 0 di bawah dan 1 di atas. Game mengganti materialnya dengan cahaya tembus pandang.
- **Empty `CargoBase`** di (0, 0,05, 0). Game menumpuk barang di sana seluas **0,80 × 0,80** setinggi maks 0,85. Ruang itu harus kosong: bagian terbawah badan
  UFO di **y 1,00 atau lebih**.
- Lebar maks 1,70 (X dan Z), tinggi maks 1,95 dari y 0. Segitiga maks **1.100** termasuk `BeamArea`.
- Tidak ada barang dagangan, orang, lampu, asap, bidang tanah, tulisan, atau logo di dalam GLB. Tanpa transparansi.

## C. Ikon
`worker_ufo.png`: 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa tulisan. Badan oranye #F28C28, dengan cahaya kuning muda di bawahnya dan
satu ikat padi melayang di dalam cahaya. Gayanya sama dengan `worker_drone.png`.

## Uji
- UFO dalam 3 warna `WorkerPaint` di samping Nara, robot, dan drone, dari kamera game dan dari depan.
- UFO membawa 8 karung beras dan 12 roda keju di `CargoBase`, diputar ke 4 arah (0°, 90°, 180°, 270°): barang tidak menembus badan, dan masih terlihat dari kamera.

## Serahkan
Satu ZIP (`Panen_Jaya_20.zip`): `GLB/worker_ufo.glb` dengan node akar `worker_ufo`; `Ikon/worker_ufo.png`; `Ukuran.json` dengan susunan yang sama seperti tugas 19
(ukuran, segitiga, posisi `CargoBase`, sumbu `Spin_1`, ukuran `BeamArea`); `.blend` sumber, gambar uji, dan catatan teknis.
