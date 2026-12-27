# Panen Jaya • Rumah Petani

## Rumah tingkat 1–5

Kelima GLB memakai meter paket, +Y ke atas dan +Z ke selatan. Terapkan skala seragam 0,85 sekali pada grup di dalam game. Akar tiap berkas berada di tengah tangga depan, di permukaan tanah. Gunakan satu tingkat pada satu waktu. Cari semua node dari akar rumah yang aktif karena tiap tingkat memakai nama anak yang sama.

- `DoorPoint` berada di (0, 0, 0.6) dalam koordinat lokal. Untuk memperoleh posisi pemain di dunia, gunakan `getWorldPosition` sesudah transformasi induk diperbarui.
- `Door` memakai poros engsel kiri bila dilihat dari luar. Pintu mengayun ke arah selatan. Posisi tertutup adalah 0 dan contoh bukaan adalah −76° terhadap sumbu Y lokal. Ruang ayun melewati garis depan rumah. Gunakan batas ukuran di `Ukuran.json` saat pintu tertutup. Bidang gelap di baliknya mewakili jalan masuk. Tidak ada interior.
- `SmokePoint` di puncak cerobong tersedia mulai tingkat 2. Efek asap dapat ditambahkan oleh game.
- `Fixed` memakai tekstur palet 64 × 64 yang tertanam di setiap GLB. `Windows` menggunakan satu material polos `Window` berwarna #7BD2EF. Untuk tampilan malam, contoh uji mengubah warna dasar menjadi #FF9F28 dan emisi menjadi #FFB937 dengan intensitas 2,35 di Blender. Sesuaikan intensitas dengan pencahayaan game. Tidak ada lampu atau animasi bawaan.
- Berkas sumber Blender mengelompokkan model per tingkat. Blender memberi akhiran angka otomatis untuk nama yang berulang di dalam satu berkas. GLB memakai nama node tanpa akhiran tersebut.

### Contoh kontrol di three.js

```js
const door = root.getObjectByName('Door')
const panes = root.getObjectByName('Windows')
const smokePoint = root.getObjectByName('SmokePoint') // undefined pada tingkat 1
panes.material = panes.material.clone() // sekali untuk tiap instans
function setDoor(fraction) {
  door.rotation.y = THREE.MathUtils.degToRad(-76 * THREE.MathUtils.clamp(fraction, 0, 1))
}
function setNight(night) {
  panes.material.color.set(night ? 0xff9f28 : 0x7bd2ef)
  panes.material.emissive.set(night ? 0xffb937 : 0x000000)
  panes.material.emissiveIntensity = night ? 2.35 : 0
}
```

### Pemeriksaan rumah

GLB diimpor ulang di Blender 4.3.2. Pengujian benturan memakai segitiga Door terhadap mesh bangunan tetap pada sudut 0 hingga −90° dengan interval 1°. Tidak ditemukan perpotongan pada 455 posisi yang diuji. Struktur GLB, nama akar dan anak, dimensi, posisi penanda, jumlah segitiga, normal, UV palet dan material diperiksa langsung dari data GLB.

Di folder Uji, berkas dengan akhiran kamera dan depan memakai Nara dari GLB acuan dalam pose diam di DoorPoint. Kamera game melihat dari selatan pada 53°, jarak setara 24 m setelah skala game dan FOV 36°. Setiap bingkai dipotong untuk perbandingan. Gambar buka memperlihatkan engsel dari sudut serong. Gambar malam menampilkan jendela menyala. Nara dan lingkungan uji hanya muncul dalam gambar. Pengujian ini belum mencakup integrasi ke aplikasi game atau tolok ukur kinerja HP.

## Halaman tingkat 1–5

Letakkan yard_N dan farmhouse_N pada posisi dan rotasi lokal yang sama di dalam satu grup. Terapkan faktor 0,85 hanya pada grup induk. Halaman memakai rumput yang tersedia di game. Rumput, Nara, kamera dan cahaya pada gambar uji tidak tertanam di GLB.

