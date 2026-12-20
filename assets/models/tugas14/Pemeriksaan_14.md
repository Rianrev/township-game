# Panen Jaya 14 · Revisi 2 · Pemeriksaan peta desa dan farm

**Lulus.** Seluruh 313 penempatan fisik dan 20 titik satwa diperiksa terhadap zona.json dari Prompt 14. Angka menggunakan meter game. Kode untuk mengulang pemeriksaan tersedia dalam periksa.py dan bisa dijalankan dengan Python 3.9 atau lebih baru tanpa pustaka tambahan.

## Perubahan yang diperiksa

| Bagian | Acuan lama | Revisi 2 |
|---|---|---|
| Lebar aspal | 3,00 m | 4,00 m |
| Trotoar per sisi | 0,50 m | 1,20 m |
| Rentang z yang dikosongkan | −15,20 hingga −11,20 | −17,60 hingga −11,20 |
| Pusat Balai Desa | (−1, −17) | (−1, −19,40) |
| Pusat warung utama | (8,47, −20) | (8,47, −22,40) |
| Posisi z lampu | −15,83 | −17,98 |
| Peternakan T7 | 7,50 × 5,20 m | 9,00 × 8,20 m |
| Pusat burung kedelapan | (14, 12,60) | (14, 13,75) |

Seluruh posisi rumah dan tanaman sesuai susunan pada lampiran terbaru. Lampu berada 0,11 m di belakang tepi trotoar bila diukur dari sisi terdekat kotaknya. Pusat lintasan kedelapan bergeser 1,15 m ke selatan agar bebas dari K10 dan K38. Tidak ada tanaman di dalam K8–K10, K29–K31, K37 atau K38 yang diperbarui. Jarak terdekat antara kotak tanaman dan T7 adalah 0,58 m.

## Kapasitas

| Kelompok | Jumlah | Batas |
|---|---:|---:|
| Rumah termasuk warung | 42 | 45 |
| Properti halaman | 89 | 90 |
| Pohon, semak dan jerami desa | 122 | 150 |
| Tanaman farm sebelum penghapusan | 60 | 80 |
| Pusat burung | 8 | 10 |
| Kupu-kupu | 12 | 12 |

## Hasil pengujian

| Pengujian | Pelanggaran |
|---|---:|
| Struktur JSON | 0 |
| Batas jumlah | 0 |
| Kepadatan per level | 0 |
| Geometri acuan revisi 2 | 0 |
| Tepi utara trotoar | 0 |
| Jarak lampu di luar T2 dan T3 | 0 |
| Bangku menghadap jalan | 0 |
| Jarak ke T7 baru ≥ 0,30 m | 0 |
| Satuan dan presisi | 0 |
| Model, rotasi dan warna | 0 |
| Jalan dan trotoar | 0 |
| Zona T2–T22 | 0 |
| Jalur ramai dan gerbang | 0 |
| Batas desa | 0 |
| Pagar Lv9 dan pita 6,50 m | 0 |
| Arah dan batas rumah | 0 |
| Jarak farm ke T ≥ 0,30 m | 0 |
| Pagar saat muncul ≥ 0,60 m | 0 |
| Jenis tanaman farm | 0 |
| Benda besar di K | 0 |
| Pohon di tepi lahan | 0 |
| Pohon di selatan area aktif | 0 |
| Titik kupu-kupu di K | 0 |
| Tumpang tindih antarobjek | 0 |
| Antarobjek ≥ 0,30 m | 0 |
| Antarrumah ≥ 1,40 m | 0 |
| Ruang pintu ≥ 1,30 m | 0 |
| Pusat terbang | 0 |
| Ketinggian burung | 0 |
| Lintasan burung | 0 |
| **Total** | **0** |

## Jarak terkecil

| Jarak antartepi | Hasil | Minimal |
|---|---:|---:|
| Dua benda fisik | 0,32 m | 0,30 m |
| Dua rumah | 3,34 m | 1,40 m |
| Tanaman ke batas zona T | 0,37 m | 0,30 m |
| Tanaman ke pagar saat muncul | 0,61 m | 0,60 m |

Jarak dihitung secara konservatif dengan celah terbesar pada sumbu x atau z, sehingga jarak lurus di sudut setidaknya sebesar nilai tabel. Pemeriksaan menggunakan keempat sudut kotak lokal setelah rotasi. Di depan setiap pintu disiapkan koridor selebar 1,60 m dari pintu sampai 1,30 m melewati pintu atau tepi bangunan yang paling maju. Dua belas petak T8 diuji satu per satu.

Lampu berjarak 10,35–10,50 m, kecuali satu celah 16,50 m antara x −12,15 dan 4,35. T2 dan T3 menutup tepi utara trotoar di depan gerbang. Jarak 9–12 m adalah sasaran tata letak. Larangan menempatkan benda di halaman balai dan parkir truk diutamakan.

## Jumlah per model

