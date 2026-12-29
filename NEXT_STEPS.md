# Catatan untuk sesi berikutnya

## Kandang ayam dan sapi khusus pabrik TERPASANG (29 Des 2026), digabung ke `main` atas izin pemilik; versi claude.ai sekarang `1798538579-d952`
Pemilik: "tambahkan kandang ayam dan sapi khusus pabrik olahan, letakan pada tempat yang masih kosong dekat pabrik, dan upgrade dari level 1 jangan mengikuti level kandang yang sudah ada".
Awalnya letak Pilihan B dari ChatGPT (tugas 27, `prompt_chatgpt/27_kandang_hasil/`), lalu diubah. Gambar: `preview/66_kandang_pabrik.jpg`, denah dari game: `preview/67_denah_kandang_pabrik.jpg`.
- **Kandang lama dikecilkan dan tata letaknya diubah (29 Des, setelah melihat denah)**. Pemilik: "kalau mau kecilkan saja ukuran kandang lama", "kecilkan di Farm Lv6 sampai Lv9, lalu ubah tata letak kandangnya agar
  mengakomodasi kandang baru". Mulai Farm Lv6 kandang lama memakai ukuran kandang pabrik (`SMALL`, `penCfg`), tidak lagi 1,5 kali di Lv8-9. Farm Lv3-5 tetap.
  - Lv8-9: kedua kandang sapi berdampingan di petak kandang sapi lama, sapi pabrik di utara, tepat di bawah OLAH.
  - Lv8-9: **kandang ayam lama tidak lagi pindah jauh**. Atas permintaan pemilik ia bertukar tempat dengan taman air mancur (Taman Pancuran), lalu turun 2 m supaya tidak terlalu dekat dengan Stan Telur
    ("geser ke bawah sedikit"). Jadi hanya kandang sapi yang menjauh di Lv8-9, dan pesan sebelum membeli Lv8-9 (`askFarm`) ikut diubah.
  - Jalan tanah dari samping sawah disambung sampai Dapur Kue mulai Lv7 ("jalur yang ini tolong digabungkan").
  - Lv6-7: sapi pabrik naik 1 m dan sejajar dengan kandang sapi lama.
  - Lahan produk baru di Lv8 utuh lagi. Hiasan untuk sapi kembali ke dekat tempat asalnya, beberapa hiasan baru di tanah yang kosong (`Pakan Sapi` di Lv8-9).
- **Sapi Pabrik Keju** (`cow2`, Farm Lv6, sesudah Pabrik Keju) dan **Ayam Dapur Kue** (`coop2`, Farm Lv7, sesudah Dapur Kue). `BARNS.milk2` / `egg2`, letak di `PLACES`, sisi pintu di `BARN2`.
  Bangunan dengan pintu timur dicerminkan (`flip`). Ukuran tingkatnya dari tugas 27 dan tidak dibesarkan di Lv8-9; sapi tingkat 4 butuh Farm Lv8 dan tingkat 5 Lv9.
- **Kandang sapi lama pindah 3 m ke barat dan 4 m ke utara di Farm Lv6-7** (bagian dari Pilihan B).
- Aturan pemilik: Pakan satu untuk kedua kandang; Tambah Ayam/Sapi dan Upgrade Kandang terpisah. Sesudah kandang baru dibeli, kandang lama mengisi meja dulu dan hanya sisanya yang ke pabrik (berkas ChatGPT menulis
  "hanya untuk dijual", yang dipakai kesepakatan dengan pemilik). Pengantar Susu dan Pengantar Telur pindah ke kandang baru (`Worker.pen`, jalur `PEN_TO_PLANT`, drone `DRONES.*.pen`).
- Harga keju dan kue: `rawWorth`. Tidak turun saat kandang baru dibeli; hewan kandang baru menambah 35% (`OWN_WORTH`). `SPARE` (5%) hanya taksiran untuk angka penghasilan.
- Sesudah dibeli keju dan kue sempat berkurang (`uji_rak.js keju`: terjual 0,5 → 0,25 per detik), tetapi susu terjual 2,2 → 6 dan uang per detik hampir sama (90 → 88 rb). Naik lagi sesudah sapi ditambah.
- **Keseimbangan**: kandang baru membuat game tamat terlalu cepat (Rumah Mewah menit 204, dulu 256). Harga kandang baru dinaikkan, dan **barang** telur, susu, keju, kue untuk festival ditambah 35% dan rumah 80%.
  Uang dan beras untuk festival dan rumah tidak diubah. Mengubah harga uangnya hampir tidak berpengaruh, yang menentukan adalah barang. `OV='{"goods":[1.2,1.5]}'` di `uji_main_penuh.js` mencoba jumlah barang lain.

  | Pemain (`FEST=2`) | Farm Lv9 | Festival tahap 5 | Rumah Mewah |
  | --- | --- | --- | --- |
  | mahir | 57 | 172 | 253 |
  | biasa | 68 | 184 | 273 |
  | santai | 77 | 190 | 281 |

- Uji: baru `preview/uji_kandang.js` (beli, upgrade, pindah di Lv8-9, simpan dan muat ulang); `uji_rute.js` (kandang ikut diperiksa) dan `uji_macet.js` bebas di Lv6-9; `uji_hiasan.js`, `uji_festival.js`, `uji_grafis.js`,
  `uji_pakan.js` lulus. **Belum dicek di HP sungguhan.**
- Ikut diperbaiki: pada gambar pertama semua orang bisa melompat mundur sampai 3 m (waktu negatif), sehingga pegawai kadang terjebak di balik peti.

## Lencana "Powered by Netlify" (29 Des 2026)
Terkunci di paket pemilik. Petunjuk "Geser layar untuk berjalan", kotak pesan `#holdUp`, tombol Lewati, dan lembar Grafis sekarang di atasnya (`--above-badge` di `style.css`) dan lebih kecil. Jangan sembunyikan lencananya lewat kode.

## Robot pegawai tersangkut dan pergi hampir kosong, DIPERBAIKI (28 Des 2026)
Pemilik: "banyak robot pekerja yang nyangkut pada saat mengambil produk, jadi dia cuman ngambil dikit telur padahal di kandang telurnya masih banyak banget".
- Tempat berdiri robot ke-3 jatuh di dalam pagar atau peti, jadi ia mendorong terus (sapi ke-3: selamanya). `standAt` mencari tempat kosong di sekitarnya.
- Robot dan drone menyisakan 8 barang di peti (dulu 20; untuk pesanan truk tetap sampai 30, `kept`) dan menunggu sampai 3 detik untuk muatan 24 (`LOAD_MIN`, `LOAD_WAIT`).
- **29 Des 2026, pemilik**: "kalau stoknya habis tidak apa-apa tidak maksimal, tapi kalau stoknya banyak kenapa tidak". Penyebab: selama Pengantar Telur / Susu sudah ada dan kandang pabriknya belum, giliran berbagi
  (`wait` di `Worker.update`) memotong muatan di tengah jalan: Lv7, 15 dari 45 perjalanan membawa 4 dari 48 telur dan meninggalkan 69. Sekarang giliran hanya berlaku saat stok kurang dari satu muatan dan sebelum mulai mengisi.
  Uji `preview/uji_muatan.js <farm> <level pegawai> [port] [1 = tanpa kandang pabrik]`: BURUK harus 0. Memaksa menunggu sampai penuh saat stok kosong dicoba dan TIDAK dipakai: barang per menit hampir sama.
- **29 Des 2026, pemilik**: "setiap upgrade pegawai ditambahkan juga kecepatan ambil barang ... agar tidak terlalu lama diam". `loadTime`: muatan penuh 3 detik di Lv1, 1,9 di Lv10, 0,84 di Lv19 (dulu 3 di semua level),
  menaruh ikut lebih cepat, juga Pegawai Truk. Tertulis "ambil X dtk" di Papan Upgrade. Lama bermain dengan semua perubahan 29 Des ini (Rumah Mewah, menit): mahir 248, biasa 257, santai 269 (diuji ulang setelah beras, keju, dan kue diseimbangkan)..
- **29 Des 2026, pemilik**: "item yang di tas saya yang duluan diambil baru pegawai". `playerFirst`: selama pemain berdiri di petak taruh dan tasnya berisi barang itu, pegawai yang membawa barang yang sama menunggu (rak, toko, GILING, OLAH,
  ADON, truk, festival). Uji `preview/uji_giliran.js <egg | milk | rice | shop | keju | kue | truk | festival>`: `tasAda` harus 0. Sebelumnya di ADON 383 telur pegawai masuk dan hanya 179 dari tas dalam waktu yang sama.
- **Mutu Beras / Keju / Kue (29 Des 2026, pilihan pemilik)**: nama baru Kecepatan Giling / Olah / Panggang (`mill_spd`, `creamery_spd`, `bakery_spd` di simpanan tetap), hanya menaikkan harga dan tertulis "harga beras +X%".
  Kecepatan mesin dari tingkat bangunan (`phys`; keju dan kue 7-12 per detik, beras 5-6), tertulis per menit di Papan Upgrade.
- **Bahan per produk** (pemilik: "terlalu mahal untuk bahan dasarnya", lalu setelah 2 bahan jadi 1 produk: "produksi beras banyak banget namun keju dan kue malah sedikit"): 2 padi jadi 1 karung, 1 susu jadi 1 keju,
  1 telur jadi 1 kue. Nilai: beras 10, keju 15, kue 11. Beras dibatasi mesinnya, keju dan kue dibatasi susu dan telur. Diukur dengan level pemilik (Farm Lv8, 43 sapi dan 39 ayam pabrik; level beras ditebak), per menit:
  beras 603 → 357, keju 195 → 387, kue 211 → 372.
- **Padi yang tidak muat digiling masuk ke harga beras** (`overfull`), seperti `PHYS_OUT` pada ternak. Tanpa itu Pupuk dan Perluas Sawah tidak menambah uang begitu mesinnya selalu penuh, padahal Papan Upgrade menulis "naik +X".
- Barang festival dan rumah naik lagi: telur dan susu 1,25 kali, keju dan kue sekitar 2 kali, beras hampir tetap (`js/festival.js`, `js/house.js`). Yang mengatur lamanya sekarang barang, bukan uang.

## Pindah ke Vercel (29 Des 2026)

- Pemilik memilih Vercel karena lencana Netlify terkunci dan jatah terbitnya sedikit. `vercel.json` menjalankan `node pwa/buat_sw.js` (sama seperti `netlify.toml`), dan `.vercelignore` menahan `preview/`, `prompt_chatgpt/`, berkas Blender,
  dan catatan. Pemilik sendiri yang menyambungkan repo di vercel.com. Belum pernah diuji di Vercel sungguhan. Netlify tetap jalan sampai pemilik bilang pindah.
- **Salin / Tempel Progres** di Menu (`js/progres.js`, uji: `preview/uji_progres.js`), karena simpanan terikat pada alamat situs. Kode berisi simpanan dan angka pemeriksa; kode yang terpotong ditolak, dan game bertanya dulu sebelum mengganti.

## Pegawai dan bot: uji

- Uji baru `preview/uji_macet.js <farm> <level pegawai> [port]`: semua pegawai, bukan hanya yang pertama tiap jenis seperti `uji_rute.js`.
- Hasil di peta ini: `uji_macet.js` 0% macet di Lv4-9; pemain bot biasa tamat menit 179 dan Rumah Mewah 256, santai 193 dan 277. Harga tidak diubah.
- Peta baru tugas 26 TIDAK ikut: tetap di cabang `peta-baru`, dengan catatannya sendiri di sana. Pemilik (28 Des): "Untuk peta jangan dulu dimasukan ke main".

## Peta baru yang tumbuh bertahap, tugas 26: hasil ChatGPT sudah ada, BELUM DIPASANG (28 Des 2026)
Pemilik menyetujui denah V4 dari ChatGPT untuk Farm Lv9 dan memilih: "Pakai peta tumbuh bertahap, dan setuju truknya dipindah". Pasar di tempat akhirnya sejak Lv1, sawah dan kandang mulai dekat lalu
mundur ke selatan, truk di antara kasir dan rumah. **Kode game belum diubah.**
- **Pasang di cabang terpisah `peta-baru` (dibuat dari `main`). JANGAN digabung ke `main` sebelum pemilik mencobanya dan bilang boleh.** Pemilik: "pemasangannya di bedakan jangan di gabung main dulu jadi di
  tes dulu saya main". Jangan menimpa versi claude.ai yang lama (`4451e95d-...`); terbitkan versi uji sebagai artifact baru, "Panen Jaya - Uji Peta Baru", tanpa `sw.js` dan `js/pwa.js`. Simpanannya terpisah dari game
  utama, jadi sediakan cara mencoba beberapa level tanpa mulai dari nol, misalnya tombol pilih Farm Lv1/3/5/7/9 yang hanya ada di versi uji.
- Permintaannya `prompt_chatgpt/26_peta_tumbuh.md`, lampirannya `prompt_chatgpt/26_peta/`, ZIP-nya `python3 prompt_chatgpt/buat_paket.py 26 <keluaran.zip>`. Ukuran benda diambil dari game dengan
  `preview/denah_usulan/zona_26.js`, lalu `ukuran_26.py`.
- **Hasilnya `prompt_chatgpt/26_peta_hasil/`**: `Panen_Jaya_26_Denah.json`, denah Lv1-9 dan suasana Lv1, 5, 9 (gambar diperkecil). Lolos `periksa_denah_26.py` dari repo ini. Sawah pindah di Lv5, sapi di Lv6,
  ayam di Lv7. Yang perlu diatur saat memasang:
  - Pembeli Toko Olahan ditaruh di utara (belakang) toko, padahal loketnya di selatan dan toko setinggi 4,5 m menutupinya dari kamera. Usul: berdiri di timur toko, x 0,9-3,1, z -3,7 sampai 0,4, dan periksa
    jalur masuk di x 1,3-3,9.
  - Di Lv3-6 petak ambil telur hanya 2 m dari petak taruhnya (susu 3 m di Lv4-5). Periksa apakah pegawainya jadi terlalu cepat atau pemain bisa berdiri di keduanya.
  - Hiasan hanya ada di gambar, tidak ada di JSON. Susun ulang dengan model tugas 21 menurut gambar suasana.
- `draf_26.json` adalah draf saya yang lolos pemeriksa (sawah pindah di Lv5, sapi di Lv6, ayam di Lv7). Kalau hasil ChatGPT tidak cocok, draf ini bisa jadi dasar.
- Pasang di `js/main.js`: `FARM_LEVELS`, `GATES`, `LANES`, `SHOP`, `MILL`, `CREAMERY`, `BAKERY`, `DOCK`, `COOP`, `PASTURE`, `PLACES`, `FIELD` (sawah belum
  bisa pindah), rute pegawai, jalur drone, jalan tanah, hiasan (peta tugas 23 tidak cocok lagi), stan festival, dan simpanan lama (posisi pemain).
- Sesudah itu uji antrean 50 pembeli dan hitung ulang ekonominya dengan `preview/uji_main_penuh.js`, karena banyak antaran jadi lebih pendek. Target tetap: tamat sekitar 3 jam, Rumah Mewah 4,5-5 jam.

## Tambah ternak = lebih banyak telur/susu, pakan = harga (28 Des 2026)
Pemilik: "kalau secara logika nambah ayam sapi harusnya naik juga produksinya dan pakan mungkin hanya harga produknya". Dulu keduanya mempercepat sampai batas 8 telur / 6 susu per detik (12 / 9
setelah pabrik), sesudah itu hanya harga.
- `PHYS_OUT` di `js/main.js`: telur 8 per detik di 24 ayam, 10 di 50, 12,5 di 100, 16 di 250; susu 6,3 di 16 sapi, 9 di 50, 12 di 100. Selalu naik tiap ekor, lebih pelan di kandang besar, sisanya
  menjadi harga. Pakan hanya menaikkan harga. Penghasilan per detik (`productionOf`) tidak berubah.
- Sapi menghasilkan susu tiap 2,55 detik (3,5) dengan harga dasar 4 (5,5), keju 24 (33): nilai per sapi sama, susunya lebih banyak. Pegawai Kandang dan Sapi `load` 4 (3).
- Papan Upgrade: Tambah Ayam/Sapi menampilkan jumlah per menit, Pakan menampilkan harga dalam persen. Uji: `preview/uji_pakan.js`.
- Kurva yang lebih curam (12 di 50, 20 di 250) dicoba dan ditolak: pegawai tidak sempat mengangkut, uang turun sekitar 20%.
- `uji_rak.js` lama → baru: susu terjual di level pemilik 4,0 → 5,3 per detik, uang sama; `timpang` (86 ayam, pegawai Lv1) uang -20%, karena pegawainya kewalahan.
- `uji_main_penuh.js` (`FEST=2`, seed 1): Farm Lv9 menit 55-77, tamat 169-183, Rumah Mewah 266-284; hampir sama dengan sebelumnya.

## Keseimbangan seluruh game, dimainkan dari awal sampai Rumah Mewah (28 Des 2026)
Pemilik: "lakukan balancing pada game, real tes dari yang paling perfect sampai ke pemain biasa tapi tidak ceroboh juga"; tamat lebih dari 2 jam, "mungkin tambah jadi 5 jam deh"; festival boleh
grindy "namun jangan terlalu". Diartikan: layar TAMAT festival sekitar 3 jam, Rumah Mewah sekitar 5 jam.
- **Uji baru `preview/uji_main_penuh.js <sempurna|mahir|biasa|santai> [seed] [menit]`**: bermain dari farm kosong (berjalan, panen, mengantar, kasir, membeli) dalam waktu yang dipercepat.
  `FEST=1` sampai tamat, `FEST=2` sampai Rumah Mewah (± 6 menit nyata), `OV` mencoba harga lain tanpa mengubah kode. **Pakai ini untuk setiap perubahan harga.**
- Yang ditemukan: Farm Lv4 berhenti di tempat, pabrik keju dan dapur kue baru terbeli 1-2 menit sebelum Farm berikutnya, Farm Lv8 dua kali lebih lama dari yang lain, dan **tahap 1 festival baru
  selesai menit 136-143**, tahap 2 tidak selesai sampai menit 230.
- Harga: Farm Lv3 50, Lv4 250, Lv5 1.500, Lv6 15 rb, Lv7 600 rb, Lv8 8 jt, Lv9 30 jt. Penggilingan 3.500, Pabrik Keju 80 rb, Dapur Kue 900 rb, pegawai dan pengantarnya ikut turun; sapi, pakan dan meja
  awalnya lebih murah, naiknya sedikit lebih tajam. Pesanan sekarang paling banyak barang yang datang ke rak dalam 1,5 detik, mulai 1.
- Festival 150 jt sampai 2,4 M (dulu 2 M sampai 14 M), barangnya setengah di tahap 1 sampai ±80% di tahap 5. Rumah 4 M sampai 60 M (dulu 25 M sampai 140 M), barang ±80%. Uang festival yang sudah
  dibayar melebihi harga baru dikembalikan saat game dibuka.
- Hasil (menit, dua percobaan tiap pemain):

  | Pemain | Farm Lv9 | Tahap 1 | Tamat | Rumah Mewah |
  | --- | --- | --- | --- | --- |
  | sempurna | 54-56 | 83-88 | 168-170 | 277-279 |
  | mahir | 59-60 | 86-97 | 170-176 | 266-270 |
  | biasa | 67 | 92 | 176-180 | 275-280 |
  | santai | 74-78 | 96-103 | 185-187 | 300-302 |

- Rak di `uji_rak.js` pemilik dan timpang sama dengan versi sebelumnya (dibandingkan bersamaan). Belum dicoba di HP.

## Pengantar Susu dan Pengantar Telur (27 Des 2026)
Pemilik: "Oke, lakukan real tes bukan tes dengan kondisi ideal".
- **Pengantar Susu** (`crew_cow`, Rp150 rb, Farm Lv6, tab Keju): Pegawai Sapi ke-2 yang hanya mengantar ke Pabrik Keju. `crew_coop` sekarang bernama **Pengantar Telur** (tab Kue). Keduanya ikut
  Upgrade Pegawai Sapi / Kandang dan membawa **2 kali** muatan (`Worker.bag`, `brings`). Saat bahan sedikit, pabrik mendapat sekitar 60% (`ahead`); bagi rata menurunkan uang Farm Lv9 seperlima.
- Pegawai Keju dan Kue: `load` 5 (dulu 3). Upgrade-nya lebih murah: keju Lv3 200 rb (500 rb), Lv4 800 rb (3 jt), Lv5 2 jt (4 jt), Lv6 4 jt (5 jt); kue Lv3 1 jt (1,5 jt), Lv4 3 jt (8 jt),
  Lv5 6 jt (10 jt), Lv6 10 jt (12 jt).
- **Uji baru `preview/uji_nyata.js`**, pakai untuk setiap perubahan ekonomi atau pegawai: `beli` (layar HP, jari, membeli di papan, tutup lalu buka lagi) dan `acak <seed> <menit> [tanpa]` (pemain
  ceroboh, belanja acak, HP tersendat; `FARM=kue` untuk Farm Lv7). Versi pertama (muatan biasa) lolos di farm yang rapi, tetapi di sini tidak lebih baik daripada memakai uangnya untuk upgrade lain.
- Diukur (rata-rata 3 pemain, 3 menit): Farm Lv6 keju 29 → 89 per menit, rak keju kosong 83% → 59%, uang 75 → 92 rb/detik. Farm Lv7 tanpa → dengan kedua Pengantar: kue 38 → 81, keju 24 → 56,
  uang 98 → 145 rb/detik. `sim_tempo.js`: Farm Lv9 menit 69 (70).

## Rak telur dan susu yang kosong terus (27 Des 2026)
Pemilik: "pegawai telur dan susu terlalu lambat dan terlalu sedikit item yang dibawanya, jadi rak dagangnya kosong terus", lalu "kamu jangan mengetes dengan situasi ideal saja".
- Pegawai Kandang dan Sapi: `load` 3 (muat 3 kali), Pegawai Kandang juga `pace` 1,2.
- `PHYS_MAX` 12 telur / 9 susu per detik (dulu 8 / 6) setelah dapur kue / pabrik keju dibuka; nilai per buah turun sebanding.
- **Pesanan** telur, susu, padi: paling banyak yang sampai di rak dalam 2 detik (`Shelf.flow`, dihitung dari `Stack.got`), minimal 2. Rak yang banyak isinya menjual seperti biasa.
- **Uji baru `preview/uji_rak.js`**: farm yang upgrade-nya timpang (pegawai Lv1 dengan kandang besar, ternak sedikit, awal permainan, Farm Lv9 dengan pegawai tertinggal), pemain diam. **Pakai ini
  untuk setiap perubahan pegawai, rak, atau pembeli**, jangan hanya farm yang seimbang. Rak telur kosong dulu 87-96% waktu di semua kondisi, sekarang 0-49%; susu dulu 93-98%, sekarang 11-55%,
  kecuali `ternakSedikit` (79%: hanya 0,9 susu per detik yang dihasilkan).
- `sim_tempo.js`: Farm Lv9 menit 70 (78).

## Penggilingan, lanjutan: pengangkutan yang lambat, bukan mesinnya (27 Des 2026)
Pemilik mengirim gambar (Farm Lv5, Rumah Giling, Pegawai Sawah Lv6, Pegawai Giling Lv3): "Kecepatan giling sangat lambat, ini saya masih numpuk pembelinya". Ditiru dengan level yang sama:
mesin jalan 22% waktu, hanya 6 dari 27 padi per detik terangkut, dan satu karung memakan 6 padi (akibat `q` yang dinaikkan di bagian bawah ini). Yang berlaku sekarang:
- `MILL_TIERS.q` 1, 1, 2, 2, 3 (2 padi per karung sampai Rumah Giling), `PLANT_PHYS` 5 sampai 7 per detik (juga keju dan kue).
- **Pegawai Sawah** memotong petak di sebelahnya juga: gerobak +1, traktor sampai drone emas +2 (`FIELD_MORE`). **Pegawai Giling** `load` 4 dan `pace` 1,35.
- **Pesanan** beras, keju, kue: 1-2 saat baru dibuka, naik dengan tingkat bangunan dan tiap 3 tingkat Kecepatan (usulan pemilik), tidak lebih dari hasil 5 detik; rak yang penuh menjual seperti biasa.
- Harga: Upgrade Pegawai Giling Lv4 500 → 150 rb, Lv5 1 jt → 400 rb, Lv6 1,5 jt → 900 rb; Kecepatan Giling naik 2,1 kali per tingkat (dulu 2,3).
- Diukur di level pemilik, pemain diam: terlayani 25 → 78 per menit, karung 1,1 → 3,5 per detik, uang beras 474 → 493 per detik. Baru dibuka, pemain ikut: 25 → 94 per menit.
  Keju 9,5 → 16,5 dan kue 6,5 → 19,5 per menit. `sim_tempo.js`: Lv9 menit 78 (79). Penghasilan Lv7 dan Lv9 tidak berubah.

## Penggilingan, keju, dan kue lebih kuat saat baru dibuka (27 Des 2026)
Pemilik: "waktu pertama kali dibuka kecepatannya pelan sekali ... saya kuwalahan", lalu "periksa juga untuk kue dan keju". Diukur di game dengan tingkat upgrade pada saat tiap pabrik dibeli:
- **Penggilingan**: sawah menghasilkan 29 padi per detik, mesin hanya 6; palet 16 karung untuk tas 65. Sekarang `q` mulai 2 (4 padi per karung), corong 60-220, palet 48-120 (ketiga pabrik).
- **Mesin** (`PLANT_PHYS`): 4 per detik, +5% per tingkat Kecepatan sampai 6 (dulu 3 tetap, dan upgrade Kecepatan hanya menaikkan harga). Ban berjalan 0,9 → 1,6 m/dtk.
- **Keju dan kue**: mesin menganggur lebih dari 80% waktu; yang kurang adalah susu dan telur yang diantar, sedangkan pembeli minta 8-9. Karena itu **pesanan mengikuti pabriknya**
  (`Shelf.maxWant`, `Plant.flow`): paling banyak hasil 5 detik terakhir, minimal 2, kecuali raknya penuh. Berlaku untuk beras, keju, kue. Pengantar bahan tidak diubah.
- Pembeli terlayani per menit saat baru dibuka, pemain ikut mengantar, lama → baru: beras 10,5 → 25, keju 1 → 9,5, kue 1,5 → 6,5 (satu ukuran 120 detik game). Uang beras 274 → 457 per detik;
  keju dan kue tidak naik, karena bahannya sama banyak.
- `sim_tempo.js`: Lv9 tetap menit 79. `uji_pembeli.js` Lv7 15.559 dan Lv9 165 rb per detik (sebelumnya 14.117 dan 160 rb).

## PWA: bisa dipasang di HP dan main tanpa internet (27 Des 2026)
Permintaan pemilik: "Tolong buat PWA juga dong". Hanya untuk versi Netlify; `index.html` di claude.ai berbeda dan tidak memuat `js/pwa.js`, jadi jangan kirim `index.html`, `sw.js` atau `js/pwa.js` ke sana.
- `manifest.webmanifest`, ikon di `pwa/` (digambar dari model Nara oleh `pwa/buat_ikon.js`), tombol **Pasang di HP** di menu (`js/pwa.js`; di iPhone berisi petunjuk Safari).
- `sw.js`: setelah game terbuka, semua berkas (253, 28 MB) disimpan di HP. Versi baru diunduh di belakang, hanya berkas yang isinya berubah, lalu muncul bilah "Versi baru sudah siap / Perbarui".
  Kalau bilahnya ditutup, versi baru dipakai setelah game ditutup dan dibuka lagi. Jadi setelah push, game yang terpasang **satu kali masih terbuka dengan versi lama**.
- Daftar berkas ditulis `pwa/buat_sw.js` di setiap deploy Netlify (`netlify.toml`). Di repo `FILES` tetap `null` (tanpa simpanan offline); jangan commit hasilnya. Jenis berkas baru perlu masuk ke
  pola di `buat_sw.js`. Di localhost hanya aktif dengan `?pwa`.
- Uji `node preview/uji_pwa.js`: bisa dipasang, Farm Lv9 tanpa internet, versi baru hanya mengunduh yang berubah, progres tetap. Belum dicoba di HP sungguhan.
- iPhone: aplikasi di layar utama punya simpanan sendiri, jadi progres di Safari tidak ikut pindah. Android (Chrome) berbagi simpanan.

## Pembeli: batas tetap 50, menunggu sampai dapat, tanpa label stok di meja (27 Des 2026)
Menggantikan aturan "Batas pembeli" (`CROWD`, `stuck`) tanggal 26 Des di bawah. Permintaan pemilik:
- **Batas tetap** ("misalkan 100"): `BUYERS_MAX` = 50 di semua level, yang pulang tidak dihitung. Dengan 100 antrean menembus pagar sampai ke jalan, menutupi Papan Upgrade dan masuk
  ke sawah, dan penjualan tidak naik (dibatasi produksi). Antrean tiap tempat paling banyak `Shelf.room` (meja 15, toko 20) dan kasir `LANE_MAX` (6), jadi di awal permainan yang datang lebih sedikit dari 50.
- **Menunggu**: dulu setelah 2,5 detik di rak kosong mereka pindah ke rak lain atau ke kasir dengan belanja belum lengkap. Sekarang menunggu sampai jumlahnya lengkap; di toko mereka
  mengambil dulu produk yang ada tanpa pindah tempat. `EMPTY_QUEUE` (6) menghitung semua yang masih ingin barang itu, jadi satu barang yang habis tidak menghentikan rak lain.
- **Label "🌾 ×87"** di depan meja dihapus untuk semua meja (dulu hanya muncul kalau sebagian barang tidak tergambar, jadi seringnya di padi). Label peti di kandang tetap.
- Uji `uji_pembeli.js` per detik, lama → baru: Lv4 1745 → 1743, Lv7 15.033 → 14.117, Lv9 153 → 160 rb; Lv4 tanpa susu 1000 detik 1253 → 1238. `uji_batas_pembeli.js` dan `uji_tunggu.js` lolos.

## Harga Farm Lv5 sampai Lv9 lebih murah (27 Des 2026)
Pemilik, setelah main di Netlify: "Farm Lv5 sampai Lv9 sudah terasa lama sekali". Harga antara ±1.200 dan ±100 jt jadi sekitar setengah, Farm Lv5-9 seperempat sampai 0,6 kali,
dan meja, pupuk serta pakan naik 0,05 lebih pelan per tingkat (`DEFS`, `WUP`). Harga festival dan rumah tetap.

| `sim_tempo.js`, menit | Lv4 | Lv5 | Lv6 | Lv7 | Lv8 | Lv9 |
| --- | --- | --- | --- | --- | --- | --- |
| Dulu | 10 | 25 | 37 | 45 | 75 | 148 |
| Sekarang | 9 | 23 | 33 | 36 | 45 | 79 |

- Festival (40% penghasilan): 104 menit sejak Lv9 (dulu 101). Setelah Lv9 jeda terpanjang masih 4 sampai 6 menit.
- Paling ramai menit 30 sampai 40: 100 pembelian dalam 10 menit (dulu 72).
- Simpanan lama: cicilan yang sudah melebihi harga baru dikembalikan saat game dimuat (`preview/uji_simpanan_harga.js`).
- `preview/tingkat_festival_rumah.json` ditulis ulang dengan harga ini.

## Hiasan versi papan TERPASANG (27 Des 2026) — versi online `1798336974-9feb`
Gambar: `preview/53_hiasan_papan_lv1-9.jpg` (Lv1–9), `preview/54_hiasan_papan_hp.jpg` (Lv1, taman calon toko Lv4, bekas meja padi Lv5, lahan produk baru Lv9). **Belum dicek**: HP sungguhan.
- **Tampil**: `Panen_Jaya_23_Peta.json` (Lv1–9). **Disimpan** untuk petak di tanah (`GROUND_PADS = true`): `Panen_Jaya_22_Peta.json` (Lv1–7) + `Panen_Jaya_21_Peta.json` (Lv8–9). Semuanya di
  `assets/models/tugas21/`; peta sementara buatan Claude dihapus. Kedua ZIP lolos pemeriksa (0 pelanggaran).
- **Tempat yang kosong sementara** (`decoLists` di `js/main.js`): `calon_toko_kecil` / `calon_toko_besar` sampai Penggilingan dibeli (tanah cokelatnya menjadi rumput, lihat `milled` di `DIRT`),
  `bekas_meja_padi` sesudahnya, `sawah` per blok 4 petak yang belum dibeli (tanpa penghalang), `lahan_produk_baru` di Lv8–9 (hanya versi papan).
