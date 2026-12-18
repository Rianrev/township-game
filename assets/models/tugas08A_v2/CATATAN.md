# Panen Jaya • 08A v2 — Kandang ayam (denah kolom produk)

Versi pengganti 08A lama berdasarkan Prompt_ChatGPT_05-10(1).zip. Lima model kandang mempertahankan palet, fasad dan urutan peningkatan sebelumnya. Arah keluaran, asal aset, atap belakang dan letak silo telah disesuaikan.

## Koordinat GLB

- Pilih tepat satu akar `coop_1` hingga `coop_5`. Akar tanpa transformasi, +Y ke atas, +Z ke depan. Semua akar berada di (0,0,0).
- Titik asal kini di tanah, tengah belakang bangunan. Dinding belakang sekitar z +0,09. Badan memanjang ke +Z. Pintu hasil menghadap −Z. Pintu dekoratif untuk ayam tetap di fasad +Z.
- Setiap akar mempunyai satu anak Empty bernama `ProductExit` dengan posisi lokal **(0, 0,38, +0,05)**. Di Blender, (0, −0,05, 0,38).
- Ban berjalan dari titik asal ke −Z. Putar model ban standar (memanjang +Z) 180° pada sumbu Y. Wadah telur juga diputar 180° agar sisi masuk ban menghadap +Z. Untuk mengambil telur, tempatkan petak di samping wadah.
- Aset tidak memuat lantai, pagar, ban berjalan, wadah lepas, Nara maupun ayam hidup. Semua itu diatur game. Hanya sarang dekoratif yang memuat telur kecil.

## Batas hasil ekspor

Ukuran meter dalam skala paket. Tinggi bagian belakang maksimum dihitung untuk seluruh segitiga di z ≤ +1,29, yaitu 1,2 m dari dinding belakang. Lebar dan tinggi bersih pintu dihitung pada skala bangunan 0,82. Data lengkap ada di Ukuran.json. Perbandingan dengan batas Claude memakai data sebelum pembulatan.

| Akar | L × T × D (m) | Z min | Z maks | Tinggi belakang | Segitiga / batas |
|---|---|---:|---:|---:|---:|
| coop_1 | 2,506 × 1,806 × 1,603 | -0,065 | +1,538 | 1,806 | 1018 / 1200 |
| coop_2 | 3,205 × 2,096 × 2,140 | -0,050 | +2,091 | 1,984 | 1186 / 1200 |
| coop_3 | 3,563 × 3,748 × 2,660 | -0,061 | +2,599 | 1,881 | 1586 / 1800 |
| coop_4 | 4,898 × 4,075 × 3,091 | -0,061 | +3,030 | 1,881 | 2318 / 2500 |
| coop_5 | 6,688 × 4,075 × 3,644 | -0,066 | +3,579 | 1,823 | 2462 / 2500 |

Semua batas ukuran, tinggi belakang (2 m), segitiga, dan tonjolan belakang (maks −0,15) terpenuhi. Tinggi belakang terbesar 1,9845 m pada level 2.

Satu material `Fixed` bersama dengan palet warna PNG 64 × 64 tertanam, filter nearest, tanpa transparansi, kompatibel dengan Lambert. Tidak ada animasi atau rig.

## Pemeriksaan

- Blender 4.3.2 membuka kembali sumber dan mengimpor GLB. Godot 4.8 juga berhasil membaca lima akar dan penanda, serta tekstur 64 × 64.
- Segitiga tanpa luas tidak ditemukan. Titik asal, arah, ukuran, dan tinggi belakang pada seluruh segitiga diperiksa dari buffer GLB.
- Pada faktor populasi 0,82, lebar bebas terkecil 0,700 m dan tinggi bebas terkecil 0,795 m (di jalur dari z −1,8 sampai +0,05). Ban 0,60 m dan telur lama setinggi 0,35 m dengan alas y 0,38 muat dalam jalur itu.
- Uji kamera 53° dari +Z, jarak 24 m, FOV vertikal 36°, menampilkan wadah, telur dan Nara di belakang kelima kandang. Sebagian pendek ban terdekat dengan pintu dapat terhalang atap dari kamera depan. Pintu dan seluruh ban dapat diperiksa dari belakang dan samping.
- Belum dicoba di proyek Three.js atau perangkat HP. Periksa proyeksi kamera yang sebenarnya, posisi zona ambil, tangga dan pagar setelah pemasangan.

## Sumber Blender

Koleksi 00 memuat instans yang berjajar sebagai tampilan awal. Untuk menyunting, sembunyikan 00 dan aktifkan 01. Kelima aset sumber berawal pada titik (0,0,0). Aktifkan hanya level yang ingin disunting. Grup vertex menandai komponennya. Ekspor ulang hanya koleksi 01 dengan format GLB, +Y up, tanpa kamera atau lampu. Blender perlu nama objek unik sehingga penanda keduanya dan seterusnya memperoleh akhiran. Untuk GLB yang dibuat ulang, normalkan semua nama penanda menjadi ProductExit di data glTF. File GLB dalam paket sudah dinormalkan.
