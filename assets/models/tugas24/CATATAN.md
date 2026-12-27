# Panen Jaya · Festival Panen Raya

## Panggung

Pilih satu GLB lengkap sesuai progres. Ganti akar lama saat level panggung bertambah. Seluruh segitiga panggung sebelumnya dipertahankan pada posisi semula. Gunakan skala 0,85 satu kali pada akar. Sumbu +Y mengarah ke atas dan +Z ke selatan. Titik asal berada di tanah, tepat di tengah tepi depan lantai. Tinggi lantai 0,8 m dalam skala paket, setara dengan 0,68 m di game.

- Posisikan karakter melalui Stage_1 hingga Stage_5 dan GongPoint menggunakan transformasi dunia sesudah skala akar diterapkan. Keenam penanda berada di permukaan lantai. Jangan menambahkan tinggi lantai lagi.
- SignArea mulai tersedia di stage_2. Bidang menghadap selatan dan mendongak 23°. UV pertama memilih warna palet. UV kedua mencakup keseluruhan bidang. Untuk menampilkan PANEN RAYA, ganti material pada mesh ini saja dan gunakan TEXCOORD_1. Alternatifnya, salin atribut uv1 ke uv pada salinan geometri papan. Untuk tekstur kanvas yang memakai UV glTF, gunakan flipY = false. Pertahankan rotasi lokal bidang.
- Curtain_L dan Curtain_R mulai tersedia di stage_2 dalam keadaan tertutup. Ubah scale.x dari 1 ke 0,13 untuk membuka kedua tirai. Titik asal ada di sisi luar masing-masing. Pertahankan posisi node dan skala Y serta Z.
- Lamps mulai tersedia di stage_3. Mesh memakai satu material Lamp untuk 18 bola lampu dan 4 lampion. Saat malam, gunakan emisi kuning hangat pada salinan materialnya. Emisi menerangi mesh itu sendiri. Bila ingin pantulan di lantai dan karakter, tambahkan pencahayaan dari game. Gambar malam memakai lampu bantu dan efek pijar khusus pengujian.
- Gong mulai tersedia di stage_4. Putar hanya Gong pada sumbu X lokal di titik gantung atas. Bingkai dan tali tetap diam. Piringan berdiameter 1,22 m. Nara berdiri pada GongPoint dan menghadap ke arah −Z.
- Tumpeng di stage_5 memiliki titik asal di pusat alas, setinggi lantai. Tinggi total 2,6 m dan diameter maksimum 2,374 m. Gunakan Firework_1 hingga Firework_6 sebagai asal efek kembang api. Urutannya dari kiri ke kanan.
- Sumber Blender memiliki satu koleksi untuk setiap versi panggung. Buka satu koleksi saja karena kelima versi memakai titik asal yang sama. Blender menambahkan akhiran angka pada nama yang berulang di dalam satu dokumen. Nama di GLB sudah dinormalkan sesuai Ukuran.json.

## Pengujian panggung

Kelima GLB dibaca kembali setelah ekspor. Batas geometri, jumlah segitiga, titik lantai di setiap penanda, UV papan, material, posisi dan kesinambungan geometri antarversi diperiksa langsung dari data GLB. Uji pandangan menggunakan kamera perspektif dari selatan dengan kemiringan 53°, jarak 24 m di game dan FOV 36°. Tampilan dipotong untuk memudahkan perbandingan. Tampak depan tambahan menggunakan kamera sejajar dan gambar tirai terbuka memakai sudut 16°.

Contoh karakter menggunakan model Nara_Mobile dari paket masukan. Lima tamu dan 24 penonton memakai variasi warna untuk menguji jarak. Karakter, tulisan, pencahayaan, latar dan efek uji hanya muncul pada render. Performa perangkat dan integrasi permainan perlu diuji di aplikasi.

## Stan dan Papan Festival

Setiap stan dan papan berdiri sendiri dengan titik asal di tanah, di tengah tapak. Arah depan lokal adalah +Z. Terapkan faktor skala paket 0,85 sekali, sama seperti panggung. File sumber memuat sembilan koleksi. Hanya Panggung 5 aktif saat file pertama kali dibuka. Untuk meninjau aset lain di Blender, sembunyikan koleksi aktif dan tampilkan koleksi yang ingin dilihat.

