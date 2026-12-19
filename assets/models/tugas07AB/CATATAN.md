# Panen Jaya · meja pasar 07A dan 07B

Untuk integrasi, berikan Prompt_Claude_Code.md bersama folder GLB dan Ukuran.json. File Blender dapat disimpan sebagai sumber terpisah. Gambar pratinjau hanya ditampilkan di chat.

## Spesifikasi model

Satuan meter, sumbu Y ke atas, +Z ke pemain. Titik asal berada di tanah di tengah badan meja. Ukuran mencakup hiasan. Angka di bawah dibulatkan. Gunakan Ukuran.json untuk koordinat dan rotasi yang lebih presisi.

| Root | Bentuk | Lebar × tinggi × kedalaman | Segitiga / batas | Pusat SignArea (X, Y, Z) | Lebar × tinggi papan |
|---|---|---|---|---|---|
| stall_1 | Meja Kayu | 3.575 × 2.706 × 2.002 | 1158 / 1500 | 0.000, 0.536, 0.777 | 1.700 × 0.450 |
| stall_2 | Meja Bercat | 2.802 × 3.096 × 1.855 | 1134 / 1500 | 0.000, 0.539, 0.774 | 1.790 × 0.474 |
| stall_3 | Lapak Bertenda | 3.520 × 3.740 × 1.696 | 2486 / 3000 | 0.000, 3.424, -0.440 | 1.900 × 0.503 |
| stall_4 | Toko Kecil | 3.751 × 3.919 × 2.061 | 2766 / 3000 | 0.000, 3.589, -0.342 | 2.010 × 0.532 |
| stall_5 | Kios Besar | 3.792 × 4.115 × 1.951 | 2838 / 4500 | 0.000, 3.769, -0.257 | 2.140 × 0.566 |
| stall_6 | Kios Beratap | 3.797 × 4.393 × 2.079 | 3302 / 4500 | 0.000, 4.029, -0.058 | 2.280 × 0.603 |
| stall_7 | Los Pasar | 4.668 × 4.884 × 2.094 | 3082 / 4500 | 0.000, 4.149, 0.018 | 2.400 × 0.635 |
| stall_8 | Los Pasar Besar | 4.871 × 5.129 × 2.643 | 4026 / 4500 | 0.000, 4.049, -0.040 | 2.500 × 0.661 |

## Penempatan

- Setiap GLB berisi satu root dengan badan meja, Empty StackBase di (0, 1.06, 0) dan mesh SignArea yang menghadap +Z dan condong 18° ke belakang. Nama, ikon, bintang serta barang dagangan ditambahkan game. ScanPoint hanya diperlukan untuk kasir di tahap 07C.
- Ruang bebas di atas meja berukuran 2,20 × 1,05 m (level 1–4) atau 2,85 × 1,05 m (level 5–8) sampai Y 2,80 m. Puncak tumpukan uji 1,70 m berada di Y 2,76 m.
- Jarak antarpusat meja 5,40 m. Jangan gunakan lebar seluruh dekorasi untuk menentukan collider. Payung level 1 berada di satu sisi. Peti dan pot rendah level 7–8 melebar di belakang.
- Lebar level 6 dibatasi 3,797 m untuk memenuhi batas 3,80 m, sementara perkiraan awal 4,35 m. Bagian tengah kanopi terbuka agar stok terlihat dari atas. Papan level 1–2 berada di bawah meja dan dapat tertutup karakter yang berdiri tepat di depannya.
- Dua material sesuai tugas 07. Fixed mempertahankan warna kayu dan aksesori. StallPaint menggunakan palet abu-abu yang dikalikan dengan warna produk. Palet PNG 64 × 64 sudah tertanam di GLB dan menggunakan filter nearest.

## Menyunting di Blender 4.3.2

Koleksi 00 menampilkan contoh warna lewat mode Rendered atau F12. Sembunyikan 00 dan aktifkan 01 di Outliner untuk menyunting aset asli. Semua level asli berada di titik nol, jadi tampilkan satu saja setiap kali. Ekspor hanya root beserta turunannya, tanpa studio. Blender memberi akhiran angka pada nama berulang. Jika mengekspor ulang, pulihkan nama StackBase dan SignArea tanpa akhiran di setiap GLB, kemudian cek filter tekstur dan perbarui manifest.

## Pemeriksaan

Semua GLB dibaca kembali di Blender dan Godot. Uji geometri memeriksa tapak, batas segitiga dan ruang tumpukan. Simulasi kamera 53° memeriksa pandangan ke bagian atas dan depan tumpukan serta papan pada tiga posisi meja. Pemeriksaan sinar terhadap badan tiap meja tidak menyertakan penghalang dari karakter atau lapak tetangga. Gambar uji memperlihatkan tiga lapak, Nara dan balok uji. Integrasi Three.js, antrean, interaksi, label dinamis dan performa HP belum diuji di proyek game.