- **Saat produk baru dibuat**: isi `newPlant()` supaya `lahan_produk_baru` hilang saat bangunannya dibeli, dan panggil `showDeco(farmShown, true)` di `applyUnlock`.
- **Uji** (Chromium tanpa layar), kedua versi: `uji_rute.js` (sekarang juga Lv1–2, pilihan `tanpagiling`, dan apakah pemain sampai ke semua petak, sawah, dan taman); `uji_hiasan.js` (baru: beli Farm Lv1
  sampai 9 saat bermain dengan `.glb` diblokir, lalu muat ulang) tanpa error, tidak ada penghalang tertinggal, tidak ada orang menembus taman. Penjualan versi papan sama dengan sebelumnya
  (kasir per detik Lv4 1849 → 1840, Lv7 16.322 → 17.025). Draw call di layar HP: Lv4 349 → 360 (382 saat sawah baru 20 petak), Lv9 354 → 354.

## Endgame (27 Des 2026): festival → rumah petani → farm pantai dan gunung. festival dan rumah petani TERPASANG (27 Des 2026); BERIKUTNYA: farm pantai
**Kata pemilik**: suka A (tamat) dan B (farm kedua). Ikan di farm **pantai**, lebah di farm **gunung**; kerjakan **festival** dulu. Sesudah festival, lahan yang sama menjadi **rumah petani**, dari rumah kecil
sampai rumah mewah, tiap upgrade memberi bonus ke farm ("bagian dari endgame di desa"); modelnya dibuat nanti. Tanpa prestise dan tanpa penghasilan offline.
Belum dijawab: uang farm kedua terpisah atau sama (usul Claude: terpisah, mulai dari kecil; farm lama tetap menghasilkan).
- **DISETUJUI PEMILIK: kebun L** ("Iya benar, kolam dan saungnya hilang sementara saja"). Festival memakai Saung Teratai + Piknik Jeruk (`lahan_produk_baru`) + Kebun Jeruk; ketiganya hilang sementara selama
  festival, dan baru hilang saat pemain memilih "Adakan Festival". Gambar: `preview/56_usulan_festival_kebun_L.jpg`.
  - L (hanya Lv9): x 12,2..35,5 z −10,5..−2,2 dan x 24,9..35,5 z −2,2..9,4. Panggung ±10 × 4,4 m di sudut timur laut: tengah x 30,2, tepi depan z −6,0. Petak FESTIVAL (23,9 −1,2) dengan papannya di utaranya,
    petak TARUH (27,2 3,6), warga z −2,8..1, stan di lengan barat (z −9,2 dan −3,6) dan sisi timur (x 34).
  - Rumah: bangunan di sudut yang sama, halaman (jalan, kolam renang, bunga) di lengan selatan, Saung Teratai kembali sebagai taman rumah.
- **FESTIVAL TERPASANG** (`js/festival.js`, model `assets/models/tugas24/`, sambungan di `main.js`: cari `festival.`):
  - Simpanan: `state.fest` (tahap, uang, barang, bantuan, sudah tamat) dan `state.stats` (waktu main, panen, uang; simpanan lama dihitung sejak pembaruan ini). Harga dan barang tiap tahap: `FEST_STAGES`.
  - Hadiah: `GIFT` 1,1 per tahap di `stallMult`. Taman L diganti di `decoLists` (`FEST_GARDENS`, `festival.deco()`).
  - Pegawai Truk: pesanan truk didahulukan; kalau tidak ada yang bisa dibawa ke truk, mereka membawa ke festival barang yang tidak dibutuhkan pesanan (`fest`, `FEST_VIA`). Awalnya hanya saat tidak ada truk,
    tetapi truk hampir selalu menunggu, jadi bantuannya tidak pernah terjadi.
  - Acara ±40 detik (`T`), malam lewat `setNight` (lampu yang sama, tanpa lampu tambahan), kamera sendiri (`festival.camera`), tombol Lewati, layar tamat, lalu "Adakan Lagi".
  - Uji: `preview/uji_festival.js bangun | bantu | acara` (`.glb` diblokir seperti online). Belum dicoba di HP sungguhan.
- **TERPASANG di Farm Lv9 (27 Des 2026, permintaan pemilik)**, Lv1-8 tetap:
  - Pabrik Keju 3,5 m ke barat, `CREAMERY` (16,8 4,6), skala 1,35 → 1,7 (`BIG.last`), OLAH (20,8 8,2).
  - Kandang sapi 2 m ke selatan supaya tidak dekat dengan pabrik, `PASTURE` (21,5 17,5). Taman Pakan Sapi pindah ke utara kandang, kincir 0,66 m dan satu petak bunga 0,3 m ke selatan: disunting langsung di
    `Panen_Jaya_23_Peta.json` (lv9). `LAYOUT_VERSION` 11.
  - Uji: `uji_rute.js` 8 dan 9 bebas; `uji_hiasan.js` tanpa error; `uji_pembeli.js 9` 162 → 171 rb/detik; tabrakan drone 0,7 → 0,8% waktu; berjalan kaki 5,66 → 5,67 jt per 180 detik game.
  - Versi petak di tanah (`GROUND_PADS`, peta 22) di Lv9 BELUM disesuaikan dengan letak ini; kerjakan kalau versi itu dipakai lagi.
- **EFEK GRAFIS + MENU GRAFIS TERPASANG (27 Des 2026)** (`js/gfx.js`, gambar `preview/62_grafis_sebelum_sesudah.jpg`). Permintaan pemilik: bagus tapi tidak terlalu realistis, dengan tombol nyala/mati. Menu ☰ → Grafis:
  Bayangan matahari (sudah ada dari dulu), Bayangan sudut (AO), Warna hangat (color grade), Belang rumput (noise), Partikel (debu lari, daun jatuh, kilau panen), Tampilkan FPS. Semua efek menyala dari awal, FPS mati. Pilihan disimpan di
  `panen-jaya-v1-gfx` (tidak ikut terhapus oleh Mulai Ulang). **Belum dicek**: kelancaran di HP sungguhan.
  - Tanpa post-processing: warna ada di dalam tone mapping (`CustomToneMapping`), AO dari gambar kecil 512 px yang diambil dari bawah tanah (hanya saat kamera pindah 5 m atau tiap 3 detik), belang dari satu tekstur noise.
  - Semua `MeshLambertMaterial` mendapat efek lewat prototipe. Material dengan `onBeforeCompile` sendiri harus memanggil `patch(m, sh)` dan punya `name`. Benda yang bergerak diberi `userData.noAo = true`.
  - Sengaja tidak dipasang: normal / roughness map, HDRi, motion blur, planar reflection. Uji: `preview/uji_grafis.js`.
- **CUTSCENE PEMBANGUNAN TIAP TAHAP FESTIVAL TERPASANG (27 Des 2026)** (`js/festbuild.js`, gambar `preview/63_cutscene_bangun.jpg`): ±8 detik, 6 Pegawai dengan palu, potongan baru panggung jatuh satu per satu, bisa dilewati. Potongannya dicari
  dengan membandingkan model tahap ini dan tahap sebelumnya, jadi tidak perlu model baru. Tahap disimpan sebelum cutscene mulai. Rumah belum punya cutscene seperti ini (belum diminta).
- **LAGU FESTIVAL TERPASANG (27 Des 2026)**, versi online `1798367229-cbd2` (gambar `preview/64_acara_dengan_lagu.jpg`). Lagu pemilik dari Gemini ("Festival Under The Canopy", 120 BPM, G mayor, ketukan di x,04 dan x,54 detik).
  File di repo: 58,7 detik, dikecilkan 5,9 dB, 32 kHz 96 kbps (0,7 MB). Volume `FEST.vol` 0,3 di `js/main.js` (lagu farm 0,2). **Belum dicek**: HP sungguhan (volume dan kelancaran).
  - Acara sekarang ±59 detik (dulu 38). `T`, `SKY` (kembang api) dan `POPS` (tumpeng) di `js/festival.js` memakai detik lagu: gong 10 / 14 / 18 (gong ketiga bersama gendang), tirai 20, kembang api 22 (tema penuh),
    tumpeng 38 (gendang berhenti, langit kosong), puncak 42, ledakan terakhir 57,5 (pukulan terakhir lagu), layar tamat 59,2. Tarian dan setiap ledakan jatuh pada ketukan.
  - Acara mengikuti jam lagu (`festMusic`), jadi tetap cocok di HP yang tersendat. Lagu farm mengecil sampai diam, lalu kembali saat layar tamat atau saat dilewati. Suara mati: acara jalan dengan jamnya sendiri. Lagu gagal dimuat: lagu farm tetap main.
  - Uji: `preview/uji_festival.js lagu | lagumacet | bisu | gagal`. Bisa juga dijalankan pada salinan versi online.
- **HUTAN DAN BUKIT DI BELAKANG DESA TERPASANG (27 Des 2026)**, versi online `1798368406-9356` (`js/forest.js`, gambar `preview/65_hutan_bukit.jpg`). Pilihan pemilik: hutan dan bukit, memakai **gambar 2D dengan ilusi 3D**, bukit yang **tinggi**
  ("Bukit yang tinggi malah bagus"; jangan direndahkan). **Belum dicek**: HP sungguhan.
  - Enam lapis gambar (pohon, tajuk hutan, bukit, bukit pucat di ujung) di z −41 sampai −118, miring 18° dan berulang ke samping dengan lebar berbeda; bergeser satu sama lain saat kamera bergerak. Satu draw call. Malam: warnanya ikut `setNight`.
  - Gambarnya `assets/forest/hutan.png` + `hutan.json`, dipotret dari model pohon game oleh `preview/buat_hutan.js` (tinggi bukit, kerapatan, dan warna di `LAYERS`). Jangan sunting langsung; jalankan ulang skripnya.
  - Pohon di sela rumah baris kedua tetap 3D, karena terlihat dari atas. Dibuat mulai Farm Lv9 saja: sebelum itu kamera tidak pernah melihat sejauh itu.
  - Beban di layar HP: draw call +3, segitiga +9 rb (percobaan 3D penuh: +6 dan +48 rb). Uji: `preview/uji_hutan.js`.
- **RUMAH PETANI TERPASANG** (`js/house.js`, model `assets/models/tugas25/`, gambar `preview/61_rumah_terpasang.jpg`). **Belum dicek**: HP sungguhan. Versi online: `1798365377-2a12`.
  - Sesudah acara festival, papannya menjadi Papan Rumah (petak RUMAH). `festival.js` memegang papan, petak, dan daftarnya; `house.js` mengisi isinya. Simpanan: `state.house` (tingkat, sedang dibangun, uang dan barang yang sudah masuk, bantuan, sudah dibuka, sudah diberi tahu).
  - Rumah dibangun seperti tahap festival (pemilik, 27 Des 2026: "tambah barang festival dan rumah"): pilih mulai, cicil uang, antar barang ke petak TARUH di jalan masuk halaman (`DROP_HOUSE`, bebas di semua tingkat), bisa dibantu Pegawai Truk. Jumlah barang ada di `HOUSE_LEVELS`.
  - Panggung tetap berdiri dan festival bisa diulang ("Festival Lagi") sampai pemain memilih "Bangun Rumah". Saat Rumah Kecil selesai, panggung dan stan dibongkar, kolam dan saung kembali, Kebun Jeruk dan Piknik Jeruk tidak (`HOUSE_GARDENS`).
  - Harga dibayar sekaligus: `HOUSE_LEVELS`, 25 / 40 / 60 / 90 / 140 M, harga jual +15 / 20 / 25 / 30 / 50% (dikalikan, semuanya ×3,36) lewat `houseMult` di `stallMult`.
  - Titik asal (30,2 −5,0). Penghalang halaman dari `Ukuran.json` (`halangan`), jadi berkas itu ikut diunggah. `clearLawn` di `main.js` menyembunyikan bunga dan batu lepas di jalan dan kolam.
  - Pintu terbuka saat pemain mendekat, asap dari cerobong (tingkat 2 ke atas), kamera menyorot rumah ±4 detik sesudah dibeli (batal kalau pemain berjalan). Jendela malam (`Windows`, `Lamps`) belum dipakai: sesudah rumah dibangun tidak ada malam.
  - Uji: `preview/uji_rumah.js` (`.glb` diblokir seperti online); bantuan Pegawai Truk: `preview/uji_festival.js rumah0` sampai `rumah4`.
- **HARGA DIUJI DI DALAM GAME (27 Des 2026)** dengan `preview/uji_harga.js` dan tingkat upgrade dari simulasi (`preview/tingkat_festival_rumah.json`), pemain diam, 1200 detik game per titik:
  - Penghasilan (jt/detik) saat tahap 1-5 dibangun: 5,1 / 9,2 / 15,7 / 28,8 / 45,4; saat menabung rumah 1-5: 65 / 86 / 108 / 154 / 304; sesudah rumah 5: 484. Simulasi: 6,1 / 10,4 / 17,3 / 29,1 / 50,8 / 67 / 84 / 105 / 138 / 244 / 346.
  - **Rumah: harga yang disetujui pas** (diukur dengan angka festival lama). Dengan 40% penghasilan: 15 / 19 / 22 / 19 / 19 menit, jumlah ±94 (simulasi 86).
  - **Festival: barang terlalu sedikit, uang terlalu banyak (pertanyaan pemilik).** Per tahap: uang 31 / 36 / 40 / 36 / 40 menit (40% penghasilan), barang hanya 2,5 / 3,4 / 4 / 5,2 / 7,5 menit (pemain + Pegawai Truk).
  - **ANGKA TERPASANG SEKARANG (27 Des 2026, pemilik ingin lebih "grindy": "Iya, tambah barang festival dan rumah, uji dulu")**, versi online `1798362200-9cc4`. Uang tetap, barang ditambah. Urutan barang: beras, telur, susu, keju, kue.
    - Festival: uang 2 / 3,5 / 6 / 9 / 14 M; barang 900/1200/900/180/240, 1500/2000/1500/300/400, 1800/2500/1800/360/500, 2200/3200/2200/440/640, 2600/3600/2600/520/720 (2 kali versi sebelumnya).
    - Rumah: uang 25 / 40 / 60 / 90 / 140 M; barang 1000/1500/1000/200/300, 1300/1900/1300/260/380, 1600/2300/1600/320/460, 1900/2700/1900/380/540, 2300/3200/2300/460/640 (tadinya tanpa barang).
    - Diuji di game dengan tingkat upgrade pada angka ini (`preview/tingkat_festival_rumah.json`). Barang saja (pemain + Pegawai Truk): festival 12 / 19 / 19 / 26 / 34 menit, rumah 13 / 18 / 19 / 21 / 27 menit. Penghasilan yang turun selama itu sudah dihitung:
    | Penghasilan yang dipakai | Festival 1-5 (menit) | Jumlah | Rumah 1-5 (menit) | Jumlah |
    | --- | --- | --- | --- | --- |
    | 40% | 21 29 28 32 36 | 146 | 28 34 34 36 37 | 168 |
    | 70% | 15 22 21 26 34 | 118 | 20 25 25 28 30 | 128 |
    | 100% | 12 20 19 26 34 | 112 | 17 22 22 24 28 | 112 |
    Sebelumnya (barang festival separuhnya, rumah tanpa barang) 40%: 125 + 124 menit; 100%: 72 + 50 menit. Ketelitian ±10%.
    Versi lebih lama: uang 5 / 10 / 20 / 30 / 50 M dengan barang 150/200/150/30/40 sampai 600/800/600/120/160, menurut pemilik uangnya terlalu banyak dan barangnya terlalu sedikit.
- **Harga Rumah Petani. Kata pemilik (27 Des 2026): "harus di tes dulu jangan terlalu mahal".** Panggung tetap berdiri sampai pemain memilih "Bangun Rumah" di papan (yang menjadi Papan Rumah).
  Diuji dengan `sim_festival.js 11` (bonus penghasilan +15 / 20 / 25 / 30 / 50%). Menit selesai kalau 40% penghasilan dipakai untuk festival dan rumah; festival tamat menit 301:
  | Harga (M) | Rumah 1-5 selesai | Sesudah festival |
  | --- | --- | --- |
  | 60 / 120 / 200 / 350 / 600 (lama, terlalu mahal) | 330 375 416 459 505 | 204 menit |
  | 40 / 70 / 110 / 170 / 280 | 321 349 378 406 433 | 132 menit |
  | 30 / 50 / 80 / 130 / 200 | 316 337 361 385 410 | 109 menit |
  | **25 / 40 / 60 / 90 / 140 (DISETUJUI PEMILIK)** | 314 330 349 369 387 | 86 menit |
  Yang disarankan dengan 20% / 70% penghasilan: 97 / 86 menit. Pakai harga ini saat memasang, lalu uji lagi di game sungguhan (penghasilan nyata bisa lebih rendah dari simulasi).
  Farm pantai terbuka sesudah festival, tidak menunggu rumah mewah (DISETUJUI).

**Rancangan Festival Panen Raya (disetujui, sudah dibuat)**
- Tempat: kebun L (lihat di atas), mulai Farm Lv9.
- 5 tahap, uang dan barang (angka awal; angka yang terpasang sekarang ada di atas).
  Dibayar sedikit-sedikit. Pemain mengantar barang, Pegawai Truk membantu saat tidak ada truk (robot dan drone hanya menyisakan ±20 barang di peti, jadi pemain sendirian terlalu lama).
- **Permintaan pemilik**: festival tidak boleh mulai sendiri. Pemain memilih lewat area seperti Papan Upgrade. Disetujui ("Oke setuju"): Papan Festival + petak FESTIVAL di depan lahan itu sejak
  Farm Lv9, membuka daftar tahap dengan tombol "Adakan Festival" / "Nanti dulu"; sebelum dipilih taman piknik tetap ada dan tidak ada yang diambil. Tiap tahap dan acara puncak juga dimulai pemain,
  bantuan Pegawai Truk bisa dinyalakan atau dimatikan di papan itu.
- Hadiah tiap tahap: semua harga jual +10% untuk seterusnya.
- Simulasi (`sim_festival.js`): Farm Lv9 menit 148; tahap selesai menit ±177 / 204 / 239 / 271 / 307 kalau 40% penghasilan untuk festival (60%: tamat menit 297; 30%: 325).
- Tahap 5 selesai: tombol mulai festival → malam, lampu, warga datang, kembang api (±60 dtk) → layar tamat (statistik) → lanjut bermain; festival bisa diputar lagi selama panggungnya masih ada. Waktu main dan total panen
  belum dicatat di simpanan, jadi harus mulai dihitung lebih dulu.

## Usulan gameplay produk baru (27 Des 2026) — kata pemilik: ikan untuk farm PANTAI, lebah untuk farm GUNUNG (lihat Endgame), bukan di farm ini
Usulan awalnya: Farm Lv8 (sekarang Lv8 hanya menambah lahan), bangunan di `lahan_produk_baru` (x 25,2..32, z −10,4..−2,4). Harga belum dihitung (pakai `sim_tempo.js`).
- **A. Madu (disarankan Claude)**: petak AJAK LEBAH → kawanan lebah mengikuti pemain → lewat dekat bunga hiasan yang bersinar mengisi nektar tanpa berhenti → kembali ke Rumah Lebah,
  nektar menjadi botol madu. Bunga mekar lagi setelah beberapa detik; bunga beruntun memberi bonus; kadang ada bunga emas. Pemain tetap bisa membawa barang lain. Tanpa hukuman.
  Lebah mencari sendiri dengan pelan; Pegawai Madu hanya mengantar. Dijual di Toko Olahan (produk ke-4, papan stok masih muat).
  Diubah setelah pemilik khawatir produksinya lama: Rumah Lebah berproduksi sendiri terus, lebah ikut otomatis (tanpa petak), bunga yang dilewati langsung menambah madu (tanpa menyetor),
  bunga beruntun = produksi ngebut sebentar, bunga di dekat Rumah Lebah ditambah.
- **B. Ikan**: kolam dengan bayangan ikan yang berenang; berdiri di dermaga, lempar jaring saat kawanan lewat. Meja Ikan di bekas meja padi (Sapa Panen hilang).
- **C. Jagung → berondong**: isi mesin sampai penuh, lalu berondong meledak dan pemain berlari memungutnya selama 10 detik. Dijual di Toko Olahan.

## Keputusan pemilik + prompt 23 (27 Des 2026)
- **Upgrade tetap di papan.** Kode petak di tanah JANGAN dihapus (`GROUND_PADS`, `withPads`/`noPads`): pemilik mungkin berubah pikiran.
- **Hiasan dibuat dua versi**, dipilih oleh `GROUND_PADS`: petak di tanah = Lv8–9 dari tugas 21 + Lv1–7 dari tugas 22 (sudah diterima dan disimpan);
  hanya papan = tugas 23, Lv1–9 (`prompt_chatgpt/23_hiasan_papan.md`), SUDAH DIPASANG (lihat atas). Periksa dengan `23_hiasan_papan/periksa_hiasan_23.py`.
  Daftar tambahan di tugas 23: `lahan_produk_baru` (Lv8–9, x 25,2..32, z −10,4..−2,4), tampil sampai bangunan produk baru dibeli.
- **URUTAN (kata pemilik): pasang hiasan dulu, sesudah itu produk baru.**
  1. (SELESAI) Hiasan: `Panen_Jaya_23.zip` (papan saja) dipasang dan tampil; `Panen_Jaya_22.zip` (petak di tanah) disimpan sebagai versi kedua. Cara pasang: lihat bagian di bawah ini.
     Kalau baru salah satu yang dikirim, tanya pemilik dulu mana yang ditampilkan.
  2. Produk baru **harus membawa gameplay baru**, bukan pola lama (ambil dari peti, taruh di rak). Produknya belum dipilih (ditawarkan: madu, ikan, jagung). Usulkan dulu
     cara mainnya, level farm, tempat jual, dan denah; tunggu persetujuan sebelum mengubah kode atau menulis prompt model.
- Desa yang tumbuh: pemilik ragu karena desa hampir tidak terlihat saat bermain. Saran Claude: ditunda.

## Pembeli acak, upgrade hanya di papan, truk (26 Des 2026) — versi online `1798297676-c86d`
- (SUDAH DIPASANG, lihat atas) **Hasil tugas 22 dari ChatGPT** (`Panen_Jaya_22.zip`; prompt `prompt_chatgpt/22_hiasan_lv1-7.md`): denah hiasan Lv1–7, ditambah `calon_toko_kecil` / `calon_toko_besar`
  (sampai Penggilingan dibeli), `bekas_meja_padi` (sesudahnya), dan `sawah` (per blok 4 petak yang belum dibeli). Pemilik memilih tempat itu **dibiarkan kosong dulu**.
  Saat datang: periksa dengan `prompt_chatgpt/22_hiasan/periksa_hiasan_22.py`; ganti `Peta_Lv1-7.json`; di `showDeco` tambahkan daftar sesuai `milled()` dan `fieldPlots(lv)`, dan panggil
  lagi setelah `field2` dan `mill` dibeli; tiga baris DIRT plaza barat laut hanya tampil kalau `milled()`; benda di sawah tanpa collider. Lalu `uji_rute.js` Lv3–9.
- **Pembeli** (`shoppingList`): barang dan rak pertama acak dengan peluang sama (rak-rak toko = satu tujuan). Dulu selalu dari barat (padi / beras) dan lebih sering ke rak yang penuh.
  Pembeli **tetap mengantre di rak kosong** (permintaan pemilik: itu kerjaan pemain); jangan tambahkan batas waktu lagi.
- **Batas pembeli** (`updateCustomers`): yang semua barang carinya habis (`stuck`) tidak dihitung ke batas lama (4 di awal, 22 dengan 4 kasir), jadi rak yang berisi tetap laku. Paling banyak
  `EMPTY_QUEUE` (6) pembeli baru menuju satu rak kosong, dan semuanya paling banyak `CROWD` (1,5) × batas (6 sampai 33), supaya farm tidak bisa sengaja dipenuhi (permintaan pemilik).
  Uji `preview/uji_pembeli.js`, lama → baru: penjualan normal Lv4 1703 → 1724, Lv7 13.975 → 14.339, Lv9 sama; tanpa susu Lv4 1021 → 1234, Lv7 6191 → 10.514; farm ditinggal berhenti di 30 orang.
- **Bonus Pegawai Truk** 70% dari bonus pegawai lain (`moreMoney`): Drone Emas 1,35×, UFO 1,7× (pilihan pemilik). Bagian truk di Lv9 menurut hitungan: 36% dan 42%.
- **Petak upgrade di tanah disembunyikan, DICOBA DULU** (`GROUND_PADS = false`; `true` mengembalikan petak dan tanahnya). Petak bangunan baru tetap di tanah. Tanya pemilik mana yang lebih enak.
- **Truk**: hadiah 1,5 × harga + 20 dtk penghasilan (dulu 2 × + 60). Nilai satu pesanan dalam detik penghasilan: Lv4 65 → 23, Lv8 112 → 59, UFO 218 → 113. `sim_tempo.js` sekarang menghitung
  hadiah sebenarnya: Farm Lv9 menit 148 (hadiah lama 129, tanpa truk 191).
- **Uji truk di game sebenarnya** (`preview/uji_truk.js`, 1000 dtk game, pemain diam, hanya pegawai; pesanan yang sama dihitung dengan rumus lama dan baru). Bagian truk dari semua
  pemasukan, lama → baru: Lv4 46 → 24%, Lv5 47 → 25%, Lv7 35 → 19%, Lv8 35 → 21%, Lv9 Drone Emas 53 → 38%, Lv9 UFO 61 → 46%. Satu pesanan dalam detik penghasilan kasir:
  215 → 77, 226 → 84, 137 → 58, 134 → 66, 229 → 122, 316 → 171. Di Lv9 truk masih besar karena bonus 1,5× / 2× dari Pegawai Truk (angka ini sebelum bonusnya diturunkan).
- Uji: semua upgrade terbeli lewat papan di Lv2–9 dengan `.glb` diblokir, tanpa error; semua rute bebas. **Belum dicek**: HP sungguhan.

## Hiasan SEMUA level farm + UFO Panen TERPASANG (26 Des 2026)
Versi online: `1798289962-1e62` (artifact Panen Jaya, `js/main.js` sama dengan commit `06030f6`; 18 model lama juga dihapus dari sana).
Gambar: `preview/51_hiasan_semua_level.jpg` (Lv1–9), `preview/52_ufo_panen.jpg`. **Belum dicek**: HP sungguhan (fps, tampilan).

**Hiasan** (`showDeco`, `plantGarden`, `decoBoxes`, `decoMaterial`, `GARDENS` di `js/main.js`; model `assets/models/tugas21/`)
- Lv8–9: denah ChatGPT `Panen_Jaya_21_Peta.json` apa adanya (`periksa_hiasan.py`: 106 dan 148 benda, 0 pelanggaran).
- Lv1–7: permintaan pemilik ("Saya juga mau hiasan untuk semua level farm"), denah buatan Claude `Peta_Lv1-7.json` dengan aturan yang sama; sebagian
  benda diambil dari denah Lv8. 21, 27, 36, 55, 84, 84, 93 benda. Akan diganti hasil tugas 22.
- Tanaman farm lama (peta tugas 14, bagian `farm`) tidak dipakai lagi. 18 model lama diganti model tugas 21, juga di desa; file lamanya dihapus.
- Satu mesh per taman (`area`), satu material untuk semua. Taman yang sama di level berikutnya tetap; yang lain masuk ke tanah dan tumbuh lagi.
- Hiasan yang menutupi pemain menjadi tembus pandang (shader di `decoMaterial`). Rumput, bunga, batu, dan batu pijakan bisa diinjak; sisanya menghalangi.
- Rute pegawai jalan kaki di Lv8–9 diubah supaya tidak menabrak taman (`COOP_TO_SHELF`, `COW_TO_SHELF`, `COOP_TO_BAKERY`, `TRUCK_GOODS`). Dua pegawai sempat
  tersangkut selamanya. **Setiap denah atau rute berubah: jalankan `node preview/uji_rute.js <level>` untuk Lv3–9.**

**UFO Panen** (Lv19, `WORKER_FORMS`, `BEAM`, `UFO_REACH`; model `assets/models/tugas20/`)
- 13 m/dtk, muat 80, harga jual 2× (Pegawai Truk: hadiah 2×). Di sawah memanen petak dalam jarak 1,5 m sekaligus. Cahayanya mati saat terbang kosong.
- Harga 2,5 M (Sawah) sampai 20 M (Kue). `sim_tempo.js` 7 jam: 3 jam pertama tidak berubah; UFO pertama menit 198, terakhir 310; jeda terpanjang jam ke-4 dan ke-5
  7,8 menit (tanpa UFO 6,2).

**Hasil uji** (Chromium tanpa layar): Lv1–9 tanpa error; semua pad terjangkau; beli Farm 1 sampai 9 dan UFO saat bermain dengan `.glb` diblokir, lalu muat ulang;
antaran pegawai jalan kaki kira-kira sama dengan versi lama. Draw call tetap (Lv4 507 → 504, Lv9 589 → 601), segitiga +14% (Lv4) dan +19% (Lv9).

## Farm besar + jalur drone TERPASANG (26 Des 2026, disetujui pemilik), tanpa hiasan — SUDAH ONLINE, versi `1798283811-b315`
Gambar: `preview/50_farm_besar_terpasang.jpg` (Lv8, Lv9, lalu tampilan HP keduanya). Usulan yang disetujui: gambar 48 (letak) dan 49 (jalur).
Hiasan dan UFO sudah dipasang, lihat bagian di atas.

**Letak** (`PLACES` di `js/main.js`, tahap mulai Farm Lv1, 6, 8, 9; `farmStage`, `setPlaces`, `movePens`)
- Lv8 / Lv9: `COOP` (10,2 9) / (11,5 15,2); `PASTURE` (18,8 12) / (21,5 15,5); `CREAMERY` (17,8 1,6) / (20,3 4,6). Lv6-7 tetap. (Lv9 sejak 27 Des: `PASTURE` (21,5 17,5), `CREAMERY` (16,8 4,6).)
- Skala `BIG` mulai Lv8: kandang 1,5 (pagar 1,4 dan 1,35), Pabrik Keju dan Dapur Kue 1,35, Penggilingan dan Toko Olahan 1,15.
- Pad yang bergeser supaya tidak tertutup bangunan besar: `wup_field` ke (-1,2 13,6), `crew_field` 0,8 ke barat, dan **`creamery_lv` serta `worker_creamery` ke barat pabrik** (`d.late`, tidak ada di usulan).
- `askFarm`: pesan sebelum membeli Lv8 dan Lv9 (`#farmAsk`), "Nanti dulu" tidak membeli. Pemain di dalam kandang yang bergeser didorong keluar. `LAYOUT_VERSION` 10.
- **Letak bangunan jangan digeser lagi**: denah hiasan memakai angka di `prompt_chatgpt/21_hiasan/zona_21.json`.

**Jalur drone** (`FLY`, `DRONES`, `flightLine`, `spreadDrones`, `Worker.flyTo`)
- Tempat tunggu sendiri-sendiri, jalur kanan, tiga ketinggian (2,0 membawa barang, 3,7 kosong, 5,4 truk), titik taruh terpisah, saling menghindar (geser, naik, atau mengerem).
- Drone bertumpuk, detik per menit (target < 5): dulu 46-54, sekarang Lv7 2,1; Lv8 1,1; Lv9 1,0; Lv9 Drone Emas sekitar 4. Jumlah antaran kira-kira tetap.

**Hasil uji** (Chromium tanpa layar)
- Pegawai jalan kaki (telur ke meja + ADON): 52% di Lv8, 42% di Lv9; robot 75-80%. Tidak ada yang tersangkut.
- `sim_tempo.js`: Lv8 di menit 82 (tetap), Lv9 153 menjadi 156; robot Kandang menit 69 dan Sapi 62, jadi sebelum Lv8.
- Semua pad terjangkau di Lv3-9; save baru Lv1 sampai Lv9; membeli Lv6, 8, 9 lalu memuat ulang; upgrade di Lv9; beban prosesor per langkah 0,87 menjadi 0,98 ms (tanpa gambar).
- Bug yang ketemu di uji akhir: pegawai yang menjadi drone sambil berdiri menunggu menghilang (tinggi `NaN`). Sudah diperbaiki; uji pergantian bentuk **saat bermain**, bukan hanya dari save.

**Hiasan (SUDAH DIPASANG, lihat atas)**
- **Tata letak hiasan di gambar 48 TIDAK disukai pemilik**, jangan dipasang. Menunggu `Panen_Jaya_21.zip` dari prompt `prompt_chatgpt/21_hiasan_farm.md`: denah hiasan
  (`Panen_Jaya_21_Peta.json`, `lv8` / `lv9`), 18 model lama yang dirombak (nama sama: tugas 09 dan 13), 15 model baru. Periksa dengan `prompt_chatgpt/21_hiasan/periksa_hiasan.py`.
- Disetujui: hiasan muncul otomatis saat Farm Lv8 dan Lv9 dibeli. Saat memasang, periksa tabrakan pemain dengan hiasan dan fps di HP.

