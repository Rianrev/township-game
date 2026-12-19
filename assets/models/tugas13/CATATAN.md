# Panen Jaya / 13 / Desa hidup

Satu paket lengkap dengan 21 GLB, 3 sumber Blender dan 2 modul JavaScript opsional. Paket ini mencakup isi 13A, 13B dan 13C. Gunakan satu salinan per aset. Gambar pratinjau tersedia terpisah. Ukuran.json berisi semua ukuran lokal sebelum skala game. Baca assets[id].front per model. Rumah, properti dan satwa menghadap +Z. Ketiga mobil dan motor menghadap +X. Sumbu atas +Y. Terapkan skala 0,85 satu kali.

# Panen Jaya / 13A / Rumah desa

Paket tahap 1 untuk tinjauan desain dan integrasi enam rumah. Model asli berdiri sendiri. Jalan, Nara, pikap, pagar dan pohon pada render adalah acuan skala dari paket lain dan tidak ikut diekspor dalam rumah.

| Nama | Bentuk | Ukuran luar X × Y × Z (m) | Segitiga | DoorPoint XYZ lokal (m) |
|---|---|---|---:|---|
| house_1 | Rumah teras genteng | 6.316 × 4.535 × 5.599 | 1156 | [0.0, 0.0, 3.38] |
| house_2 | Rumah panggung | 5.804 × 5.524 × 6.787 | 1012 | [-0.612, 0.0, 4.189] |
| house_3 | Warung buah | 5.968 × 4.299 × 5.112 | 1087 | [-1.777, 0.0, 2.389] |
| house_4 | Rumah tingkat | 4.605 × 5.982 × 5.350 | 1118 | [0.738, 0.0, 2.675] |
| house_5 | Rumah beranda samping | 6.947 × 4.751 × 5.218 | 1086 | [-0.41, 0.0, 2.967] |
| house_6 | Lumbung padi | 4.950 × 5.531 × 5.790 | 1058 | [0.0, 0.0, 3.421] |

## Pemakaian

- GLB memakai meter, Y ke atas, +Z menghadap jalan, root identity di pusat tapak utama. Pusat tapak tidak termasuk tonjolan teras, etalase dan tangga. Ukuran.json mencatat batas luar lengkap termasuk atap dan tangga. House_2 mempunyai tangga yang menjorok hingga Z +3,976 m, sekitar 0,976 m di depan batas tapak utama Z +3 m, dalam izin 1,5 m. Sisakan akses untuk karakter di depannya.
- Gunakan skala paket ×0,85 tepat sekali di game. Untuk jalan di utara farm dengan rumah menghadap +Z, berikan jarak dari pusat rumah ke tepi jalan sesuai maxXYZ[2], DoorPoint dan lebar trotoar. Contoh jarak antarpusat pada pratinjau 7,335 m sebelum skala. Gunakan koordinat marker dunia sesudah rotasi dan skala, jangan menambah koordinat lokal langsung ke dunia.
- DoorPoint merupakan Empty di tanah pada garis tengah pintu. Untuk bangunan tinggi, titik ini di depan anak tangga pertama. Jalur mendaki tangga, warga dan interaksi diatur sistem game.
- Hanya house_3 memiliki SignArea. Bidang kosong 2,695 × 0,532 m, normal +Z, pusat lokal [0.323, 3.315, 2.183]. Sembunyikan atau ganti material bidang untuk papan dinamis. Jangan menambah teks permanen ke aset. Buah pajangan adalah bagian dekoratif tetap.
- Dua material dengan palet PNG 64×64 tertanam dan filter nearest. Pertahankan Fixed untuk atap, pintu, kusen, kaca, tiang, pondasi dan trim. Ganti warna WallPaint dengan mengalikan tekstur abu-abu sRGB terhadap warna dari Palet.json. Untuk Lambert, salin map dari material asal dan berikan color berupa nilai sRGB hex. Clone material WallPaint per variasi warna atau pakai cache berdasar tint, jangan mengubah material bersama untuk semua rumah. Material dapat berada pada mesh anak berbeda sesudah pemuatan Three.js. Gunakan nama material, bukan urutannya.
- Palet.json memuat enam usulan warna dinding, berurutan sesuai contoh house_1 hingga house_6. Semua bisa dipertukarkan. Atap dan kusen tetap.
- File Panen_Jaya_13A.blend dibuat di Blender 4.3.2. Koleksi 00 berisi contoh berwarna untuk Rendered/F12. Untuk menyunting, buka koleksi 01 dan tampilkan satu rumah. Nama Empty DoorPoint dapat berakhiran nomor di satu berkas Blender karena nama obyek unik. Semua GLB telah dinormalisasi ke DoorPoint. Saat ekspor ulang, pertahankan nama node persis pada GLB.
- Tidak ada armature, animasi, kamera, lampu atau bidang tanah dalam GLB. Aset statis. Simpan geometri bersama untuk instans yang berulang.
- Diperiksa pada keenam GLB berupa jumlah segitiga, ukuran, palet, marker, material, root serta impor ulang Blender dan Godot. Render referensi dari depan, samping dan perspektif kamera 53°, jarak 24 m, FOV vertikal 36°. Kinerja dan navigasi di game Three.js pada HP belum diuji.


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


