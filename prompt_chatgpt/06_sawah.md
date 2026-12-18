# Tugas 06: petak sawah dan tanaman padi

Sawah di game adalah grid petak dengan jarak 1,18 m (pusat ke pusat), mulai dari 4 × 3 petak dan bisa tumbuh sampai
10 × 16 = 160 petak sekaligus. Setiap petak = `soil` + `rice_plant`. Padi tumbuh ±7 detik. Saat matang, pemain atau pegawai
memanennya (ikat padi melompat ke punggung) dan tanaman kembali menjadi tunas. Karena 160 petak bisa tampil bersamaan,
kedua aset ini harus sangat hemat.

## `soil` (satu material, titik asal di tengah alas)
- Tapak **tepat** 1,08 × 1,08 (antarpetak ada celah 0,1 supaya terlihat sebagai petak). Permukaan atas **tepat** di y 0,14.
- Tanah sawah basah cokelat tua dengan 3 alur melintang ke X, tepi membulat. Maks 120 segitiga.
- Harus tetap enak dilihat saat berderet rapat 10 × 16, dan menonjol di atas rumput (#86D063) dan jalan tanah (#E3B877).

## `rice_plant` (satu material, titik asal di dasar rumpun)
Game menaruhnya di atas `soil` (y 0,14) dan memutar setiap rumpun secara acak di sumbu Y, jadi bentuknya harus bagus dari
semua arah (rumpun bulat, bukan baris). Satu node akar `rice_plant` dengan **tiga mesh anak** bernama persis seperti di bawah.
Game menampilkan satu per satu:

| Mesh | Kapan tampil | Bentuk | Tinggi kira-kira |
| --- | --- | --- | --- |
| `Sprout` | setelah panen dan 30 % awal masa tumbuh | beberapa tunas hijau muda | 0,2 |
| `Young` | 30–100 % masa tumbuh; game menskalakan sumbu Y-nya dari 0,5 ke 1 | rumpun hijau segar tanpa bulir | 0,7 |
| `Ripe` | matang, siap panen; game menggoyangnya sedikit (±2° di sumbu Z) | rumpun kuning emas dengan bulir padi merunduk berat | 0,8 |

- Tapak setiap tahap maks 0,95 × 0,95 supaya tidak menembus petak tetangga. Maks 350 segitiga per tahap (yang tampil
  hanya satu).
- `Young` tidak boleh punya detail yang rusak saat dipipihkan setengah tinggi.
- `Ripe` harus sangat kontras dengan `Young` dari kamera game: pemain harus langsung tahu petak mana yang siap panen.
- Bulir dan tangkai ada di dalam mesh tahap masing-masing (tanpa mesh tambahan).

## Uji
Render grid 10 × 4 dengan campuran ketiga tahap dari kamera game, dengan Nara berdiri di tepi sawah, dan satu tampak dekat
satu petak per tahap.

## Serahkan
Satu `.glb` berisi `soil` dan `rice_plant`, `.blend` sumber, gambar uji di atas, dan catatan teknis (ukuran, segitiga per
mesh).