## Portal DIHAPUS, Drone Emas TERPASANG, UFO MENUNGGU MODEL (26 Des 2026, permintaan pemilik)
Pemilik: penempatan portal aneh dan "malah mempersulit untuk membawa item oleh player". Disetujui ("boleh tuh"): Drone Emas, lalu UFO sebagai level maksimal.
Gambar: `preview/45_drone_emas.jpg`. Bagian di bawah yang menyebut portal sudah tidak berlaku.
- **Drone Emas** (Lv16–18): model drone yang sama, emas, 1,25× lebih besar, baling-baling tetap berwarna pegawai, bintang berkelip. Harga jual barang yang diantarnya
  +50 / 60 / 75% (`WORKER_LEVELS[i][2]`, `workerBonus`, `BROUGHT_BY`). Pegawai Sawah juga menaikkan harga beras (padi masuk penggilingan); Pegawai Truk menaikkan hadiah truk.
- Robot dan drone menyisakan sampai 8 barang (dulu 20; paling banyak 35% isi) di peti dan palet untuk pemain (`kept`). Drone menunggu di luar petak ambil, bukan di atasnya.
- Simulasi: Drone Emas pertama ±menit 142 (Sawah), terakhir ±231 (Kue); jeda terpanjang 3 jam pertama 4,7 menit, jam ke-3 sampai ke-5 ±6 menit (dulu 8).
- Model portal tetap ada di repo (`worker_portal`), tidak dipakai dan sudah dihapus dari versi online.
- (SUDAH DIPASANG, lihat atas) UFO Panen, Lv19 setelah pemilik mengirim `Panen_Jaya_20.zip` (prompt `prompt_chatgpt/20_ufo_panen.md`). Rencana: harga jual 2×; barang terangkat lewat
  cahaya (`BeamArea`, material dibuat game); di sawah memanen beberapa petak sekaligus; tambah satu baris di `WORKER_LEVELS`, `WORKER_FORMS`, dan harga di `WUP`, cek dengan `sim_tempo.js`.

## Upgrade Pegawai TERPASANG + keseimbangan baru (26 Des 2026, permintaan pemilik)
Sudah online, versi `1798278385-d81d`. Gambar: `preview/43_upgrade_pegawai_terpasang.jpg`. Kode: `WORKER_LEVELS`, `WORKER_FORMS`, `WUP` (harga), `workerUpgrade`, `Worker.wear`, `Link` / `Gate` (portal),
`syncWorkers` di `js/main.js`.
- Satu upgrade `wup_<pegawai>` (Lv 1–16) menggantikan `wspd_` dan `wbag_`. Muatan per unit: 6, 6, 8, 12, 12, 15, 18, 18, 23, 18, 18, 23, 20, 20, 26 (Keju dan
  Kue ×3). Sengaja tidak sebesar tas lama (150): sejak Lv 9 terukur semua barang sudah terangkut, jadi level di atasnya tidak terasa kalau muatannya besar.
- Jumlah unit: robot = yang direkrut + 1, drone + 2. Portal: tidak ada pegawai, kecuali Sawah (drone memanen, portal di pinggir sawah). Pegawai Kandang
  bernomor genap ke meja, ganjil ke ADON; kalau jumlahnya ganjil, yang terakhir bergantian (`odd`).
- Robot, drone, dan portal menyisakan sampai 30 barang di peti untuk pesanan truk (`keptForTruck`); tanpa itu truk tidak kebagian.
- Simpanan lama: level = jumlah level lama, dinaikkan sampai antarannya tidak lebih lambat; bayaran separuh jalan dikembalikan. Terukur: Farm Lv6 7,3 rb/dtk
  (dulu 7,1–7,7), Lv7 18,4 rb (dulu 17,4), Lv9 3,2–3,4 jt (dulu 3,1–3,9), Farm Lv5 awal 125 (dulu 116).
- Model dimuat saat dibutuhkan (bentuk berikutnya lebih dulu); gagal dimuat → pegawai tetap jalan kaki.
- **Keseimbangan** ("agar pemain tidak upgrade terlalu cepat tapi gak terlalu lama"): `preview/sim_tempo.js` membeli di kode game yang asli dan menghitung uang
  dari barang yang benar-benar terantar. Yang terbuka di Farm Lv5–7 lebih mahal, pertumbuhan harga yang dibeli berjam-jam lebih landai.

  | | Sebelum | Sesudah |
  |---|---|---|
  | Pembelian terbanyak dalam 10 menit (tanpa hewan) | 114 | 54 |
  | Jeda terpanjang, 3 jam pertama | 7,8 menit | 4,7 menit |
  | Farm Lv9 | menit 55 | menit 160 |
  | 1 jt/dtk, 10 jt/dtk | menit 63, 137 | menit 102, 174 |
- Bentuk pertama gerobak ±menit 23 (Sawah), robot ±55–141, portal pertama ±menit 162, Keju dan Kue setelah 5 jam. Setelah 3 jam jeda 5–8 menit.
- Uji headless tanpa error: beli lewat petak sampai Lv16, semua bentuk, portal sebelum dan sesudah penggilingan / pabrik keju / dapur kue dibuka, truk dengan robot dan
  portal, simpanan lama, muat ulang, `.glb` diblokir, semua model gagal, pegawai tidak menembus bangunan. BELUM: HP sungguhan; tempo permainan baru dari simulasi.

## Dapur Kue TERPASANG (26 Des 2026, permintaan pemilik)
Gambar: `preview/42_dapur_kue_terpasang.jpg`. Kode: `BAKERY…`, `PRODUCERS.kue`, `PLANTS.bakery`, `WORKER_JOBS.bakery` di `js/main.js`.
- Terbuka di Farm Lv7 (100 rb, perlu Pegawai Kandang), selatan sawah. Telur → petak ADON → 2 telur jadi 1 kue → palet → Rak Kue di Toko Olahan. Telur
  mentah tetap dijual. Rak Kue mulai di level Meja Telur. Truk bisa memesan kue. Tab Kue ada di Papan Upgrade.
- Pegawai Kandang bergantian: meja, lalu ADON. Tambah Pegawai Kandang (50 rb): yang kedua khusus ADON. Yang pertama menunggu giliran hanya kalau peti
  terisi kurang dari separuh (`eggsAhead`); tanpa syarat itu peti penuh tetapi pegawai meja menganggur (182 telur per menit, sendirian 207).
- Pegawai Kue memakai `pace 1.35` dan `load 3` seperti Pegawai Keju; di level awal mengantar 43 dari 48 kue per menit.
- Terukur (Farm Lv7, simpanan sama): tanpa dapur 10,5 rb/dtk, dapur 12,4 rb, dengan pegawai kedua 17,9 rb. Farm Lv9: 0,72 → 3,97 jt/dtk.
- Simulasi 6 jam: kue 6,7 jt/dtk, keju 5,9 jt; 1 jt/dtk di menit 106 (tanpa kue 105), 10 jt/dtk di menit 178 (tanpa kue 205). Harga dari purwarupa tidak diubah.
- Uji headless tanpa error: beli lewat petak, telur dan kue dengan tangan, 5 tingkat, pesanan truk, muat ulang, simpanan awal, `.glb` diblokir,
  pegawai tidak menembus bangunan. BELUM: HP sungguhan.

## Giliran pembeli (26 Des 2026)
Pertanyaan pemilik: pembeli di baris belakang sudah punya label padahal belum gilirannya. Sebelumnya semua baris boleh mengambil barang. Sekarang hanya
baris depan (`Shelf.row`: 4 di toko, 3 di meja) yang mengambil barang dan punya label. Di toko, pembeli depan yang barangnya HABIS bertukar tempat
dengan pembeli belakang yang barangnya ada, supaya antrean tidak macet. Jumlah terjual tidak berubah.

## Label bawaan pemain (26 Des 2026)
Permintaan pemilik: jumlah barang yang dibawa pemain tidak ditampilkan, hanya tanda "PENUH" saat tas penuh. Lalu label jumlah di atas
pegawai juga disembunyikan (pegawai tanpa tanda PENUH). Label meja dan peti tidak berubah.
Pemilik juga bilang volume lagu latar sudah pas.

## Lagu latar TERPASANG (26 Des 2026)
Lagu pilihan pemilik dari Gemini ("Sunny Market Morning", 2:57, 104 BPM, C mayor, sama dengan nada bunyi game).
- File aslinya 192 kbps dengan penutup memudar. Yang di repo dipotong sampai 2:22, dikecilkan 4 dB, 32 kHz 96 kbps (1,7 MB). Main dari awal, lalu berulang dari
  141,71 dtk ke 44,79 dtk (tepat 42 birama, bagiannya hampir sama persis, sambungannya sudah dilebur di file). Jangan ubah `MUSIC.from` / `to` tanpa membuat ulang file.
- Diunduh setelah sentuhan pertama dan hanya kalau suara nyala. Berhenti saat game tidak tampil di layar. Kalau file gagal dimuat, game jalan tanpa musik.
- Tombol 🔊 masih dua keadaan (nyala / mati semua). Usul tiga keadaan (dengan "tanpa musik") BELUM dijawab pemilik.

## Upgrade Pegawai: 6 bentuk (26 Des 2026) — rancangan awal, SUDAH DIPASANG
Ide pemilik: "awalnya pegawai biasa terus diganti drone terus jadi portal", lalu minta urutannya lebih dari 3. Rancangan Claude disetujui ("Setuju, catat dan
buatkan prompt modelnya"). Prompt: `prompt_chatgpt/19_upgrade_pegawai.md`. Kode game belum diubah.
- **Model sudah diterima dan lolos periksa** (26 Des 2026): `assets/models/tugas19/` (GLB + `.json` base64, ikon, `Ukuran.json`, `CATATAN.md` berisi cara
  pasang). Ukuran, segitiga, penanda, dan rig klip (sama dengan Pegawai_Sawah, 5 klip berulang mulus) cocok dengan prompt. Gambar: `preview/40_...`, `41_...`.
  Belum dicoba di game. Awas: di `worker_portal` material `Fixed` memakai UV kedua (TEXCOORD_1), jadi jangan hilang saat diubah ke Lambert; `PortalArea`
  pakai UV pertama untuk pusaran buatan game; sembunyikan mesh `Harness_` saat pegawai naik kendaraan; robot hanya punya alas 0,76 × 0,50.
- **Kecepatan Pegawai (5×) dan Tas Pegawai (8×) digabung** jadi satu "Upgrade Pegawai" per pegawai (Sawah, Kandang, Sapi, Giling, Keju, Truk, nanti Kue),
  Lv 1–16. Efek tiap level bergantian: lebih cepat, lalu lebih muat. Petak di tanah jadi 1 per pegawai. Rekrut, Tambah Pegawai Sawah, dan Kasir tetap.
- **Bentuk berubah tiap 3 level:** 1 jalan kaki, 4 gerobak (muat jauh lebih banyak), 7 sepeda kargo (muat banyak dan lebih cepat), 10 robot (datang
  berdua), 13 drone (beberapa, terbang lurus melewati bangunan dan antrean), 16 portal (barang langsung pindah, tidak ada yang berjalan).
- **Pegawai Sawah:** 7 = traktor mini, 10 dan 13 = robot dan drone yang memanen, 16 = drone memanen dan portal di pinggir sawah.
- **Simpanan lama:** level baru = 1 + `wspd_X` + `wbag_X` (keduanya mentok = Lv 14, drone). Uang yang baru dibayar sebagian (`state.paid`) dikembalikan.
- **Harga dihitung ulang dengan simulasi** (`preview/sim_seimbang.js`): kecepatan permainan mirip sekarang, tingkat atas naik tajam, dan antaran
  simpanan lama tidak boleh lebih lambat dari sebelumnya di level gabungan mana pun (ukur seperti di bagian Toko Olahan).
- Yang ikut berubah: `workerUpgrades`, `WORKER_SPEEDS` / `WORKER_CAPS`, `workerCap` (`load` Pegawai Keju), `pace`, `Worker` dan `TruckWorker`, `effectOf`,
  dan `carry()` di pesan yang menghambat (`wbag_` / `wspd_`).

## Toko Olahan TERPASANG (26 Des 2026, usulan disetujui pemilik) — SUDAH ONLINE, versi `1798271666-f98e`
Gambar: `preview/39_toko_olahan_terpasang.jpg`. Kode: `SHOP`, `SHOP_GOODS`, `loadShopModel`, dan bagian "Toko Olahan" di `js/main.js`.
- Toko muncul gratis saat Penggilingan dibuka (`openRack`); Meja Padi hilang, padi sisa masuk penggilingan, pembelinya pindah ke toko. Keju
  langsung masuk toko, Meja Keju tidak ada lagi. Kunci di save tetap (`tables.rice`, `tables.keju`, `up_rice`, `up_keju`), jadi stok dan level
  simpanan lama pindah sendiri.
- `Shelf` = dasar bersama; `Stall` = meja pasar, `Rack` = rak di toko (stok tidak digambar, masuk lewat DropPoint, keluar lewat PickPoint).
- Tingkat bangunan mengikuti level rak TERTINGGI: Lv 5 / 7 / 10 / 15 → tingkat 2 / 3 / 4 / 5 (`SHOP.levels`, angka pilihan Claude; menurut
  simulasi kira-kira menit 31 / 40 / 56 / 63). Level rak saat toko muncul biasanya 4–6, jadi bisa langsung mulai dari Kedai Olahan.
- Papan stok: ikon, angka, garis (kuning di bawah 25%), HABIS merah; lebih dari 4 produk → bergantian tiap 4 detik.
- Gelembung pembeli toko ada di dekat kaki mereka, supaya papan stok tidak tertutup.
- **Pegawai Keju**: jalannya 4× lebih jauh, jadi tasnya 3× (`load` di `WORKER_JOBS`, `workerCap`), kecepatannya tetap. Terjual per menit, lama →
  baru: keju 41 → 40–44 (Farm Lv6), 40 → 37–38 (Lv7), 20 → 24 (Lv9); beras 88 → 98–103, 90 → 95–100, 161 → 155. Uang per detik ±5%.
- Popup sekali (`state.seenShop`), daftar dari `SHOP_GOODS`. Tidak ada `LAYOUT_VERSION` baru; pemain yang tersimpan di dalam toko didorong keluar.
- Uji headless tanpa error: save baru, beli Penggilingan, beli Pabrik Keju, simpanan lama, taruh barang, naik tingkat, muat ulang, tembus
  pandang, truk, dan tiruan versi online (`.glb` diblokir). BELUM: HP sungguhan.
- Dapur Kue sudah dipasang (lihat atas). Rencananya: di toko lengkapi baris Kue di `SHOP_GOODS` (`item`, `rack`,
  `open`); di truk: satu baris di `TRUCK_GOODS`. Meja Kue terpisah TIDAK jadi. Angka di "Sedang berjalan" dihitung untuk Meja Kue: ukur lagi.

## Dapur Kue (26 Des 2026) — rancangan awal, SUDAH DIPASANG
- **Model Dapur Kue (tugas 17) sudah ada dan lolos periksa**: `assets/models/tugas17/` (sudah dipakai, `.json` base64
  sudah dibuat). Ukuran, segitiga, penanda, dan ikon sesuai prompt. `Spin`: Y di tingkat 1 dan 3, Z di 2, 4, 5.
- **Permintaan pemilik (26 Des)**: "meja olahan dijadikan satu toko saja"; tempatnya di area papan upgrade barat laut (dekat gerbang
  MASUK); papan upgrade di area itu "dijadikan papan upgrade saja"; lalu "jangan stand seperti itu, kita buat khusus bangunan toko
  olahan". Prompt modelnya: `prompt_chatgpt/18_toko_olahan.md` + `18_skema_toko.png` (`shop_1..5`, `upgrade_board`, ikon `shop`,
  `upgrade`). MENUNGGU `Panen_Jaya_18.zip`.
- **Dijawab pemilik (26 Des)**: Papan Upgrade = satu papan yang membuka daftar. Toko menjual "semua hasil produksi", dan modelnya
  tidak boleh bergantung pada tumpukan barang tetapi stok harus terlihat → stok = ikon + angka + garis di papan stok (`StockArea`,
  digambar game, "HABIS" merah kalau 0); barang masuk lewat `DropPoint`, keluar lewat `PickPoint`; tidak ada rak per produk.
- **Isi toko dijawab pemilik (26 Des)**: hanya hasil olahan (beras, keju, kue); telur dan susu mentah tidak masuk. **Belum dijawab**:
  persetujuan memasang Dapur Kue + Toko Olahan (menunggu model).
- **Papan stok dicoba di layar HP** (`preview/32_uji_papan_stok.jpg`, bangunan sementara): 3 produk terbaca di tingkat 1 dan 5, 5 produk masih
  terbaca tapi kecil. Pemilik: "coba dulu papan", UI hanya kalau papan kurang. Produk > 4 → papan bergantian (usul). Toko dibuat dari
  satu daftar produk, supaya produk baru cukup ditambah satu baris.
- **Usulan denah** (`preview/31_usulan2_toko_olahan_*.jpg`; versi pertama dengan Meja Kue terpisah: `31_usulan_dapur_kue_denah.jpg`):
  - Dapur di selatan sawah: pintu hasil (−9,0, 17,2), ADON (−6,4, 19,6), AMBIL KUE (−11,85, 17,2), 6 pad upgrade x −1,0 / 1,9 / 4,8,
    z 16,2 / 18,4. Farm Lv7 z1 19 → 21, Lv8 x1 24,5 → 23 (Lv9 tetap).
  - Toko di x −9,4: muka depan z ±−6, pembeli di depan kanan, TARUH di kiri depan. Papan Upgrade di (−8,1, −0,3).
  - Pegawai Kue lewat x −14,1; Pegawai Keju ±21 m ke toko (dulu 3 m): UKUR, mungkin harga tas/kecepatannya perlu turun.
- **Telur: dua Pegawai Kandang, bukan bergantian** (`crew_coop`, 50 rb). Uji 3 menit, upgrade sedang: tanpa dapur 226 rb, satu
  bergantian 263 rb (telur ke meja 627 → 202), dua pegawai 294 rb. Perlu aturan bagi rata (pegawai meja menunggu kalau sudah
  unggul satu tas), kalau tidak pegawai meja mengambil hampir semua telur.
- **Harga hasil simulasi** (6 jam: kue 6,7 jt/dtk, keju 5,9 jt/dtk; 1 jt/dtk menit 96,5, dulu 95,3; 10 jt/dtk menit 169, dulu 196):
  kue 18; Dapur 100 rb; tingkat 300 rb / 3 jt / 30 jt / 300 jt (×1 / 1,1 / 1,2 / 1,3 / 1,4); Kecepatan Panggang 30 rb lalu
  200 rb × 3,3^L (+10%/level); Meja Kue 15 rb × 2,35^L; Pegawai Kue 100 rb. Satu upgrade "Toko Olahan" untuk keju + kue: HITUNG ULANG.
- Purwarupa: `preview/purwarupa_17/patch.py` mengubah SALINAN `js/main.js` (denah pertama, dengan Meja Kue terpisah), `patch2.py` +
  `mock.js` untuk gambar usulan kedua, `flow.js` mengukur aliran telur/kue, `sim.js` simulasi. Alamat port dan path di dalamnya
  milik sesi itu.
- Cabang utama repo = `main` (dibuat 27 Des 2026 atas permintaan pemilik, untuk deploy di Netlify). Merge ke `main` saja; `claude/lucid-meitner-k0c5ga` adalah cabang utama lama, jangan dipakai lagi.
  Netlify: tanpa build command, publish directory `.`; setiap push ke `main` memperbarui situsnya. Pemilik perlu menjadikan `main` default branch di GitHub (cek dengan `gh api repos/Rianrev/township-game --jq .default_branch`).

## Usulan truk + papan upgrade + hambatan (26 Des 2026) — DISETUJUI PEMILIK, dikerjakan sesi 26 Des 2026
**Toko Olahan: tetap menghadap ke selatan** (keputusan terakhir pemilik), papan stok **menempel di muka toko** (`StockArea`) seperti prompt 18 semula dan uji
`preview/32_uji_papan_stok.jpg`. Papan tancap di tanah hanya untuk toko yang menghadap ke kanan, jadi TIDAK dipakai.
Gambar: `preview/33_usulan_truk_papan_denah.jpg`, `preview/33_usulan_truk_papan_layar.jpg`.
- **Truk**: mundur masuk lewat gerbang TRUK (x 9,2..11,6), parkir di (10,4, −9,05), petak ISI TRUK (8,3, −8,1), papan pesanan (8,0, −9,75).
  Pad "Pangkalan Truk" 1,5 rb setelah Peternakan Sapi (Farm Lv4). Isi: 2–3 produk yang sudah terbuka, ±2–3 kali angkut tas pemain.
  Diantar pemain; Pegawai Truk 15 rb (di papan). Batas 4 menit; terlambat: yang sudah dimuat dibayar harga biasa. Truk berikutnya ±2,5 menit.
  Hadiah = 2 × harga jual + 60 detik penghasilan. Simulasi (rata-rata +22%): 1 jt/dtk menit 87 (tanpa truk 95), 10 jt/dtk menit 151 (196).
  - **NOMOR 1 TERPASANG**: `OrderTruck` + `TruckWorker` di `js/main.js` (setelah Workers), angka di `ORDER` / `DOCK`. **Produk baru (kue): tambah satu
    baris di `TRUCK_GOODS`.** Pesanan otomatis, tanpa hukuman. Simpanan: `state.truck` (fase, waktu, isi), waktu berhenti saat game ditutup.
    Mobil lajur selatan dan pejalan kaki menunggu saat truk keluar masuk. Gambar: `preview/34_truk_pesanan.jpg`.
- **Papan Upgrade** di (−8,1, −0,3), petak (−8,1, 1,2): semua upgrade ada di daftar; 13 petak plaza dihapus dari tanah; petak di dekat
  bangunan dan petak pembuka bangunan tetap. Id, level, dan `paid` di save tidak berubah.
  - **Truk dan mobil lain**: uji pertama ("tanpa tabrakan") hanya membandingkan titik tengah, ternyata truk yang mundur bisa menembus mobil di
    belakangnya. Diperbaiki: mobil ke barat berhenti di garis `BRAKE.line` (x 15,4) sejak truk datang sampai masuk gerbang dan saat keluar, truk
    menunggu mobil yang sudah terlalu dekat, dan truk pertama menunggu mobil selesai dimuat (`trafficReady`). Diuji dengan bentuk badan
    kendaraan: 96 putaran, 0 tabrakan, jarak terkecil 0,09 m (lajur seberang) dan 1,48 m (lajur yang sama).
  - **SUDAH ONLINE** (nomor 1-3), versi `1798265900-8c72`, 26 Des 2026: hanya `index.html` (importmap jsDelivr), `js/main.js`, `style.css`.
  - **NOMOR 2 TERPASANG**: bagian "Papan Upgrade" di `js/main.js`; upgrade yang hanya ada di papan bertanda `board: true` di `DEFS`. Upgrade baru
    otomatis masuk daftar. `offerOf(d, n)` menghitung harga dan kenaikan. Maks tidak pernah menarik lebih dari yang tertulis di tombol.
    Papan (`buildUpgradeBoard`) sementara dari kode, menunggu model `upgrade_board` (tugas 18). Gambar: `preview/35_papan_upgrade.jpg`.
- **Hambatan**: satu pesan di bawah layar setelah ±20 detik, dan tanda pada upgrade-nya di papan. Label jumlah + produksi digabung.
  - **NOMOR 3 TERPASANG**: bagian "Yang menghambat" (`holdChecks`, angka di `HOLD`) dan `tidyLabels` (urutan penting di `LABEL_RANK`; yang
    bertabrakan disembunyikan, gelembung pembeli naik dulu). PENUH menyatu dengan label pemain. Gambar: `preview/36_hambatan_label.jpg`.

## Perluasan tanah + kandang bergeser (26 Des 2026) — SUDAH DIPASANG dan ONLINE (versi `1798267449-81f7`), disetujui pemilik ("Saya setuju, pasang perluasan tanah sampai Lv9")
- Luas Lv1–9: 250 / 328 / 580 / 986 / 1260 / 1462 / 1656 / 1861 / 2098 m² (dulu 250 / 279 / 482 / 850 / 1016 / 1100 / 1179 / 1269 / 1354). Harga tetap.
- **Syarat pemilik: harus ada level maksimal, tanah tidak terus melebar.** Batasnya Farm Lv9 (pagar x −17,8..36, z −11..28). Jangan menambah level;
  bangunan baru masuk ke lahan kosong (`preview/37_usulan_perluasan_tanah.jpg`): A x 25..35 z −10..4, B x 25..35 z 6..18, C x 0..22 z 18,5..27.
- **Bergeser sekali, saat Farm Lv6 dibeli** (`PENS`, `placePens`, `movePens`): kandang ayam +1,2 m timur, kandang sapi +4 m timur dan +1 m selatan, dengan
  pad upgrade-nya (`pen` di DEFS) dan jalan tanahnya (angka keenam di `DIRT` = level yang menghapusnya). Simpanan Lv6+ langsung di tempat baru.
  Pabrik Keju tetap satu tempat, 4 m lebih ke timur dari dulu. `LAYOUT_VERSION` 9 (pemain mulai lagi di titik awal; level dan uang tetap).
- Desa di timur (peta 14) ikut mundur 11,5 m lewat kode, berkas petanya tidak diubah.
- Jalan pegawai lebih jauh: tanpa imbangan Pegawai Sapi turun dari 119 ke 103 susu/menit (Farm Lv6). `pace` 1,35 untuk Pegawai Sapi dan Pegawai Keju
  mengembalikannya ke 121. Ayam, giling, truk sama seperti dulu.
- Uji headless: Lv3–9 tidak ada bangunan/pad di luar pagar atau bertumpuk, animasi Lv5 → Lv6, level simpanan tetap, truk, lalu lintas, label.

## Model toko (tugas 18) sudah datang: `assets/models/tugas18/` (26 Des 2026)
- Lolos periksa: segitiga, ukuran, `DropPoint` / `PickPoint` / `StockArea` / `SignArea`, satu material. `.json` base64 sudah dibuat.
- **Sudah dipakai:** `upgrade_board` (menggantikan papan sementara, judulnya sekarang terbaca) dan ikon `upgrade`. `shop_1..5` dan ikon `shop` juga (Toko Olahan).
- `SignArea` / `StockArea`: ganti geometrinya dengan `PlaneGeometry` sesuai ukuran, tempat dan kemiringan node dipertahankan (lihat `buildUpgradeBoard`).

## Usulan pemasangan Toko Olahan (26 Des 2026) — SUDAH DIPASANG, lihat bagian paling atas
Kata pemilik: "Saya setuju, dan akan dikerjakan di sesi berikutnya". Semua butir di bawah disetujui, termasuk popup; tidak perlu usulan baru kecuali ada yang
berubah. Mulai dari cabang `claude/festive-pascal-l2qy7p`. Sesudah lolos uji: commit, push, perbarui versi online (sekarang `1798267449-81f7`; unggah juga
`shop_1..5.json` dan `Ikon/shop.png` dari `assets/models/tugas18/`).
Gambar: `preview/38_usulan_toko_olahan.jpg` (model asli di game, x −9,4, muka depan z −6, skala 0,85).
- **Kata pemilik (26 Des): "Toko olahan lebih baik muncul saat pertama kali ada produk olahan"** (mengganti usul lama: setelah Pabrik Keju, 40 rb).
  Artinya (disetujui pemilik): toko muncul sendiri dan gratis saat Penggilingan dibuka (Farm Lv5, 3 rb). Meja Padi hilang saat itu,
  beras langsung dijual di toko (Meja Beras tidak pernah ada lagi; padi sisa masuk ke penggilingan seperti `sellBeras` sekarang). Saat Pabrik Keju
  dibuka, keju langsung masuk toko tanpa Meja Keju. Papan stok hanya menampilkan produk yang sudah terbuka. Simpanan yang sudah punya Penggilingan:
  toko langsung ada, stok Meja Beras dan Meja Keju pindah ke toko. Meja Telur dan Susu tetap.
- **Popup tutorial (permintaan pemilik, 26 Des)**: "popup tutorial memberitau kalau produk olahan di jualnya di toko olahan dengan gambar toko olahan
  dengan produk olahannya ada apa aja nanti". Usul: sekali saja, setelah toko selesai muncul (simpanan lama yang sudah punya Penggilingan juga melihatnya
  sekali; tandai di save). Isi: gambar toko (`tugas18/Ikon/shop.png`), judul "Toko Olahan dibuka!", satu kalimat, lalu daftar dari daftar produk toko:
  Beras (sudah dijual), Keju (buka Pabrik Keju), Kue (segera hadir, sampai Dapur Kue ada). Tombol "Mengerti". Produk baru berikutnya cukup pesan singkat.
- Upgrade Meja Beras dan Meja Keju tetap dua upgrade terpisah dengan id, level, harga, dan efek yang sama; hanya namanya jadi Rak Beras / Rak Keju
  (menggantikan ide lama satu upgrade gabungan, supaya level pemilik tidak hilang dan ekonomi tidak dihitung ulang).
- Tampilan toko (tingkat 1–5) naik sendiri mengikuti level raknya, tanpa upgrade tambahan.
- Satu pad TARUH untuk semua olahan. Pegawai Giling dan Pegawai Keju mengantar ke toko; jalan Pegawai Keju jauh lebih panjang, jadi UKUR dan imbangi (`pace`).
- Dapur Kue dikerjakan sesudahnya, kue = satu baris lagi di toko dan di pesanan truk.

## Urutan kerja berikutnya (dibahas 26 Des 2026)
Kata pemilik: Cadangan simpanan nanti saja; Toko Olahan menunggu model ChatGPT; Papan Upgrade (versi pintar) dan Dapur Kue dulu; pesan "yang
menghambat" + label rapi setuju; dari fitur baru, pesanan truk dulu (Produk Primadona sesudahnya).
Jawaban pemilik atas saran urutan: "Pesanan truk dibuat dulu nanti bisa ditambahkan kue jika sudah ada, kita kerjakan di sesi baru", lalu
"Sekalian saja semuanya", lalu "untuk toko nanti saja menunggu model": nomor 1–3 dalam satu sesi baru, nomor 4 menyusul, dengan SATU usulan (denah + tampilan HP) untuk semuanya di awal. Kerjakan berurutan;
uji, commit, dan push setelah tiap nomor, supaya tidak ada yang hilang kalau sesinya terputus:
1. **Pesanan truk.** USULKAN DULU dengan gambar denah, tunggu persetujuan, baru ubah kode. Yang diusulkan: letak truk (model `truck` tugas 09
   sudah ada; jangan memakai lahan Toko Olahan / Papan Upgrade di plaza barat laut atau Dapur Kue di selatan sawah, lihat "Sedang berjalan"),
   isi dan jumlah pesanan menurut produk yang sudah terbuka, siapa yang mengantar (pemain / pegawai), batas waktu atau tidak, hadiah
   (seimbangkan dengan simulasi, sepadan dengan penghasilan saat itu), kapan terbuka, dan tampilannya di layar HP tanpa menambah
   label yang bertumpuk. Produk pesanan dari satu daftar, supaya kue nanti cukup ditambah satu baris.
2. **Papan Upgrade pintar**: satu papan yang membuka daftar; efek sebelum → sesudah, tanda "paling cepat balik modal", beli ×1/×10/maks (tiga hal
   ini usul Claude, pemilik setuju "papan upgrade pintar"). Papan sementara dari kode sampai model `upgrade_board` (tugas 18) datang. Id dan
   level upgrade di save tidak berubah.
3. **Pesan "yang menghambat" + label rapi** (mis. jumlah ayam menutupi produksi telur).
4. **Toko Olahan dan Dapur Kue SELESAI. BERIKUTNYA: Upgrade Pegawai.** Rencana lama: sekaligus (saran Claude: kue dijual di toko), lalu tambahkan kue ke pesanan truk.
   **Isi toko DIPUTUSKAN pemilik (26 Des 2026): hanya hasil olahan (beras, keju, kue). Telur dan susu mentah tidak masuk**; Meja Telur dan
   Meja Susu tetap ada, Meja Beras hilang setelah toko dibuka.
Tidak dipakai: penghasilan offline, prestise (keputusan lama pemilik).

## Gelembung pembeli (26 Des 2026, permintaan pemilik; SUDAH ONLINE, versi `1798262212-0088`)
- Daftar belanja di atas kepala pembeli hanya muncul saat mereka berdiri di mejanya, dan hanya barang meja itu (`Customer.updateBadge`).
  "💵 …" di kasir tetap. Online: hanya `js/main.js` diganti; diuji dulu dengan `.glb` diblokir (farm penuh dan save baru). Uji headless sampai 30 pembeli pulang: tanpa error. `preview/32_gelembung_pembeli.jpg`.

