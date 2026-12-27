# Tugas 25: Rumah Petani (5 tingkat) dengan halamannya, Papan Rumah, ikon

Sesudah Festival Panen Raya, pemain membangun **rumahnya sendiri** di farm: dari rumah kecil sampai rumah mewah. Ini hadiah terbesar di desa, jadi setiap tingkat harus membuat pemain bangga
dan langsung terlihat lebih bagus daripada sebelumnya, juga saat dilihat kecil di layar HP.

Isi ZIP ini:
- `letak_rumah.jpg`: letaknya di dalam game, dari kamera game. **Kotak-kotak di situ hanya contoh ukuran, jangan ditiru gayanya.**
- `25_denah_rumah.png`: denah dari atas dengan angka. Ikuti susunannya.
- `GLB/shop_5.glb`, `GLB/bakery_5.glb`: gaya, palet, dan tingkat kerincian bangunan. `GLB/upgrade_board.glb`: papan yang sudah ada.
- `GLB/house_1.glb`, `GLB/house_4.glb`: rumah tetangga di seberang jalan. Rumah petani harus **jelas berbeda** dan lebih istimewa.
- `GLB/gazebo.glb`, `pond.glb`, `flower_bed.glb`, `garden_fence.glb`, `tree_3.glb`, `bench.glb`, `lamp_post.glb`: hiasan yang sudah ada di farm. Halaman harus cocok dengan gaya ini.
- `GLB/Nara_Mobile.glb`: acuan skala pemain.
- `Ukuran_contoh.json`: susunan `Ukuran.json` yang diharapkan (dari tugas 18).

Satuan meter dalam **skala paket**, sama dengan semua GLB terlampir (game mengalikannya dengan 0,85). +Y ke atas, +Z ke depan (selatan, arah kamera). Kamera selalu melihat dari depan, dari atas
dengan sudut 53°.

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1:** gambar konsep kelima rumah dengan halamannya dalam satu lembar, dari kamera game. Jangan buat GLB dulu.
2. **Tahap 2:** `farmhouse_1` sampai `farmhouse_5`.
3. **Tahap 3:** `yard_1` sampai `yard_5`.
4. **Tahap 4:** Papan Rumah dan ikon.

## A. Rumah
- **Titik asal** di tanah, di tengah muka rumah (z 0). Rumah memanjang ke belakang (−Z) dan berpusat di x 0. Ukuran maks di tabel sudah termasuk atap, teras, dan tangga. Tidak ada yang melewati z 0.
- Pintu depan menghadap +Z, di x 0, dan harus terlihat dari kamera: teritis di atasnya pendek. Muka rumah punya jendela dengan kaca biru muda.
- Node `Door`: daun pintu terpisah, titik asal di engselnya, karena game membukanya dengan memutar sumbu Y. Di baliknya cukup bidang gelap.
- Empty `DoorPoint` di (0, 0, 0,6): tempat pemain berdiri di depan pintu. Empty `SmokePoint` di ujung cerobong (tingkat 2 ke atas).
- Kaca jendela satu mesh `Windows` dengan **material sendiri** bernama `Window`, warna biru muda polos. Game menyalakannya saat malam. Selain itu satu material per rumah dengan tekstur palet.
- Tanpa isi ruangan, tulisan, orang, hewan, asap, cahaya, animasi, dan bagian transparan.

| Aset | Rumah | Lebar × kedalaman maks | Tinggi maks | Segitiga maks |
| --- | --- | --- | --- | --- |
| `farmhouse_1` | **Rumah kecil:** satu ruang, dinding papan dan anyaman bambu, teras mungil dengan bangku. Sederhana tetapi rapi dan hangat | 4,4 × 3,8 | 3,8 | 1.500 |
| `farmhouse_2` | **Rumah kayu:** dinding papan kayu, teras bertiang, cerobong dapur, pot bunga di jendela | 5,6 × 4,4 | 4,4 | 2.200 |
| `farmhouse_3` | **Rumah keluarga:** dinding krem, atap limasan bertingkat, teras lebar, satu sayap samping | 7,2 × 5,0 | 5,0 | 3.200 |
| `farmhouse_4` | **Rumah besar:** dua lantai, balkon, dua sayap, garasi dengan pintu tertutup | 9,4 × 5,8 | 5,8 | 4.500 |
| `farmhouse_5` | **Rumah mewah:** dua lantai lebar, atap joglo bertingkat di tengah, pilar putih, balkon besar, ukiran emas, mahkota atap berbentuk padi | 12,0 × 6,4 | 6,6 | 6.500 |

