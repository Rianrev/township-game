# Tugas 24: Panggung Festival Panen Raya (5 tahap), stan makanan, Papan Festival, ikon

Festival Panen Raya adalah **puncak cerita desa** di Panen Jaya. Di Farm Lv9 pemain membangun panggung selangkah demi selangkah, lalu memukul gong. Langit menjadi malam, lampu menyala,
warga datang menonton, dan kembang api meledak. Sesudah itu muncul layar tamat. Jadi panggung tahap 5 harus menjadi bangunan **paling besar dan paling meriah** di farm.
Festival memakai lahan berbentuk L: panggung di sudutnya, warga di depannya, dan stan makanan berjajar di kedua lengan seperti pasar malam.

Isi ZIP ini:
- `letak_panggung.jpg`: letaknya di dalam game, dari kamera game. **Kotak-kotak di situ hanya contoh ukuran, jangan ditiru gayanya.**
- `24_denah_panggung.png`: denah panggung dari atas dengan angka. Ikuti susunannya.
- `GLB/shop_5.glb`, `GLB/bakery_5.glb`: gaya, palet, dan tingkat kerincian bangunan. `GLB/upgrade_board.glb`: papan yang sudah ada.
- `GLB/gazebo.glb`, `GLB/banner_pole.glb`, `GLB/lamp_post.glb`, `GLB/fruit_crates.glb`: hiasan di sekitarnya.
- `GLB/Nara_Mobile.glb`: acuan skala pemain.
- `Ukuran_contoh.json`: susunan `Ukuran.json` yang diharapkan (dari tugas 18).

Satuan meter dalam **skala paket**, sama dengan semua GLB terlampir (game mengalikannya dengan 0,85). +Y ke atas, +Z ke depan (selatan, arah kamera). Kamera selalu melihat dari depan, dari atas
dengan sudut 53°.

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1:** gambar konsep kelima panggung dalam satu lembar dari kamera game, ditambah satu gambar suasana malam untuk panggung 5. Jangan buat GLB dulu.
2. **Tahap 2:** `stage_1` sampai `stage_5`.
3. **Tahap 3:** stan makanan, Papan Festival, dan ikon.

## A. Aturan semua panggung
- Kelima panggung adalah **bangunan yang sama yang terus bertambah**. Tiap GLB lengkap (bukan hanya tambahannya), dan bagian dari tahap sebelumnya tetap di tempat yang sama.
- **Titik asal** di tanah, di tengah tepi depan lantai panggung (z 0). Panggung memanjang ke belakang sampai z −5,2 dan berpusat di x 0.
- **Ukuran maks** termasuk atap dan hiasan: x −5,9 sampai 5,9, z −5,2 sampai 0. Lantainya sendiri x −5,6 sampai 5,6. Di depan z 0 hanya boleh ada tangga (x −1,6 sampai 1,6, sampai z +0,8).
  Sisanya kosong, karena warga menonton di situ. Stan makanan adalah model terpisah (bagian B).
- **Lantai panggung** datar, tingginya tepat 0,8. Orang dan barang dibuat game, jadi jangan dimasukkan ke model.
- **Muka panggung terbuka lebar.** Dari kamera game, tumpeng, gong, dan orang yang berdiri di `Stage_1`–`Stage_5` harus terlihat dari kepala sampai kaki. Karena kamera melihat dari atas, atap harus
  tinggi dan **mundur** (tepi depannya sekitar z −2,6 atau lebih ke belakang), dan tiang depan tipis.
- **Papan nama** `SignArea`: satu bidang kosong (2 segitiga, mesh terpisah) 5,0 × 1,1, menghadap +Z, condong ke atas 20–25°. Harus terlihat utuh dari kamera, dan tidak menutupi orang atau tumpeng.
  Game yang menulis "PANEN RAYA". Ada mulai tahap 2.
- Penanda Empty di lantai panggung: `Stage_1` (−4,6), `Stage_2` (−3,2), `Stage_3` (−1,9), `Stage_4` (1,9), `Stage_5` (3,0), semuanya di z −0,7. `GongPoint` (4,3, z −0,6) mulai tahap 4:
  tempat pemain memukul gong, dan harus kosong. Enam penanda `Firework_1`–`Firework_6` tersebar di titik tertinggi atap dan tiang (tahap 5).
- **Bagian yang digerakkan game** adalah node terpisah dengan titik asal seperti berikut:
  - `Curtain_L`, `Curtain_R` (tahap 2 ke atas): dua tirai di latar. Titik asal di tepi luar masing-masing, karena game membukanya dengan mengecilkan skala X. Modelkan dalam keadaan **tertutup**;
    di belakangnya ada latar yang sudah rapi.
  - `Lamps` (tahap 3 ke atas): semua bola lampu dan lampion dalam satu mesh dengan **material sendiri** bernama `Lamp`, warna kuning hangat polos. Game menyalakannya saat malam.
  - `Gong` (tahap 4 ke atas): hanya piringan gongnya. Titik asal di titik gantung atas, bisa berayun di sumbu X. Rangkanya tidak ikut. Letaknya di x 4,3, z −2,0, diameter ±1,2.
  - `Tumpeng` (tahap 5): nasi kuning raksasa berbentuk kerucut dengan lauk di sekelilingnya, titik asal di tengah alasnya, di (0, z −2,4). Tinggi 2,6, diameter alas maks 2,4.