## Gerbang MASUK dan KELUAR (26 Des 2026, usulan disetujui pemilik; versi online `1798246088-790b`)
- `GATES` (dulu `GATE`): masuk x −5,4..−3,4 (lurus dengan `AISLE_X` −4,4), keluar x −0,6..1,4 di belakang barisan kasir; di
  antaranya pagar (`fenceSides` ke-6). Keluar tidak di ujung timur karena Farm Lv1–2 hanya sampai x 2. Papan: `gateBoard`.
- Pembeli datang dari barat, pulang ke timur (hilang di x maks(20, pagar timur + 6)); tiap pembeli bergeser ±0,35 m (`off`).
  Pemain tetap tidak bisa keluar pagar (`BOUNDS`), gerbang hanya untuk pembeli.
- Uji headless, juga versi online tiruan: semua masuk di x −4,8..−4,1 dan keluar di 0,1..0,7, tidak ada yang lewat depan kasir 1;
  Farm Lv1, Lv3, penuh, Perluas Farm 2→3 + muat ulang tanpa error. Gambar: `preview/29_usulan_gerbang.png`,
  `preview/30_gerbang_masuk_keluar.jpg`. BELUM: HP sungguhan.

## Sesi 25 Des 2026: Pabrik Keju online, kit pembeli, perbaikan kecil (bagian terbaru, menggantikan status lama di bawah)
- **Versi online `1798242212-7613`** = kode ini. Pabrik Keju online sejak `1798241846-b154`; pemilik menyetujui letak Meja Keju dan
  pembagian susu bergantian.
- **Kit pembeli tugas 04 TERPASANG** (`js/buyers.js`, `loadBuyerKit`; dari `pembeli.mjs` ChatGPT, diubah untuk HP):
  24 bentuk (`POOL`) dirakit satu per satu saat pembeli datang lalu dipakai bersama; warna = tekstur 8 × 16 milik tiap pembeli
  (dibuang di `dropPerson`). Bentuk berikutnya = yang paling sedikit dipakai saat itu. Aturan tambahan: `ONLY` (wajah berkumis,
  peci → M; rok, kebaya, kerudung → F) dan `NOT_WITH` (kerudung hanya dengan lengan dan bawahan panjang).
  `makeBuyer()` dipakai pembeli dan warga; 15% (`ORIGINALS`) tetap Bimo/Lila/Sari/Joko. Kit dimuat di latar belakang; gagal →
  semua pembeli asli (diuji). Merakit 0,2 ms (maks 2,8 ms, headless). Lembar contoh: `preview/kit_pembeli.html`
  (`?cat=Hair`, `?clip=BasketRun&t=0.14`). Gambar: `preview/28_pembeli_kit_*.jpg`.
- **Kasir**: `KASIR_LOOKS`, kulit/rambut/kaus/celana berbeda per jalur, topi dan celemek merah tetap.
- **Jalur kasir digeser 0,7 m ke barat** (permintaan pemilik: kasir ke-4 berdiri di rumput): `LANES.x` mulai −2,6, `AISLE_X` −4,4,
  jalan tanah pasar melebar (x −5,0 sampai 5,2). `preview/28_kasir_digeser.jpg`.
- **Papan warung** (`WARUNG`): WARUNG JAYA (dekat gerbang), WARUNG KOPI, WARUNG SAYUR.
- **Bangunan tembus pandang** (`Fader`) saat menutupi pemain: kandang, penggilingan, pabrik keju; label angkanya ikut memudar.
  `preview/28_bangunan_tembus.jpg`.
- Uji headless: save baru, Farm Lv1, farm penuh (28–30 pembeli, masuk sampai pulang), muat ulang, versi online tiruan (`.glb`
  diblokir): tanpa error. BELUM: HP sungguhan.
- Berikutnya: Dapur Kue (telur → kue, rinciannya belum disetujui pemilik), ide ChatGPT (belum dipilih), efek (getar HP, kilau).

## Status sekarang
- Game: `index.html`, `style.css`, `js/main.js` (three.js 0.187, lokal di `lib/`).
- Versi online (artifact "Panen Jaya") = kode dengan kit petak/papan (tugas 10), desa lengkap 13A/13B/13C dan tanaman di dalam
  farm, lalu peta desa/farm dari ChatGPT (tugas 14), jalan lebar + peta 14 revisi 2, lalu balancing telur dan susu, versi `1797732034-8f43`
  (20 Des 2026); lalu HUD di atas + kamera menjauh, versi `1797736570-4a15`; lalu **penggilingan padi (tugas 15), versi
  `1797741504-f10b`** (20 Des 2026: `js/main.js` + 7 `tugas15/GLB/*.json` + 3 `tugas15/Ikon/*.png`).; lalu Pegawai Sawah maks 3 +
  karung kecil, versi `1797743782-5879` (hanya `js/main.js`); lalu pad "… Pegawai Giling" + Rumah Giling 4 padi per karung,
  versi `1797744278-8fc5` (20 Des 2026, hanya `js/main.js`); lalu harga penggilingan turun + variasi warna karakter,
  versi `1797745188-2e6b` (`js/main.js`, `style.css`, `index.html` dengan importmap jsDelivr); lalu balancing seluruh ekonomi,
  **versi `1797745896-b49d`** (hanya `js/main.js`).
  Lihat "Versi online" di bagian Ekonomi incremental; setiap `.glb` punya `.json` base64 di sampingnya.
- **Denah rapat + desa hidup TERPASANG (19 Des 2026)**, lihat bagian "Denah rapat" di bawah. Posisi di bagian "Denah kolom
  produk" yang berbeda dengan bagian itu adalah sejarah.
- Model: semuanya dari ChatGPT (`assets/models/tugasNN/`, `assets/characters/`), lihat README "Model 3D". **Blender tidak dipakai
  lagi (keputusan pemilik, 19 Des 2026):** `blender/` (`build_assets.py`, `.blend`), `assets/models/assets.glb` + `assets.json`,
  dan alat pratinjau karakter Blender lama `preview/viewer.html` + `preview/shot.js` dihapus setelah lingkungan 09 terpasang.
  Sejarah: sebelumnya `build_assets.py` masih membuat `fence_post`, `fence_rail`, `hay`, `hall`, `tree`, `bush`, `truck`.
- **Lingkungan 09 TERPASANG (19 Des 2026)**: `assets/models/tugas09/` (ZIP pemilik `Panen_Jaya_09.zip`: 13 GLB di `GLB/`, 8 tekstur
  tanah 256 × 256 di `Tekstur/`, `Palet.json`, `Ukuran.json`, `CATATAN.md`, `.blend`; contoh susunan dari ChatGPT dikirim pemilik
  sebagai gambar, tidak disimpan). Keputusan pemilik: material asli GLB (bukan Lambert seperti saran ChatGPT), pasang hiasan
  kecil, hapus Blender. Kode (`js/main.js`, bagian "World"):
  - 13 GLB dimuat `loadPack` bersama paket lain (`ENV_MODELS`, `ENV_DIR`), cadangan `.json` base64 per GLB.
  - Tanah: `SURFACES` (warna `Palet.json`) + `surfaceMats` (Lambert). Tekstur PNG dimuat di latar belakang; setelah termuat warna
    jadi putih × tekstur (sRGB, RepeatWrapping), gagal → tetap warna polos (uji: PNG diblokir → hanya peringatan, tampilan mirip).
    UV dari koordinat dunia (`setSurfaceUV`, 1 ubin = 2,35 × 0,85 m), jadi petak yang bertumpuk menyatu tanpa kedip. Rumput luar,
    rumput dalam (`lightGrass`, UV dihitung ulang di `setFence`), jalan tanah (`DIRT`), aspal + marka putus-putus + trotoar di
    KEDUA sisi jalan (0,5 m, baru, mengikuti contoh ChatGPT), lantai halaman ayam (`chicken_yard`) dan padang sapi (`pasture`).
  - Pagar: tiang tiap `POST_GAP` 1,18 × 0,85 m, palang di `RAIL_Y` 0,38 / 0,71 paket, `scale.x = panjang / 0,85`; ruas terakhir = sisa.
    `paintFence` = klon material `Paint` per warna: `FENCE_WOOD` #C58247 (pagar luar, kandang ayam), `FENCE_WHITE` #FFF9E9 (sapi).
  - Pohon (`tree_1..3`), semak (`bush_1..2`), jerami, hiasan: satu `InstancedMesh` per model (`place`, `buildScatter`, `syncScatter`;
    tiap benda Object3D di luar scene, matriks ditulis ulang di `setFence`). `frustumCulled` dimatikan (tersebar di seluruh peta).
    Hiasan kecil (`decorate`): 170 rumpun `tuft` / `flowers` / `stone` (1–3 per rumpun, skala 0,9–1,3), RNG ber-seed (posisi sama
    tiap sesi), tidak di jalan tanah, petak, sawah maks, kandang Lv5, rak, balai desa, jalan, garis pagar semua level; tanpa
    collider dan tanpa bayangan.
  - Balai desa di tempat lama (`HALL`), `SignArea` disembunyikan, bidang `HallName` (ukuran SignArea, +0,003 z) "BALAI DESA" tebal
    #623622 berlatar transparan (`hallSignMat`). Collider = badan ±4,09 × ±1,3 paket (sama dengan collider lama).
  - Truk dipindah ke lajur utara jalan (z `ROAD_Z` − 0,75, dulu −0,2) supaya tidak tertembus pembeli yang berjalan di sisi selatan;
    3 ikat padi tugas 05 di `StackBase` + x −0,464 / 0 / +0,464 paket, diputar 90°. Roda diam.
  - `recolor`, `textSign`, kotak loader `assets.glb` dihapus.
  - Uji headless (`preview/16_lingkungan_09_*.jpg`): save baru, balai desa, gerbang, Farm Lv2 kandang, Lv3 sudut, Lv7 sapi, Lv8 tenggara
    tanpa error. Draw call: save baru 289 → 174, balai desa 299 → 189, gerbang 296 → 166, Lv2 399 → 293, Lv3 426 → 335,
    Lv7 399 → 289, Lv8 376 → 125. Segitiga naik di area kecil (55 rb → 106 rb save baru) karena semua pohon dan hiasan selalu
    digambar; turun di area besar (Lv8 283 rb → 159 rb). ±70 pohon + 14 semak + 3 jerami + ±330 hiasan = 11 draw call.
    Perluas Farm 1→2: pohon tepi timur ikut bergeser (x maks 8,97 → 21,07), muat ulang sama, papan nama tetap di (−8,5, 2,0, −8,5).
    BELUM dicek: HP sungguhan (frame time headless tidak bermakna); pagar masih satu mesh per tiang (kandidat InstancedMesh kalau
    berat); apakah segitiga tambahan dari pohon yang selalu digambar terasa di HP.
- **Lambert + tampilan mirip pratinjau ChatGPT 09 (19 Des 2026)**. Pemilik: game terasa berat saat banyak benda di layar →
  semua material Lambert; dan lebih suka tampilan contoh ChatGPT (gambar balai desa/truk/jalan): hiasan lebih rapat, lebih banyak
  semak & jerami, jalan tanah membulat, cahaya & warna. **Kamera tetap** (pilihan pemilik).
  - `lambertize(root)` di `loadPack` dan loader karakter: tiap material GLB (PBR/Physical + palet) → `MeshLambertMaterial` dengan
    `map`, `color`, `side`, `name` yang sama (satu per material sumber). Semua GLB dicek: tidak ada emissive/normal map/transparan.
    Environment map (`RoomEnvironment`/PMREM) dihapus (Lambert tidak memakainya); cahaya di `LIGHT` + `addLights` (dipakai juga
    potret pilih petani): hemisphere hangat 2,1, matahari 2,2, `shadow.intensity` 0,72 (bayangan lebih tipis), radius 4,
    exposure 0,85. Catatan lama "Lambert membuat karakter datar" tidak berlaku lagi (keputusan pemilik).
  - Jalan tanah: SATU bidang (`DirtPaths`) dengan `alphaMap` mask (`dirtMask`, 10 texel/m, saluran UV kedua `uv1`): persegi `DIRT`
    yang terbuka digambar, diblur kotak 3 × (radius 5 texel), dipotong di 0,5 (`alphaTest`) → sudut luar dan dalam membulat ±0,6 m.
    Lahan baru tumbuh dari tengah 0,5 dtk (`updateDirt`, gambar ulang maks 20×/dtk), selain itu langsung.
  - **Bug yang ditemukan:** lapisan tanah (rumput luar y 0, rumput dalam 0,002, jalan tanah 0,005, aspal 0,006, ...) berjarak
    milimeter, lebih kecil dari galat depth segitiga besar → rumput kadang menutupi jalan tanah, tergantung posisi kamera (juga di
    versi sebelumnya, tapi jarang terlihat). Perbaikan: `GROUND_LAYER` → `polygonOffset` per material permukaan, + `renderOrder`
    tetap (`GROUND_ORDER`). Uji piksel: titik jalan tanah yang tadinya hijau sekarang warna tanah.
  - Hiasan: tiap pohon tepi 2–4 hiasan di sekitarnya, semak 1–3, pasangan jerami 2 (ikut bergeser, tidak pernah masuk ke sisi
    farm); hiasan di sepanjang pagar luar kedua sisi (`fenceDecos`, sisi farm hanya di lahan bebas `isFree`, sisi utara hanya
    dalam karena luar = trotoar); 2–3 di sekitar pohon tepi jalan; acak ber-seed 230 rumpun (1–4). Semak tepi: timur 8, barat 6
    (baru), selatan 10; 5 pasang jerami di luar pagar; 9 semak di utara jalan; di dalam pagar semak/jerami tambahan di lahan yang
    bebas di semua level (`inside`, dicek `keepOut`). Segitiga +±40 rb (hiasan ±50 segitiga, tanpa bayangan).
  - Uji headless (`preview/17_mirip_chatgpt_*.jpg`): 7 skenario + versi online (`.glb` diblokir) tanpa error, Perluas Farm 1→2
    (pohon dan hiasan tepi ikut), muat ulang. Draw call hampir sama (173 / 183 / 163 / 286 / 336 / 282 / 126). BELUM dicek: HP
    sungguhan (apakah terasa lebih ringan; kalau masih berat, berikutnya: tiang pagar jadi InstancedMesh, pixel ratio HP 1,75 → 1,5,
    barang di meja jadi InstancedMesh).
- Pasar swalayan (18 Des 2026): meja (`Stall`) hanya tempat menyimpan barang, kasir terpisah (`Lane`). Lihat "Pasar" di bawah.
  Meja telur dibuat saat kandang ayam dibuka, meja susu saat peternakan sapi dibuka. Petak TARUH hanya menerima barangnya
  sendiri (diambil dari mana pun di tumpukan pemain).
- Upgrade meja: `up_rice`, `up_egg`, `up_milk` di `DEFS` (tanpa batas). Lv1–8 punya model sendiri
  (`stall_1`..`stall_8`) dan isi `STALL_LEVELS` (kapasitas, antrean, kecepatan pembeli, `want` = pembelian maks per
  pembeli); di atas Lv8 hanya harga yang naik (`stallMult`). Papan nama menampilkan 8 bintang sampai Lv8, lalu "★ Lv N ★".
- Kandang (Tahap 2, selesai): lihat "Hewan sebagai bangunan bertingkat" di bawah.
- Perluas Farm (Tahap 2b, selesai): lihat "Perluas Farm" di bawah.
- Pegawai, tas besar, meja besar (Tahap 2c, selesai): lihat "Pegawai, tas, dan meja besar" di bawah.

- **Denah "kolom produk" + kandang ayam 08A v2 + kandang sapi 08B TERPASANG (18 Des 2026)**, lihat bagian di bawah.
  Bagian lama "Sawah di selatan meja", "Tata letak", posisi di "Hewan sebagai bangunan bertingkat" dan "Pegawai" adalah sejarah.

## Denah rapat + desa hidup TERPASANG (19 Des 2026, disetujui pemilik)
- Rencana yang disetujui: `preview/18_denah_sebelum.png`, `preview/18_denah_sesudah.png`, `preview/18_denah_lv1_banding.png`
  (skrip PIL di `preview/denah/`, jalankan `python3 sesudah.py` dari folder itu). Hasil: `preview/18_hasil_atas_lv1.jpg`,
  `18_hasil_atas_lv4.jpg`, `18_hasil_desa_luas.jpg`, `18_hasil_hp.jpg` (HP tegak: save baru, gerbang, kandang).
- **Pagar tumbuh ke 3 arah** (`FARM_LEVELS` sekarang punya `x0`; utara tetap). 9 level (dulu 8), harga Perluas Farm
  15 / 30 / 250 / 1.500 / 5.000 / 30 rb / 1 jt / 100 jt:
  Lv1 x −11,3..2, z −11..7,8 (13 × 19 m, dulu 19 × 24) · Lv2 z1 10 (baru, sawah 6×6) · Lv3 x −14,2..6,4, z1 12,4 (kandang ayam,
  sawah 9×6) · Lv4 x1 18,5, z1 15 (sapi, sawah 9×9, baris belakang) · Lv5–9 hanya jalur 2–3 m (z1 17, x1 21,5, z1 19, x1 24,5,
  z1 21) untuk fitur berikut (penggilingan). `FIELD_CAPS` 16 / 36 / 54 / 81. `farm` tier kandang semua +1 (ayam 3,3,5,7,9; sapi
  4,4,6,7,8). `setFence(x0, x1, z1)`; sisi utara barat gerbang sekarang `fenceSide` ke-5 (geser), animasi Perluas Farm juga
  membingkai sisi barat. `FENCE_X0_MIN` untuk ukuran tetap (mask jalan tanah, panjang pagar).
- **Plaza upgrade** barat laut (`PLAZA_X` −6,6 / −9,6 / −12,6, `PLAZA_Z` −8,6 / −6,05 / −3,5 / −0,95, petak 2,2 × 1,7, jarak
  0,8 / 0,85 m, helper `plaza(kolom, baris)`): A = Pegawai Kasir/Kec. Kasir, Meja Susu, Meja Telur, Meja Padi; B = Perluas Farm,
  Tas Besar, Pupuk, Perluas Sawah; C (Lv3) = Pegawai Sapi, Pegawai Kandang, Sepatu, Pegawai Sawah. Tidak ada jalur sibuk lewat.
- **Di belakang bangunan**: upgrade ayam z 10,9 (x COOP ± 3), pegawai ayam z 13,5; upgrade sapi z 8,6, pegawai sapi z 11,1;
  Kec./Tas Pegawai Sawah di selatan sawah z 13,6 (x −6,6 / −9,6). Semua upgrade pegawai `farm: 4`.
- Sawah `FIELD.x` −5,0 (dulu −4,6): celah 2,2 m antara sawah dan kandang ayam (jalan ke baris belakang). Kandang sapi
  `PASTURE.x` 10 (dulu 9). **AMBIL TELUR di barat peti** (`CRATES.egg.side` 1, pusat x −0,56), jadi jalan ke sapi tidak lewat.
- **Petak bayar baru mengambil uang setelah diam 0,4 dtk** (`PAY_STILL`, memakai `stillT` yang sama dengan petak ambil).
  Uji: berjalan melintasi Perluas Farm → 0 terbayar; diam → terbayar.
- Balai desa pindah ke seberang jalan di depan gerbang (`HALL` x −1, z `ROAD_Z` − 3,8); truk parkir di barat balai (z
  `ROAD_Z` − 3,0, collider). `START_POS` (−3,4, 2,8). Jalan tanah (`DIRT`) dan hiasan dalam pagar (`inside`) disusun ulang;
  kebun pohon buah di timur laut (lahan kosong Lv4+, sampai ada fitur baru).
- Simpanan lama: `LAYOUT_VERSION` 8, `levels.farm` + 1 (Lv lama n = Lv baru n + 1, sawah/kandang tidak kehilangan lahan).
- **Desa (`js/main.js` bagian "Village")**: ZIP pemilik `Panen_Jaya_13A.zip` (rumah) dan `13B.zip` (mobil) disalin ke
  `assets/models/tugas13A/`, `tugas13B/` (+ `.json` base64). Sejak 19 Des 2026 malam diganti paket lengkap
  `assets/models/tugas13/` (13A+13B+13C, satu salinan; lihat "Kit petak/papan + 13C TERPASANG" di bawah).
  - `layoutVillage`: RNG ber-seed 1313 (sama tiap sesi), baris rumah menghadap jalan di utara (bagian balai + truk dikosongkan),
    baris kedua berlubang, kelompok barat (x −46..−22,5) dan timur (x1 maks + 9..+33) menghadap +z. 38 rumah, warna dinding acak
    dari `Palet.json`. `villageGreen`: pohon/semak/jerami di sela (ikut `place`/scatter, jadi tanpa draw call tambahan).
  - Rumah digabung per area (30 m di utara jalan, barat, timur) jadi satu mesh per material (`mergeGeometries`; Fixed, WallPaint
    dengan warna per verteks; keenam GLB memakai palet yang sama) → 12 mesh, tiap area terpotong frustum (kamera dan bayangan).
  - Lalu lintas: 6 kendaraan (`TRAFFIC.kinds`), lajur kiri (ke timur di lajur utara z `ROAD_Z` − 0,75, ke barat di selatan),
    jaga jarak 7 m, roda diputar −jarak / radius, roda tanpa bayangan, CarPaint satu material per warna `carTint`.
  - Warga: 4 model pembeli berjalan di trotoar (3 di utara, 1 di selatan), disembunyikan dan tidak dianimasi bila > 24 m dari
    kamera. **Pembeli sekarang berjalan di trotoar selatan** (`SIDEWALK_Z`), bukan di tengah jalan.
  - Rumah dan mobil dimuat di latar belakang setelah game jalan (gagal → hanya peringatan).
- Uji headless: save baru, Lv2, Lv3 (animasi Perluas Farm 2→3), Lv4, Lv9 penuh, simpanan layout 7 → farm +1, versi online dengan
  semua `.glb` diblokir (41 per skenario) → model desa dari `.json`, tanpa error. Draw call vs versi sebelumnya (HP tegak):
  save baru 167 → 172, gerbang 231 → 242, kandang 293 → 293; segitiga +40–60 rb (warga, mobil, pohon desa).
  BELUM dicek: HP sungguhan (berat/tidak), apakah warga tampak bertabrakan dengan pembeli di trotoar selatan, papan kosong
  `SignArea` warung (house_3) belum diisi tulisan.

## Kit petak/papan (tugas 10) + desa 13C + tanaman dalam farm TERPASANG (19 Des 2026, permintaan pemilik)
Pemilik: "Pasang kit petak dan papan, burung kupu-kupu tunggu 13C, yang saya lampirkan sudah mencakup semua model di
pekerjaan 13" (ZIP `Panen_Jaya_13.zip` = 21 GLB) lalu "Jangan lupa untuk di dalam farmnya juga dihias" (dijawab: hanya
tanaman, kepadatan sedang, ikut tumbuh saat farm diperluas). Semua visual saja: gameplay, harga, posisi petak, hitbox tidak berubah.
- **Aset**: `assets/models/tugas13/` (paket 13 lengkap, `.json` base64 per GLB; `tugas13A/`, `tugas13B/` dihapus);
  `assets/models/tugas10/` (4 GLB kit + `.json`, `Ikon/` 21 PNG, spesifikasi); `assets/fonts/` Poppins 400/700 woff2 +
  `poppins.json` (base64, cadangan bila host menolak `.woff2`) + `OFL-Poppins.txt`.