| Aset | Isi | Dimensi X × Y × Z dalam meter paket | Segitiga |
| --- | --- | --- | ---: |
| stall_1 | Jagung bakar dan sate | 2,574 × 2,374 × 1,683 | 691 |
| stall_2 | Kue lapis, klepon dan kue stroberi | 2,574 × 2,374 × 1,683 | 690 |
| stall_3 | Es buah dan tiga minuman | 2,574 × 2,374 × 1,683 | 681 |
| festival_board | Papan berbingkai emas dan ikatan padi | 3,162 × 2,5585 × 0,70921 | 532 |

1. Gunakan instans atau salinan dari tiga stan. Setiap stan memiliki satu lampion dalam mesh Lamps dengan material Lamp. Pusat visual lampion lokal ada di (0,946, 1,536, 0,036). Node Lamps sendiri tetap di titik asal stan. Gunakan lampCenterXYZ di Ukuran.json bila perlu menempatkan efek cahaya tambahan.
2. Papan mempunyai bidang SignArea berukuran 2,5 × 1,3 m. Kemiringannya 18° ke atas. Terapkan cara pengisian papan panggung pada UV kedua. Pertahankan warna latar jika tulisan belum tersedia. Uji kamera 53° mencakup 5.353 titik pada permukaan papan, termasuk keempat tepi. Tidak ada titik uji yang tertutup oleh model maupun Nara di posisi uji.
3. Atap dan papan tidak perlu menjadi penghalang setinggi karakter. Sesuaikan tumbukan dengan kaki stan dan meja. Jaga area di depan untuk lalu lintas pemain. Jangan menambahkan sembilan sumber cahaya dinamis hanya demi lampion. Emisi pada material dapat dibagi antarsalinan yang menyala bersamaan.
4. Ikon festival dan gong berupa PNG RGBA transparan 256 × 256 piksel. Gunakan tekstur warna sRGB. Keterbacaan diperiksa pada 48 × 48 piksel.

## Susunan gambar uji

Folder Uji memuat 23 render tanpa label presentasi. Dua panorama pasar memperlihatkan susunan contoh di kedua lengan lahan. Tata letak ini dapat disesuaikan dengan level permainan. Angka di bawah relatif terhadap titik asal panggung dalam skala paket, dengan sumbu Y sebagai sumbu rotasi. Untuk memperoleh jarak di game, kalikan posisi dengan 0,85 bila grup induk belum memiliki skala tersebut.

| Aset | X | Z | Rotasi Y |
| --- | ---: | ---: | ---: |
| stage_5 | 0 | 0 | 0° |
| stall_2 | −18,40 | −4,37 | 0° |
| stall_3 | −15,15 | −4,37 | 0° |
| stall_1 | −11,90 | −4,37 | 0° |
| stall_2 | −8,65 | −4,37 | 0° |
| stall_1 | −16,59 | 1,41 | 0° |
| stall_3 | −11,62 | 1,41 | 0° |
| stall_3 | 4,48 | 4,94 | −90° |
| stall_2 | 4,48 | 8,28 | −90° |
| stall_1 | 4,48 | 11,62 | −90° |
| festival_board | −7,58 | 3,77 | 0° |

Panorama menggunakan kamera 53° yang ditarik mundur agar kedua lengan muat dalam satu bingkai. Latar desa memakai contoh hiasan dari proyek Panen Jaya. Jalan, taman, Nara dan penonton hanya ada pada gambar uji. Gunakan fasilitas dan karakter dari permainan saat integrasi. Kombinasi panggung kelima, satu papan dan sembilan stan pada tabel berjumlah 14.283 segitiga di luar karakter dan lingkungan.

## Sumber dan ekspor ulang

Buka Panen_Jaya_24.blend dengan Blender 4.3 atau yang kompatibel. Palet sudah dikemas di dalamnya. Pilih satu akar beserta seluruh turunannya, termasuk Empty. Ekspor glTF biner dengan +Y ke atas, UV dan normal aktif, tanpa animasi. Hapus akhiran angka otomatis seperti .001 pada nama duplikat di hasil ekspor dan samakan nama dengan Ukuran.json. Pertahankan garis bawah dan angka yang memang bagian dari nama, misalnya Stage_1 dan Firework_1. GLB yang disertakan tidak memerlukan dekoder Draco.
