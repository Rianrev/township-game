# Panen Jaya • 08A — Kandang ayam

Pilih satu akar `coop_1` sampai `coop_5` dari Panen_Jaya_08A.glb sesuai level. Kelima model berada pada titik asal yang sama. Untuk contoh integrasi, lihat Prompt_Claude_Code.md.

## Ukuran hasil ekspor

Satuan meter sebelum pengali game. L × T × D mencakup atap, kotak sarang, silo dan ornamen. Kolom Z menunjukkan titik paling belakang dan paling depan. Angka dibulatkan ke 0,001 m. Ukuran.json menyimpan data dengan ketelitian lebih tinggi.

| Akar | Desain | L × T × D | Z min | Z maks | Segitiga / batas |
|---|---|---|---|---|---|
| coop_1 | Kandang Kecil, panggung kayu dan ram samping | 2,507 × 1,807 × 1,604 | −1,496 | +0,108 | 934 / 1.200 |
| coop_2 | Kandang Besar, batu dan jendela berdaun merah | 3,205 × 2,096 × 2,144 | −2,005 | +0,139 | 1.182 / 1.200 |
| coop_3 | Lumbung Ayam, loteng jerami dan penunjuk angin | 3,561 × 3,796 × 2,567 | −2,437 | +0,130 | 1.512 / 1.800 |
| coop_4 | Peternakan Ayam, silo kanan dan dua sarang | 4,850 × 4,075 × 2,997 | −2,867 | +0,130 | 2.452 / 2.500 |
| coop_5 | Peternakan Ayam Modern, dua silo, kipas dan panel surya | 6,684 × 4,152 × 3,541 | −3,412 | +0,129 | 2.376 / 2.500 |

## Posisi dan bahan

- GLB memakai +Y ke atas dan +Z ke depan. Titik asal di tanah, tepat di tengah depan pintu. Posisi dan rotasi akar nol, skala 1. Jangan memusatkan ulang berdasarkan kotak batas karena silo dan ram bisa membuat tapak asimetris.
- Setiap akar memiliki satu mesh dan satu Empty bernama `ProductExit`. Posisi lokal XYZ di GLB adalah `[0, 0.38, -0.05]`. Di Blender nilainya `[0, 0.05, 0.38]` dengan +Z ke atas.
- Satu material bersama `Fixed` memakai palet PNG 64 × 64 tertanam, filter nearest, tanpa transparansi. UV tiap bidang menunjuk ke tengah petak warna. Material dapat dirender dengan Lambert. Aset statis tanpa tulang atau klip animasi.
- Lantai, pagar, ban, Nara, ayam hidup dan telur di atas ban berada di luar aset bangunan. Telur kecil di kotak sarang merupakan bagian dekorasi.

## Penyuntingan Blender

Buka Panen_Jaya_08A.blend di Blender 4.3.2 atau versi kompatibel. Koleksi 00 berisi instans untuk melihat ukuran berdampingan. Untuk menyunting, matikan 00, aktifkan 01 dan sisakan satu level. Di Edit Mode gunakan grup vertex untuk memilih bagian. Untuk mengekspor ulang, aktifkan semua level di 01, pilih semua objek di dalamnya termasuk Empty, lalu ekspor GLB Selected Objects dengan +Y ke atas tanpa koleksi 00 dan 02.

Blender memberi nama unik pada penanda kedua sampai kelima. Saat mengekspor ulang, normalkan nama ProductExit_2 sampai ProductExit_5 menjadi ProductExit di JSON glTF sebelum pengemasan biner dan gunakan nearest untuk kedua filter. GLB yang disertakan sudah menggunakan nama persis.

## Pemeriksaan

- Sumber dibuka ulang di Blender. GLB dibaca ulang di Blender 4.3.2 dan Godot 4.8. Diverifikasi ada lima akar, masing-masing satu mesh serta satu penanda dengan koordinat yang benar. Tekstur terbaca 64 × 64.
- Uji ruang bebas memakai batas tiap segitiga di sepanjang jalur dari z −0,05 sampai +1,80. Pada ukuran terkecil 82%, lebar bersih minimum 0,700 m, tinggi minimum 0,795 m. Ban uji selebar 0,60 m dan permukaannya di y 0,37. Telur tugas 05 setinggi 0,35 m dengan alas di y 0,38 mencapai y 0,73. Semua ukuran ini sebelum faktor 0,85.
- Pratinjau di chat menampilkan lima level dari depan, samping dan kamera perspektif 53° pada jarak 24 m dengan FOV vertikal 36° yang dipotong untuk tampilan berjajar. Nara digeser ke depan ujung ban khusus tampak samping.
- Belum diuji di proyek Three.js pada HP. Periksa peralihan level dan posisi telur selama perubahan skala di game.