- **Petak (`class Pad`)**: dirakit dari `pad_fill/corner/edge/dash` menurut rumus spesifikasi (ukuran game ÷ 0,85, lalu ×0,85
  sekali), digabung jadi satu geometri per petak dengan warna verteks (rentang isi/rim/dash) dan satu material Lambert bersama
  (`PadKit`, polygonOffset agar tidak tertutup tanah). Lima status: tindakan (#387188, dash krem), diinjak (#25B9D9, dash aqua),
  beli (#234C45, rim krem solid), beli berprogres (bidang #4CAE67 rounded-rect yang naik dari depan, poligon dipotong ulang
  hanya saat progres berubah), terkunci (#687773, dash abu, ikon gembok + alasan). Label kanvas (±230 px/m, maks 512 px,
  digambar ulang hanya saat isinya berubah) Poppins Bold dengan outline #25414A, ikon PNG (`PAD_ICON` per id DEFS).
  Cincin waktu tindakan memakai tunggu ambil yang sudah ada (`stillT / PICK_STILL`) di petak ambil telur/susu.
  Grup petak di y 0,02. Biaya: ±2 draw call per petak (+1 saat ada progres).
- **Papan**: meja (warna Padi/Telur/Susu, ikon, nama, 8 bintang = level, semua menyala dari Lv8), BALAI DESA, nomor kasir 1–4;
  kanvas 300 px tinggi sesuai rasio SignArea, SignArea disembunyikan, bidang baru dengan transform SignArea + 3 mm (`boardOn`).
- **Label melayang**: emoji barang diganti ikon PNG (`setLabelText`), pil #234C45, Poppins, laju #D1EBC4, PENUH #FFE26E.
- **13C desa** (`layoutProps`, seed 1314): 8 lampu jalan (tanpa cahaya nyata), 3 bangku di celah rumah menghadap jalan,
  pot bunga di samping rumah, sepeda/bedeng di halaman klaster, gerobak di samping warung (`house_3`), sumur, 10 kelapa,
  10 pisang. Tidak di jalan/trotoar/pintu (DoorPoint + 1,3 m)/halaman balai/truk/farm. Digabung ke mesh rumah per area
  (material Fixed sama) = tanpa draw call tambahan. 80 properti.
- **Burung dan kupu-kupu** (`loadCritters`, seed 1315): 9 burung memutar elips 4–7 m di atas farm/desa (kepak 3×/dtk, kadang
  meluncur, miring di tikungan), 9 kupu-kupu di sekitar bunga farm dan bedeng/pot desa. Sayap diputar pada sumbu X lokal dari
  rotasi engsel asli (setara `kepak.mjs`). InstancedMesh per bagian = 6 draw call; yang jauh dari kamera tidak diperbarui.
- **Tanaman dalam farm** (`layoutFarmPlants`, seed 1316): pot bunga, bedeng sayur, pisang, kelapa (kelapa hanya dekat sisi
  utara/barat). Kuota 12 di Lv1, +6 tiap level (60 total). Tiap tanaman milik level pagar pertama yang memuatnya dan tumbuh
  saat lahan itu dibuka. Boleh berdiri di lahan cadangan (jalan tanah level berikutnya, petak yang belum muncul, petak sawah
  yang belum dibeli); dicek tiap 0,5 dtk dan menyusut hilang saat lahan itu dipakai. Jalur ramai sawah–plaza–meja
  (z −0,4..3,3) dikosongkan. Tanpa collider. 4 draw call.
- **Diuji (headless)**: migrasi/jeda bayar/beli farm/animasi farm lolos; versi online tiruan dengan `.glb` dan `.woff2`
  diblokir: font cadangan, kit, desa, 80 properti, 9 burung, 9 kupu-kupu, 60 tanaman, tanpa error. Draw call (baru/lama):
  awal 173/165, plaza 240/226, gerbang 261/258, kandang 231/221; segitiga +3..25 rb.
- Gambar: `preview/19_*.jpg`.
- **Belum diuji**: FPS dan memori di HP sungguhan; keterbacaan teks petak di layar HP kecil; label warung (SignArea `house_3`)
  belum diisi; SitPoint bangku belum dipakai (warga tidak duduk).

## Denah "kolom produk" TERPASANG (18 Des 2026, keputusan pemilik: pindah semua sekaligus)
- Acuan: `prompt_chatgpt/12_usulan_kolom_produk.png`. Uji: `preview/11_kolom_produk_atas.jpg` (tampak atas, save penuh),
  `preview/11_kolom_produk_kamera.jpg` (kamera game, Farm Lv3, kandang Lv1 skala 0,82).
- Rak di x -3,4 / 1,2 / 5,8 (z 0), TARUH di z 1,6, petak Meja di kiri TARUH (x -5,4 / -0,8 / 3,8, z 1,6). Pasar, kasir,
  gerbang tetap; `AISLE_X` -3,7. Petak upgrade umum tetap di barat laut; Kec./Tas Pegawai Sawah pindah ke x -13,9 (z -5 / -2,4).
- **Sawah** maks 9 × 9 (81 petak) di barat daya: petak timur laut di (`FIELD.x` -4,6, `FIELD.z` 3,4), tumbuh ke barat dan selatan
  lewat `FIELD_ORDER`: 4×3 → 4×4 → 6×4 → 6×6 (batas Farm Lv1) → 9×6 → 9×9 (Farm Lv2+). `FIELD_CAPS` 36 / 81 / ...,
  Perluas Sawah maks Lv 18 (+4 petak, terakhir +1). Perluas Sawah (-7,8, 1,2) dan Pupuk (-10,3, 1,2) di utara sawah.
  Batas tumbuh yang tampil dinaikkan 2,5× → 4×. Pagar Farm Lv1–3 sekarang sampai z 13 (dulu 11). Pohon/semak/jerami di
  dalam pagar yang tertimpa sawah dipindah.
- **Kandang ayam 08A v2** (`assets/models/tugas08A_v2/`) di selatan rak telur. **Kandang sapi 08B** (`assets/models/tugas08B/`,
  dari ZIP pemilik `Panen_Jaya_08B.zip`) di timur rak susu. Keduanya dimuat oleh `loadPack` bersama paket tugas 05 (cadangan
  `.json` base64 untuk host tanpa .glb, dibuat 19 Des 2026), menimpa `coop_*` / `barn_*` lama dari `assets.glb`.
- `Barn` sekarang punya kerangka sendiri (`group` di tengah pagar depan, diputar `BARNS.*.rot`): +z kerangka = arah produk ke
  rak (kandang ayam π → utara, kandang sapi -π/2 → barat), kandang ke -z sampai `d`. Model diputar `modelRot` (π / +π/2)
  sehingga putaran dunianya 0: fasad tetap menghadap kamera, pintu hasil menghadap wadah. Pintu = titik asal `home`
  (z = -yard), skala 0,82–1 di sekitar titik itu. Produk keluar di `ProductExit` (dibaca dari GLB, ikut skala bangunan) pada
  tinggi ban tetap `BELT_Y` 0,32, lalu meluncur di ban (lewat celah pagar depan) ke wadah.
- Wadah dan petak ambil di LUAR pagar (`CRATES`): wadah 0,6 m di depan pagar, petak ambil di sampingnya. Telur: wadah (1,2, 4,0),
  petak (2,96, 4,0); susu: wadah (8,4, 4,6) memanjang utara–selatan, petak (8,4, 3,19). Collider wadah + ujung ban sendiri.
- Kandang ayam: pagar depan z 4,6, ukuran pagar tetap 3,8×3,3 .. 7×4,8 (x -2,3..4,7, z 4,6..9,4 di Lv5). Upgrade (Tambah,
  Pakan, Naik Kandang) di z 11 (x -1,3 / 1,2 / 3,7), pegawai (farm Lv4) di z 13.
  Kandang sapi: pagar depan x 9, `w`/`d` ditukar (w = utara–selatan 3,6..4,7, d = ke timur 4,4..7). Upgrade di z 8,6
  (x 10 / 12,5 / 15), pegawai di z 10,6.
- **Petak ambil hanya mengambil setelah pemain diam 0,3 detik** (`stillT`, `PICK_STILL`); diuji: lewat 0 barang, diam 7 barang.
- Pegawai kandang/sapi berjalan lurus dari TARUH ke `barn.padSpot` (`via` kosong). Pegawai sawah mulai di (-3,6, 3).
- Simpanan lama: `LAYOUT_VERSION` 7 (posisi pemain ke `START_POS` -2, 3); level Perluas Sawah di atas 18 dikembalikan
  uangnya (save penuh lama Lv30 → 18). Isi meja/wadah/tas tetap.
- Uji headless (Chromium, ±4 FPS): tanpa error di save baru, Farm Lv2, Farm Lv3 dengan kandang Lv1, save penuh Lv5/Lv5.
  BELUM dicek: HP sungguhan; keseimbangan padi (maks 81 petak, dulu 160: produksi padi akhir kira-kira separuh, mungkin perlu
  harga Pupuk/meja padi disesuaikan); bagian ban dekat pintu yang tertutup atap; versi online sudah diperbarui
  19 Des 2026 (lihat "Versi online" di bagian Ekonomi incremental).
- **Ban berjalan modular 08C TERPASANG (19 Des 2026)**: `assets/models/tugas08C/` (`conveyor`, `conveyor_leg`, `conveyor_slat`,
  dimuat `loadPack`, menimpa `conveyor` lama dari `assets.glb`). Kelas `Conveyor` (konstanta `BELT`, satuan paket): badan
  hanya diregang di z, mulai di bawah `ProductExit` sesuai skala bangunan sekarang (`Barn.beltStart`, ban sendiri tidak ikut
  skala 0,82–1) sampai tepi wadah yang menghadap ban (`beltEnd`); kaki berpasangan 0,14 dari ujung, jarak ≤ 0,8; bilah satu
  `InstancedMesh` (maks 64) di y 0,37, jarak 0,11, bergerak 0,9 m/dtk game, hanya digambar di 0,02..L−0,02. Barang di y 0,386
  paket (`BELT_Y`). `layout()` dihitung ulang hanya bila ujung ban bergeser > 2 mm. Uji headless: panjang ±1,77 m game
  (4 pasang kaki, 17–18 bilah) di skala 0,82 dan 1, tanpa error; `preview/12_ban_08C_atas.jpg`, `preview/12_ban_08C_kamera.jpg`.
  Belum dicek di HP (frame timing).

- **Sawah 06 TERPASANG (19 Des 2026)**: `assets/models/tugas06/` (ZIP pemilik `Panen_Jaya_06.zip`; `soil` → `SoilMesh`,
  `rice_plant` → `Sprout` / `Young` / `Ripe`, dimuat `loadPack`, menimpa `soil` / `rice_plant` lama dari `assets.glb`).
  Bagian "Field (rice)" di `js/main.js`: seluruh sawah = 4 `InstancedMesh` (tanah + satu per tahap, maks `FIELD_MAX`, geometry
  dan material GLB asli dipakai bersama, material asli PBR + palet nearest seperti paket lain). Matriks instance dihitung
  ulang tiap frame dari dasar: posisi petak + skala popIn (`plot.g`, Object3D di luar scene) × 0,85 × [tanah | pangkal
  y 0,14 paket × yaw acak per petak (`plot.yaw`) × tahap]. Indeks instance dibagi ulang tiap frame, ID petak = objek di `plots`.
  Tahap dari `plotProgress(p)` = t / `growTime` (termasuk Pupuk): < 0,30 Sprout; < 1 Young dengan scale.y 0,5 + 0,5 ×
  (p − 0,3) / 0,7; ≥ 1 Ripe dengan ayunan sin(2t + `plot.phase`) × 2° di z lokal. Panen → t = 0 → Sprout seketika; barang tetap
  `makeItem('rice')` (ikat padi tugas 05). `FIELD.pitch` = 1,18 × 0,85 = 1,003 m (dulu 1 m), radius panen tidak diubah (0,75).
  Uji headless (`preview/13_sawah_06_kamera.jpg`: 4×3, 6×6, 9×9 campuran, 9×9 matang): transisi 0 / 29,9 / 30 / 65 / 99,9 / 100%
  dan panen → satu tahap per petak, scale.y Young 0,5 / 0,75 / 0,999, yaw sama di semua tahap, pangkal y 0,119 game; save penuh
  (81 petak, Pupuk 40 → growTime 1,75 dtk, pegawai sawah) 150 frame × 8 langkah tanpa petak ganda/hilang; muat ulang dan tab
  tersembunyi → kembali tanpa error. Draw call: 9×9 lama ±763 → 283 (semua matang), 4×3 364 → 294. `window.PJ` (debug) berisi
  `plots`, `fieldMeshes`, `updatePlots`, `growTime` (`PJ.steps = -1` membekukan simulasi).
  BELUM dicek: HP sungguhan (waktu frame headless ±4 FPS tidak bermakna); versi online sudah diperbarui 19 Des 2026 (`Panen_Jaya_06.json`);
  `soil` / `rice_plant` lama sudah dihapus dari build (19 Des 2026).

- **Meja pasar 07A/B TERPASANG (19 Des 2026)**: `assets/models/tugas07AB/` (ZIP pemilik `Panen_Jaya_07AB.zip`: `GLB/stall_1..8.glb`,
  `Ukuran.json` = manifest, `.blend`). Pemilik: **material asli GLB dulu; kalau nanti berat di HP, ganti ke Lambert** (berlaku
  juga untuk paket lain). Kode (`js/main.js`): `loadStallModel(n)` memuat satu GLB per level visual saat pertama dibutuhkan
  (`loadPack`, cadangan `.json`), cache promise `stallLoads` + template jadi `stallTpl`; level meja sekarang dimuat sebelum
  frame pertama, level berikutnya di latar belakang. Tiap meja `tpl.clone()` (geometry + `Fixed` dibagi), `StallPaint` diklon
  per meja dan warnanya dikali warna produk (`STALL_TYPES.color`). `Stall.modelToken` membuat hasil muat yang terlambat tidak
  menimpa level terbaru (uji: 1→2→3→4→6 cepat → model 1 tetap tampil ±1 dtk lalu 6). Level > 8 memakai model 8, papan
  "★ Lv N ★". Tumpukan di `StackBase` (`userData.stackBase` 0,901 game). Grid barang dihitung dari `clearXZ` manifest dan
  ukuran barang (`ITEMS.w/d`) dengan jarak `STALL_TYPES.pitch` / `bigPitch`, lapisan sampai 1,70 paket: padi 3×3 / 4×3 × 5,
  telur 5×3 / 7×3 × 4, susu 6×3 / 8×3 × 4 (dulu telur 4/6 dan susu 5/7 kolom; hanya tampilan, kapasitas tetap).
  Papan: bidang baru `PlaneGeometry(width, height)` manifest, anak `SignArea` di z +0,003, tekstur canvas transparan (teks
  putih/kuning bergaris cokelat); `SignArea` asli jadi latar. Saat ganti model/level: klon `StallPaint`, material + tekstur
  papan lama di-dispose (uji: 20 upgrade di atas Lv8, jumlah tekstur tetap). Collider tidak diubah (badan meja di model sama
  dengan collider lama ±1,05 / ±1,33 / ±1,6). Gagal muat → meja tanpa model (sejak 19 Des 2026; dulu model lama `stall_N`).
  Uji headless (`preview/14_meja_07AB_kamera.jpg`, `preview/14_meja_07AB_papan.jpg`): Lv 1/2/3, 4/5/6, 7/8/9 penuh dan 1/4/8 kosong,
  upgrade 4→5 dan 8→9 stok tetap, muat ulang, TARUH (pemain menaruh padi), pembeli mengambil dari belakang, tanpa error.
  Draw call (meja penuh, tanpa pembeli) 868 → 837 di Lv 7/8/9, segitiga +2%. BELUM dicek: HP sungguhan; versi online
  (`stall_1..8.json` dibuat 19 Des 2026, sudah online); dari dekat apakah peti belakang Lv7–8 bersentuhan dengan pembeli di samping;
  barang di meja masih satu mesh per barang (penyebab utama draw call, kandidat InstancedMesh). Meja kasir: lihat 07C di bawah.

- **Meja kasir 07C TERPASANG (19 Des 2026)**: `assets/models/tugas07C/` (ZIP pemilik `Panen_Jaya_07C.zip`: `checkout.glb`, `Ukuran.json`,
  `CATATAN.md`, `.blend`). Material asli GLB (Fixed, PBR + palet nearest), sesuai keputusan pemilik. Kode (`js/main.js`): konstanta
  `CHECKOUT` (angka `Ukuran.json`, satuan paket, kerangka meja), `checkoutLoad` memuat satu GLB di latar belakang (`loadPack`,
  cadangan `.json`), `checkoutTpl` = root `checkout` skala 0,85 tanpa geser pivot; `ScanPoint` dibaca dari GLB. `Lane` sekarang
  punya `cx` (pusat meja = x antrean + 0,59 × 0,85); jarak jalur `LANES.x` = −1,9 + i × 2,24 × 0,85 (1,904, dulu 1,9). Satu klon
  per jalur (`useModel`); kotak three.js lama sebagai cadangan dihapus 19 Des 2026 (lihat "Model lama tidak dipakai lagi"). Nomor: `SignArea` disembunyikan, bidang baru `LaneNumber` (transformasi sama, +0,003 di z) dengan teks tebal
  #8a1c14 berlatar transparan (`laneSignMat`, satu material per nomor) di depan papan krem model. Collider = badan meja
  (±0,32, z −0,794..0,75 paket). Kasir di x +0,73 menghadap −X (dulu diputar +0,35 ke kamera), z = ScanPoint + 0,025 (sapuan Scan
  melewati pemindai). Barang dari keranjang terbang ke ban (`addToBelt`, `layoutBelt`): baris dari ujung belakang (−0,195) ke depan
  (+0,675) di sisi kasir (x ≤ +0,2), y 1,02, padi diputar memanjang; ban menggeser barang ke tempatnya (0,8 m/dtk); barang yang masih
  terbang tidak diambil. Saat Scan barang di tangan = ItemSocket ditarik ke ScanPoint dengan bobot sin(π u) (u 0 ambil, 0,5 pindai,
  1 lepas) dan dari ban ke tangan di u < 0,4; tangan sendiri hanya sampai x 0,177 (kasir di 0,73), jadi saat pindai barang lepas
  dari tangan ±15 cm game. Pemain di KASIR: barang terbang ke ScanPoint lalu hilang. Pembayaran, antrean, harga, save tidak diubah.
  Uji headless (`preview/15_kasir_07C_kamera.jpg`, `preview/15_kasir_07C_dekat.jpg`): 1 / 2 / 4 jalur, buka jalur 2→4 saat main,
  nomor unik 1–4, satu model per jalur, antrean sampai 5, 9–23 pembeli tiap uji tanpa pay() ganda (uang = nilai stok terjual),
  barang di ban x 0,036–0,052 / y 1,02 / z −0,047..0,165 paket, jarak barang–ScanPoint saat pindai 0–5 mm, pemain melayani jalur 1
  (9 pembeli), muat ulang, GLB ditunda 6 dtk (meja lama lalu tukar), GLB gagal (meja lama tetap, tanpa error selain peringatan muat).
  `checkout.json` (base64, `{ glb }`) dibuat 19 Des 2026; uji: `.glb` diblokir → model 07C tetap dimuat dari `.json`.
  BELUM dicek: HP sungguhan; apakah barang yang lepas dari tangan saat pindai
  terlihat aneh dari dekat (pilihan lain: kasir sedikit lebih dekat ke meja, tapi layar mesin menonjol sampai x 0,58).
  Keputusan pemilik (19 Des 2026): biarkan dulu (kasir tetap di 0,73), pemilik akan mengecek di HP.

## Bug yang dilaporkan pemilik (kerjakan dulu di sesi berikutnya)
1. **Perluas Sawah tidak berfungsi.** DIPERBAIKI 17 Des 2026 (lihat "Sawah di selatan meja" di bawah). Penyebab: setelah
   pembelian pertama sawah tidak bertambah petak (hanya angka produksi), jadi di layar tidak ada yang berubah.
2. **Tumpukan yang sangat tinggi "berbayang" saat karakter berjalan.** DIPERBAIKI 17 Des 2026. Penyebab:
   `updateCarryLimits()` memanggil `relayout()` hampir tiap frame saat kamera bergerak, dan `relayout()` mengembalikan
   barang ke posisi tegak (z = 0), menghapus goyangan `swayStack` di frame itu, jadi tumpukan bergantian tegak/miring.
   Sekarang `Stack.bend()` dipanggil di akhir `relayout()` (goyangan tetap), `relayout()` hanya jalan kalau jumlah barang
   yang tampil berubah, dan barang di atas barang pertama yang tidak muat selalu disembunyikan. Uji headless: 14 dari
   46 frame melompat tegak sebelumnya, 0 sesudahnya. Belum dicek di HP sungguhan.

## Pasar (keputusan pemilik, 18 Des 2026, selesai)
- Meja jual menjadi rak: petak TARUH di depan (+z) untuk pemain dan pegawai, pembeli mengambil dari belakang (-z), maksimal
  tiga berdampingan lalu baris kedua (`Stall.spot`). Upgrade meja tetap (daya tampung, harga, model, `want`); `queue` di
  `STALL_LEVELS` sekarang menaikkan jumlah pembeli di pasar, `rate` kecepatan datangnya.
- Pembeli (`Customer`): masuk lewat sisi barat gerbang, turun lewat lorong `AISLE_X` (-3,3), membawa daftar belanja 1–3 jenis
  barang (`shoppingList`, lebih sering memilih meja yang penuh), mengambil dari meja barat ke timur, lalu antre di jalur kasir
  yang antreannya paling pendek dan keluar lewat sisi timur gerbang. Di meja kosong mereka menunggu 2,5 detik lalu lanjut
  kalau keranjang sudah berisi atau meja lain di daftarnya punya barang; kalau tidak ada barang di mana pun, mereka menunggu.
  Label di atas kepala: daftar belanja ("🌾 3/5  🥚 0/2"), lalu "💵 X" saat dilayani.
- Kasir (`Lane`, `LANES`): 4 jalur berjajar di utara meja (x -1,9 / 0 / 1,9 / 3,8, meja kasir di z -7,4), antrean ke selatan
  (jarak 0,8). Tiap jalur punya meja kasir (dibuat di three.js, bukan Blender: badan kayu, ban berjalan, mesin kasir, tiang
  nomor) dan pegawai kasir di timurnya. Kasir memindai barang satu per satu ke ban berjalan (`SCAN_TIME` 0,25 detik / barang
  ÷ `KASIR_SPEEDS`), lalu pembeli membayar total belanjanya.
- **Satu tempat uang** (`bank`, permintaan pemilik): tumpukan uang + petak ambil uang di timur kasir jalur terakhir
  (x jalur terakhir + 2,4, z -7,4). Uang terbang dari meja kasir ke sana. Saat Tambah Kasir dibeli, jalur baru muncul di
  tempat uang itu dan tempat uang bergeser ke timur jalur baru (`bank.place`).
- Jalur 1 ada sejak awal dengan petak KASIR: pembeli hanya dilayani saat pemain berdiri di sana (panah pemandu menunjuk ke
  sana saat ada pembeli menunggu). Upgrade: `kasir` (Pegawai Kasir, 80, butuh Kandang Ayam) di (-5,4, -7,5), lalu `kasir_spd`
  (Kecepatan Kasir, 5 level: 300 / 1,5 rb / 8 rb / 60 rb / 500 rb) di tempat yang sama; `lanes` (Tambah Kasir, 250 / 2 rb / 20 rb)
  berdiri di selatan tempat jalur berikutnya, di tempat antreannya nanti (`padPlace`, `LANE_PLACES`). Pegawai Sawah dan Sepatu Cepat sekarang butuh Pegawai Kasir.
- Jumlah pembeli di pasar maks min(2 + 5 × jalur, 1 + jumlah `queue` semua meja); yang sedang pulang tidak dihitung.
- Save lama: Kasir Padi/Telur/Susu (atau `cashier` lama) menjadi Pegawai Kasir + jalur sebanyak kasirnya; uang di petak kasir
  lama dikembalikan; uang yang masih di meja (atau di tiap jalur, versi pasar pertama) pindah ke tempat uang (`state.till`). `LAYOUT_VERSION` = 6.
- Petak kasir lama di bawah meja (z 4,9) dan petak Pupuk lama (-11,4, -2,4) sekarang kosong.
- Belum dicek di HP sungguhan; harga upgrade kasir belum dicek dengan simulasi (diambil dari harga kasir lama).

## Sawah di selatan meja (keputusan pemilik, 17 Des 2026)
- Sawah pindah dari barat ke selatan meja jual: petak barat laut di (`FIELD.x` -3,5, `FIELD.z` 6,6), jarak 1 m.
  Mulai 4 × 3 = 12 petak, tiap level Perluas Sawah +4 petak (`fieldSlot(k)`): baris ke-4, lalu kolom ke timur sampai
  10 kolom (4 petak per kolom), lalu baris ke selatan (10 petak per baris).
- Daya tampung per level farm `FIELD_CAPS`: 28 / 40 / 40 / 80 / 80 / 120 / 120 / 160. Kalau 4 petak berikutnya tidak
  muat, petak terkunci "🔒 Farm terlalu kecil / Perluas farm dulu (Lv N)" (`d.field` di `farmNeed`). Di 160 petak
  (level 37 = `max`) petak Perluas Sawah hilang dengan toast; produksi padi lalu naik lewat Pupuk dan Meja Padi.
- Semua petak tampil (tidak ada batas tampilan lagi): `fieldPlots()` = min(12 + 4 × level, daya tampung farm).
  Harga 20, lalu 45 × 1,45^level (Lv1 farm penuh ±500 total, level terakhir ±29 jt). Milestone ×2 tetap di Lv 10 dan 25.
- Lahan awal diperbesar ke selatan: `FARM_LEVELS` z1 jadi 11 / 11 / 11 / 15 / 15 / 19 / 19 / 23 (dulu 8,5 .. 21).
- Petak Perluas Sawah tetap di barat sawah (-5,9, 7), petak upgrade Pegawai Sawah di bawahnya (-5,9 / -8,4, z 9),
  dengan jalan tanah sendiri. `LAYOUT_VERSION` = 5.
- Save lama: level yang sudah dibeli tetap; petak yang tampil dibatasi daya tampung farm, sisanya muncul otomatis saat
  farm diperluas (`syncField` setelah animasi Perluas Farm). Level di atas 37 tidak dikembalikan uangnya.
- Belum dicek di HP sungguhan: sampai 160 petak, tiap petak beberapa mesh sendiri.
- Lahan bekas sawah di barat (x -11..-7, z 0..6) kosong; ide pemakaiannya ditawarkan ke pemilik (lihat "Ide berikutnya").

## Ekonomi incremental (Tahap 1, selesai)
- Bagian "Incremental economy" di awal `js/main.js`:
  - `fmt(n)`: 999 / 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / aa, ab, ... Dipakai di HUD, petak, popup, label produksi.
  - Upgrade dengan `inf: true` tanpa batas: harga = `base × growth^level` (`first` = harga pembelian pertama).
    Upgrade jumlah (Perluas Sawah, Tambah Ayam/Sapi) ×1,15; pengali (Pupuk, Pakan, Meja) ×1,9 / ×2.
    `prod` = produk yang dinaikkan; `off: 1` = sudah ada di level 0 (sawah, meja), jadi levelnya tampil +1.
  - `PRODUCERS.rice/egg/milk()` menghitung `rate` (barang/detik sebenarnya) dan `phys` (yang tampil di layar,
    dibatasi: 10 ayam, 5 sapi (sawah sekarang tampil semua), kecepatan maks ×2,5 / ×2). Sisanya dibawa oleh nilai barang:
    `itemValue = nilai dasar × pengali × rate / phys`. Jadi uang per detik tetap benar walau hewan/petak dibatasi.
  - `productionOf(type)` = uang/detik kalau semua terjual (termasuk harga meja); total tampil di HUD di bawah uang
    (`#rate`), per bangunan sebagai label "🥚 +X/detik" (`rateLabels`).
  - Milestone ×2 di level 10, 25, 50, 100, lalu tiap 100 level (`MILESTONES`, `milestoneCount`). Petak menampilkan
    "Lv N · ×2 di Lv M"; saat milestone tercapai muncul toast + confetti di bangunannya.
  - Petak tanpa batas tetap di tempatnya setelah dibeli (`completeUnlock` menggambar ulang level dan harga), jeda
    0,4 detik sebelum lanjut membayar level berikutnya. Panah pemandu hanya menunjuk petak yang baru (level 0).
- Keseimbangan dicek dengan simulasi beli-paling-untung: penghasilan naik cepat di menit awal, melambat di
  20–45 menit (tunggu 1–2 menit per upgrade), cocok untuk prestise di Tahap 3. Uang disimpan sebagai float.
- Save lama tetap jalan (level lama dipakai apa adanya; angka efeknya sedikit berubah).
- Save: `state.tables` dan `state.piles` per barang. Save lama (`table`, `pile`) dipindahkan otomatis.
- **Versi online** (artifact claude.ai "Panen Jaya", slug `4451e95d-6135-42ee-8e89-eb26c33f7e4e`) memakai three.js dari jsDelivr
  dan model sebagai `.json` (GLB base64), karena `.glb` tidak bisa dilayani di sana. Kode sudah punya cadangan `.json` di setiap
  loader (`loadPack`, karakter), jadi `js/main.js` disalin apa adanya.
  - **Diperbarui lagi 19 Des 2026, versi `1797655787-35fa`**: lingkungan 09 (13 `tugas09/GLB/*.json` + 8 `tugas09/Tekstur/*.png`,
    PNG dilayani artifact sebagai `image/png`), `assets/models/assets.json` dihapus dari artifact. Total ±10,1 MB, 40 file.
    Uji staging sebelum unggah: 7 skenario (save baru sampai Farm Lv8) dengan semua `.glb` diblokir (31–32 per skenario) tanpa
    error; PNG ikut diblokir → hanya peringatan "plain colour kept". Staging dibuat seperti sebelumnya: index.html (importmap
    jsDelivr), style.css, js/, semua `.json` model, `tugas07AB/Ukuran.json`, `tugas09/Tekstur/*.png`.
  - **Diperbarui 19 Des 2026, versi `1797646569-6928`** (sebelumnya `1797585574-ebda`, 18 Des 2026): sama dengan kode commit
    `810e923` (sawah 06, meja pasar 07A/B, meja kasir 07C, kandang ayam 08A v2, kandang sapi 08B, ban 08C, tanpa model lama;
    `assets.json` 2,36 MB → 176 KB). Total artifact ±9,7 MB (20 file).
  - Semua file `.json` cadangan sekarang ada di repo, di samping `.glb`-nya: `assets/models/assets.json`,
    `assets/characters/characters.json` (`{ "<nama di CHAR_FILES>": "<base64>" }`), dan `{"glb": "<base64>"}` untuk
    `tugas05/Panen_Jaya_05`, `tugas06/Panen_Jaya_06`, `tugas07AB/GLB/stall_1..8`, `tugas07C/checkout`, `tugas08A_v2/Panen_Jaya_08A_v2`,
    `tugas08B/Panen_Jaya_08B`, `tugas08C/Panen_Jaya_08C`. **Kalau sebuah `.glb` berubah, buat ulang `.json`-nya** (Python:
    `json.dump({'glb': base64.b64encode(open(p + '.glb', 'rb').read()).decode()}, open(p + '.json', 'w'), separators=(',', ':'))`).
  - Isi artifact: `index.html` (importmap diganti ke `https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js` dan
    `.../three@0.187.0/examples/jsm/` untuk `three/addons/`), `style.css`, `js/main.js`, `assets/models/tugas07AB/Ukuran.json`
    (dibaca game), dan semua `.json` di atas dengan path yang sama seperti di repo. `.glb`, `.blend`, `lib/` tidak diunggah.
  - Cara memperbarui: salin file ke folder staging, ganti importmap, lalu `publish_files` mode patch (cukup file yang berubah;
    `get_artifact` dulu untuk `base_version`).
  - Uji sebelum publish (19 Des 2026): staging dilayani `python3 -m http.server`, Playwright memblokir semua `*.glb` dan
    mengarahkan URL jsDelivr ke `lib/` lokal (jsDelivr tidak bisa dijangkau dari sandbox). Empat skenario: save baru, save penuh
    dengan meja Lv1/2/3, Lv4/5/6, Lv7/8/9 (kandang Lv5, sapi Lv5, 4 jalur kasir, semua pegawai). Hasil: setiap `.glb` gagal
    dan `.json`-nya dimuat (19–21 `.glb` diblokir per skenario, stall_1..8 semua terpakai), meja memakai model 1–8 sesuai level,
    4 jalur punya model kasir, `coop_5`/`barn_5`, ban, ayam, sapi, sawah, karakter tampil, pembeli datang; tidak ada error
    selain penolakan `.glb` yang disengaja (save baru: hanya pesan performa driver GPU headless saat foto pilih petani dibuat).
    Belum dicek di HP sungguhan dan di artifact langsung (jsDelivr asli).

## Hewan sebagai bangunan bertingkat (Tahap 2, selesai)
- `BARNS` di awal `js/main.js` (bagian "Animal buildings"): per produk (`egg`, `milk`) jenis hewan, jumlah awal
  (`start` 6 ayam / 3 sapi, dulu 4 / 2 sampai 20 Des 2026), hewan yang berkeliaran (`roam` 6 / 3), dan 5 `tiers` {cap, w, d, name}.
  Daya tampung ayam 10 / 25 / 50 / 100 / 250, sapi 5 / 12 / 25 / 50 / 100. `w × d` = ukuran pagar per level.
- Upgrade baru `coop_lv` dan `barn_lv` (`tier: 'egg' | 'milk'`, 4 harga = level 2..5): ayam 600 / 6 rb / 200 rb / 200 jt,
  sapi 1 rb / 5 rb / 40 rb / 1,2 jt (dulu 1,8 rb / 6 rb, lihat "Balancing telur dan susu"). Petak menampilkan "Upgrade Kandang · Lv N · muat X ayam".
- `more_hen` / `more_cow` punya `capBy`: `animalCount(type)` = min(awal + level, daya tampung). Kalau penuh (`isFull`),
  petaknya jadi abu-abu "🔒 Kandang penuh / Upgrade kandang dulu" dan tidak bisa dibayar (`pad.locked`). Di level 5
  yang penuh, petaknya hilang (`maxLevel`). `redrawPad()` menggambar ulang semua petak setelah tiap pembelian.
- Kelas `Barn` (menggantikan `buildCoop` / `buildPasture` / `addAnimal`): koordinat lokal z = 0 di pagar depan, pagar ke
  belakang sampai -d. Bangunan (`home`) berasal di pintunya (z = -`yard`) dan diskalakan di sekitar pintu, jadi ban
  berjalan, peti, dan petak ambil tidak pernah pindah; pagar, lantai, dan collider ikut ukuran level.
  - Skala bangunan 0,82 → 1 dalam satu level, mengikuti log jumlah hewan (`targetScale`), dengan efek membengkak
    berpegas saat hewan bertambah (`swellT`).
  - Naik level: model baru pop-in, pagar baru, confetti dua kali, getar layar kecil (`shake`), toast nama kandang.
  - Produk keluar dari pintu dengan laju `every / shown` (sama seperti dulu 10 ayam / 5 sapi bertelur), meluncur di ban
    berjalan (slat bergerak), lalu melompat ke peti. Hewan yang berkeliaran hanya hiasan; mereka menghindari
    bangunan, ban berjalan, dan peti (`blocked`, `pushOut`).
  - Papan jumlah "🐔 ×128" (`.lbl.count`) di atas bangunan, label "+X/detik" di bawahnya.
- Save lama: kalau `coop_lv` / `barn_lv` belum ada, diberi level terkecil yang memuat hewan yang sudah dibeli
  (lebih dari 250 ayam / 100 sapi dipotong). `LAYOUT_VERSION` = 3 (posisi pemain dikembalikan ke awal).

## Pegawai, tas, dan meja besar (Tahap 2c, selesai)
- **Kasir per meja** (`cashier_rice/egg/milk`): diganti area kasir bersama pada 18 Des 2026 (lihat "Pasar").
- **Upgrade pegawai** (`workerUpgrades()` di bawah `DEFS`): `wspd_<kind>` (Kecepatan, `WORKER_SPEEDS` 3,3 → 6,6, 5 level)
  dan `wbag_<kind>` (Tas Pegawai, `WORKER_CAPS` 6 → 150, 8 level) untuk `field`, `coop`, `cow`. Pad punya `info(i)` untuk
  baris kedua ("Lv N · muat 25"). Petak sawah di barat sawah baru (x -5,9 / -8,4, z 9); petak kandang ayam dan sapi di baris
  baru di selatan petak upgrade-nya (z 8,6), muncul mulai farm Lv4 (`farm: 4`, lahan itu baru terbuka di Lv4) dengan
  jalan tanah sendiri. Tidak ada "Tambah Pegawai".
  Harga: sawah kecepatan 150 / 600 / 3 rb / 20 rb / 200 rb, tas 100 .. 8 jt; kandang kecepatan 1,5 rb .. 2 jt, tas 500 / 2 rb / 10 rb .. 15 jt;
  sapi kecepatan 2,5 rb .. 4 jt, tas 700 / 3 rb / 15 rb .. 20 jt (dicek dengan simulasi penghasilan seperti Tahap 1).
- **Tas pemain**: `BAG_CAPS` 8 → 150 (10 level), harga 35 / 90 / 200 / 400 / 1,5 rb / 8 rb / 40 rb / 400 rb / 3 jt.
- **Tumpukan dan penghitung**: `Stack` punya `maxShown` dan `maxH`; barang di atas batas tetap ada di tumpukan tapi
  disembunyikan di slot teratas (`relayout`, `shown`, `topY`). Punggung pemain/pegawai (permintaan pemilik): tumpukan
  naik sampai sedikit lewat tepi atas layar, lalu berhenti digambar, jadi terlihat seperti menumpuk terus.
  `updateCarryLimits()` menghitung tinggi itu tiap frame dari kamera (`SCREEN_EDGE`) dan mengisi `maxH`. Goyangan
  tumpukan dibatasi (maks 2 × sway) supaya tumpukan tinggi tidak melenceng jauh. `stackLabel()` menampilkan "🌾 ×87"
  (campuran: "🌾 ×40  🥚 ×12"): di kepala pemain/pegawai (`head`, tinggi `CARRY_LABEL_Y`), label PENUH di atasnya;
  di meja dan peti hanya saat ada barang tersembunyi, di atas tumpukannya.
- **Pindah barang per batch**: `transfer` / `transferType` memindah `n` barang sekaligus (`batch(cap)`), jadi tas 150
  kosong dalam 2–3 detik.
- **Meja Lv5–8**: `stall_5` Kios Besar (70), `stall_6` Kios Beratap (110), `stall_7` Los Pasar (170), `stall_8` Los Pasar
  Besar (250); antrean 7 / 7 / 8 / 8, pembeli beli maks 10 / 12 / 14 / 16. Meja lebar (`big`) memakai `STALL_TYPES.big`
  (grid lebih lebar) dan hanya `layers` lapis yang tampil; collider meja ikut lebar. Atap model dibuat tinggi/mundur
  supaya barang di meja tetap terlihat dari kamera.
- **Peti telur dan susu**: tiap tier di `BARNS` punya `crate` (telur 30 / 60 / 100 / 150 / 200, susu 20 / 50 / 90 / 150 / 200);
  kapasitas = yang lebih besar dari `TRAY_CAPS` / `CRATE_CAPS` dan `crate`. Peti menampilkan maks 60 telur / 48 susu.
- Meja jual tetap di tempatnya; kasir per meja diganti area kasir bersama (lihat "Pasar").
- Belum dicek di HP sungguhan: jumlah objek naik (sampai 250 barang per meja, 150 per tas), semuanya tetap mesh
  sendiri tapi yang tersembunyi tidak digambar.

## Tata letak
- Konstanta di awal `js/main.js`: `FARM_LEVELS` (pagar per level farm), `FENCE` / `BOUNDS` (pagar yang sedang
  tampil, diubah oleh `setFence`), `GATE` (celah pagar atas untuk pembeli), `ROAD_Z`, `COOP` / `PASTURE` (x tengah
  dan z pagar depan kandang: 11,2 / 4 dan 20 / 4), `FIELD_COLS`. Kandang ayam dan peternakan sapi berjajar di timur
  meja, keduanya dengan pagar depan di z 4 dan tiga petak upgrade di z 6,6 (Tambah, Pakan, Upgrade Kandang). Lahan di
  utara keduanya (bekas lahan sapi) kosong untuk konten nanti.
- Meja di z = 0, x = -2,4 / 1,2 / 4,8 (jarak 3,6). Sawah di selatan meja (lihat "Sawah di selatan meja"), petak upgrade
  di barat laut, balai desa di pojok kiri atas dengan petak Perluas Farm di depannya.
- Pegawai sapi berjalan dari meja susu ke peternakan lewat jalur di antara petak ambil telur dan petak upgrade ayam
  (z 5,35), lihat `WORKER_JOBS.cow`.
- `LAYOUT_VERSION` = 5: save dari tata letak lama memindahkan posisi pemain ke titik awal.

## Perluas Farm (Tahap 2b, selesai)
- `FARM_LEVELS`: 8 level, hanya `x1` (timur) dan `z1` (selatan) yang berubah; pagar barat, pagar utara, jalan, dan
  gerbang tetap. Lv1 x1 3,4 / z1 11 (sawah, meja padi, sedikit lahan kosong), Lv2 x1 15,5 (lahan kandang ayam),
  Lv3 x1 25 (lahan sapi), Lv4 z1 15, Lv5 x1 30, Lv6 z1 19, Lv7 x1 35, Lv8 z1 23 (50,5 × 34).
- Upgrade `farm` di `DEFS` (`farmUp: true`, 7 harga = Lv2..8: 30 / 250 / 1,5 rb / 5 rb / 30 rb / 1 jt / 100 jt),
  petak di depan Balai Desa (-8,5, -7,2). `farmLevel()` = 1 + level. Kandang Ayam butuh farm Lv2, Peternakan Sapi Lv3
  (`farm` di DEFS); petak di lahan yang belum terbuka disembunyikan (`isVisible` memakai `farmShown`).
- Tiap tier di `BARNS` punya `farm` = level farm yang dibutuhkan: ayam 2 / 2 / 4 / 6 / 8, sapi 3 / 3 / 5 / 6 / 7.
  Kalau kurang, petak Upgrade Kandang terkunci: "🔒 Farm terlalu kecil / Perluas farm dulu (Lv N)" (`farmNeed`, `isLocked`).
- Pagar luar: `fenceSide` membuat tiang tiap 1 m sampai ukuran maksimal (yang lewat ujung disembunyikan) plus tiang
  ujung dan dua palang yang direntangkan. `setFence(x1, z1)` menggeser pagar, rumput terang, `BOUNDS`, dan pohon/semak
  di luar pagar (`border`: sisi barat/timur/selatan, posisi sepanjang sisi, jarak dari pagar).
- Jalan tanah per level di `DIRT` [level, x, z, w, d]; muncul (pop-in) saat lahannya terbuka (`showLand`).
- Animasi (`startFarmAnim`, `updateFarmAnim`, `FA`): kamera menjauh 0,9 dtk ke tengah lahan baru (`fitZoom`, zoom
  1,9..3,8), pagar bergeser 1,3 dtk dengan debu, lalu confetti, getar, toast "Farm Lv N! ... terbuka", lahan dan petak
  baru muncul, kamera kembali. Selama animasi pemain diam dan tidak bisa membayar petak.
- Kamera biasa: `CAM_ZOOM` = 1,08 (sedikit lebih jauh dari dulu), tetap walau farm makin luas. Bayangan matahari
  ikut melebar saat kamera menjauh.
- Save lama tanpa `farm`: diberi level farm terkecil yang memuat kandang dan tier yang sudah dibeli.

## Permintaan pemilik yang belum dikerjakan: jadikan game hybrid incremental
Pemilik memilih arah **hybrid**: tetap 3D dengan karakter yang berjalan, panen, dan mengangkut, ditambah
sistem incremental. Awalnya terasa arcade, lama-lama otomatis. Kerjakan bertahap:

### Tahap 1: angka dan upgrade tanpa batas (SELESAI, lihat "Ekonomi incremental" di atas)
- Format angka besar: 1,2 rb / 3,4 jt / 5,6 M / 7,8 T / lalu aa, ab, ... (dipakai di HUD, petak, dan popup).
- Upgrade produksi (Tambah Ayam/Sapi, Pakan, Pupuk, Perluas Sawah, meja) tanpa batas level:
  harga = dasar × 1,15^level (atur per upgrade). Petak tetap di tempatnya dan menampilkan level serta harga berikutnya.
- Tiap bangunan punya angka produksi "+X/detik"; total produksi per detik tampil di HUD di bawah uang.
- Milestone ×2 produksi di level 10, 25, 50, 100, 200, ...

### Tahap 2: hewan sebagai bangunan bertingkat (SELESAI, lihat bagian di atas)
- Jangan menampilkan ratusan hewan. **Kandang menjadi bangunan yang besarnya ditentukan oleh jumlah hewan**
  (permintaan pemilik): makin banyak hewan, makin besar bangunannya.
  - Pertumbuhan halus: tiap tambah hewan, bangunan sedikit membesar (skala mengikuti log jumlah hewan, supaya
    tetap muat di lahannya) dengan animasi "membengkak" kecil yang memuaskan.
  - **Dua upgrade terpisah per hewan (keputusan pemilik):**
    - **Upgrade Kandang** (baru, misalnya `coop_lv` / `barn_lv`): 5 level dengan level maksimal = kandang terbesar.
      Tiap level mengganti model dan menaikkan daya tampung hewan, misalnya 10 → 25 → 50 → 100 → 250 hewan.
      Model: kandang kecil → kandang besar → lumbung ayam → peternakan dengan silo → peternakan modern
      (`coop_1..5`, `barn_1..5`, dibuat di Blender). Naik level dirayakan (confetti, toast, bangunan berdenyut).
    - **Tambah Ayam / Tambah Sapi** (sudah ada): menambah hewan sampai daya tampung kandang. Kalau penuh, petaknya
      menampilkan "Kandang penuh, upgrade kandang dulu". Di kandang terbesar, Tambah Ayam berhenti di 250 hewan;
      produksi tetap bisa naik lewat Pakan, meja, dan milestone ×2 (tanpa batas).
  - Di dalam satu level kandang, bangunan tetap sedikit membesar tiap tambah hewan (lihat atas).
  - Sediakan lahan cukup untuk ukuran maksimal; pagar, petak ambil, dan jalur pegawai mengikuti ukuran bangunan.
- Hanya **beberapa hewan berkeliaran di luar** (maksimal sekitar 6 ayam / 3 sapi) sebagai hiasan hidup.
- Papan angka di atas bangunan: "🐔 ×128". Produk keluar dari pintu bangunan (ban berjalan/seluncuran) ke peti.
- Pola yang sama untuk sapi dan hewan ternak baru nanti (kambing, ikan, dan lain-lain).

### Tahap 2b: Perluas Farm (SELESAI, lihat "Perluas Farm" di atas)
Keputusan tambahan pemilik: peternakan sapi dipindah ke timur kandang ayam supaya Lv3 membuka lahannya sendiri.
Area permainan (lahan di dalam pagar luar) ikut tumbuh. Kesepakatan:
1. Awal game: area main **lebih kecil dari sekarang**. Pagar hanya mengelilingi sawah, meja padi, dan sedikit lahan
   kosong. Kandang ayam dan sapi belum muat.
2. Upgrade **Perluas Farm**, **8 level**, satu level untuk seluruh area (tidak per kandang). Tiap level memundurkan
   pagar dan membuka lahan baru: Lv2 membuka lahan kandang ayam, Lv3 lahan kandang sapi, Lv4–8 ruang untuk kandang
   yang lebih besar dan untuk konten baru nanti (sayuran lain, hewan lain). Di level maksimal area main
   **lebih besar dari sekarang**.
3. **Upgrade Kandang** (`coop_lv` / `barn_lv`) butuh level farm tertentu. Kalau belum cukup, petaknya terkunci:
   "🔒 Farm terlalu kecil / Perluas farm dulu" (mirip `isFull` / `pad.locked` yang sudah ada).
4. Petak Perluas Farm ada di dekat Balai Desa. Saat naik level, pagar bergeser dengan animasi dan confetti.
5. Arah perluasan: **ke timur dan ke selatan**. Pagar utara, jalan, dan gerbang pembeli tidak bergeser
   (pagar utara hanya memanjang ke timur).
6. Meja jual yang ada **tidak dipindah**. Meja untuk barang baru nanti ditaruh di barisan utara yang makin panjang ke
   timur, dekat ladang atau kandangnya (bisa ditambah gerbang kedua). Kalau jalan kaki terasa terlalu jauh, nanti
   bisa ditambah meja atau gerbang kedua di dekat kandang.
7. Kamera: **saat animasi Perluas Farm** kamera menjauh cukup jauh supaya pagar yang bergeser dan lahan barunya
   kelihatan, lalu kembali ke pemain. **Saat bermain biasa** kamera hanya sedikit lebih jauh dari sekarang, dengan
   jarak tetap (tidak terus menjauh walau farm makin luas).
- Yang perlu disesuaikan: `FENCE` / `BOUNDS` menjadi dinamis, pohon dan semak di luar pagar ikut bergeser, petak
  dan lahan yang belum terbuka disembunyikan, save lama (sudah punya kandang) diberi level farm yang cukup.
- Ingat aturan di `CLAUDE.md`: kalau ada yang belum jelas, tanyakan dulu ke pemilik sebelum mengubah kode.

### Tahap 2c: pegawai, tas besar, dan meja besar (SELESAI, lihat "Pegawai, tas, dan meja besar" di atas)
Kerjakan ini sebelum Tahap 3. Kesepakatan:
1. **Kasir per meja.** Petak `cashier` (satu kasir untuk semua meja) dipecah menjadi Kasir Padi, Kasir Telur, dan
   Kasir Susu, masing-masing dibeli sekali di dekat mejanya. Kasir **tanpa upgrade**; harga jual tetap ditentukan level
   meja. Save lama yang sudah punya `cashier` mendapat ketiganya.
2. **Upgrade per pegawai** (Pegawai Sawah, Pegawai Kandang, Pegawai Sapi), masing-masing punya dua upgrade sendiri:
   - **Kecepatan**: 4–5 level, sampai sekitar 2× kecepatan sekarang (sekarang 3,3).
   - **Tas pegawai**: 6 → 10 → 15 → 25 → 40 → 60 → 90 → 120 → 150 barang (sekarang `WORKER_CAP` = 6).
   - Petak upgrade pegawai diletakkan **di dekat tempat kerja masing-masing** (sawah, kandang ayam, peternakan sapi),
     bukan di depan Balai Desa.
   - **Tidak** ada "Tambah Pegawai" (lebih dari satu pegawai per pekerjaan dianggap berlebihan untuk sekarang).
3. **Tas pemain sampai 150 barang**: `BAG_CAPS` 8 → 12 → 16 → 22 → 30 → 45 → 65 → 90 → 120 → 150 (10 level).
4. **Tumpukan dan penghitung.** Barang tetap ditumpuk satu kolom ke atas di punggung, tetapi yang tampil dibatasi
   sekitar 20 barang (setinggi kira-kira dua kali badan). Di atas kepala pemain dan pegawai ada angka jumlah bawaan,
   misalnya "🌾 ×87", supaya pemain tahu sudah berapa yang diambil.
5. **Meja jual sampai 250 barang**, dengan 4 model baru di Blender (`stall_5`..`stall_8`, dari kios besar sampai los
   pasar beratap besar): Lv5 muat 70, Lv6 110, Lv7 170, Lv8 250 (`STALL_LEVELS`). Di atas Lv8 hanya harga yang naik.
   Antrean dan kecepatan pembeli ikut naik secukupnya. Bintang di papan nama perlu diatur ulang untuk 8 level.
6. **Peti telur dan susu** ikut dibesarkan (sekarang `TRAY_CAPS` maks 60, `CRATE_CAPS` maks 44), supaya pegawai bertas
   150 tidak bolak-balik dengan tas setengah isi. Misalnya ikut naik dengan Upgrade Kandang.
7. **Meja jual tidak dipindah untuk sekarang.** Pemilik punya ide memindahkan meja ke depan Balai Desa sebagai "pasar"
   pusat (petak upgrade di sana lalu pindah ke tempat lain), tetapi mau melihat hasil tahap ini dulu. Jangan dikerjakan
   sebelum pemilik memintanya lagi.
- Harga upgrade belum ditentukan: cek keseimbangannya dengan simulasi seperti di Tahap 1.
- Ide dari game sejenis yang belum disepakati (tawarkan lagi nanti): **pemungut uang** (pegawai/brankas yang mengambil
  uang dari meja otomatis, cocok dengan Tahap 3), **iklan / spanduk pasar** (pembeli datang lebih sering, antrean lebih
  panjang), pembeli VIP/borongan, kantor pegawai sebagai tempat semua upgrade pegawai.

### Tahap 3: penghasilan offline dan prestise
- ~~Penghasilan offline~~ **TIDAK DIPAKAI (keputusan pemilik, 20 Des 2026: "untuk sistem offline earning itu tidak usah").**
- Prestise: **sepertinya tidak dipasang (pemilik, 20 Des 2026: "untuk prestise saya tidak pasang sepertinya")**. Perlambatan
  setelah ±2 jam diatasi dengan isi baru (Pabrik Keju, Dapur Kue, dsb.) dan kenaikan harga yang lebih landai. Catatan: simulasi menunjukkan permainan melambat setelah
  ±2 jam (upgrade balik modal 200–480 menit), dengan atau tanpa usulan keseimbangan.
- Prestise "Panen Raya": reset desa untuk mendapat **Bibit Emas** (+10% semua produksi per bibit) dan pohon skill.
  Target: prestise pertama sekitar 30–60 menit main.

### Tahap 4: visual yang memuaskan ("juice"), permintaan pemilik
Main harus terasa memuaskan. Terapkan di semua tahap, bukan di akhir saja:
- Popup angka yang ukuran dan warnanya ikut besar nilainya; uang di HUD bergulir naik; air mancur koin saat ambil uang.
- Squash & stretch saat barang diambil/ditaruh, barang memantul masuk ke tumpukan, tumpukan bergoyang.
- Partikel: debu saat berjalan, kilau di padi matang dan bangunan yang siap di-upgrade, confetti dan getar layar kecil
  saat milestone atau naik tier.
- Perayaan milestone: bangunan "berdenyut", kilatan cahaya, spanduk "×2!".
- Suara: nada naik saat mengisi petak bayar, nada combo naik saat menjual beruntun, bunyi koin renyah.
- Getar HP (`navigator.vibrate`, bungkus try/catch; di artifact claude.ai kemungkinan diblokir).
- Bar progres siklus produksi di atas bangunan; petak yang terjangkau bersinar.
- Kamera pelan-pelan menjauh saat kebun makin besar.

### Tahap 5: konten
- Rantai olahan (penggilingan padi → beras, pabrik keju, toko kue) sebagai lapisan produksi dengan angka lebih besar.
- Truk pesanan, event, hadiah harian, misi.

## Masukan pemilik setelah uji di HP (18 Des 2026, SELESAI: denah "kolom produk" terpasang, lihat di atas)
- Di HP lancar. Pemilik ingin tata letak kandang, sawah, dan rak barang diubah karena:
  1. Peternakan sapi (x 20) terlalu jauh dari meja susu (x 4,8): ±15 m bolak-balik.
  2. Jalan dari peternakan sapi ke meja susu melewati petak ambil telur di depan kandang ayam (x 11,2, z 4,75), jadi telur
     ikut terambil setiap kali membawa susu.
- Pilihan yang ditawarkan ke pemilik (menunggu jawaban): A) tiap produk punya "jalur" sendiri: kandang/peternakan pindah
  mendekati mejanya dan petak ambil menghadap ke meja, tidak di jalur lewat; B) tata letak tetap, petak ambil telur/susu
  dipindah ke sisi yang tidak dilewati, dan petak ambil hanya mengambil saat pemain berhenti sebentar (tidak saat lewat);
  C) gabungan. Tanyakan juga apakah sawah ikut dipindah, apa yang mengganggu dari posisinya sekarang.
