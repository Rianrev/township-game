# Panen Jaya · 05 / Barang dagangan dan hewan

**Gunakan Panen_Jaya_05.glb untuk game.** File ini berisi sembilan aset dalam satu scene. Ambil tiap aset dari anak langsung scene berdasarkan nama akar. Bila seluruh scene ditambahkan sekaligus, model akan bertumpuk di titik nol. File Blender menampilkan aset berjajar untuk memudahkan penyuntingan.

- Skala sumber 1 unit = 1 m. GLB menghadap +Z dengan +Y ke atas. Di Blender bagian depan mengarah ke −Y. Setiap akar GLB berada di nol, tanpa rotasi dan berskala satu.
- Terapkan skala game 0,85 sekali pada induk. Barang yang sudah mengikuti socket karakter atau wadah mewarisi skalanya.
- Seluruh aset memakai satu material Fixed dengan palet PNG 64 × 64 tertanam, filter nearest. Gunakan map ini sebagai warna difus pada Lambert putih. Semua properti buram. GLB tidak menyertakan kamera, lampu, lantai atau karakter acuan.
- Data/Aset.json berisi hasil pengukuran GLB, nama tulang, indeks klip dan pengaturan grid. Data/PanenJaya05.mjs berisi fungsi bantu untuk Three.js.

## Ukuran dan biaya gambar

Dimensi dalam meter pada pose istirahat. Nilai X adalah lebar, Y tinggi, dan Z kedalaman atau panjang.

| Akar GLB | X | Y | Z | Segitiga | Batas |
|---|---:|---:|---:|---:|---:|
| rice | 0,720 | 0,310 | 0,328 | 136 | 150 |
| egg | 0,3234 | 0,350 | 0,322 | 116 | 120 |
| milk | 0,296 | 0,420 | 0,296 | 140 | 150 |
| egg_crate | 2,140 | 0,365 | 0,870 | 292 | 300 |
| milk_crate | 1,790 | 0,345 | 0,850 | 292 | 300 |
| chicken | 0,6084 | 0,9184 | 0,8827 | 1.186 | 1.200 |
| chicken_brown | 0,6084 | 0,9184 | 0,8827 | 1.186 | 1.200 |
| cow | 0,8816 | 1,6162 | 2,1355 | 2.436 | 2.500 |
| cow_brown | 0,8816 | 1,6162 | 2,1355 | 2.436 | 2.500 |

## Tumpukan dan wadah

Pusat alas setiap produk berada di Y = 0. Untuk lapis k mulai dari nol, gunakan posisi Y lokal = k × tinggi barang. Sepuluh lapis padi, telur, dan susu berturut-turut setinggi 3,10 m, 3,50 m dan 4,20 m, dihitung dari alas produk pertama. Untuk campuran, jumlahkan tinggi semua barang di bawahnya.

| Wadah | StackBase di Y | Grid X × Z | Jarak X × Z | Isi per lapis | Bibir tertinggi |
|---|---:|---:|---:|---:|---:|
| egg_crate | 0,28 | 5 × 2 | 0,39 × 0,35 | 10 | 0,365 |
| milk_crate | 0,26 | 4 × 2 | 0,38 × 0,33 | 8 | 0,345 |

Kedua bibir berada 0,085 m di atas alas dalam dan di bawah ban berjalan 0,37 m. Setiap wadah mempunyai anak langsung bernama StackBase dalam GLB. Cari marker relatif terhadap wadah. Loader dapat menambah akhiran nama untuk menghindari duplikat. Fungsi crateBase menangani akhiran itu. Bila grup produk sudah menjadi anak StackBase, mulai lapis pertama pada Y lokal 0. Pusatkan grid di X dan Z. Gunakan slot untuk menghitung posisi masing-masing barang.

- **Punggung.** Gunakan StackSocket dari paket 02/03. Beri posisi lokal nol untuk alas produk pertama. Padi melintang ke X. Sepuluh tingkat pada gambar 06 dan 07 adalah uji penumpukan. Pertahankan batas kapasitas yang berlaku di game.
- **Keranjang.** Gunakan BasketTop dari paket 02. Untuk satu barang, beri posisi awal lokal (0 / 0 / +0,06) dalam urutan X/Y/Z. Dengan posisi tepat di tengah, sebagian pose membuat produk menyentuh tubuh pembeli. Pergeseran 6 cm ke depan menghilangkan perpotongan dalam sampel. Padi selebar 0,72 m tetap menjorok keluar di kedua sisi keranjang. Pertahankan ukuran produk untuk menjaga konsistensi tumpukan.
- **Kasir.** Animasi Scan paket 03 memakai contoh paket lebih kecil. Sesuaikan tinggi atau skala visual barang saat melewati pemindai dan pulihkan saat dipindah. Kontak tangan dengan ketiga produk di meja akhir belum diuji.

