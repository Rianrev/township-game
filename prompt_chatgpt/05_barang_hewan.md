# Tugas 05: barang dagangan, wadahnya, dan hewan

Di game, pemain memanen padi, mengambil telur dan susu, menumpuknya di punggung, lalu menatanya di meja pasar. Barang
dibuat ratusan kali sekaligus (tumpukan di punggung bisa lebih dari 100 barang, satu meja sampai 250), jadi harus sangat
hemat. Game menumpuk barang berdasarkan **tinggi** masing-masing: setiap barang diletakkan tepat di atas barang di
bawahnya. Karena itu tingginya harus tepat dan alasnya datar, supaya tumpukan tidak terlihat melayang atau saling menembus.

## A. Barang (satu material, titik asal di tengah alas, alas datar di y 0)
| Aset | Bentuk | Tinggi (tepat) | Tapak maks (X × Z) | Segitiga maks |
| --- | --- | --- | --- | --- |
| `rice` | seikat padi menguning diikat tali, berbaring memanjang ke X | 0,31 | 0,72 × 0,33 | 150 |
| `egg` | sebutir telur besar bergaya kartun, berdiri | 0,35 | 0,36 × 0,33 | 120 |
| `milk` | botol susu putih dengan tutup biru dan label polos (tanpa tulisan) | 0,42 | 0,32 × 0,32 | 150 |

- Ukurannya sengaja dilebih-lebihkan supaya terbaca dari kamera game. Puncak boleh membulat, alas harus datar.
- Ketiganya harus langsung terbedakan dari atas: padi kuning emas, telur krem, susu putih + biru.
- Boleh menawarkan satu alternatif untuk telur (misalnya wadah kecil berisi 3–4 telur) dengan ukuran dan tinggi yang sama.

## B. Wadah di ujung ban berjalan (satu material, titik asal di tengah alas)
Hasil kandang keluar lewat pintu, berjalan di ban berjalan, lalu ditata di wadah ini. Pemain dan pegawai mengambilnya dari
depan (+Z). Ban berjalan datang dari belakang (-Z) tepat di tengah dengan permukaan di y 0,37, jadi bagian tengah tepi
belakang wadah tidak boleh lebih tinggi dari 0,37. Game memutar wadah sesuai letak kandang (wadah telur ada di belakang
kandang ayam, wadah susu di sisi kiri kandang sapi), jadi wadah harus rapi dilihat dari semua sisi.

| Aset | Bentuk | Tapak (tepat, X × Z) | `StackBase` | Tataan barang per lapis | Segitiga maks |
| --- | --- | --- | --- | --- | --- |
| `egg_crate` | nampan atau peti telur kayu terbuka | 2,14 × 0,87 | tengah, y 0,28 | 5 telur ke X (jarak 0,39) × 2 ke Z (jarak 0,35) | 300 |
| `milk_crate` | rak atau peti botol susu biru, memanjang ke X | 1,79 × 0,85 | tengah, y 0,26 | 4 botol ke X (jarak 0,38) × 2 ke Z (jarak 0,33) | 300 |

- `StackBase` = permukaan alas dalam tempat lapis pertama berdiri. Barang bisa sampai 6 lapis (±2,1 m tinggi), jadi tepi
  wadah rendah (maks 0,1 di atas `StackBase`) supaya isinya tetap terlihat.

## C. Hewan (satu material, titik asal di tanah di tengah antara kaki, menghadap +Z)
Hewan berkeliaran di halaman kandang; game yang memindahkan dan memutarnya, jadi semua klip **di tempat** (in place),
24 fps, berulang mulus.

| Aset | Bentuk | Ukuran kira-kira (T × P × L) | Klip | Segitiga maks |
| --- | --- | --- | --- | --- |
| `chicken` | ayam betina gemuk putih, jengger merah, paruh dan kaki jingga | 0,92 × 0,86 × 0,60 | Idle (2 dtk, menoleh), Walk (0,45 dtk per siklus), Peck (1,5 dtk, mematuk tanah 2×) | 1.200 |
| `cow` | sapi perah putih belang hitam, moncong merah muda, tanduk kecil | 1,60 × 2,15 × 0,86 | Idle (3 dtk, ekor dan telinga bergerak), Walk (1,2 dtk per siklus), Graze (3 dtk, menunduk makan rumput) | 2.500 |

- T = tinggi termasuk jengger/tanduk, P = panjang (Z), L = lebar (X).
- Kecepatan jalan di game dalam skala paket: ayam 1,06 m/dtk, sapi 0,59 m/dtk. Langkah Walk harus cocok dengan kecepatan
  itu (kaki tidak tergelincir).
- Rig sederhana secukupnya (misalnya Root, Body, Head, sayap/kaki untuk ayam; Root, Body, Neck, Head, Tail, empat kaki untuk
  sapi). Tulang boleh diberi nama bebas.
- Hewan harus menonjol di atas lantai kandang ayam (jerami #E8CF7A) dan padang sapi (rumput #9AD46E). Paling banyak 6 ayam
  dan 3 sapi tampil bersamaan.
- Opsional: `chicken_brown` dan `cow_brown` (warna lain, rig dan klip sama) supaya kawanan tidak kembar semua.

## Serahkan
Satu `.glb` berisi semua aset di atas (node akar dengan nama persis seperti di tabel), `.blend` sumber, gambar barang
ditumpuk 10 tingkat di punggung Nara dan di dalam wadahnya, gambar hewan di samping Nara (depan dan kamera game), GIF atau
video pendek tiap klip hewan, dan catatan teknis (ukuran, segitiga per aset, klip dan durasinya).