- Pemilik meminta prompt ChatGPT untuk rekomendasi denah + fitur: `prompt_chatgpt/11_denah_dan_fitur.md` dengan gambar
  `prompt_chatgpt/11_denah_sekarang.png` (dibuat dari posisi di kode). Tunggu hasil ChatGPT sebelum memilih A/B/C.
- Ingat `LAYOUT_VERSION` dinaikkan bila posisi berubah, dan rute pegawai (`WORKER_JOBS`) serta petak upgrade ikut dipindah.
- **Hasil ChatGPT sudah masuk** (`prompt_chatgpt/hasil_11/`: laporan HTML + koordinat JSON). Usulnya A "lajur produk sejajar"
  dan B "hub pasar bercabang" (direkomendasikan): rak disebar ke timur (sampai x 15–27), kasir dipindah ke barat (x -12,8..-4,7).
  Jarak pemain memang pendek (susu 2 m), tapi **pemilik menolak: perjalanan pembeli jadi jauh sekali**. Perkiraan saya:
  ±25 m di dalam pagar sekarang menjadi ±50–60 m, jadi penjualan per menit turun dan pasar tidak muat satu layar HP.
- Usulan Claude ke pemilik (MENUNGGU JAWABAN): pasar pembeli tetap ringkas dekat gerbang, yang dipendekkan rute pemain.
  1) "Kolom produk": tiap rak punya kolom utara–selatan sendiri (rak menghadap pembeli di utara, petak TARUH di selatan rak,
     kandang/sawah tepat di selatannya). Jarak antar-rak dilebarkan sekitar 7 m, kasir tetap dekat gerbang. Pemain hanya
     bolak-balik lurus dan tidak melewati petak produk lain.
  2) Upgrade "sabuk konveyor" dari kandang ke peti di samping rak (posisi tetap, cocok untuk gaya idle).
  3) Apa pun denahnya: petak ambil hanya mengambil saat pemain diam sebentar, dan letaknya di sisi kandang, bukan di jalur lewat.
  Gambar usulan kolom produk: `prompt_chatgpt/12_usulan_kolom_produk.png` (skrip `prompt_chatgpt/hasil_11/gambar_usulan_kolom.py`).
  Isinya: rak di x -3,4 / 1,2 / 5,8 (z 0); sawah x -14..-4, z 3..19, mulai 4x3 di pojok kanan atas; kandang ayam di x 1,2,
  sisi utara z 5, diputar agar pintu ambil (z 4,15) menghadap rak; peternakan sapi sisi barat x 9,6, z 2,2..; pintu ambil susu
  di sisi barat (8,7, 4). Petak "Meja" pindah ke kiri TARUH; Perluas Sawah dan Pupuk di baris z 1,2 barat; pegawai sawah ke x -13,9.
  **Keputusan pemilik soal sawah:** maksimum 9x9 (81 petak), tidak dibuat lebih lebar. Upgrade utamanya kecepatan tumbuh
  (Pupuk); batas tumbuh fisik sekarang 2,5x perlu dinaikkan (misalnya 4x) supaya padi tidak kalah dari telur di akhir.
  Urutan usulan: mulai 4x3 → 6x6 di Farm Lv1 → 9x9 berikutnya. Sawah x -13..-4, z 3..12; pagar Lv1 diperpanjang sampai z 12.
  Pemilik menolak upgrade "Sabit Lebar" (panen 3 baris), jadi jangan ditambahkan.
  **Prompt 05–10 sudah diperbarui untuk denah ini** (pemilik ingin ChatGPT membuat semua model tempat main; Claude hanya
  memasang). Perubahannya: sawah maks 9x9; jarak meja 5,4 (skala paket = game ÷ 0,85); model uang dihapus; kandang ayam
  dengan titik asal dan pintu hasil di tengah belakang (ban berjalan ke −Z, bagian belakang rendah); kandang sapi dengan
  titik asal dan pintu hasil di sisi kiri (ban berjalan ke −X); wadah diputar game; petak ambil hanya bekerja saat pemain diam.
  Saat memasang: kandang ayam perlu digeser sedikit ke selatan supaya wadah dan petak ambil di belakangnya terlihat kamera.
  **Hasil ChatGPT yang sudah masuk (belum dipasang):**
  - `assets/models/tugas05/`: padi, telur, susu, egg_crate, milk_crate, chicken(+_brown), cow(+_brown) dengan klip
    Idle/Walk/Peck/Graze. **SUDAH DIPASANG 18 Des 2026**, lihat "Barang dan hewan ChatGPT (tugas 05) TERPASANG".
  - `assets/models/tugas08A/`: coop_1–5. **Masih memakai aturan lama** (pintu hasil di depan, titik asal di depan pintu),
    lihat Uji_depan_dan_belakang.jpg: kalau diputar, belakangnya polos. Pemilik diberi `prompt_chatgpt/08A_revisi.md`
    untuk meminta ChatGPT memindahkan pintu hasil ke belakang. Tunggu hasil revisi sebelum memasang kandang ayam.
  - **Revisi 08A v2 MASUK (18 Des 2026), TERPASANG bersama 08B (lihat "Denah kolom produk"):** `assets/models/tugas08A_v2/` (GLB, .blend, CATATAN.md,
    Prompt_Claude_Code.md, Ukuran.json). Titik asal di tanah tengah belakang, badan ke +Z, fasad tetap +Z, pintu hasil di
    belakang (−Z), `ProductExit` (0; 0,38; +0,05) paket di kelima akar, belakang ≤ 2,0 m. Ban diputar 180° (ke −Z), wadah
    telur juga diputar 180°, petak ambil di SAMPING wadah. Dicek Claude (`Uji_depan_dan_belakang_Claude.jpg`, kamera ±35°,
    lebih rendah dari kamera game 53°): pintu belakang + ban + wadah benar; dari depan wadah di belakang Lv3–5 sebagian
    tertutup, perlu dicek dengan kamera game sesungguhnya. Dinding belakang Lv3–5 cukup polos (hanya atap merah).
    Model ini HANYA cocok untuk denah "kolom produk" (kandang di selatan meja telur, pintu hasil menghadap meja), jadi
    pemasangannya = pindah denah.
    **Keputusan pemilik (18 Des 2026): PINDAH SEMUA SEKALIGUS** (meja, sawah 9×9, kandang ayam v2, peternakan sapi, petak
    upgrade, rute pegawai, `LAYOUT_VERSION` + simpanan lama), dikerjakan di sesi baru. Peternakan sapi sementara tetap model
    barn lama (08B belum ada). Acuan: `prompt_chatgpt/12_usulan_kolom_produk.png` + skripnya
    `prompt_chatgpt/hasil_11/gambar_usulan_kolom.py` (koordinat), bagian "Masukan pemilik setelah uji di HP" di atas, dan
    `assets/models/tugas08A_v2/Prompt_Claude_Code.md`. Petak ambil hanya mengambil saat pemain diam sebentar.
  Yang bisa dipakai dari ChatGPT: petak ambil di samping kandang, ukuran maksimum kandang/rak ditetapkan dari awal, roadmap fitur.

## Uang langsung masuk dompet (keputusan pemilik, 18 Des 2026, selesai)
- Tumpukan uang di sebelah kasir terakhir (`bank`, petaknya, `addBillsTo`, `state.till`) DIHAPUS. Pembayaran pembeli memanggil
  `payToWallet(nilai, posisi meja)`: 1–5 lembar uang (div `.flybill`, CSS transition 0,6 dtk, sedikit turun lalu naik)
  terbang dari meja kasir ke dompet di HUD; tiap lembar menambah bagiannya saat sampai (dompet berdenyut + bunyi koin).
  Uang yang masih terbang (`pendingMoney`) ikut disimpan. Lebih dari 40 lembar terbang atau tab tersembunyi → langsung masuk.
- Simpanan lama: `state.till` (dan `pile`/`piles`/`tills` yang lebih tua) dipindah ke `state.money` saat dimuat.
- Panah petunjuk tidak lagi menunjuk tumpukan uang; `guideTarget` memakai `pendingMoney + state.money`.
- Bagian "Pasar" di bawah masih menyebut tumpukan uang: itu sejarah, sekarang sudah tidak ada.

## Karakter ChatGPT (tugas 02 + 03) TERPASANG (18 Des 2026)
- `js/main.js` bagian "People": `CHAR_FILES` memuat 10 GLB dari `assets/characters/` (cadangan untuk host tanpa .glb:
  `assets/characters/characters.json` = `{ nama: base64 }`, ±5,7 MB, ada di repo sejak 19 Des 2026).
  Material asli GLB dipakai apa adanya (PBR + palet): Lambert membuat karakter datar, lihat `preview/8_perbandingan_cahaya.jpg`
  (A = Lambert, B = material asli → dipilih, C = AgX + cahaya lembut, warnanya pucat). `preview/compare_light.html?mode=A|B|C`.
- `makePerson(nama)`: grup luar (digerakkan game, di-popIn) → `body` skala 0,85 → model. `setClip` (crossfade, fase langkah
  dibawa antar-klip lari), `animatePerson(p, speed, dt, load)`: Idle/Walk (< 1,6 m/dtk)/Run, BackIdle/BackRun bila ada muatan,
  pembeli BasketIdle/BasketWalk/BasketRun bila keranjang berisi; Run timeScale = kecepatan / 3,825.
- Tumpukan: `backStack` (tulang `StackSocket`, anchor skala 1/0,85 → ukuran game), tampil saat bobot pose Back ≥ 0,5.
  `basketStack` (tulang `BasketTop`): barang 60%, 2 berdampingan, maks 2 lapis, padi diputar depan-belakang (`itemScale`/`itemRot`
  di `Stack.place`). `STACK_Y` 0,89 menggantikan `BACK_STACK.y` di `updateCarryLimits`.
- Pemain: `state.hero` ('Nara'/'Raka'), layar `#pick` saat pertama main (potret dirender dari model), tombol 🧑‍🌾 untuk ganti
  (`setHero` memindahkan tumpukan ke model baru). Pembeli acak dari Bimo/Lila/Sari/Joko. Pegawai: `WORKER_JOBS.who`.
- Kasir (`Lane.updateCashier`): barang terbang ke titik ambil (ItemSocket Scan 0 dtk) → antre di `belt` → klip Scan dikendalikan
  manual, 1 siklus per barang (siklus = SCAN_TIME / Kecepatan Kasir): ambil di 0, bunyi scan di 0,125, lepas di 0,25 dtk;
  kejadian dideteksi dengan melintasi fase (tidak terlewat/ganda). Saat pemain melayani di petak KASIR, tetap cara lama.
- (DIUBAH 27 Des 2026, permintaan pemilik: pembeli langsung pulang setelah bayar, tanpa langkah maju dan tanpa klip Pay. Uang terbang ke dompet tetap ada.) Pembeli setelah bayar: maju 0,7 m keluar antrean (pembeli berikutnya langsung maju, waktu transaksi tetap), main Pay
  (2 dtk diputar 2×), lalu pulang. Uang tetap dibayar saat keranjang kosong.
- `index.html?debug` membuka `window.PJ` (objek game; `PJ.steps = 8` mempercepat simulasi) untuk uji otomatis.
- Uji (Chromium headless, renderer perangkat lunak, ±4 FPS): tanpa error; layar pilih, pemain + tumpukan 14 padi, pegawai
  sawah/ayam membawa muatan, 4 kasir, pembeli belanja → antre → Scan → Pay → pulang. BELUM diuji: HP sungguhan (performa
  puluhan SkinnedMesh PBR), tampilan dekat isi keranjang dan sapuan Scan, kaki saat belok. Model `person` lama di
  `assets.glb` tidak dipakai lagi (masih dibuat `build_assets.py`).
- Versi online SUDAH diperbarui (18 Des 2026) dengan karakter ini dan cahaya baru.
- Gaya ChatGPT "hilang" di three.js (18 Des 2026). **Pemilik memilih "Pasang cahaya baru": SUDAH DIPASANG** di `js/main.js`
  (renderer/scene + potret layar pilih). Catatan: `PCFSoftShadowMap` sudah dihapus di three.js 0.187, jadi dipakai
  `PCFShadowMap` + `sun.shadow.radius = 3`. Langkah berikutnya untuk gaya: aset lingkungan ChatGPT (tugas 05–10). Pemilik mengirim
  3 render ChatGPT (Nara membawa peti telur di jalan tanah; 5 pembeli dengan keranjang di depan pagar; Nara/Raka dengan kotak
  di punggung + 4 pembeli). Ciri render itu: cahaya lembut dari segala arah, bayangan lembut + gelap kontak (AO), warna dalam,
  dan lingkungan bergaya sama (tanah berbintik, rumput runcing, bunga, pagar oranye membulat = aset tugas 05–10).
  Usulan cahaya (`preview/9_usulan_cahaya.jpg`, `preview/compare_light.html?mode=D&exp=0.8&hemi=0.35&env=0.45&sun=3`):
  `scene.environment` = PMREM dari `RoomEnvironment` (disalin ke `lib/addons/environments/`) intensitas 0,45,
  `NeutralToneMapping` eksposur 0,8, Hemisphere 0,35 (langit 0xfff2dc, tanah 0x9ab86a), matahari 3,0 hangat (0xffe6c4),
  `PCFSoftShadowMap`. Di kamera game perbedaannya halus (warna lebih dalam, bayangan lebih jelas); tanah/bangunan tetap
  kotak polos sampai aset 05–10 datang. Opsi lain yang ditawarkan: SSAO/GTAO (mirip Blender, berat di HP), kamera lebih dekat.
  `window.PJ` (debug) sekarang juga berisi `renderer` dan `sun` untuk mencoba cahaya langsung.

## Barang dan hewan ChatGPT (tugas 05) TERPASANG (18 Des 2026)
- `js/main.js` bagian "Blender assets": setelah `assets.glb`, loader kedua memuat `assets/models/tugas05/Panen_Jaya_05.glb`
  (cadangan host tanpa .glb: `assets/models/tugas05/Panen_Jaya_05.json` = `{"glb": base64}`, ±0,4 MB, hanya ada di versi
  online; jalur cadangan diuji lokal tanpa .glb dan berjalan). Tiap akar dibungkus grup (`ASSETS[nama]`, skala 1, digerakkan/di-popIn game) berisi akar GLB
  berskala `PACK_SCALE` 0,85. Nama yang sama di `assets.glb` (rice, egg, milk, egg_crate, milk_crate, chicken, cow) tertimpa;
  model lama itu sudah dihapus dari `build_assets.py` (19 Des 2026).
- Material asli GLB (PBR + palet 64 × 64 nearest) dipakai apa adanya, sama seperti karakter (bukan Lambert).
- `ITEMS.h` = 0,2635 / 0,2975 / 0,357 (0,31 / 0,35 / 0,42 paket × 0,85). Ukuran baru hampir sama dengan model lama,
  jadi tata meja (`STALL_TYPES.layout/big`) tidak diubah. Padi sekarang berpusat.
- Wadah: anchor tumpukan di `StackBase` (`ASSETS.*_crate.userData.stackBase`, 0,238 / 0,221 game), grid dari `CRATE_GRID`
  (salinan `Aset.json`: telur 5 × 2, 0,39 × 0,35; susu 4 × 2, 0,38 × 0,33; paket × 0,85) lewat `crateLayout`. `milk_crate`
  sudah memanjang ke X, jadi `rotation.y = PI/2` dihapus. Kapasitas tampil tetap 60 / 48 (6 lapis).
- Hewan: `asset()` memakai `SkeletonUtils.clone` untuk aset berkulit. `ANIMAL_CLIPS[akar]` dipasangkan lewat nama tulang
  di trek pertama (nama klip berulang). Tiap hewan punya `AnimationMixer`, mulai Idle di fase acak, ±35% varian cokelat.
  Saat jalan: Walk dengan timeScale = kecepatan / `ANIMAL_GAIT` (ayam 0,901, sapi 0,5015 m/dtk game); saat diam: Idle atau
  Peck (ayam) / Graze (sapi) acak 50:50. Lompatan y ayam yang lama dihapus.
- Keranjang pembeli: barang 0,051 game (= 6 cm paket) ke depan dari `BasketTop` (`basketLayout`). Truk hiasan: ikat padi
  diputar melintang supaya tidak saling tumpang.
- `window.PJ` (debug) sekarang juga berisi `barns`.
- Uji (Chromium headless, `preview/10_uji_tugas05.jpg`): tanpa error; kandang ayam/sapi dengan wadah penuh, meja, tumpukan
  campuran di punggung pemain dan pegawai, keranjang pembeli, truk. Draw call di save penuh turun ±985 → ±653 (tiap barang
  satu mesh), segitiga hampir sama. Animasi Idle/Peck/Walk/Graze berganti sesuai gerak. BELUM diuji: HP sungguhan, tampilan
  dekat Scan kasir dengan model baru, ratusan barang per meja (InstancedMesh belum dipakai; belum perlu selama tampilan
  meja dibatasi `layers`).
- Kandang ayam 08A v2 dan kandang sapi 08B sudah dipasang bersama denah "kolom produk" (18 Des 2026).

## Permintaan pemilik untuk sesi berikutnya
- **HUD di lapisan paling atas + kamera menjauh (20 Des 2026)**: pemilik: "ui seperti jumlah uang dsb itu diletakan paling atas
  sehingga tidak terhalangi, mungkin untuk kamera juga bisa dijauhkan lagi jika farm sudah besar dan upgrade rak dan kandang
  sudah besar". Disetujui:
  - `style.css`: `#hud` `z-index` 5 (di atas label dunia `#labels`), `#menu`/`#pick`/`#loading` 10. Layar ≤ 440 px: judul,
    uang, tombol dikecilkan supaya satu baris (dulu di 390 px uang pecah dua baris dan tombol ☰ terpotong); uang `nowrap`.
  - Kamera (`camGoal`, `camZoom`): jarak = `CAM_ZOOM` 1,08 × (1 + 0,16 × farm + 0,05 × tingkat kandang ayam + 0,05 × tingkat
    kandang sapi + 0,04 × meja di atas Lv4), tiap bagian 0..1 → maks +30%. Meluncur halus (laju 1,5/dtk) setelah upgrade; saat
    dimuat langsung di jaraknya. Keputusan lama "kamera tetap" diganti. Uji 390 × 780: jarak 24,6 (baru) / 27,2 (Farm Lv5,
    kandang Lv2) / 31,9 (penuh). Gambar tidak disimpan. Belum diuji di HP sungguhan.