- Selain `Lamp`, satu material per panggung dengan tekstur palet. Tanpa bagian transparan, tanpa tulisan, orang, asap, cahaya, dan animasi.

| Aset | Tambahan di tahap ini | Tinggi maks | Segitiga maks |
| --- | --- | --- | --- |
| `stage_1` | lantai kayu bertangga, rangka tiang bambu, tumpukan papan dan peti kecil, seperti panggung yang baru mulai dibangun tetapi rapi | 3,6 | 2.000 |
| `stage_2` | atap, latar bermotif padi, tirai, papan nama | 5,2 | 3.500 |
| `stage_3` | rangkaian lampu dan lampion, umbul-umbul, janur atau penjor di kedua sisi | 5,8 | 5.000 |
| `stage_4` | gong besar dengan rangka ukir, pagar rendah berukir di tepi kiri dan kanan, gapura kecil di atas tangga (tidak menutupi tumpeng) | 5,8 | 6.000 |
| `stage_5` | tumpeng raksasa, hiasan hasil panen (padi, telur, botol susu, keju, kue), mahkota atap emas, karpet merah di tangga | 6,2 | 8.000 |

**Gaya:** kartun 3D hangat dan membulat, pesta panen kampung Indonesia: bambu, janur, padi, dan kain batik sederhana. **Warna:** atap **kuning emas** (#E0A030) dengan tepi merah marun (#8E2A25), kayu cokelat
hangat, tirai merah. Atapnya harus langsung beda dari bangunan lain: kandang ayam merah, kandang sapi hijau, pabrik keju biru, dapur kue merah muda, toko ungu.
Setiap tahap harus terasa jelas lebih meriah daripada tahap sebelumnya, juga saat dilihat kecil di layar HP.

## B. Stan makanan, Papan Festival, dan ikon (tahap 3)
- `stall_1`, `stall_2`, `stall_3`: tiga stan makanan pasar malam. Game memasang sampai 9 stan dari ketiga model ini.
  - Lebar maks 2,6, kedalaman maks 1,7, tinggi maks 2,4, segitiga maks 700 masing-masing. Titik asal di tanah, di tengah. Muka stan menghadap +Z.
  - Isi: `stall_1` jagung bakar dan sate, `stall_2` kue dan jajanan pasar, `stall_3` es buah dan minuman. Isinya harus terlihat dari kamera, jadi atap kainnya pendek dan mundur dari meja.
  - Atap kain bergaris: merah-putih, hijau-putih, biru-putih. Satu lampion per stan sebagai mesh `Lamps` dengan material `Lamp`. Tanpa penjual dan tanpa tulisan.
- `festival_board`: papan pengumuman, adik dari `upgrade_board`, tetapi meriah: atap kuning emas, umbul-umbul kecil, ikatan padi di kedua tiang.
  - Lebar maks 3,2, tinggi maks 2,6, kedalaman maks 0,8, segitiga maks 600. Titik asal di tanah, di tengah.
  - `SignArea` 2,5 × 1,3 menghadap +Z, condong ke atas 15–20°. Atapnya tidak boleh menutupi bidang ini dari kamera.
- Ikon PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa tulisan, gayanya sama dengan ikon terlampir (`Ikon_contoh/`):
  `festival` (panggung kecil dengan kembang api) dan `gong`.

## C. Uji
- **Tahap 2:** kelima panggung berjajar dari kamera game dan dari depan. Untuk panggung 5: Nara di `GongPoint`, lima orang di `Stage_1`–`Stage_5`, dan 24 orang menonton di z +2,5 sampai +7.
  Tulis "PANEN RAYA" di `SignArea` hanya untuk gambar uji. Tambahkan satu gambar dengan tirai terbuka dan satu gambar malam dengan `Lamp` menyala.
- **Tahap 3:** papan dan ketiga stan dengan Nara berdiri di depannya, dari kamera game, siang dan malam. Ditambah satu gambar panggung 5 dengan stan di kiri dan kanannya seperti di `letak_panggung.jpg`.

## Serahkan
Satu ZIP setelah semua tahap selesai (`Panen_Jaya_24.zip`):
- `GLB/`: `stage_1.glb`–`stage_5.glb`, `stall_1.glb`–`stall_3.glb`, dan `festival_board.glb`, dengan node akar bernama persis seperti berkasnya;
- `Ikon/`: `festival.png`, `gong.png`;
- `Ukuran.json` seperti contoh, ditambah posisi semua penanda dan node yang digerakkan;
- `.blend` sumber, gambar uji, dan catatan teknis.