# Panen Jaya / 13C / Halaman desa

Model siap muat di GLB. Sumber Panen_Jaya_13C.blend dibuat dengan Blender 4.3.2. Koleksi 00 menampilkan contoh susunan dengan mesh tertaut. Untuk mengedit model di titik asal, sembunyikan 00 lalu buka satu subkoleksi di 01. Palet sudah tertanam. Gambar pratinjau terpisah dari ZIP.

| ID | Model | Lebar × tinggi × kedalaman (m) | Segitiga / batas |
|---|---|---|---|
| lamp_post | Lampu jalan | 0.720 × 3.523 × 0.624 | 150 / 150 |
| bench | Bangku taman | 1.600 × 0.806 × 0.537 | 148 / 150 |
| well | Sumur timba | 1.456 × 2.248 × 1.416 | 292 / 300 |
| cart | Gerobak pedagang | 1.610 × 1.348 × 0.908 | 290 / 300 |
| bicycle | Sepeda ontel | 1.670 × 1.007 × 0.489 | 300 / 300 |
| planter | Pot bunga | 0.673 × 0.961 × 0.637 | 120 / 120 |
| garden_bed | Bedeng sayur | 2.400 × 0.425 × 1.200 | 244 / 250 |
| tree_4 | Pohon kelapa | 3.909 × 5.345 × 3.753 | 296 / 300 |
| tree_5 | Pohon pisang | 2.455 × 2.975 × 2.557 | 246 / 250 |
| bird | Burung | 0.450 × 0.132 × 0.349 | 96 / 120 |
| butterfly | Kupu-kupu | 0.180 × 0.012 × 0.092 | 40 / 40 |

## Skala dan interaksi

- Ukuran dalam meter sebelum skala game. Terapkan faktor 0,85 tepat sekali. Root bernama sama dengan file tanpa ekstensi, berada di tengah tapak dengan transformasi identitas. GLB menghadap +Z, atas +Y. Blender menghadap −Y, atas +Z. Lebar pohon mencakup tajuk. Gunakan batang untuk perhitungan hambatan jalan.
- LightPoint di pusat lentera [0, 2.925, 0]. Lampu tidak menyertakan cahaya dinamis. SitPoint di permukaan dudukan [0, 0.4375, 0.037]. Sesuaikan posisi panggul dengan animasi duduk. Baca koordinat dunia melalui getWorldPosition sesudah memperbarui transformasi induk.
- Seluruh model 13C menggunakan satu material Fixed per file dengan satu PNG 64 × 64 tertanam. Gunakan MeshLambertMaterial dengan map asli, sRGB, filter nearest, tanpa transparansi. Pertahankan DoubleSide terutama untuk dedaunan, jari-jari roda, atap dan sayap. Hindari mewarnai ulang Fixed.
- Bagikan geometri dan material antarinstans. Batasi bayangan dan sumber cahaya nyata pada HP. Kelompokkan dekorasi statis yang sering berulang per wilayah untuk memudahkan culling.

## Cara mengepakkan sayap

Burung dan kupu-kupu masing-masing memiliki tiga mesh Body, WingL dan WingR. Engsel berada di bahu. Pada pose awal sayap kiri mengarah ke +X model dan sayap kanan ke −X. Setiap sayap memiliki orientasi dasar +90° terhadap Y, sehingga X lokal sejajar sumbu panjang badan. Sudut kepak nol berarti pose bawaan GLB. Jangan mereset quaternion ke identitas. Untuk mengangkat kedua sayap, kalikan quaternion dasar dengan rotasi X lokal, negatif pada WingL dan positif pada WingR. Tiap frame dihitung dari orientasi dasar.

```js
import { buatKepak } from './kepak.mjs'
const kepak = buatKepak(rootSatwa) // sekali, segera setelah impor
function perbarui(detik) {
  kepak(0.22 + 0.51 * Math.sin(2 * Math.PI * 3 * detik))
}
```

Gunakan satu fungsi per instans dan variasikan fase antarindividu. Pindahkan root untuk lintasan terbang. Saat ekspor ulang dari Blender pertahankan rotasi engsel, dan hilangkan akhiran .001 pada nama mesh anak satwa di setiap GLB. Ukuran.json mencatat posisi lokal tiap engsel, titik interaksi dan segitiga per mesh. Tidak ada armature, klip animasi, kamera, lampu atau tanah pada GLB.

## Pemeriksaan

Sebelas GLB diperiksa melalui impor ulang Blender dan Godot. Dimensi, segitiga, material, palet dan marker dihitung dari berkas ekspor. Helper diuji di Node dengan data engsel dan verteks GLB pada 111 sudut (−45° sampai 65°), termasuk kembali ke pose awal. Kamera pratinjau menggunakan perspektif 53° menunduk, jarak 24 m, FOV vertikal 36°. Nara, jalan serta vegetasi latar pada pratinjau berasal dari aset acuan. Belum diuji dalam proyek Three.js atau pada perangkat HP.
