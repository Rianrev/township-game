# Panen Jaya 19 • Upgrade pegawai

## Urutan integrasi

1. Muat model dari GLB/ sesuai nama akar di Ukuran.json. Pasang skala 0,85 di induk satu kali. Di GLB, +Y ke atas dan +Z ke depan. Ukuran lokal memakai meter sebelum skala. Bagian bergerak adalah node anak. Cari berdasarkan nama di bawah masing-masing akar.
2. Model tidak memuat pengendara atau barang. Untuk level 4 dan 7, gunakan klip di GLB/Klip_Pegawai.glb. Petunjuk sinkronisasi ada di Kendaraan.md. Pada level 10 ke atas, game mengatur jumlah instans, gerakan, terbang, muatan, serta perpindahan antarportal.
3. Baca localMarkers, cargoXZ, wheelRadius dan spinAxis dari Ukuran.json. Angka sizeXYZ mengukur bentuk diam pada saat ekspor. Warna kerja memakai palet abu-abu terang yang dikalikan warna pegawai. Pertahankan warna asli Fixed dan sampling nearest. Gunakan mesh dan material bersama bila memungkinkan, lalu klon material WorkerPaint untuk setiap warna berbeda.
4. Gunakan PNG transparan di Ikon/ untuk antarmuka. Uji/ berisi tes visual, termasuk peragaan gerakan di tempat dan perbandingan skala di samping Nara. Jangan memuat berkas uji sebagai aset permainan.

| Level | Aset | Pegawai | Segitiga | Maksimum |
|---|---|---|---:|---:|
| 4 | worker_cart | Semua | 476 | 500 |
| 7 | worker_bike | Pengantar | 1.152 | 1.200 |
| 7 | worker_tractor | Sawah | 1.500 | 1.500 |
| 10 | worker_robot | Semua | 1.172 | 1.200 |
| 13 | worker_drone | Semua | 796 | 800 |
| 16 | worker_portal | Sepasang untuk ambil dan taruh | 856 | 900 |

## Robot, drone dan portal

- Robot memakai satu roda pada sumbu X. Putar Wheel_1 berdasarkan jarak tempuh lokal dibagi 0,179. CargoBase berada pada tinggi 0,596. Alas 0,76 × 0,50. Gunakan dua instans sesuai aturan level 10.
- Drone memakai empat poros vertikal lokal. Disarankan Spin_1 dan Spin_4 berputar searah, Spin_2 dan Spin_3 sebaliknya. Rentang putaran total sekitar 1,470 m per sisi. Origin di tengah bawah nampan saat mendarat. Alas 0,80 × 0,70 pada tinggi 0,093. Ruang bebas ke badan 0,825 m. Enam karung beras memakai empat di bawah dan dua di bagian belakang lapisan kedua, tinggi gabungan 0,72 m. Pindahkan seluruh induk untuk mengatur ketinggian.
- Portal memakai dua instans dari GLB yang sama. Kristal atas Spin_1 berputar pelan pada Y lokal. Bidang PortalArea berukuran 1,25 × 1,574 m di bidangnya, normal lokal `[0, 0.258819, 0.965926]`. Kemiringan 15° sudah tertanam di geometri. PortalPoint terletak 0,10 m dari pusat bidang ke arah +Z lokal. Ambil posisi dunianya setelah transformasi induk. Pada sawah, drone tetap memanen dan portal ditempatkan di tepi petak.
- Ganti material hanya pada mesh PortalArea dengan material pusaran buatan game. Pakai TEXCOORD_0 yang membentang penuh 0–1. Pada GLB portal, Fixed mengambil sampel palet dari TEXCOORD_1, sedangkan WorkerPaint memakai TEXCOORD_0. Pertahankan kanal UV tiap peta jika mengubah material menjadi Lambert. Untuk tekstur gambar biasa pada geometri glTF, periksa orientasi flipY. Jika dibiarkan, bidang tengah berwarna biru gelap polos. Pusaran biru-ungu hanya contoh di render uji dan ikon.
- Palet kerja contoh menggunakan oranye #F28C28 untuk sawah, hijau #7CB342 untuk telur, ungu #8E6BD6 untuk susu, biru #3F8ED8 untuk beras, kuning #F5C518 untuk keju dan toska #17A398 untuk truk. Ikon memakai warna oranye yang sama untuk semua kelas.

## Sumber Blender

Buka di Blender 4.3.2 atau versi kompatibel. Sumbu Blender +Z ke atas dan −Y ke depan. Kendaraan.blend memuat tiga kendaraan. Mesin.blend memuat robot, drone dan portal. Pada kedua berkas tersebut, koleksi 00 berisi instans untuk meninjau bentuk. Aktifkan koleksi 01 dan isolasikan subkoleksi yang diinginkan untuk menyunting objek asli. Nama komponen di sumber diberi awalan nama aset agar unik. Saat mengekspor ulang, hapus awalan sebelum pemisah • dan sisakan nama komponen persis seperti di JSON. Nama node dalam GLB sudah sesuai.

Gerak_Pegawai.blend memuat peragaan tiga kendaraan dan lima Action. Ikon.blend memakai penanda kamera pada frame 1–6 sesuai urutan tabel, 256 × 256 RGBA. Tekstur tertanam. Warna, muatan dan efek di kedua adegan ini merupakan contoh. File produksi berada di GLB/ dan Ikon/.

Rig pegawai mempertahankan 19 tulang. Root, Hips, Spine, Head, CoinSocket, ItemSocket dan StackSocket dilengkapi pasangan UpperArm, Forearm, Hand, Thigh, Shin dan Foot dengan akhiran .L dan .R. Robot, drone dan portal tanpa rig atau animasi internal.