**Gaya:** kartun 3D hangat dan membulat, rumah desa Indonesia (limasan, joglo, teras). Rumah boleh berganti bentuk tiap tingkat, tetapi tetap terasa milik petani yang sama.
**Warna tetap di semua tingkat:** atap **genteng jingga** (#D9682E), dinding krem (#FFF0D2) mulai tingkat 3, kayu cokelat hangat, pintu hijau toska (#1F8F86), aksen emas di tingkat 4 dan 5. Bangunan lain sudah memakai
merah (kandang ayam), hijau (kandang sapi), biru (pabrik keju), merah muda (dapur kue), ungu (toko), dan kuning emas (panggung), jadi atap rumah tidak boleh terlihat merah atau kuning.

## B. Halaman
Lahannya x −6,2 sampai 6,2 dan z 0 sampai 16,8, di depan rumah. Satu GLB lengkap per tingkat, dengan titik asal **sama dengan rumahnya**, jadi keduanya langsung pas kalau diletakkan di titik yang sama.
- **Jalan yang harus selalu kosong:** dari pintu ke selatan (x −1,2 sampai 1,2, z 0 sampai 16,8), dan jalan masuk pemain dari barat (x −6,2 sampai −1,2, z 3,3 sampai 5,7). Permukaannya boleh dimodelkan,
  tebal maks 0,04. Tidak ada pagar, pot, atau hiasan di situ.
- **Jangan menutupi muka rumah dari kamera.** Benda di z 0 sampai 6: tinggi maks 1,2. Pohon hanya di x > 4 atau x < −4 dan z > 7, tinggi maks 3,6, paling banyak 3 pohon.
- Kolam ikan dan saung di sebelah barat (lihat `letak_rumah.jpg`) sudah ada di game dan tetap di situ. Jangan dibuat ulang.
- Rumputnya sudah ada di game, jadi jangan membuat bidang rumput yang menutupi seluruh lahan.
- Air kolam satu mesh `Water` dengan **material sendiri** bernama `Water`, biru muda polos, tidak transparan. Lampu taman satu mesh `Lamps` dengan material `Lamp`, kuning hangat polos. Selain itu satu material.
- Di `Ukuran.json`, tulis untuk tiap halaman daftar `halangan`: kotak `[x0, x1, z0, z1]` untuk semua benda yang tidak boleh ditembus orang (kolam, pagar, pohon hanya batangnya, meja, petak bunga).

| Aset | Isi | Segitiga maks |
| --- | --- | --- |
| `yard_1` | jalan setapak tanah, dua petak bunga kecil di samping pintu, sepetak kebun sayur, jemuran | 1.200 |
| `yard_2` | jalan batu pijak, kebun sayur lebih luas, pagar kayu pendek, bangku, sumur pompa | 2.000 |
| `yard_3` | jalan bata, taman bunga, ayunan, meja kebun, satu pohon rindang | 2.800 |
| `yard_4` | jalan bata lebar, taman bunga berpola, kolam ikan kecil dengan jembatan, lampu taman, mobil bak klasik yang terparkir di sisi timur | 4.000 |
| `yard_5` | jalan batu terang berpinggir bunga, **kolam renang** dengan kursi santai dan payung di barat (x −5,6 sampai −2,0, z 7,4 sampai 14,2), taman bunga berpola dan air mancur di timur, lampu taman | 5.500 |

## C. Papan Rumah dan ikon
- `house_board`: papan kayu, adik dari `upgrade_board`, dengan atap genteng jingga kecil dan kotak surat di satu tiang. Papan ini menggantikan papan lain di tempat yang sama.
  - Lebar maks 3,2, tinggi maks 2,6, kedalaman maks 0,8, segitiga maks 600. Titik asal di tanah, di tengah.
  - `SignArea` (bidang kosong 2 segitiga, mesh terpisah) 2,5 × 1,3 menghadap +Z, condong ke atas 15–20°. Atapnya tidak boleh menutupi bidang ini dari kamera.
- Ikon PNG 256 × 256, latar transparan, bentuk tebal, terbaca di 48 piksel, tanpa tulisan, gayanya sama dengan ikon terlampir (`Ikon_contoh/`): `farmhouse` (rumah kecil beratap jingga) dan `mansion` (rumah mewah beratap jingga).

## D. Uji
- **Tahap 2:** kelima rumah berjajar dari kamera game dan dari depan, dengan Nara di `DoorPoint`. Satu gambar dengan pintu terbuka, dan satu gambar malam dengan `Window` menyala.
- **Tahap 3:** setiap halaman bersama rumahnya, dari kamera game, dengan Nara di jalan masuk. Ditambah satu gambar dari atas untuk `yard_5` dengan kotak `halangan` digambar di atasnya, sebagai bukti kedua jalan kosong.
- **Tahap 4:** papan dengan Nara berdiri di depannya, dari kamera game.

## Serahkan
Satu ZIP setelah semua tahap selesai (`Panen_Jaya_25.zip`):
- `GLB/`: `farmhouse_1.glb`–`farmhouse_5.glb`, `yard_1.glb`–`yard_5.glb`, dan `house_board.glb`, dengan node akar bernama persis seperti berkasnya;
- `Ikon/`: `farmhouse.png`, `mansion.png`;
- `Ukuran.json` seperti contoh, ditambah posisi semua penanda, node yang digerakkan, dan daftar `halangan`;
- `.blend` sumber, gambar uji, dan catatan teknis.