- `halangan` di Ukuran.json berisi kotak [x0, x1, z0, z1] dalam meter lokal. Nama pada indeks yang sama di `jenisHalangan` menunjukkan benda yang dimaksud. Dua kotak `jalurBebas` memakai urutan koordinat yang sama. Untuk pemain dengan radius, lakukan pengujian lingkaran terhadap kotak dalam koordinat yang konsisten.
- Pada pohon dan payung, kotak mengikuti batang atau kaki penyangga. Kolam ikan dan jembatan memakai satu kotak sehingga jembatan berfungsi sebagai hiasan. Kolam renang tingkat 5 menempati X −5,6 sampai −2,0 dan Z 7,4 sampai 14,2.
- Pada tingkat 4 dan 5, mesh Water memakai material Water biru muda #4CCDE8. Mesh Lamps memakai material Lamp kuning #FFDA68. Untuk mode malam, game bisa mengubah emisi Lamp. Semua material buram. Bagian lain menggunakan Fixed dengan tekstur palet 128 × 128 tertanam di GLB.
- Di sumber Blender, aktifkan satu pasang koleksi Rumah dan Halaman dengan angka yang sama. Saat dibuka, tingkat 5 terlihat. Sufiks otomatis Blender pada nama material yang berulang tidak muncul dalam berkas GLB.

### Pemeriksaan halaman

Kelima GLB dibaca kembali dan dirender bersama rumahnya di Blender. Nara berdiri di jalan masuk barat pada X −4,62 dan Z 4,5. Kamera menghadap dari selatan, kemiringan 53° dan jarak setara 24 m setelah skala game. Bingkai vertikal diperluas untuk menampilkan seluruh lahan. Uji tampak atas memakai kamera ortografis pada skala 100 piksel per meter paket. Garis kotak digambar dari Ukuran.json.

Pemeriksaan geometri mencakup batas lahan, tinggi benda di dekat rumah, susunan material, UV, normal, jumlah segitiga serta kotak halangan. Proyeksi batas tiap segitiga yang menjulang lebih dari 0,04 m diperiksa terhadap kedua jalur. Tidak ada yang memasuki jalur. Pemeriksaan ini tidak mencakup simulasi pergerakan di aplikasi game.

## Papan Rumah dan ikon

Gunakan `GLB/house_board.glb` sebagai pengganti papan lama. Posisikan akar di tengah papan pada permukaan tanah. Ukuran papan dalam meter paket adalah 3,190 × 2,588 × 0,783 untuk lebar, tinggi, dan kedalaman. Kotak surat menempel di kaki kanan. Di Blender, nonaktifkan koleksi rumah dan halaman yang sedang terlihat lalu aktifkan koleksi Papan Rumah untuk meninjau papan secara terpisah.

Bidang kosong `SignArea` memakai dua segitiga, berukuran 2,5 × 1,3 m dengan pusat lokal (0, 1.372, 0.083). Bidang sudah miring 18° ke atas. Pertahankan transformasi node ini. Arah normal dan ukurannya tercantum di Ukuran.json. Atap dan bingkai tidak menghalangi 32.881 titik uji dari kamera selatan 53°. Tampilan papan tetap kosong sampai aplikasi memasang konten.

Material Fixed memakai UV pertama untuk palet. UV kedua pada SignArea, yaitu TEXCOORD_1, mengisi rentang 0–1. Untuk menampilkan tekstur khusus, pasang material baru hanya pada SignArea. Contoh di bawah memakai kanvas 1.000 × 520 piksel yang telah digambar oleh UI game. Posisi V mengikuti konvensi glTF. Jika versi loader yang dipakai berbeda, periksa nama atribut UV kedua pada geometri hasil impor.

```js
const panel = board.getObjectByName('SignArea')
const geometry = panel.geometry.clone()
const layoutUV = geometry.getAttribute('uv1') ?? geometry.getAttribute('uv2')
if (!layoutUV) throw new Error('SignArea membutuhkan TEXCOORD_1')
geometry.setAttribute('uv', layoutUV)
panel.geometry = geometry
const map = new THREE.CanvasTexture(canvas)
map.flipY = false
map.colorSpace = THREE.SRGBColorSpace
panel.material = new THREE.MeshBasicMaterial({ map })
```

Buat tekstur dan material sekali saat papan dipasang. Setelah isi kanvas berubah, setel `map.needsUpdate = true`. Lepaskan sumber daya khusus saat papan dihapus tanpa membuang material palet yang masih dipakai mesh lain.

Kedua ikon dalam folder Ikon berupa PNG RGBA 256 × 256 piksel berlatar transparan. Gunakan farmhouse untuk rumah kecil dan mansion untuk rumah mewah. Keduanya sudah diperiksa pada ukuran 48 × 48 piksel.

## Isi gambar uji

Folder Uji memuat empat gambar untuk setiap rumah, lima pasangan rumah dan halaman dengan Nara, denah halangan tingkat 5, serta dua tampilan papan. Gambar uji ditujukan untuk pemeriksaan visual dan tidak perlu dimuat saat game berjalan. Uji teknis dilakukan pada aset dan sumber Blender. Contoh kode three.js perlu disesuaikan dengan pengelolaan aset di game.