## Hasil pemeriksaan

Enam GLB statis memenuhi batas ukuran dan segitiga. Titik putar, penanda, palet 64 × 64, ukuran ikon, latar transparan, lima durasi dan kecocokan tulang telah diperiksa. Uji visual memuat enam model dengan Nara, empat arah kendaraan, sawah 4 × 4 berjarak 1,18 m, drone bermuatan enam karung, dua portal serta pembacaan ikon pada 48 piksel. Kamera game memakai sudut 53°, jarak 24 m dan FOV vertikal 36°. Uji ini memakai Blender dan data GLB. Integrasi three.js dalam game, pegawai selain Pegawai Sawah dan kinerja di HP fisik belum diuji.

---

# Panen Jaya • Kendaraan dan animasi pegawai

## Pemasangan di three.js

Gunakan satu grup induk untuk pegawai, kendaraan, dan muatan. Ukuran dalam meter sebelum skala game. Terapkan faktor 0,85 sekali saja pada induk. Depan +Z, atas +Y. Pusat gerobak ada di bawah pendorong. Tempatkan rig di (0,0,0) untuk gerobak dan gunakan posisi lokal SeatPoint untuk dua kendaraan lainnya. SeatPoint sudah memperhitungkan tinggi panggul. Jangan menempatkan tulang Hips langsung pada penanda. Sembunyikan mesh Harness_ milik pegawai selama memakai kendaraan.

Ambil lima AnimationClip dari Klip_Pegawai.glb dan pasang pada AnimationMixer milik pegawai. Berkas klip hanya membawa rig, tanpa mesh. Nama, hierarki, transformasi istirahat 19 tulang serta matriks invers bind sama dengan Pegawai_Sawah. Gunakan putaran berulang. Semua gerakan di tempat.

|Kendaraan|Klip|Detik|Bak X × Z|Segitiga|
|---|---|---|---|---|
|worker_cart|PushIdle, PushRun|3 dan 0,55|0,80 × 0,80|476 / 500|
|worker_bike|RideIdle, Ride|3 dan 0,6|0,80 × 0,70|1.152 / 1.200|
|worker_tractor|Drive|2|0,90 × 0,80|1.500 / 1.500|

Gunakan waktu dalam detik. Timeline Blender dan video memakai 24 fps. Pertahankan ujung siklus pada 13,2 dan 14,4 frame. PushRun mengikuti seluruh 61 sampel BackRun pada pinggul dan kaki dengan rotasi setara, termasuk saat tanda quaternion diselaraskan. Ride memakai sampel tambahan di antara frame untuk menjaga kontak dengan pedal. Hanya maju relatif ke grup induk saat kendaraan bergerak.

## Gerakan dan warna

- Putar setiap Wheel_n pada X lokal. Untuk maju ke +Z, tambah sudut sebesar jarak tempuh lokal dibagi radius roda. Bagi jarak dunia dengan 0,85 dahulu jika skala induk 0,85.
- Saat Ride, set pedal.rotation.x = 2 * Math.PI * rideAction.time / 0.6 setelah mixer.update. Mulai Ride dari fase nol. Saat berhenti, selesaikan putaran lalu pasang RideIdle dan sudut nol. Pedal kiri paling atas pada fase nol. Engkol dan kedua tumpuan berbentuk silinder adalah satu node.
- Putar Spin_1 traktor pada X lokal. Pratinjau memakai satu putaran per 0,75 detik. Jarak pusat roda kiri–kanan 0,888 m. Alat termasuk pelindung samping selebar 1,079 m.
- Cari marker atau node bergerak relatif terhadap masing-masing akar kendaraan. Lihat localMarkers, wheelRadius, spinAxis di Ukuran.json. CargoBase adalah pusat permukaan datar. Susun barang dengan origin di bawah barang dan penambahan Y per lapis.
- Kalikan peta palet WorkerPaint dengan warna pegawai, pertahankan Fixed. Klon material cat per warna jika memakai aset bersama. Jangan mewarnai seluruh palet. Barang dan karakter hanya dipasang untuk uji.
- Sumber Kendaraan.blend menyimpan tiga koleksi geometri di koleksi 01 dan instansinya untuk pratinjau. Nama bagian memakai awalan nama kendaraan dalam sumber agar unik di Blender. Nama GLB mengikuti spesifikasi game. Gerak_Pegawai.blend memuat demonstrasi dengan pegawai dan muatan. Action bersama dapat diganti di Action Editor.

## Pengujian

Uji 0°, 90°, 180°, 270° pada sudut kamera 53°, jarak 24 m, FOV vertikal 36°. Gerobak memuat 12 roda keju, sepeda 8 karung beras, traktor 6 ikat padi. Uji sawah memakai 16 petak pada jarak pusat 1,18 m dari aset tugas 06. Video memperlihatkan siklus di tempat dengan sudut pandang berubah. Barang dan orang tidak termasuk GLB kendaraan.

Uji numerik per klip menggunakan 1.001 titik waktu termasuk kedua ujung. Selisih posisi dihitung pada titik lokal genggaman di tulang tangan dan titik telapak sepatu terhadap tumpuan. Maksimum kurang dari 0,05 mm di tangan dan 0,43 mm pada pedal. Selisih ini mengukur kontak titik, bukan seluruh permukaan mesh. Animasi ditinjau pada Pegawai_Sawah. Uji integrasi dengan Pegawai_Ayam, Pegawai_Sapi, logika kecepatan dunia, transisi antaraksi dan kinerja HP di game aktual masih perlu dilakukan.