| Model | Desa | Farm | Total |
|---|---:|---:|---:|
| house_1 | 9 | 0 | 9 |
| house_2 | 9 | 0 | 9 |
| house_3 | 3 | 0 | 3 |
| house_4 | 6 | 0 | 6 |
| house_5 | 7 | 0 | 7 |
| house_6 | 8 | 0 | 8 |
| lamp_post | 12 | 0 | 12 |
| bench | 17 | 0 | 17 |
| well | 9 | 0 | 9 |
| cart | 3 | 0 | 3 |
| bicycle | 14 | 0 | 14 |
| planter | 16 | 17 | 33 |
| garden_bed | 18 | 19 | 37 |
| tree_4 | 21 | 1 | 22 |
| tree_5 | 28 | 3 | 31 |
| tree_1 | 18 | 1 | 19 |
| tree_2 | 12 | 1 | 13 |
| tree_3 | 11 | 1 | 12 |
| bush_1 | 6 | 4 | 10 |
| bush_2 | 14 | 13 | 27 |
| hay | 12 | 0 | 12 |
| Benda fisik | 253 | 60 | 313 |

Titik kupu-kupu terbagi rata antara desa dan farm. Delapan pusat lintasan burung adalah titik di udara. Elips boleh melintas di atas tanah yang terpakai. Tinggi semua lintasan melebihi bangunan dan pohon di peta.

## Perluasan farm

| Lv | Tambahan | Kumulatif | Tersisa jika hanya jalan aktif |
|---|---:|---:|---:|
| 1 | 12 | 12 | 12 |
| 2 | 4 | 16 | 16 |
| 3 | 8 | 24 | 15 |
| 4 | 8 | 32 | 23 |
| 5 | 6 | 38 | 29 |
| 6 | 6 | 44 | 35 |
| 7 | 4 | 48 | 39 |
| 8 | 6 | 54 | 45 |
| 9 | 6 | 60 | 51 |

Saat Lv3 terbuka, jalan K5 dan K11 menggantikan sembilan tanaman. Kolom terakhir mengasumsikan sawah tambahan dan petak lain belum dibeli. Di Lv9 terdapat 37 tanaman di luar zona K dan hingga 14 tanaman di sawah cadangan K39. Hapus hanya tanaman yang terkena petak yang benar-benar dibeli. Denah Lv9 memperlihatkan semua 14 posisi sementara dengan garis putus kuning dan bekas sembilan tanaman di jalan dengan garis putus cokelat.

## Daftar tanaman yang bisa hilang

Nomor dihitung dari 1 sesuai urutan array farm. Bila beberapa zona menyentuh satu tanaman, gunakan peristiwa aktif pertama saja.

| No. | Model | Lv | x | z | Zona |
|---:|---|---:|---:|---:|---|
| 1 | planter | 1 | -7,33 | -9,88 | K11 |
| 2 | planter | 1 | -5,46 | -9,88 | K11 |
| 3 | garden_bed | 1 | -6,39 | -8,57 | K11, K17, K18 |
| 4 | bush_2 | 1 | -7,13 | -6,86 | K11, K25 |
| 5 | planter | 1 | -5,55 | -6,71 | K11, K25 |
| 6 | garden_bed | 1 | -6,40 | -5,29 | K11, K25 |
| 7 | bush_1 | 1 | -7,12 | -3,75 | K11, K16 |
| 8 | planter | 1 | -5,52 | -3,84 | K11, K16 |
| 9 | planter | 1 | -9,78 | 3,97 | K39 |
| 10 | garden_bed | 1 | -9,72 | 5,87 | K39 |
| 11 | planter | 1 | -7,86 | 6,77 | K39 |
| 12 | bush_2 | 1 | -6,16 | 6,73 | K39 |
| 13 | bush_2 | 2 | -10,11 | 8,56 | K39 |
| 14 | garden_bed | 2 | -8,15 | 8,73 | K39 |
| 15 | garden_bed | 2 | -5,62 | 8,73 | K39 |
| 16 | planter | 2 | -3,66 | 8,51 | K5 |
| 17 | garden_bed | 3 | -12,51 | 5,03 | K39 |
| 18 | planter | 3 | -12,52 | 6,97 | K39 |
| 19 | bush_2 | 3 | -12,54 | 8,51 | K39 |
| 20 | planter | 3 | -6,86 | 10,82 | K39 |
| 21 | planter | 3 | -5,49 | 10,82 | K39 |
| 23 | garden_bed | 3 | -11,86 | 10,85 | K39 |
| 24 | bush_2 | 3 | -10,05 | 10,92 | K39 |

## Batas pengujian

Pemeriksaan bersifat geometris. Render Blender menampilkan contoh gerbang, jalan dan warung dengan aset Panen Jaya. Lalu lintas, Nara, tulisan papan, pagar dan penutup tanah pada render merupakan ilustrasi komponen game yang terpisah. Pengujian performa HP, navigasi karakter, oklusi kamera saat bergerak dan integrasi proyek Three.js masih perlu dilakukan di aplikasi.
