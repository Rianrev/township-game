# Panen Jaya / 13B / Kendaraan desa

Paket ini berisi empat kendaraan untuk lalu lintas. Seluruh ukuran dalam meter pada skala aset asli. Lebar mencakup spion. Ukuran.json memuat koordinat setiap poros dan jumlah segitiga tiap mesh.

| ID | Kendaraan | Panjang × lebar × tinggi (m) | Radius ban (m) | Segitiga total / batas |
|---|---|---|---|---|
| car_1 | Mobil kota | 3.674 × 1.642 × 1.578 | 0.320 | 1140 / 1200 |
| car_2 | Minibus keluarga | 4.146 × 1.642 × 1.860 | 0.335 | 1144 / 1200 |
| car_3 | Pikap kebun | 3.972 × 1.642 × 1.719 | 0.349 | 1156 / 1200 |
| scooter | Motor matik | 1.736 × 0.678 × 1.181 | 0.220 | 594 / 600 |

## Pemasangan

Muat setiap GLB sekali. Ambil node akar sesuai nama file tanpa ekstensi. Akar berada di tengah tapak pada tanah dengan posisi dan rotasi nol, skala satu. Semua kendaraan menghadap +X, atas +Y. Skala global proyek 0,85 diterapkan sekali saja jika diperlukan. Saat berbalik arah, putar root sekitar sumbu Y sebesar π. Pakai transformasi seragam dan hindari pencerminan. Lajur contoh 1,76 m memberi sisa 0,059 m per sisi untuk mobil yang dipusatkan, dalam skala paket. Mobil harus mengikuti tengah lajur, terutama ketika melintasi tikungan.

Pikap car_3 memakai bak terbuka dengan alas dan lis kayu untuk lalu lintas desa. Pertahankan truck dari Tugas 09 untuk fungsi angkut dan StackBase. Motor tidak memuat pengendara. Nara, rumah, jalan, tumbuhan dan latar pada gambar adalah acuan skala yang terpisah dari GLB.

## Material dan warna

Fixed mengatur ban, pelek, kaca buram biru muda, lampu, lis dan aksesori. CarPaint mengatur cat bodi dengan palet abu-abu terang. Kedua material memakai PNG 64 × 64 tertanam, nearest, tanpa transparansi. Saat mengganti material dengan MeshLambertMaterial, salin map sumber sRGB dan gunakan color sRGB dari Palet.json hanya pada CarPaint. Gunakan material bersama per warna atau clone khusus bodi agar kendaraan lain tetap mempertahankan warna masing-masing. GLTFLoader dapat membagi bodi dua material ke beberapa mesh anak. Telusuri material menurut nama.

Enam opsi carTint secara berurutan adalah merah koral, kuning mangga, biru, toska, ungu muda dan hijau daun. Empat pertama dipakai berurutan pada gambar. Kaca, pelek dan lis tidak ikut berubah.

## Roda

Setiap roda adalah mesh anak langsung dari root dengan origin di pusat poros. Mobil memiliki Wheel_FL, Wheel_FR, Wheel_RL, Wheel_RR. F untuk depan, R pada posisi pertama untuk belakang, L di −Z dan R di +Z. Pada motor ada Wheel_F dan Wheel_R di Z=0. Putar setiap roda pada Z lokal setelah impor. Semua roda mengikuti arah sudut yang sama untuk gerak maju. Jarak maju positif sepanjang +X lokal memberi perubahan sudut −jarakDunia / (radiusPaket × skalaDunia). Nilai Y lokal di localMarkers adalah radius ban. Gunakan jarak aktual per frame agar kecepatan animasi sesuai gerak.

roda.mjs adalah contoh helper opsional. Impor buatPemutarRoda, lalu buat satu fungsi per instans dengan buatPemutarRoda(root, ukuran.assets[id]). Panggil fungsi itu setiap pembaruan dengan jarak dunia bertanda dan skala dunia, misalnya putar(deltaJarak, 0.85) bila kendaraan diskalakan 0,85. Untuk kendaraan berhenti berikan nol. Gunakan arah lokal untuk penentuan tanda. Tidak ada armature, klip animasi, lampu atau kamera di GLB.

## Sumber dan pemeriksaan

Panen_Jaya_13B.blend memakai Blender 4.3.2. Koleksi 00 berisi contoh dengan cat untuk F12. Koleksi 01 menyimpan aset asli di origin. Untuk mengedit, sembunyikan contoh dan buka satu subkoleksi asli. Sumbu putar roda Blender Y lokal setara sumbu −Z di GLB. Jika mengekspor ulang, hapus akhiran penomoran Blender pada nama roda dalam setiap GLB.

Semua aset diperiksa melalui impor ulang Blender dan Godot, ukuran bounding box, material, jumlah segitiga, origin, serta sampel putaran roda tiap 5 derajat. Tampak depan, samping dan perspektif kamera game memakai Nara untuk acuan. Helper diuji di Node dengan objek simulasi. Belum diuji dalam aplikasi Three.js atau pada HP. Periksa performa perangkat dan jarak antarinstans saat integrasi. Gambar pratinjau dikirim terpisah.
