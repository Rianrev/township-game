# Panen Jaya · 16B · Keju dan palet

Satuan meter sebelum skala global. GLB memiliki Y ke atas, depan +Z dan titik asal di tengah alas datar pada Y nol. Akar bertransformasi identitas. Tiap model menggunakan satu mesh, satu material Fixed dan satu PNG palet 64 × 64 tertanam dengan filter nearest. Tidak ada tulang atau klip.

| Akar | Mesh | X × Y × Z (m) | Segitiga | Penanda |
|---|---|---|---:|---|
| cheese | cheese_mesh | 0,338 × 0,200 × 0,338 | 200 | — |
| cheese_pallet | cheese_pallet_mesh | 1,950 × 0,293 × 0,900 | 300 | StackBase (0, 0.2, 0) |

## Susunan dan arah

- Kapasitas 64 roda. Setiap lapis memiliki 4 kolom sepanjang X dan 2 baris sepanjang Z. Delapan lapis dengan jarak 0,46 m pada X, 0,40 m pada Z dan tinggi langkah 0,20 m pada Y.
- Relatif ke StackBase, pusat X berada di −0,69, −0,23, +0,23 dan +0,69. Pusat Z berada di ±0,20. Y alas setiap roda sama dengan nomor lapis berbasis nol dikali 0,20. Jangan menambahkan lagi tinggi dasar. Tinggi penuh dari tanah 1,80 m, atau 1,53 m setelah skala global 0,85.
- Ban masuk dari −Z. Celah belakang 0,698 m, lantai 0,20 m, puncak bibir 0,093 m di atas lantai. Jika ban mengarah ke −X, putar palet −90° di sumbu Y. Skala upgrade hanya berlaku untuk pabrik.
- Gunakan slotKeju(i) di susunan_keju.mjs untuk posisi lokal. Untuk instans terpisah, tempatkanKeju(palet, roda, i) memindahkan objek ke StackBase setelah animasi tiba. Lapisan bergantian −11° dan +16°. Indeks 0–63. Untuk InstancedMesh, pakai matriks lokal terhadap StackBase agar satu palet penuh dapat digambar sekaligus.

## Sumber

Buka Panen_Jaya_16B.blend di Blender 4.3.2. Koleksi 00 memuat contoh susunan, 01 memuat model asli serta tong ikon kecepatan, 02 memuat studio. Di Blender, StackBase berada pada (0, 0, 0.2). Ikon creamery memakai model tingkat 5 dari 16A. Folder Ikon berisi cheese.png, creamery.png dan creamery_speed.png dalam RGBA transparan 256 × 256. Ketiganya diperiksa pada 48 piksel. Gambar uji terpisah dari ZIP.

## Pemeriksaan

Kedua GLB lolos validator glTF tanpa galat atau peringatan. Impor ulang di Blender dan Godot berhasil. Uji GLTFLoader Three.js r187 di Node memeriksa struktur dan ukuran, dengan pembaca dimensi PNG pengganti ImageBitmap. Uji susunan memeriksa 64 slot, rotasi palet dan tinggi akhir. Uji geometri di Blender mencakup semua pasangan roda dan palet dengan toleransi kontak 0,02 mm. Jalur keluar diperiksa di lima bangunan, masing-masing 27 posisi × 3 orientasi × 3 skala (0,82, 0,91 dan 1) pada Y 0,386.

Render memakai Nara, ban 08C dan Lumbung Keju. Pembanding produk memakai rice_sack dari 15B serta milk, egg dan rice dari 05. Belum diuji di game asli atau pada HP.
