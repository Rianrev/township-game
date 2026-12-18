# Tugas 09: lingkungan (balai desa, truk, pohon, semak, jerami, pagar, tanah)

Farm di game adalah persegi panjang berpagar. Jalan raya membentang ke arah X di sisi utara (jauh dari kamera), dengan
gerbang berupa celah di pagar. Puluhan pohon berdiri di luar pagar. Lingkungan harus terasa hangat dan hidup, tetapi
**lebih tenang** daripada karakter, barang, dan bangunan, supaya yang penting tetap paling menonjol.

## A. Balai Desa (`hall`)
- Bangunan "kota" di pojok kiri atas farm, pintu menghadap depan (+Z). Titik asal di tanah, di tengah tapak.
- Badan maks 8,2 (X) × 2,6 (Z), berpusat di titik asal. Teras atau tangga rendah (di bawah 0,3) boleh sampai z +1,8.
  Tinggi kira-kira 4,4.
- `SignArea` kira-kira 3,65 × 0,73 di fasad depan, sekitar y 2,35. Game menulis "BALAI DESA" di sana.
- Balai desa Indonesia yang ramah, tidak meniru bangunan nyata tertentu: dinding krem, atap genteng, jendela dengan kotak
  bunga, pintu kayu besar. Maks 3.000 segitiga. Satu material.

## B. Truk (`truck`)
- Truk pikap kecil sebagai hiasan, parkir di tepi jalan, menghadap +X (kabin di +X). Panjang ±3,4, tinggi ±1,75,
  lebar ±1,8. Titik asal di tanah, di tengah tapak.
- Bak terbuka: `StackBase` di tengah lantai bak pada y 1,13. Bagian dalam bak minimal 1,6 (X) × 1,4 (Z), karena game
  menaruh 3 ikat padi melintang di sana.
- Roda sebagai mesh terpisah: `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`, masing-masing dengan titik asal di porosnya
  (supaya nanti bisa berputar).
- Tidak meniru merek truk nyata, tanpa logo. Maks 1.500 segitiga. Satu material.

## C. Pohon, semak, jerami (satu material, titik asal di tanah di tengah batang/dasar)
| Aset | Bentuk | Ukuran kira-kira | Segitiga maks |
| --- | --- | --- | --- |
| `tree_1`, `tree_2`, `tree_3` | pohon rindang kartun: satu bulat, satu lonjong, satu berbunga atau berbuah; hijau sedikit berbeda | tinggi 3,5, tajuk 2,4 | 300 |
| `bush_1`, `bush_2` | semak bulat, satu berbunga | 1,3 × 0,9 tinggi | 150 |
| `hay` | gulungan jerami bulat berbaring, sumbu ke X | diameter 1,06 | 200 |

- Game memutar pohon dan semak secara acak dan menskalakannya 0,9–1,3, jadi bentuknya harus bagus dari semua arah.
- Pohon tampil ±100 sekaligus, jadi harus hemat.

## D. Pagar (titik asal di tanah di tengah)
- `fence_post`: tiang 0,17 × 0,17, tinggi **tepat** 0,99. Maks 60 segitiga.
- `fence_rail`: palang lurus, panjang **tepat** 1,0 di sumbu X, berpusat di titik asal, penampang ±0,11 tinggi × 0,07
  tebal. Penampangnya harus sama di sepanjang X, karena game meregangkannya sepanjang sisi pagar. Maks 12 segitiga.
- Game memasang tiang setiap 1,18 dan dua palang di y 0,38 dan y 0,71.
- Material `Paint` (tekstur serat kayu abu-abu, diwarnai game): cokelat kayu untuk pagar luar dan halaman ayam, putih untuk
  padang sapi. Sebutkan warna cokelat kayu yang kamu sarankan.

## E. Tanah, rumput, dan jalan (warna dan tekstur, bukan model)
Game menggambar tanah sebagai bidang datar berwarna. Yang diminta:
1. **Palet warna (hex)** pengganti warna sekarang: rumput di luar farm (#7CC95A), rumput di dalam farm (#86D063), jalan tanah
   (#E3B877), aspal (#6B6F78), garis jalan (#F4F1E6), trotoar (#CFCFCF), lantai halaman ayam (#E8CF7A), padang sapi
   (#9AD46E). Semuanya harus serasi dengan gaya Pasar Pagi.
2. **Opsional:** tekstur berulang (tileable) PNG 256 × 256 untuk masing-masing permukaan di atas, gaya lukis datar,
   kontras rendah (jangan ramai). Satu ubin tekstur = 2,35 × 2,35 m. Jalan aspal lebarnya 3,5 m, memanjang ke X, dengan
   garis tengah putus-putus.
3. **Opsional:** hiasan kecil untuk ditabur game: `tuft` (rumput), `flowers` (bunga kecil), `stone` (batu), masing-masing
   maks 60 segitiga.

## Uji
Render dari kamera game: sudut farm dengan pagar (satu sisi cokelat, satu sisi putih), dua pohon tiap jenis, semak, jerami,
balai desa, dan truk di jalan, dengan Nara di depan balai desa. Kalau ada tekstur tanah, tampilkan juga.

## Serahkan
`.glb` (node akar dengan nama persis seperti di atas), `.blend` sumber, gambar uji, palet warna (daftar hex), tekstur PNG
kalau dibuat, dan catatan teknis (ukuran, segitiga per aset).