## Hewan dan animasi

Setiap hewan memuat satu mesh berkulit dan rig sendiri. Klip berulang di tempat. Game mengatur perpindahan dan arah. Indeks klip dimulai dari nol. Kedua warna untuk spesies yang sama memakai durasi dan gerak identik.

| Akar | Idle | Walk | Interaksi |
|---|---|---|---|
| chicken | 0 · 2 dtk | 1 · 0,45 dtk | 2 · Peck 1,5 dtk |
| cow | 3 · 3 dtk | 4 · 1,2 dtk | 5 · Graze 3 dtk |
| chicken_brown | 6 · 2 dtk | 7 · 0,45 dtk | 8 · Peck 1,5 dtk |
| cow_brown | 9 · 3 dtk | 10 · 1,2 dtk | 11 · Graze 3 dtk |

Nama Idle dan Walk muncul berulang di GLB. Gunakan indeks per akar dari manifest atau nilai extras.assetRoot pada data animasi mentah. Fungsi animalClips memasangkan klip dengan rig dan memeriksa nama tulang. Klon seluruh hewan menggunakan SkeletonUtils.clone, lalu buat satu AnimationMixer per instance. Beri fase awal berbeda agar kawanan tampak alami.

| Spesies | Laju sumber 1× | Laju game 1× | Jarak satu siklus di sumber |
|---|---:|---:|---:|
| Ayam | 1,06 m/dtk | 0,901 m/dtk | 0,477 m |
| Sapi | 0,59 m/dtk | 0,5015 m/dtk | 0,708 m |

Untuk kecepatan variabel, atur timeScale Walk = kecepatan horizontal aktual game dibagi laju game 1×. Hentikan gerak saat Idle, Peck atau Graze. Ayam mematuk dua kali tiap siklus. Sapi menggerakkan telinga dan ekor saat diam lalu merunduk dan mengunyah pada Graze.

## Blender dan hasil uji

Buka Panen_Jaya_05.blend di Blender 4.3.2 dan tekan Space. Pada 24 fps, frame 1–144 menampilkan Idle, 145–360 Walk, 361–432 Peck dan Graze. Pilih strip di Nonlinear Animation dan tekan Tab untuk menyunting aksi. Walk ayam berlangsung 10,8 frame, sapi 28,8 frame. Jaga waktu pecahan ini bila mengekspor ulang. Di Blender, aksi memakai awalan nama hewan dan marker kedua bernama StackBase_milk. Reset posisi dan rotasi akar saat ekspor, pulihkan kedua nama StackBase di GLB dan perbarui indeks manifest jika urutannya berubah.

- File Blender dibuka ulang dan palet tertanam diperiksa. Godot 4.8 memuat sembilan mesh, empat rig dan 12 klip. Pose awal dan akhir tiap klip GLB cocok.
- Uji numerik pada 241 titik per klip GLB menemukan deviasi tumpuan kaki saat berjalan lurus maksimal sekitar 0,58 mm untuk ayam dan 0,47 mm untuk sapi. Uji tinggi kepala mendeteksi dua patukan dalam tiap siklus Peck.
- Pemeriksaan badan di Blender meliputi satu produk di punggung Nara dan satu produk per keranjang pembeli. Pada empat pembeli, posisi +0,06 m diuji untuk ketiga barang pada frame 187–372, mencakup BasketIdle, BasketWalk dan BasketRun. Uji ini belum mencakup kombinasi tumpukan tinggi di keranjang.
- Preview memuat tampak depan, samping, kamera game 53° dari jarak 24 m dan FOV vertikal 36°, contoh wadah penuh, serta uji tumpukan sepuluh tingkat. Enam MP4 di Clips menampilkan dua warna bersamaan untuk setiap jenis gerak.
- Fungsi pembantu telah diuji dengan struktur node dan kanal dari GLB serta hitungan slot. Proyek Three.js, performa ratusan instance di HP, pergantian animasi saat berbelok dan kontak dengan ban berjalan sebenarnya belum diuji.
