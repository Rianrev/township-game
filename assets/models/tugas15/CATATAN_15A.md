# Panen Jaya 15A • Penggilingan padi

Paket tahap 1 untuk Three.js. Gunakan satu GLB sesuai tingkat. Semua ukuran dalam meter sebelum skala global game. Urutan angka X, Y, Z memakai titik desimal. +Y ke atas, +Z menghadap pemain, +X ke kanan. Di Blender, atas +Z dan depan −Y.

## Ukuran dan biaya gambar

| Akar | Bangunan | Lebar × tinggi × kedalaman | X minimum | Badan | Spin | Segitiga / batas |
|---|---|---|---:|---:|---:|---:|
| mill_1 | Gubuk Giling | 2.5055 × 1.974 × 1.960802 | -0.1375 | 988 | 204 | 1192 / 1200 |
| mill_2 | Rumah Giling | 3.088878 × 2.4535 × 2.401505 | -0.1375 | 894 | 300 | 1194 / 1200 |
| mill_3 | Kincir Air | 3.8955 × 2.9825 × 2.830653 | -0.1375 | 1197 | 524 | 1721 / 1800 |
| mill_4 | Kincir Angin | 4.492147 × 4.44 × 2.950533 | -0.1375 | 1724 | 444 | 2168 / 2500 |
| mill_5 | Pabrik Beras | 5.5755 × 4.2095 × 3.377889 | -0.1375 | 2334 | 156 | 2492 / 2500 |

Ukuran tabel diukur pada pose awal. Untuk penempatan dan batas tabrakan, pakai sweptMinXYZ dan sweptMaxXYZ dalam Ukuran.json agar ujung baling-baling tetap leluasa saat berputar. Setiap GLB memakai satu material Fixed, UV dan palet PNG 64 × 64 tertanam dengan filter nearest. Gunakan warna difus dengan Lambert dan pertahankan tekstur. Tanpa klip, tulang, kamera, lampu, atau tanah halaman.

## Penanda lokal

Setiap akar terletak di permukaan tanah tepat di tengah sisi kiri. ProductExit selalu (0.05, 0.38, 0). Badan memanjang ke +X dan ban mengarah ke −X. InputPoint berada di mulut corong. Semua sumbu berikut adalah sumbu lokal GLB.

| Akar | InputPoint | Pusat Spin | Sumbu | Bagian bergerak | Bukaan pada 100% | Bukaan pada 82% |
|---|---|---|---|---|---|---|
| mill_1 | 1.787 / 0.999 / 0.7815 | 0.76 / 0.735 / 0.859 | Z | Roda mesin | 0.884 × 1.014 | 0.7249 × 0.8315 |
| mill_2 | 2.104 / 1.088 / 0.9485 | 0.858 / 0.898 / 0.882 | Z | Roda gigi | 0.976 × 1.082 | 0.8003 × 0.8872 |
| mill_3 | 1.965 / 1.223 / 1.0895 | 3.194 / 1.346 / 0.0 | X | Kincir air | 1.072 × 1.168 | 0.879 × 0.9578 |
| mill_4 | 2.989 / 1.325 / 1.2065 | 2.932 / 2.913 / 1.139 | Z | Baling-baling | 1.086 × 1.233 | 0.8905 × 1.0111 |
| mill_5 | 4.179 / 1.513 / 1.2435 | 1.353 / 2.519 / 1.16 | Z | Kipas | 1.241 × 1.296 | 1.0176 × 1.0627 |

Pada mill_5, SignArea menandai pusat papan kosong di (1.344, 1.795, 1.221), normal +Z. Bidang 1.85 × 0.418 m. Sisakan margin tulisan dan beri sedikit jarak ke depan untuk menghindari kedipan.

## Penggunaan

1. Setelah memuat GLB, ambil akar yang sesuai dengan nama aset, misalnya gltf.scene.getObjectByName('mill_3'). Cari node anak hanya di bawah akar ini. Setelah naik tingkat, cari ulang node pada model pengganti.
2. Terapkan skala global 0.85 sekali pada kelompok game. Faktor peningkatan 0.82–1 hanya untuk akar penggilingan. Ban dan palet berada di bawah induk bersama yang mengikuti rotasi lokasi. Pakai getWorldPosition untuk penanda setelah transformasi. Posisi petak mengikuti X corong dan bergeser ke depan dari sisi terdepan bangunan.
3. Saat skala 0.82, tinggi lokal ProductExit setelah skala menjadi 0.3116. Ambil arah dan posisi mendatar dari pintu, lalu sesuaikan tinggi dasar barang terhadap ban 08C yang tetap. Permukaan nominal 0.37, puncak rusuk sekitar 0.384. Awali alas barang sekitar 0.386 di ruang lokal ban dan uji kembali dengan karung final.
4. Contoh opsional di penggilingan.mjs menggunakan radian per detik. Umpankan nol saat mesin berhenti. Dengan node baru setiap tingkat, sudut mulai dari pose ekspor.

```js
import { siapkanMill } from './penggilingan.mjs'
const root = gltf.scene.getObjectByName('mill_3')
const mesin = siapkanMill(root, ukuran.assets[root.name])
// Di dalam pembaruan tiap frame, dt dalam detik
mesin.putar(dt, sedangMenggiling ? 1.2 : 0)
```

## Sumber dan pengujian

Buka Panen_Jaya_15A.blend di Blender 4.3.2 atau yang kompatibel. Koleksi 00 memajang kelima tingkat. Saat menyunting, sembunyikan 00 dan aktifkan satu subkoleksi mill di 01 agar akar tidak bertumpuk. Koleksi 02 untuk studio. Palet tersimpan di dalam berkas. Sumbu X GLB tetap X di Blender, sumbu Z GLB setara −Y di Blender.

- Lima GLB diimpor ulang di Blender dan Godot. Struktur, ukuran, batas saat berputar, material, segitiga serta posisi penanda diperiksa per berkas. Pengujian geometri putar dilakukan setiap 2° dengan mengecualikan sambungan poros. Bukaan diukur konservatif dari geometri di jalur ban.
- Pratinjau terpisah menampilkan Nara, ban 08C sepanjang 1.8 m dan lebar 0.6 m, contoh palet 1.95 × 0.9 m dengan sisi panjang sejajar Z, serta contoh petak 2.2 × 1.7 m. Pusat palet di (−2.25, 0, 0). Kamera perspektif 53°, jarak 24 m, FOV vertikal 36°. Foto dekat dipotong dari tampilan kamera. Video memperagakan putaran melalui transformasi node.
- Fungsi putar diuji di Node.js memakai data node GLB dan simulasi rotasi. Integrasi ke proyek Three.js, kinerja di HP, serta lintasan karung tahap 2 masih perlu diuji.