- **Produk olahan: beras dulu (20 Des 2026, MODEL DIMINTA KE CHATGPT)**: pemilik memilih olahan baru (bukan Produk Primadona
  dsb.), mulai dari **penggilingan padi → beras**. Keputusan: setelah penggilingan dibuka **padi tidak dijual lagi** (meja padi
  jadi meja beras); harga beras naik dibanding padi, angkanya dicek dengan simulasi/uji; model dibuat ChatGPT dulu. Prompt:
  `prompt_chatgpt/15_penggilingan.md` (mill_1..5 dengan pintu hasil di kiri seperti `barn_*`, corong + `InputPoint` di depan,
  node `Spin` yang diputar game, `rice_sack`, `rice_pallet`, ikon `rice_sack`/`mill`/`mill_speed`). Belum diputuskan: letak
  penggilingan di farm (jalur Lv5–9 hanya 2–3 m; tunjukkan denah ke pemilik dulu), perbandingan padi → beras, pegawai
  penggilingan (model pegawai baru atau Pegawai Sawah), apakah meja padi lama langsung berganti atau saat beras pertama tiba.
- **Penggilingan padi TERPASANG (20 Des 2026)**. ZIP pemilik `Panen_Jaya_15A.zip` (mill_1..5) dan `Panen_Jaya_15B.zip`
  (karung, palet, ikon) → `assets/models/tugas15/` (`GLB/*.glb` + `.json` base64, `Ikon/*.png`, `CATATAN_15A/B.md`,
  `Ukuran_15A/B.json`, `.blend`, contoh `penggilingan.mjs` / `susunan_beras.mjs` dari ChatGPT, tidak dipakai kode).
  - Pemeriksaan terhadap prompt 15: semua sesuai, tidak ada yang diperbaiki (`preview/21_periksa_15.jpg`). Ukuran mill_1..5
    2,51 × 1,97 × 1,96 sampai 5,58 × 4,21 × 3,38, x paling kiri −0,1375, `ProductExit` (0,05, 0,38, 0), `InputPoint` dan `Spin`
    (poros z; poros x di mill_3 kincir air) di tempatnya, 1192–2492 segitiga, satu material. Karung 0,34 × 0,36 × 0,31 (146 segitiga),
    palet 1,95 × 0,29 × 0,9 dengan `StackBase` y 0,2. mill_5 punya `SignArea` 1,85 × 0,418 (normal +Z model).
  - Keputusan pemilik: letak barat (usulan `preview/21_usulan_penggilingan.jpg`, `preview/denah/penggilingan.py`), Pegawai Giling
    memakai model Pegawai Sawah dulu. Pegawai Sawah TIDAK hilang: setelah penggilingan dibuka ia membawa padi ke petak GILING.
  - Denah: Farm Lv5–9 `x0` −14,2 → −17,8 (catatan Lv5 "Lahan penggilingan"). `MILL` = pintu hasil (−15,45, 2,2); model diputar
    +90° (badan ke utara, pintu ke selatan/kamera, corong ke timur). Ban 08C ke selatan sampai palet (z 3,8), pad AMBIL BERAS
    (−15,45, 4,95), petak GILING tetap di (−13,1, −0,2) (di tempat plaza C4 Pegawai Sawah, karena itu penggilingan butuh
    `worker_field`); padi terbang ke `InputPoint` tingkat yang sedang dipakai. Pad upgrade di x −15,8: Upgrade Penggilingan z 6,8,
    Kecepatan Giling 8,9, Pegawai Giling 11,0, Kecepatan/Tas Pegawai Giling 13,1 / 15,2. Jalan tanah baru di `DIRT` (Lv5).
  - Kode (`js/main.js`): kelas `Mill` (pola `Barn`: `home` tumbuh 0,82→1 dengan log Kecepatan Giling sampai `ref` tingkatnya,
    goyang saat upgrade, `Spin` berputar saat menggiling, papan "PABRIK BERAS" di `SignArea` mill_5), corong = penghitung padi
    (`hopper`, punya `catch`/`space` supaya `transfer()` bisa mengisinya), palet = `Stack` grid 4 × 2, maks 48 tampil.
    `Stall.item` = `'beras'` setelah `mill`: papan BERAS + ikon karung, pad TARUH, susunan meja (`layoutCounter`, jarak 0,32 × 0,29),
    label pembeli; `sellBeras()` memindahkan padi di meja ke corong saat dibeli; nama pad jadi "Meja Beras". Pemain: GILING
    (padi saja) dan AMBIL BERAS (seperti peti telur/susu); panah petunjuk ikut. Pegawai `WORKER_JOBS.mill` (palet → meja beras).
    Simpan: `state.hopper`, `state.pallet`. Label "+X/detik" kolom padi pindah ke atas penggilingan dengan ikon beras.
  - Ekonomi: 2 padi → 1 karung bernilai 12 (padi 2), jadi tiap padi bernilai 3× setelah digiling. Pengali beras = Perluas Sawah ×
    Pupuk × Meja Beras × tingkat bangunan (`MILL_TIERS.speed` 1 / 1,2 / 1,4 / 1,6 / 1,8) × Kecepatan Giling (+25%/level, ×2 di
    Lv 10/25/50/100). Penggilingan di layar mengikuti seluruh sawah: maks `MILL_PHYS_MAX` 3 karung/dtk, jadi satu karung bisa berisi
    q × 2 padi (q = ⌈padi tampil per dtk / 6⌉) dan harganya q×; pembeli beras minta jumlah/q karung. Harga: Penggilingan 3 rb,
    Upgrade Penggilingan 10 rb / 80 rb / 2 jt / 150 jt (Farm Lv5/6/7/8), Kecepatan Giling 600 lalu 5 rb × 2,6^L, Pegawai Giling 2 rb,
    Kecepatan Pegawai 2,5 rb–4 jt, Tas Pegawai 700–20 jt.
  - Simulasi (`preview/sim_ekonomi.js`, kode game asli lewat `?debug`, beli yang paling cepat balik modal): penggilingan dibeli di
    menit 17,7, uang/dtk 34,7 → 82,7 (balik modal ±1 menit); sampai Farm Lv8 lajunya hampir sama dengan tanpa penggilingan (Farm
    Lv8 menit 50,7 vs 53,5). Uang 1 jt/dtk: menit 145 (tanpa penggilingan 597; permainan lanjut tanpa penggilingan memang sangat
    lambat). Akhir simulasi (±41 jam): beras 3,7 jt, telur 2,7 jt, susu 1,3 jt per detik (tanpa penggilingan padi hanya 39 rb).
    Varian yang ditolak: Kecepatan Giling 700 × 1,9^L dan bangunan ×1,5 per tingkat → 1 jt/dtk di menit 68, beras 15× telur.
    Model pertama (kapasitas giling dalam padi/dtk) membuat uang TURUN saat dibuka (208 → 24/dtk) dan upgrade giling sering tanpa
    efek, jadi diganti pengali seperti Pupuk.
  - Uji di game (headless, `PJ.steps = 8`): save Farm Lv5 dengan pegawai, waktu sama: uang masuk 2.165 tanpa penggilingan vs
    4.617 dengan penggilingan + Pegawai Giling (penggilingan menunggu padi dari Pegawai Sawah, bukan sebaliknya). Beli lewat pad,
    Farm Lv4→5, tingkat 1–5 (`preview/22_penggilingan_*.jpg`), save lama tanpa penggilingan: tanpa error. Versi online: staging
    dengan semua `.glb` diblokir (90) dan jsDelivr diarahkan ke `lib/` → semua `.json` termuat, tanpa error (hanya `.woff2` 404,
    sama seperti sebelumnya: cadangan `poppins.json`).
  - Belum: uji di HP sungguhan; model pegawai giling sendiri (sekarang model Pegawai Sawah); kamera belum ikut menjauh untuk
    tingkat penggilingan; papan mill_5 menghadap timur sehingga hanya terlihat miring dari kamera.
- **Pabrik Keju TERPASANG (20 Des 2026, tugas 16; pemilik: "setuju semua usulan meja keju dan pembagian susu")**. ZIP pemilik
  `Panen_Jaya_16A.zip` (creamery_1..5) dan `Panen_Jaya_16B.zip` (keju, palet, ikon) → `assets/models/tugas16/` (`GLB/*.glb` +
  `.json` base64, `Ikon/*.png`, `CATATAN_16A/B.md`, `Ukuran_16A/B.json`, `.blend`, contoh `pabrik_keju.mjs` / `susunan_keju.mjs`
  dari ChatGPT, tidak dipakai kode). Model sesuai prompt (lebar 2,51–5,13, x paling kiri −0,1375, `ProductExit` (0,05, 0,38, 0),
  `Spin` poros Y di creamery_1 dan Z di lainnya, `SignArea` di creamery_5 menghadap +Z; keju 0,338 × 0,2; palet 1,95 × 0,9,
  `StackBase` y 0,2).
  - Kode (`js/main.js`): kelas `Mill` diganti kelas umum `Plant` + `PLANTS` (`mill`, `creamery`): bingkai = pintu hasil, ban ke +z
    bingkai; penggilingan bingkai = dunia (seperti dulu), pabrik keju bingkai diputar −90° (`rot`) sehingga model berdiri apa
    adanya: fasad, tong susu, dan papan "PABRIK KEJU" menghadap kamera, pintu dan ban ke barat. `worldBox` membuat collider dunia
    dari kotak bingkai. `plantList()`, `buildCreamery`, `PRODUCERS.keju`, `ITEMS.keju` (nilai 33 = 2 susu × 3, q 1/2/2/2/3 per
    tingkat seperti beras), `itemValue('keju')`, label "+X/detik" keju di atas pabrik, label tong "🥛 ×N". `millTier: true` di
    DEFS → `plantTier: 'mill' | 'creamery'` (`PLANT_TIERS`). Simpan: `state.vat`, `state.cheesePallet`.
  - Denah (Farm Lv6, lahan utara padang sapi): `CREAMERY` pintu hasil (14,6, −4,6), palet 1,91 m ke barat, AMBIL KEJU (11,75, −4,6),
    OLAH (17,0, −2,0) di depan tong, pad beli (16,7, −4,6), 6 pad upgrade dua baris (`CREAMERY_UP`: x 19,2 / 16,4 / 13,6, z −7,6 dan
    −9,5): Upgrade Pabrik Keju, Kecepatan Olah, Meja Keju; Pegawai Keju, Kecepatan Pegawai Keju, Tas Pegawai Keju. 3 jalan tanah
    baru di `DIRT` (Farm Lv6); tanaman peta 14 di sana hilang sendiri.
  - **Meja Keju TIDAK di timur Meja Susu** (usulan yang disetujui): di x 10,4 pagar padang sapi (z 0,75–1,3) menabrak meja dan
    petak TARUH-nya. Sekarang di (9,2, −4,2), 4,2 m lebih utara dari barisan meja, barat palet keju; TARUH di depan (z −2,6) seperti
    meja lain, pembeli memutar lewat ujung barat (`via` di `STALL_TYPES.keju`, `Customer.shop`) ke belakang meja. `Stall` sekarang
    punya `z` (dan `flip`/`dir` yang tidak dipakai lagi: dicoba dulu meja terbalik, TARUH di utara tertutup meja dari kamera).
    `dropSpot`, `maxWant` umum (q dari `PRODUCERS[item]`).
  - **Pembagian susu BEDA dari yang disetujui** ("Meja Susu dulu, sisanya ke OLAH"): uji di game (Farm Lv6, Meja Susu Lv7 muat
    170) → 0 susu ke pabrik dalam 40 dtk, karena sapi maks 6 susu/dtk dan pembeli menghabiskan meja jauh sebelum penuh. Juga
    dicoba "meja dulu kalau < 12" → tetap 0. Sekarang (`Worker.wantsCreamery`): Pegawai Sapi bergantian satu perjalanan ke Meja
    Susu, satu ke OLAH; ke OLAH juga kalau meja penuh, tidak kalau tong penuh; meja penuh saat menurunkan → sisanya ke OLAH.
    Jalan memutar pojok barat laut padang sapi (`COW_TO_CREAMERY`). Uji: 56 susu ke tong dalam ±40 dtk. Ekonomi memakai
    `CHEESE_SHARE` 0,5 (setengah susu jadi keju) untuk "+X/detik" dan simulasi.
  - Pegawai Keju: model Pegawai Sawah dengan topi/celemek kuning (`look: { job: '#f5c518' }`), palet → Meja Keju.
  - **Meja Keju mulai di level Meja Susu** saat pabrik dibuka (`completeUnlock`): kalau mulai Lv1, setengah susu dijual ×3 di meja
    ×1 padahal Meja Susu (mis. Lv10) ×7 → penghasilan TURUN saat pabrik dibuka. Toast: "Meja Keju mulai di Lv N, setara Meja Susu".
  - Ekonomi (`preview/sim_seimbang.js`, sekarang mengerti `plantTier`, `kejuStep`, `kejuSpeeds`, dan Meja Keju awal): dengan angka
    penggilingan keju 55 jt/dtk di jam ke-6 (beras 3,3 jt, telur 2,3 jt) karena susu mentah sudah sekuat telur dan pabrik mengalikan
    lagi. Dicoba 9 varian; dipasang: tingkat ×1 / 1,15 / 1,3 / 1,45 / 1,6, Kecepatan Olah +10%/level (`CREAMERY_STEP`), harga
    8 rb lalu 60 rb × 3,0^L, Meja Keju 3 rb × 2,2^L, Pabrik Keju 20 rb (dulu usul 40 rb), tingkat 80 rb / 800 rb / 10 jt / 200 jt
    (Farm Lv6/7/8/9), Pegawai Keju 25 rb, Kecepatan Pegawai 30 rb–50 jt, Tas Pegawai 10 rb–300 jt. Hasil (6 jam, beli paling cepat
    balik modal): tanpa pabrik keju 1 jt/dtk menit 91,9, jam ke-6 total 7,1 jt/dtk; dengan pabrik keju 1 jt/dtk menit ±95, 10 jt/dtk
    menit ±196, jam ke-6 keju 6,1 jt + beras 3,3 + telur 2,3 + susu 0,7. Pembelian keju balik modal 2–80 mnt sampai menit ±130.
    Simulasi membeli pabrik baru di menit 62 (tersedia menit 22,6) karena susu di awal masih kecil.
  - Uji di game (headless): Farm Lv9 penuh (atas + kamera game), 5 tingkat × skala 0,82/1 (`preview/27_pabrik_keju_*.jpg`), simpanan
    lama Farm Lv6 tanpa pabrik → beli lewat pad (harga 40 rb saat diuji), Pegawai Sapi membagi susu, pembeli mengambil keju,
    Pegawai Keju, simpan + muat ulang, beli Meja Keju lewat pad: tanpa error. Belum: HP sungguhan, versi online (`.glb` diblokir).
- **Pegawai Sawah maks 3 + karung kecil (20 Des 2026)**. Pemilik mencoba game: beras pelan karena panen padi lama, walau sudah
  dibantu. Usulan pemilik: pegawai lagi (maks 3) atau panen kritis (satu petak kadang dapat 5 padi). Keputusan: pasang pegawai
  tambahan dan karung kecil; **panen kritis DITUNDA** (menambah padi sungguhan: peluang 10% = +40% padi dan beras, jadi harus
  dicek dengan simulasi; beras sudah sedikit di atas telur).
  - Pad `crew_field` "Tambah Pegawai Sawah" (1,5 rb / 8 rb, syarat Pegawai Sawah, Farm Lv4) di (−12,6, 13,6), barisan upgrade
    pegawai sawah, dengan jalan tanah baru. Tulisan "Pegawai ke-2 dari 3". Semua Pegawai Sawah (`kind` field) berbagi petak (sistem
    `reserved`) dan Kecepatan/Tas Pegawai; pegawai ke-2/ke-3 mulai dan menaruh 0,55 m di samping yang pertama (`Worker.off`).
  - Isi karung (`MILL_TIERS.q`) sekarang menurut tingkat bangunan: 2 padi (Gubuk, Rumah Giling), 4 (Kincir Air, Kincir Angin),
    6 (Pabrik Beras); dulu q dari besar sawah sehingga satu karung berisi 8–10 padi dan karung jarang keluar. Penggilingan menggiling
    `MILL_PHYS_MAX` 3 karung/dtk selama corong cukup. Uang per padi sama, angka ekonomi dan simulasi tidak berubah (pegawai tidak
    masuk hitungan "+X/detik").
  - Uji di game (save Farm Lv5 di atas, ±50 dtk waktu game, `PJ.steps = 8`): 1 pegawai 101/dtk, 3 pegawai 107/dtk, 3 pegawai +
    Tas/Kecepatan Pegawai Giling 116/dtk. Dengan 3 pegawai corong Gubuk Giling penuh (24) dan meja beras masih berisi 8–10 karung:
    batasnya sekarang kecepatan Gubuk Giling (6 padi/dtk) dan pembeli/kasir, bukan panen. Beli pad dua kali lewat pad, staging
    dengan `.glb` diblokir: tanpa error.
  - Catatan: Rumah Giling tetap 2 padi per karung, jadi kapasitasnya sama dengan Gubuk (hanya harga ×1,2). Kalau penggilingan
    terasa jadi penghambat, q tingkat 2 bisa dinaikkan ke 2 (4 padi). Pad "Tas Pegawai" / "Kecepatan Pegawai" giling dan sawah
    bersebelahan dengan nama sama; bisa diberi nama "… Giling".
- **Pad "… Pegawai Giling" + Rumah Giling 4 padi per karung (20 Des 2026, tugas 1 + 2 dari "Tugas sesi berikutnya")**.
  - `workerUpgrades` punya parameter `tag`; pegawai giling memakai `' Giling'` → pad "Kecepatan Pegawai Giling" dan
    "Tas Pegawai Giling" (id `wspd_mill` / `wbag_mill` tetap, simpanan lama aman). Pad sawah/kandang/sapi tetap "Kecepatan
    Pegawai" / "Tas Pegawai". Nama panjang muat di pad 2,2 m (`preview/23_pad_pegawai_giling.jpg`).
  - `MILL_TIERS[1].q` 1 → 2: Rumah Giling 4 padi per karung (Gubuk 2, Kincir 4, Pabrik 6). Uang per padi sama, angka ekonomi
    dan simulasi tidak berubah. Karung yang sudah ada di palet/meja saat upgrade langsung dihargai q baru (sama seperti di
    tingkat lain).
  - Uji di game (save Farm Lv5, Rumah Giling, 3 Pegawai Sawah, Pegawai Giling, ±12 dtk nyata × `PJ.steps = 8`, sama untuk
    keduanya): q 1 → 40 karung = 80 padi, corong penuh (34) = penggilingan menghambat; q 2 → 30 karung = 120 padi, corong
    kosong = sekarang panen yang menghambat. Tanpa error. Versi online diperbarui (`js/main.js` online sebelumnya = commit
    `21b2ca2`, sha256 dicek), versi `1797744278-8fc5`.
  - **Pertanyaan pemilik: harga Upgrade Penggilingan terlalu mahal?** Dari `preview/sim_ekonomi.js` (beli paling cepat
    balik modal, jadi pemain sungguhan lebih lambat): Rumah Giling 10 rb = ±105 dtk penghasilan saat Farm Lv5 terbuka
    (menit 23, 95/dtk), balik modal ±9 mnt saat itu; Kincir Air 80 rb = ±150 dtk saat Farm Lv6 (menit 34,5, 530/dtk);
    Kincir Angin 2 jt = ±113 dtk saat Farm Lv8 (menit 52, 17,6 rb/dtk), balik modal ±6 mnt; **Pabrik Beras 150 jt = ±6 mnt
    penghasilan (menit 99, 433 rb/dtk) tapi balik modal ±80 mnt** karena tingkat hanya ×1,8/×1,6 = +12,5% beras. Bandingkan
    Kandang Sapi 1 rb / 5 rb / 40 rb / 1,2 jt. Usulan ke pemilik (BELUM diubah, menunggu jawaban): Rumah Giling 10 rb → 5 rb,
    Kincir Air 80 rb → 50 rb, Kincir Angin 2 jt → 1 jt, Pabrik Beras 150 jt → 20 jt (atau tetap 150 jt tapi kecepatan ×2,5).
    **Disetujui dan TERPASANG** (`mill_lv` 5 rb / 50 rb / 1 jt / 20 jt): simulasi membeli Pabrik Beras di menit 80 (dulu 99),
    balik modal ±14 mnt (dulu ±80); 1 jt/dtk di menit 141 (dulu 147).
- **Balancing seluruh ekonomi TERPASANG (20 Des 2026, pemilik: "lakukan balancing pada semuanya", lalu "Pasang semua
  usulan keseimbangan")**. Alat: `preview/sim_seimbang.js [jam] ['{"defs":{"farm":{"prices":[...]}}}']` (dari sim_ekonomi.js:
  setiap pembelian dengan menit tersedia/dibeli, harga ÷ penghasilan saat itu, dan balik modal; `defs` mencoba angka lain
  tanpa mengubah kode). Temuan sebelum perubahan (pembelian paling cepat balik modal, 6 jam): 1 jam pertama lancar (upgrade
  tetap terbeli ±10 mnt setelah muncul, upgrade tanpa batas balik modal 1–20 mnt); Farm Lv9 100 jt muncul menit 53 tapi
  terbeli menit 149; Farm Lv8 1 jt ditunggu 18 mnt; Kandang Ayam Lv5 200 jt vs Kandang Sapi Lv5 1,2 jt; setelah 2 jam balik
  modal 200–480 mnt; di jam ke-6 beras 2,6 jt / telur 0,7 jt / susu 0,2 jt per dtk.
  - Diubah di `DEFS`: Farm Lv8/9 1 jt / 100 jt → 400 rb / 20 jt; Kandang Ayam Lv4/5 200 rb / 200 jt → 100 rb / 30 jt; `growth`
    Meja Padi/Telur 2 → 1,85, Meja Susu 2 → 1,75, Pupuk/Pakan Ayam 1,9 → 1,8, Pakan Sapi 1,9 → 1,7, Kecepatan Giling 2,6 → 2,45.
  - Hasil: Farm Lv9 menit 73 (dulu 149), 1 jt/dtk menit 92 (dulu 141), jam ke-6 beras 3,3 jt / telur 2,3 jt / susu 1,5 jt per
    dtk; 1 jam pertama hampir sama (10 rb/dtk menit 51 vs 47,6). Setelah 2 jam tetap melambat (balik modal 150–500 mnt).
  - Uji di game: save Farm Lv5 tanpa error. Belum: rasa main langsung, HP sungguhan.
- **Variasi warna karakter TERPASANG (20 Des 2026, tahap 1 usulan tugas 3, disetujui pemilik: "Harga dan warna dulu")**.
  - `LOOK_CELLS` (sel palet [baris, kolom] per slot per model, dicari dengan alat `preview/sel_palet.html?m=tugas02/Bimo`:
    tiap gambar kecil = satu sel diwarnai magenta), `LOOK_PAL`, `lookMaterial(name, look, src)` (kanvas dari palet asli, sel
    slot diwarnai ulang dengan HSL: hue/saturasi warna baru, kecerahan = kecerahan baru × sel ÷ sel pertama slot; tekstur dan
    material disimpan per `nama|look`), `makePerson(name, look)`.
  - Pembeli dan warga: `BUYER_LOOKS` = 10 tampilan per model (asli + 9 acak ber-seed 2012), dipilih acak (`buyerLook`). Sari
    memakai rambut abu-abu saja (`greyHair`). Slot: kulit, rambut (+ alis/jenggot), baju, celana, sepatu, topi (Bimo:
    headphone; Lila: baret; Joko: topi jerami; Sari tanpa topi). Kasir belum (4 kasir masih kembar).
  - Pegawai Giling: model Pegawai Sawah dengan `look: { job: '#3f8ed8' }` (topi dan celemek biru, sel (5,1)+(5,2)).
  - Pemain: "Warna baju" di layar Pilih petanimu (`#tops`, 9 bulatan: asli + `HERO_TOPS`), disimpan `state.heroTop`;
    memilih warna langsung mewarnai potret dan pemain (`setHero` membuat ulang model bila warna berubah).
  - Uji (`preview/26_warna_pembeli_pemain.jpg`): 25 pembeli bervariasi, Raka baju hijau, Pegawai Giling biru, pilih warna →
    tersimpan, tanpa error. Belum: HP sungguhan (90 tekstur 64 × 64 kecil, draw call sama).
- **Usulan tugas 3 + 4 (20 Des 2026; tahap 1 karakter TERPASANG, sisanya MENUNGGU PEMILIK)**:
  - Karakter modular: `preview/24_usulan_karakter_warna.jpg` (dari `preview/usulan_karakter.html`, tidak dipakai game):
    4 pembeli asli + 8 variasi yang hanya mewarnai ulang sel palet 64 × 64 (8 × 8 sel; sel kulit/rambut/baju/celana/sepatu
    per model dicari dari UV, mis. Bimo kulit (7,0), baju (4,0–2)+(5,3), celana (4,3), rambut (5,0–1)+(6,5)+(6,7), sepatu
    (3,0–1)+(4,7)). Kecerahan sel dibagi sel pertama kelompok, jadi bayangan tetap. Usulan bertahap: (1) variasi warna dari
    model yang ada (tanpa ChatGPT; pembeli + pegawai, pemain bisa memilih warna baju); (2) topi/aksesori sebagai model statis
    di tulang `Head` (prompt kecil ke ChatGPT); (3) kit penuh `prompt_chatgpt/04_tugas_kit_pembeli.md` (sudah ditulis 18 Des,
    belum pernah dikirim) kalau bentuk badan/rambut juga harus berbeda.
  - Produk olahan: `preview/25_usulan_olahan_denah.jpg` (render atas Farm Lv9 + `preview/denah/olahan.py`). A. susu → keju,
    Pabrik Keju di lahan rumput utara padang sapi (x ±17, z ±−4.6, sudah ada sejak Farm Lv4), dibuka Farm Lv6, Meja Susu jadi
    Meja Keju, Pegawai Sapi membawa susu ke petak OLAH; B. telur → kue, Dapur Kue di selatan kandang ayam (z 17–19, lahan
    Farm Lv7), Meja Telur jadi Meja Kue. Pola sama dengan penggilingan (5 tingkat bangunan, Kecepatan, pegawai + kecepatan/tas,
    2 bahan → 1 hasil bernilai 3× per bahan, dicek ulang dengan simulasi).
- **Balancing telur dan susu (20 Des 2026)**: pemilik: "pembeli banyak namun produksi telur dan susu sangat lambat".
  Penyebab: barang yang benar-benar keluar dari kandang (`phys`) dibatasi 10 ayam / 5 sapi × kecepatan maks ×2, jadi telur
  0,8/dtk di awal (maks 4) dan susu 0,31/dtk (maks 1,54), padahal pembeli minta 4–8 barang. Upgrade di atas batas itu hanya
  menaikkan harga per barang. Perubahan di `js/main.js`:
  - `EGG_EVERY` 5 → 3 dtk, `MILK_EVERY` 6,5 → 3,5 dtk; nilai dasar `ITEMS` telur 5 → 3, susu 10 → 5,5 (uang per hewan sama).
  - `phys = min(rate, PHYS_MAX)` (`PHYS_MAX` telur 8/dtk, susu 6/dtk): setiap Tambah Ayam/Sapi dan Pakan sekarang terlihat
    sebagai produk yang lebih cepat sampai batas itu; `every = shown / phys` (laju keluar di pintu). Ayam/sapi yang tampil tetap 10 / 5.
  - Mulai dengan 6 ayam (dulu 4) dan 3 sapi (dulu 2). Tambah Sapi 450 → 350, Pakan Sapi 500 → 450, Kandang Sapi Lv2/3 1,8 rb / 6 rb
    → 1 rb / 5 rb. Tas Pegawai Kandang 1 rb / 3 rb → 500 / 2 rb, Tas Pegawai Sapi 1,5 rb / 5 rb → 700 / 3 rb (setelah produksi
    cepat, pengangkutan oleh pegawai jadi batasnya).
  - Simulasi beli-paling-untung: uang/dtk hampir sama dengan sebelumnya (12 mnt 1,2 rb → 1,5 rb; 20 mnt 58 rb → 68 rb).
  - Uji di game (headless, pembeli + pegawai sungguhan, ±110 dtk game per simpanan), barang yang diambil pembeli per detik:
    awal telur 0,76 → 1,78, susu 0,30 → 0,77; tengah (tas pegawai Lv2) telur 2,68 → 2,59 (dibatasi pengangkutan), susu 1,41 → 2,57;
    tengah dengan tas pegawai Lv4 telur 3,45 → 4,87, susu 1,40 → 4,32. Tanpa error. Simpanan lama tetap jalan (+2 ayam, +1 sapi).
  - Belum diuji: HP sungguhan; rasa main langsung. Kalau masih kurang: tas pegawai awal (`WORKER_CAPS[0]` 6) lebih besar.
  - Versi online diperbarui: hanya `js/main.js` (artifact sebelumnya sudah sama dengan commit `aa79a6b`, peta 14 v2 sama),
    versi `1797732034-8f43`.
- **SELESAI 19 Des 2026** (lihat "Denah rapat + desa hidup TERPASANG"): farm awal rapat + Perluas Farm lebih sering,
  tata ulang petak (plaza + baris belakang, pengaman diam 0,4 dtk), desa hidup dari 13A/13B.
- **Peta 14 revisi 2 dari ChatGPT TERPASANG (20 Des 2026)**: pemilik mengirim `Panen_Jaya_14_v2.zip` ("Ini yang baru"),
  dibuat dari zona/denah jalan lebar. Isinya sama dengan peta pertama yang digeser 2,4 m ke utara, kecuali 12 lampu jalan
  (z −17,98, 0,25 m lebih dekat ke trotoar) dan satu pusat burung (14; 13,75). Karena koordinatnya sudah untuk jalan baru,
  pergeseran di kode (`mapZ`, `NORTH_SHIFT`) dihapus; tidak ada pergeseran kedua. `periksa.py` ChatGPT dan pemeriksaan Claude:
  0 pelanggaran. Diuji: 42 rumah tepat di koordinat peta (warung (8,47; −22,4)), lampu di −17,98, 60 tanaman per level sama
  seperti sebelumnya, semua simpanan uji, migrasi, jeda bayar, beli farm, animasi Lv2→Lv3, versi online tiruan; tanpa error.
  Gambar: `preview/20_peta_v2_jalan.jpg`. Belum diuji: HP sungguhan.
- **Jalan, trotoar dan padang sapi lebih lebar (20 Des 2026)**: pemilik: "trotoarnya bisa di perlebar sedikit sehingga
  setidaknya muat untuk pejalan kaki, serta untuk jalan rayanya juga bisa di perluas sedikit, lalu mungkin untuk pagar kandang
  sapi juga bisa diperluas lagi". Disetujui: aspal 3 → 4 m (lajur mobil di ±1 m), trotoar 0,5 → 1,2 m di tiap sisi
  (`ROAD_HALF`, `WALK_W`, `ROAD_BAND`). Tepi selatan tetap di −11,2 (pagar farm tidak bergeser); `ROAD_Z` −13,2 → −14,4 dan
  sisi utara (`NORTH_Z` = −17,6) mundur 2,4 m: balai desa, truk, lampu, bangku, dan semua isi peta 14 di utara jalan lama
  (`mapZ`: z < −13,2 digeser `NORTH_SHIFT`). Warga dan pembeli berjalan di tengah trotoar. Padang sapi: tiap tingkat 3 m lebih
  lebar (1,5 m tiap sisi) dan 1,5 m lebih dalam ke timur; petak Tambah Sapi/Pakan Sapi/Kandang Sapi z 8,6 → 9,6, petak pegawai
  sapi 11,1 → 12,1, jalan tanahnya ikut. Tanaman peta 14 yang kini berada di lahan tetap dilewati (saat ini tidak ada; 60
  tetap). `prompt_chatgpt/14_peta/zona.json`, denahnya dan angka jalan di prompt 14 sudah dibuat ulang untuk jalan dan
  padang baru (data dari `PJ` di mode `?debug`; `model`, `warna_dinding_rumah`, `satwa` dibawa dari versi lama; `desa_sekarang`
  dan `farm_sekarang` = peta 14 yang terpasang). Gambar: `preview/20_jalan_lebar.jpg`, `preview/20_padang_sapi_lebar.jpg`.
- **Peta desa + dalam farm dari ChatGPT TERPASANG (20 Des 2026)**: pemilik: "Mungkin untuk petanya saya minta chatgpt saja
  ya yang buat kamu tinggal ikuti perintah dimana untuk meletakkannya", lalu "Ya buatkan promptnya, untuk desa dan dalam
  farm", lalu mengirim `Panen_Jaya_14.zip`. Prompt: `prompt_chatgpt/14_peta_desa_farm.md` + `prompt_chatgpt/14_peta/`
  (`zona.json` diambil dari game lewat `PJ.layout` di mode `?debug`, denah dari `gambar_denah.py`).
  - Hasil di `assets/models/tugas14/` (`Panen_Jaya_14_Peta.json` dipakai saat game berjalan; `periksa.py`,
    `Pemeriksaan_14.md`, `Prompt_Claude_Code.md`, `zona.json` hanya acuan). Isi: 42 rumah, 89 barang halaman, 122 pohon/
    semak/jerami desa, 60 tanaman farm, 8 pusat burung, 12 titik kupu-kupu. `periksa.py` ChatGPT dan pemeriksaan Claude
    sendiri (jalan, zona T, jalur ramai, pita pohon pembatas, benda besar di zona K, tumpang tindih): 0 pelanggaran.
  - Kode (`MAP14`): `layoutVillage` (rumah, sekarang dengan rotasi), `layoutProps` (barang halaman + kelapa/pisang, digabung
    per area), `villageGreen` (pohon/semak/jerami tugas 09 lewat scatter), `layoutFarmPlants` (level = pagar pertama yang
    memuat seluruh kotak berotasi 0,5 m di dalam; zona cadangan di bawah kotak membuat tanaman hilang selamanya saat dipakai,
    sawah per petak), `loadCritters` (pusat burung, titik kupu-kupu; kupu-kupu di lahan farm hanya terbang bila lahannya sudah
    terbuka). Hiasan `inside` lama (kebun buah, semak, jerami dalam pagar) tidak dipakai bila peta ada. Tanpa file peta,
    susunan ber-seed lama tetap jalan. `footprint(name, rot)` = kotak model berotasi.
  - Diuji: Lv1 12 tanaman tampil; sawah 16 petak → 2 hilang; Lv2/Lv3/Lv4/Lv9 penuh; simpanan lama (layout 7); migrasi, jeda
    bayar, beli farm, animasi Lv2→Lv3; versi online tiruan (`.glb`, `.woff2` diblokir) tanpa error. Draw call awal 180 (dari
    173), plaza 247 (dari 240). Gambar: `preview/20_peta_*.jpg`. Belum diuji: HP sungguhan.
  - Untuk mengubah peta: minta ChatGPT memperbarui `Panen_Jaya_14_Peta.json` dengan prompt 14 (zona di `zona.json` harus
    dibuat ulang bila denah farm berubah).
- **SELESAI 19 Des 2026 (malam)**: kit petak/papan tugas 10, paket 13 lengkap (13C: hiasan desa, burung, kupu-kupu) dan
  tanaman di dalam farm (lihat "Kit petak/papan (tugas 10) + desa 13C + tanaman dalam farm TERPASANG").
- **Karakter dari ChatGPT, paket "Pasar Pagi" (18 Des 2026, MENUNGGU JAWABAN PEMILIK, kode belum diubah).** Pemilik membuat
  6 karakter di ChatGPT (Nara, Raka = petani; Bimo, Lila, Sari, Joko = pembeli; ZIP `Pasar_Pagi_Claude.zip`, belum disalin
  ke repo) dan mulai sekarang ingin membuat aset di ChatGPT; Claude menulis promptnya (`prompt_chatgpt/`). Model v2 buatan
  Claude (`blender/preview_character.py`) tidak dilanjutkan.
  - Uji (`preview/5_uji_pasar_pagi.jpg`): keenam GLB terbaca di three.js 0.187 dengan lampu game, tampil bagus di jarak kamera
    game. Tiap GLB: 1 material + tekstur palet 64 × 64, ±7–8,3 rb segitiga, ±0,5 MB, klip Idle/Walk/CarryIdle/CarryWalk
    (+ Pay untuk pembeli), tulang Root/Hips/Spine/Head/ItemSocket/CoinSocket/UpperArm/Forearm/Hand/Thigh/Shin/Foot, menghadap +Z,
    tinggi 1,83–1,91 m (pakai skala 0,85 di game).
  - Yang harus diubah saat memasang: loader (`loadAssets`) mengganti material dengan Lambert berwarna saja, jadi harus
    menyimpan `map` (tekstur palet); `recolor` tidak bisa dipakai (warna di tekstur) → tiap model = satu karakter tetap;
    sembunyikan `Basket_*`/`EggCrate*`/`Coin_*`; `BACK_STACK`/`FRONT_STACK` dan tinggi label disesuaikan; pegawai (sawah/kandang/
    sapi/kasir) tetap model lama sampai tugas 03 selesai; versi online bertambah ±4 MB base64.
  - Masalah utama: klip Walk = 0,76 m/detik, padahal pembeli 3,0–3,4 dan pemain 4,2–6,6 m/detik → kaki tergelincir. Solusi:
    klip Run/CarryRun (prompt tugas 02).
  - **Keputusan pemilik (18 Des 2026):** seluruh gaya game akan mengikuti gaya Pasar Pagi (lebih berwarna). Pemain memilih
    sendiri Nara atau Raka. Pemain dan pegawai tetap menumpuk barang di punggung (tulang `StackSocket`, klip BackIdle/BackRun);
    pembeli membawa keranjang belanja di depan dan barang ditumpuk di keranjang (tulang `BasketTop`, klip Basket*). Klip lari
    diminta ke ChatGPT (tugas 02). Pembeli dirakit acak dari kit modular (tugas 04: badan M/F, bagian kulit yang bisa
    disembunyikan, potongan Head/Hair/Top/Bottom/Shoes/Hat, material slot abu-abu yang diwarnai game, `manifest.json`).
    Prompt di `prompt_chatgpt/` sudah disesuaikan; pemilik akan mengirim hasil ChatGPT.
  - **Hasil tugas 02 DITERIMA (18 Des 2026), BELUM DIPASANG.** File: `assets/characters/tugas02/` (6 GLB + `Catatan_Teknis.md`
    + `Karakter.json` dari ChatGPT; `.blend`, video, dan pratinjau tidak disalin). Uji three.js 0.187 dengan lampu game
    (`preview/6_uji_tugas02.jpg`): semua klip sesuai (Nara/Raka: Idle, Walk, Run, BackIdle, BackRun; pembeli: + BasketIdle,
    BasketWalk, BasketRun, Pay; Run 0,55 dtk = 3,825 m/dtk game pada 1×), tulang `StackSocket` / `BasketTop` ada (nama tulang
    di three.js tanpa titik: `UpperArmL`), 1 material + palet 64 × 64 nearest, tumpukan 4 kotak di punggung tidak menembus
    kepala/topi/kuncir. Raka tanpa kumis, topi kuning berpita hijau. Nara/Raka punya mesh `Harness_*` (ransel tetap).
    Nama node di GLB: akar `Nara_1`, badan `Nara_2` (loader menambah akhiran karena nama ganda).
    **Keputusan pemilik (18 Des 2026):**
    - Pasang SEMUA karakter sekaligus setelah tugas 03 (pegawai) selesai; jangan pasang tugas 02 sendirian.
    - Pemain: layar pilih Nara / Raka saat pertama main, disimpan di save, bisa diganti lewat tombol kecil.
    - Pembeli: sampai kit 04 ada, acak dari Bimo/Lila/Sari/Joko (klon dengan `SkeletonUtils.clone`).
    - Isi keranjang pembeli: rendah di keranjang, maks 2 lapis kecil (ikat padi diputar melintang karena keranjang 0,45 m
      < padi 0,72 m), sisanya dihitung di label. Tumpukan tegak menutupi wajah pembeli.
    - Cara pasang: lihat `Catatan_Teknis.md` (timeScale lari = kecepatan game / 3,825, sinkron fase saat ganti klip,
      `ItemSocket` mengecil ke 0,0001 di luar klip Basket, koin muncul saat Pay).
  - **Hasil tugas 03 DITERIMA (18 Des 2026). SUDAH DIPASANG, lihat "Karakter ChatGPT (tugas 02 + 03) TERPASANG" di atas.**
    File: `assets/characters/tugas03/` (Pegawai_Sawah = padi #F28C28, Pegawai_Ayam = telur #7CB342, Pegawai_Sapi = susu
    #8E6BD6, Kasir #E8573F; `Catatan_Teknis.md`, `Pegawai.json`, `Scan.json`, `Prompt_Claude_Code.md` dari ChatGPT; tugas 02
    juga punya `Prompt_Claude_Code.md`). Uji three.js (`preview/7_uji_tugas03.jpg`): tinggi 1,8525 semua, klip Idle/Walk/Run/
    BackIdle/BackRun (+ Scan 0,5 dtk untuk Kasir), `StackSocket` + `Harness_*` (Kasir tanpa harness), tumpukan 4 kotak
    tidak menembus kepala/topi. Pemilik memilih memakai pegawai apa adanya, meski pegawai sapi (topi ungu berlambang +
    kumis + celemek ungu) dan pegawai ayam (topi hijau) agak mirip tokoh game terkenal (sudah diperingatkan).
    Rencana pemasangan (ikuti keputusan pemilik di atas):
    - Loader terpisah untuk `assets/characters/**.glb` (simpan `map`, nearest, Lambert putih); `SkeletonUtils.clone` per orang;
      grup skala 0,85; badan = SkinnedMesh bukan `Harness_*`. Versi online (`assets.json` base64) ikut bertambah ±5 MB.
    - Ganti `makePerson` / `animatePerson`: AnimationMixer per orang; pilih klip dari kecepatan (Idle / Walk lambat / Run, atau
      BackIdle / BackRun saat tumpukan > 0; pembeli Basket* saat keranjang berisi); timeScale lari = kecepatan game / 3,825;
      sinkron fase saat ganti antar-klip lari; Pay sekali main saat bayar.
    - Tumpukan: anchor `Stack` = tulang `StackSocket` (ganti `BACK_STACK`), barang pakai ukuran game ÷ 0,85 karena mewarisi
      skala karakter; pembeli: `BasketTop`, maks 2 lapis rendah, padi diputar melintang. Label di atas kepala
      (`CARRY_LABEL_Y`) disesuaikan dengan tinggi 1,57 m game.
    - Kasir: berdiri di sisi kanan meja (lokal +0,62 game), Idle saat menunggu, Scan saat memindai (game: 1 barang per
      `SCAN_TIME / KASIR_SPEEDS` dtk → timeScale = 0,5 / waktu itu); barang mengikuti `ItemSocket` antara 0 dan 0,25 dtk klip.
    - Layar pilih Nara / Raka saat pertama main (`state.hero`), tombol kecil untuk ganti. Pembeli acak dari Bimo/Lila/Sari/Joko.
    - Uji dari kamera game: lari 3,0–6,6 m/dtk, berhenti/belok, tumpukan tinggi, antrean, 4 kasir, performa (puluhan
      SkinnedMesh; `frustumCulled` di SkinnedMesh perlu dicek).
  - **Ganti SEMUA aset ke gaya Pasar Pagi (keputusan pemilik 18 Des 2026, belum dikerjakan):** tata letak farm TETAP sama,
    hanya tampilannya diganti. Setiap tingkat upgrade dapat model sendiri (stall_1..8, coop_1..5, barn_1..5). Gaya petak
    bayar/ambil dan papan nama (kotak + huruf, dibuat di three.js) juga ikut diubah. Tugas sesi berikutnya: tulis prompt
    ChatGPT per kelompok di `prompt_chatgpt/` (05_barang_hewan, 06_sawah, 07_pasar_kasir, 08_kandang, 09_lingkungan,
    10_petak_papan) dengan ukuran dalam skala paket (ukuran game ÷ 0,85), titik asal, dan titik interaksi yang diukur dari
    `blender/build_assets.py` dan `js/main.js` (mis. kandang: asal di tengah depan pintu, lubang produk y 0,32 ke ban
    berjalan, badan ke -z; meja: petak TARUH di +z, pembeli mengambil dari -z; ukuran tumpukan barang `STALLS.layout`).
    Daftar aset: chicken, cow, rice, egg, milk, egg_crate, milk_crate, soil, rice_plant, stall_1..8, meja kasir (three.js),
    tumpukan uang, coop_1..5, barn_1..5, conveyor, hen_house, trough, hay, hall, truck, tree, bush, fence_post, fence_rail,
    tanah/rumput/jalan, petak, papan nama. Urutan: karakter → barang & hewan → sawah → pasar & kasir → kandang → lingkungan.
    - **Prompt 05–10 SUDAH DITULIS (18 Des 2026)**, menunggu hasil ChatGPT dari pemilik. Ukuran diukur dari `assets.glb`
      (bounding box ÷ 0,85) dan dari konstanta di `js/main.js`. `01_prompt_dasar.md` mendapat bagian "Aset non-karakter"
      (arah +Z, skala paket, titik asal, Empty penanda, `SignArea`, material slot abu-abu + `Fixed`). `hen_house` dan `trough`
      tidak dipakai game, jadi tidak diminta. Yang harus diubah di game saat memasang:
      - Loader: simpan `map` (tekstur palet); material slot (`StallPaint`, `Paint`, `PadRim`, `PadFill`) = Lambert dengan
        `map` abu-abu × warna; skala 0,85 untuk semua aset paket.
      - Barang: tinggi tetap 0,31/0,35/0,42 skala paket = `ITEMS.h` sekarang (0,26/0,3/0,36), jadi `ITEMS` tidak berubah.
        `rice` sekarang berpusat (model lama x −0,25..0,37).
      - Wadah: tata barang dari Empty `StackBase` (bukan angka tetap 0,24/0,22). `milk_crate` baru memanjang ke X: hapus
        `rotation.y = PI/2` dan tukar grid menjadi 4 × 2 (dx 0,32, dz 0,28 ukuran game).
      - Padi: SELESAI (tugas 06, lihat "Sawah 06 TERPASANG").
         Hewan: putar klip Idle/Walk/Peck/Graze lewat AnimationMixer, hapus lompatan y ayam.
      - Meja: `StackBase` (y 1,06 paket = 0,9 game); `SignArea` (bidang) ganti Empty `SignAnchor` yang ukurannya disimpan di
        skala. Meja kasir `checkout` ganti kotak three.js di `Lane` (`SignArea` = nomor jalur, `ScanPoint`). Uang `money`
        ganti `makeBill` (tinggi 0,10 paket = 0,085 game, sama dengan grid tumpukan).
      - Kandang: titik asal sama (tengah depan pintu); `ProductExit`. Ban berjalan dipecah `conveyor` (diregangkan Z) +
        `conveyor_leg` (diulang) + `conveyor_slat` (ganti `boxM` bilah).
      - Lingkungan: `tree_1..3`/`bush_1..2` dipilih acak (ganti `recolor` Leaf); `fence_rail` 1,0 paket → `scale.x = len / 0,85`;
        pagar diwarnai lewat material `Paint` (ganti `recolor` Wood). `truck` punya `StackBase` dan roda `Wheel_*`.
        `hall` punya `SignArea` untuk "BALAI DESA".
      - Petak: kit `pad_corner`/`pad_edge`/`pad_dash`/`pad_fill` dirakit per ukuran; tulisan tetap dari canvas di atasnya.
        Font OFL dari spesifikasi diunduh dan disimpan lokal. Ikon PNG (opsional) ganti emoji di petak dan papan.
  - Catatan untuk memasang kit modular: banyak SkinnedMesh per pembeli = banyak draw call; gabungkan potongan per pembeli saat
    dibuat (satu skeleton) bila HP terasa berat.
  - Pertanyaan lama (sudah dijawab kecuali Raka): pemain = Nara atau Raka; Raka (kumis + kaus merah + overall biru + topi) mirip tokoh game terkenal,
    sebaiknya diubah; tumpukan pemain tetap di punggung atau pindah ke depan (sesuai animasi); pasang sekarang dengan Walk
    dipercepat atau tunggu klip lari.
- **Model karakter baru (18 Des 2026): PREVIEW SUDAH DIBUAT, MENUNGGU PILIHAN PEMILIK. Game belum diubah.**
  - Skrip (DIHAPUS 19 Des 2026): `blender/preview_character.py` (memakai helper `build_assets.py` tanpa menjalankan build-nya). Jalankan
    `python3 blender/preview_character.py . preview/person_v2.glb` (varian A) dan
    `HEADK=1.3 python3 blender/preview_character.py . preview/person_v2b.glb` (varian B, kepala ±30% lebih besar).
  - Lihat/render: `python3 -m http.server 8765` di root repo, buka `preview/viewer.html?view=front|side|three|game`
    (`only=0,3,4` memilih karakter dari daftar `CAST`, `nf=person_v2b.glb` untuk varian B, `anim=CarryWalk`, `scatter=1`).
    `node preview/shot.js '[["view=front","out.png",1600,700]]'` menyimpan tangkapan layar (lampu & material Lambert sama
    dengan game). Hasil yang dikirim ke pemilik: `preview/1..4_*.jpg`.
  - Isi model: tinggi ±1,68 (lama 1,55), kepala bentuk rahang (bukan bola), mata dengan iris + pupil + kilau + kelopak/bulu
    mata, alis tebal (warna `Hair`), hidung, mulut senyum dengan gigi + bibir, telinga, jari sederhana, sepatu kets. Rambut:
    dasar + poni sapuan samping (`Fringe`), kuncir kuda (`LongHair`), kuncir dua (`TwinTails`, baru). Baju: kaus
    (`Shirt` + `Collar`), sweter turtleneck (`Turtleneck`, baru), jaket berritsleting (`Jacket`, material `Jacket`, baru),
    celemek (`Apron`), topi (`Cap`). Rig 11 tulang dan 4 animasi sama dengan model lama.
  - Segitiga per karakter yang tampil ±10 rb (lama ±11 rb); badan memakai Subdivision level 1.
  - Temuan penting: di jarak kamera game sebenarnya (`preview/4_kamera_game.jpg`) detail wajah tidak terlihat dan
    karakter baru tampak lebih kurus/kecil daripada yang lama; varian B sedikit lebih terbaca. Pertanyaan ke pemilik:
    pilih A atau B (atau kepala lebih besar lagi), dan apakah kamera boleh sedikit lebih dekat.
  - Kalau disetujui: pindahkan `build_person_v2` ke `build_assets.py`; di `js/main.js` tambahkan opsi `twin`, `jacket`,
    `turtle` di `makePerson` (sembunyikan `Collar` saat turtleneck), sesuaikan `BACK_STACK` / `FRONT_STACK` dan tinggi
    label karena badan lebih tinggi. Sisa kekurangan: tepi kerah leher bergerigi, rambut sedikit "seperti mi", saat pose
    membawa barang sedikit kaus terlihat di sisi jaket.
  Permintaan awal (18 Des 2026): pemilik mengirim tangkapan layar iklan game lain (dua karakter gaya
  3D semi-realistis: proporsi lebih tinggi, wajah detail dengan alis tebal, hidung, mata besar, rambut kuncir dua / kuncir
  kuda, jaket di atas sweter turtleneck) dan bertanya apakah karakter Panen Jaya bisa dibuat seperti itu. **Buat preview dulu
  (render dari Blender) dan tunggu persetujuan pemilik sebelum memasukkannya ke game.** Pakai gaya umumnya saja, jangan
  menyalin karakter dari game itu. Pertanyaan yang diajukan ke pemilik: lihat jawaban sesi 18 Des 2026 (gaya mana yang
  dimaksud, semua karakter atau pemain saja, batas detail untuk HP).
  Penjelasan pemilik: intinya model sekarang dianggap jelek dan harus jauh lebih bagus. Rencana yang ditawarkan: proporsi
  lebih wajar (kepala ±1/4 tinggi badan, bukan bola besar), wajah ekspresif (mata dengan iris + kilau + kelopak, alis, hidung,
  mulut), rambut bervolume dengan helai besar dan beberapa gaya, baju berlapis (jaket berkerah di atas kaus/sweter, celana,
  sepatu), tangan dengan jari sederhana, shading halus. Tetap low-poly secukupnya untuk HP (puluhan orang di layar).
  Kerjakan: render model lama vs model baru berdampingan (depan, samping, dan tampilan kamera game) → kirim ke pemilik →
  tunggu persetujuan → baru ganti di `blender/build_assets.py` (nama material `Shirt`, `Pants`, `Skin`, `Hair`, `Cap`,
  `Apron` dan rig/animasi harus tetap cocok dengan game).
- Petak Pupuk (`fert`) sudah dipindah (17 Des 2026) ke barat sawah (-8,4, 7), satu blok 2 × 2 dengan Perluas Sawah (-5,9, 7)
  dan upgrade Pegawai Sawah (z 9), di jalan tanah yang sudah ada. Tempat lamanya (-11,4, -2,4) di deretan dekat Balai Desa kosong.
- **Penggilingan padi** (disimpan untuk nanti, pemilik minta pasar dulu): lihat "Fitur berikutnya: penggilingan padi" di bawah.
- Upgrade Pegawai Kandang / Sapi tetap muncul mulai Farm Lv4 (pemilik memilih tidak diubah).

## Ide fitur dari ChatGPT (20 Des 2026, MENUNGGU PILIHAN PEMILIK, belum dikerjakan)
Pemilik meminta ChatGPT mengusulkan fitur tambahan (prompt ditulis Claude, jawaban ditempel di chat). Ringkasan + catatan Claude:
- **Olahan** (harga = jumlah nilai bahan × faktor): telur rebus (2 telur, ×1,5), nasi bungkus (1 beras + 1 telur, ×1,8),
  susu madu (2 susu + 1 madu, ×1,9), jasuke (2 jagung + 1 susu + 1 keju, ×2,3). Tiap tempat produksi: upgrade kecepatan,
  kapasitas, jumlah mesin. Catatan: harga olahan harus dari nilai dasar × pengali bahan, bukan `itemValue` (yang sudah
  memuat koreksi `rate / phys`).
- **Tanaman/hewan baru**: kebun jagung (Farm Lv4), lebah/madu (Lv6), kebun mangga (Lv5, buah jatuh saat didekati), kolam
  ikan (Lv7, menjaring). ChatGPT menyarankan ditahan dulu: 3 produk + 3 olahan (beras, keju, kue) sudah cukup.
- **Sistem**: Produk Primadona (tiap beberapa menit satu produk harga ×2 + lebih diminati, papan di atas mejanya; tanpa
  model baru), Perkembangan Desa (desa naik level dari jumlah barang terjual: rumah bertambah, warung/pos ronda, lampu,
  pertokoan; bonus kedatangan/jumlah belanja; tetap saat prestise), Pelanggan Langganan (belanja lebih banyak, tip),
  Festival Pasar Pagi (meter popularitas dari penjualan → bunyikan lonceng → gelombang pembeli 60 dtk; batasi jumlah
  pembeli aktif untuk HP).
  Catatan Claude: 42 rumah peta 14 sudah ada, jadi desa bisa "tumbuh" dengan memunculkan rumah bertahap; warung/pos
  ronda/pertokoan butuh model baru. Jumlah pembeli sekarang dibatasi jalur kasir dan antrean meja (`updateCustomers`),
  bonus kedatangan perlu menaikkan batas itu juga.
- **Kecil**: Magnet Panen (radius ambil, sekarang panen padi pemain ±0,75 m, bisa jadi upgrade), Combo Pengiriman (bonus
  sampai ×1,5 untuk antar tas penuh beruntun; uang sekarang dari pembeli, jadi bonus perlu dirancang ulang), Efek Milestone
  (sudah ada: toast + confetti + bunyi; kurang: bangunan memantul, partikel emas, spanduk ×2).
- **Jangan ditambah** (ChatGPT): energi/stamina, tanaman layu/hewan sakit/barang busuk, crafting dengan inventaris rumit.
- **Urutan usulan ChatGPT**: Produk Primadona → Magnet Panen + efek milestone → Perkembangan Desa → Festival → rantai
  olahan → offline + prestise → tanaman/hewan baru. Arah: petani kecil yang menjadi pengusaha penghidup desa.

## Fitur berikutnya: penggilingan padi (dibahas 17–18 Des 2026, belum dikerjakan)
- Tempat: lahan bekas sawah di barat (x -11..-7, z 0..6), dekat sawah.
- Alur yang diusulkan: padi ditaruh di petak GILING → mesin memproses → karung beras keluar ke peti → beras ditaruh di meja
  baru di pasar (sistem pasar sudah memudahkan: cukup satu meja/rak baru, pembeli dan kasir yang sama).
- Upgrade yang diusulkan (pola kandang): buka Penggilingan, Upgrade Penggilingan (beberapa model: lumbung kecil → kincir →
  pabrik beras), Kecepatan Giling (tanpa batas), meja Beras, Pegawai Penggilingan + kecepatan/tas.
- Masih harus ditanyakan ke pemilik: padi tetap boleh dijual mentah (usul: ya, pemain memilih); dibuka setelah Kandang Ayam
  (Farm Lv2)?; perbandingan misalnya 2 padi → 1 beras seharga ±5× padi (cek dengan simulasi); letak meja beras di barisan meja.
- Nanti rantai lain dengan pola yang sama: susu → keju, telur + beras → kue.

## Lahan kosong setelah Perluas Farm (ide ditawarkan 17 Des 2026, menunggu pilihan pemilik)
Lahan yang kosong: bekas sawah di barat (x -11..-7, z 0..6), utara kandang ayam dan peternakan sapi, jalur selatan
yang terbuka di Farm Lv4/6/8 (z 11..23, timur sawah), dan jalur timur di Lv5/7 (x 25..35). Ide yang ditawarkan:
1. Rantai olahan (mesin): padi → penggilingan → beras, susu → pabrik keju, telur + beras → toko kue. Barang mentah
   diantar ke mesin, hasilnya dijual di meja sendiri dengan harga jauh lebih tinggi (Tahap 5).
2. Tanaman baru dengan kaitan: kebun jagung yang menjadi pakan ayam (telur lebih cepat), tebu, sayur.
3. Hewan baru dengan pola kandang yang sama: kambing, lebah (madu), kolam ikan.
4. Truk / papan pesanan di jalur selatan: pesanan "kirim 50 telur + 30 susu dalam 3 menit" untuk bonus besar.
5. Dekorasi yang memberi bonus (kincir angin, kolam, kebun bunga: +% produksi di sekitarnya), ditaruh bebas.
6. Gerbang pembeli kedua dan meja baru di timur, dekat kandang.

## Tugas sesi berikutnya (ditulis 20 Des 2026 di akhir sesi; tugas lama di bawahnya)
- **Pabrik Keju TERPASANG (20 Des 2026)**, lihat bagian "Pabrik Keju TERPASANG" di bawah "Penggilingan padi TERPASANG". Versi
  online BELUM diperbarui (menunggu pemilik melihat letak Meja Keju dan aturan pembagian susu).
- Sejarah: **Pabrik Keju: keputusan pemilik 20 Des 2026 (sesi berikutnya), PROMPT DITULIS, menunggu model ChatGPT.**
  - Pemilik setuju letak (lahan rumput utara padang sapi), Farm Lv6, alur (Pegawai Sapi → petak OLAH, Pegawai Keju baru →
    Meja Keju, pemain juga bisa OLAH / AMBIL KEJU), harga awal (Pabrik 40 rb; tingkat 80 rb / 800 rb / 10 jt / 200 jt di Farm
    Lv6/7/8/9; Kecepatan Olah 8 rb lalu 60 rb × 2,45^L; Pegawai Keju 25 rb; angka final dicek `preview/sim_seimbang.js`).
  - **BEDA dari usulan dan dari padi: susu TETAP dijual mentah** (pemilik: "masih masuk akal"). Meja Susu tetap, Meja Keju =
    meja BARU (model `stall_*` tugas 07, papan KEJU). `preview/25_usulan_olahan_denah.jpg` ("Meja Susu jadi Meja Keju") sudah
    tidak berlaku untuk bagian itu.
  - Prompt: `prompt_chatgpt/16_pabrik_keju.md` (`creamery_1..5` Pondok Keju / Rumah Keju / Lumbung Keju / Pabrik Susu / Pabrik
    Keju, aturan sama dengan `mill_*`, `Spin` boleh poros Y, tong susu + `InputPoint`; `cheese` tinggi 0,20; `cheese_pallet`
    1,95 × 0,9, `StackBase` y 0,2, 4 × 2, jarak 0,46 × 0,40, maks 8 lapis; ikon `cheese`, `creamery`, `creamery_speed`).
    Dikirim ke pemilik sebagai ZIP (prompt dasar + tugas 16 + GLB tugas 15, `Panen_Jaya_05.glb`, `Nara_Mobile.glb`).
  - **Masih harus ditanyakan sebelum kode** (karena susu tetap dijual): letak Meja Keju (usul: barisan meja, x 10,4 di timur
    Meja Susu, kasir/`LANES` tetap); pembagian susu (usul: Pegawai Sapi mengisi Meja Susu dulu, kelebihannya ke OLAH;
    atau pemain memilih); cara menghitung uang/dtk susu + keju di `productionOf` (bagian susu yang diolah), dicek simulasi.
- **Kit pembeli modular tugas 04 DITERIMA (20 Des 2026)**: ZIP pemilik `Panen_Jaya_04.zip` → `assets/characters/tugas04/`
  (`GLB/Body|Head|Hair|Top|Bottom|Shoes|Hat.glb`, `manifest.json`, `pembeli.mjs`, `CATATAN.md`, `Prompt_Claude_Code.md`,
  `.blend`). BELUM dipasang dan belum dibuat `.json` base64. Pemasangan = tugas tersendiri (sesi baru), setelah Pabrik Keju.
Status: tugas 1–2 di bawah SELESAI, tahap 1 karakter (variasi warna) TERPASANG, harga penggilingan turun, balancing seluruh
ekonomi TERPASANG, penghasilan offline tidak dipakai, prestise sepertinya tidak dipasang.
1. **Pabrik Keju (susu → keju)**: usulan ada di "Usulan tugas 3 + 4" + `preview/25_usulan_olahan_denah.jpg` (lahan rumput
   utara padang sapi, Farm Lv6, Meja Susu jadi Meja Keju, Pegawai Sapi membawa susu ke petak OLAH, Pegawai Keju mengantar keju).
   Pemilik BELUM menyetujui rinciannya: konfirmasi dulu letak, alur, kapan dibuka, apakah susu tidak dijual mentah lagi (seperti
   padi), harga dan pegawai. Setelah setuju: tulis prompt ChatGPT `prompt_chatgpt/16_pabrik_keju.md` dengan pola
   `15_penggilingan.md` (bangunan 5 tingkat dengan pintu hasil/`ProductExit`, corong/`InputPoint`, node `Spin`; barang keju;
   wadah/palet dengan `StackBase`; ikon). Kode baru dikerjakan setelah model dari ChatGPT datang; cek ekonomi dengan
   `preview/sim_seimbang.js`.
2. Nanti: Dapur Kue (telur → kue, selatan kandang ayam, Farm Lv7), dengan pola yang sama.
3. Opsional (karakter tahap 2–3): topi/aksesori sebagai model statis di tulang `Head`; warna untuk Kasir (4 kasir masih kembar)
   dan pegawai lain; kit modular penuh (`prompt_chatgpt/04_tugas_kit_pembeli.md`) hanya kalau masih terasa sama.
- Ditunda: panen kritis.

## Tugas sesi sebelumnya (diminta pemilik 20 Des 2026)
1. SELESAI 20 Des 2026 (lihat "Pad … Pegawai Giling"). **Ganti nama pad upgrade pegawai giling** supaya tidak kembar dengan pegawai sawah (misalnya "Kecepatan Pegawai Giling",
   "Tas Pegawai Giling"; `workerUpgrades` memberi nama yang sama untuk semua pegawai).
2. SELESAI 20 Des 2026. **Rumah Giling 4 padi per karung**: `MILL_TIERS[1].q` 1 → 2, supaya upgrade pertama juga menambah kapasitas giling. Uang per
   padi tidak berubah.
3. USULAN DIKIRIM 20 Des 2026, menunggu pemilik (lihat "Usulan tugas 3 + 4"). **Karakter modular (bongkar pasang)**: karakter (pembeli, pegawai, mungkin pemain) dirakit dari bagian yang bisa ditukar
   (kepala/rambut, baju, celana, topi, warna kulit, dsb.) supaya tidak sama terus. Bahas dulu: bagian apa saja, siapa yang memakai,
   model dari ChatGPT (prompt baru: kerangka dan animasi sama, bagian terpisah) atau dari model yang ada.
4. USULAN DIKIRIM 20 Des 2026, menunggu pemilik. **Produk olahan berikutnya** dengan pola penggilingan beras (lihat "Penggilingan padi TERPASANG"): pilih produknya bersama
   pemilik (misalnya telur → kue, susu → keju), letak, alur, harga, upgrade, pegawai; usulkan dengan denah sebelum mengubah kode,
   lalu prompt model ke ChatGPT.
- Ditunda: panen kritis (lihat "Pegawai Sawah maks 3 + karung kecil").

## Ide berikutnya (belum diminta)
- Lahan kosong bekas sawah di barat: pemilik memilih penggilingan padi (lihat di atas).
- Meja kasir dibuat dari kotak three.js; bisa dibuat ulang di Blender supaya gayanya sama dengan meja jual.
- Model pintu kandang sudah diperbaiki (pintu geser terbuka, rolling door) dan disetujui pemilik.
- Bangunan kandang Lv5 yang tinggi bisa menutupi pemain yang berjalan di belakangnya; bisa dibuat transparan saat itu.
- Kandang yang bisa di-upgrade bisa berkilau (Tahap 4).
- Tumpukan barang di punggung tertutup badan saat pemain menghadap kamera.
