# Prompt 14: minta peta penempatan desa dan hiasan dalam farm ke ChatGPT

Cara pakai: buka chat baru di ChatGPT dan lampirkan file-file ini:
- `14_peta/denah_desa.png`: seluruh peta (desa + farm), berskala meter.
- `14_peta/denah_farm.png`: farm lebih detail, kisi 1 m, label T/K.
- `14_peta/zona.json`: semua angka (jalan, pagar tiap level, zona terlarang/cadangan, ukuran model).
- Boleh juga tangkapan layar game sebagai contoh tampilan: `preview/19_desa_13c.jpg`, `preview/19_tanaman_farm.jpg`,
  `preview/18_hasil_desa_luas.jpg`.

Lalu salin semua teks di bawah garis. Hasil ChatGPT (JSON + gambar pratinjau) kirim ke Claude Code untuk dipasang.
(Gambar denah dibuat ulang dengan `python3 prompt_chatgpt/14_peta/gambar_denah.py` bila `zona.json` berubah.)

---

Saya membuat game 3D HP bernama **Panen Jaya** (three.js, idle arcade, gaya "Pasar Pagi" yang kita buat bersama: hangat,
bulat, bersih). Model desa dari paket 13 (rumah, hiasan halaman, kelapa, pisang, burung, kupu-kupu) sudah ada di game,
tapi sekarang disusun acak oleh kode. Saya ingin **kamu yang merancang petanya**: letak setiap rumah dan hiasan di **desa**
(di luar pagar farm) dan letak **tanaman hias di dalam farm**. Claude Code akan memasang persis sesuai daftar koordinatmu.
Kamu tidak perlu membuat model baru, cukup menentukan tempatnya.

## Sistem koordinat
- Satuan meter (sudah ukuran game, jangan dikali skala lagi). **x ke timur, z ke selatan**, y ke atas.
- Kamera berada di selatan menghadap utara, condong 53°, jarak ±24 m, FOV vertikal 36°. Di HP tegak terlihat kira-kira
  14 m lebar × 20 m dalam di sekitar pemain. Artinya benda tinggi menutupi apa pun yang ada di **utaranya** (z lebih kecil).
- `rotasi` dalam derajat, hanya 0, 90, 180 atau 270 (pohon dan semak boleh sudut bebas). Semua model menghadap +z pada
  rotasi 0. **0 = depan menghadap selatan** (ke kamera), 90 = timur, 180 = utara, 270 = barat.
- `kotak_lokal` tiap model di `zona.json` = [x0, x1, z0, z1] pada rotasi 0, relatif ke titik (x, z) yang kamu tulis.
  Rumah punya `pintu_lokal` (titik pintu pada rotasi 0).

## Isi peta sekarang
- **Jalan** dari barat ke timur di z −14,4: aspal 4 m (z −16,4..−12,4), trotoar 1,2 m (z −17,6..−16,4 dan −12,4..−11,2).
  Mobil dan warga berjalan otomatis di sana. Jangan menaruh apa pun di z −17,6..−11,2.
- **Balai Desa** di utara jalan, di seberang gerbang (pusat −1, −19,4), dan **truk parkir** di baratnya (zona T2, T3).
- **Farm** di selatan jalan. Pagar utara tetap di z −11, gerbang x −3..1. Pagar barat/timur/selatan bergeser keluar
  setiap Perluas Farm (9 level, lihat `pagar_farm.level`): Lv1 x −11,3..2, z −11..7,8, sampai Lv9 x −14,2..24,5, z −11..21.
- **T1–T22 (merah, `selalu_terpakai`)**: jalan, balai, truk, rak pasar, kasir, kandang ayam dan sapi (ukuran terbesar),
  12 petak sawah awal, jalan tanah Lv1 dan petak yang ada sejak awal. **Dilarang untuk semua benda.**
- **K1–K39 (kuning, `dicadangkan_nanti`)**: jalan tanah level berikutnya, petak upgrade yang baru muncul nanti, dan
  sawah yang bisa dibeli. Tiap K punya `dipakaiSaat`. **Hanya tanaman kecil** (`planter`, `garden_bed`, `bush_1`, `bush_2`)
  boleh di sini; game otomatis menyusutkan dan menghilangkannya saat zona itu mulai dipakai.
- **Jalur ramai (biru)**: sawah ↔ plaza ↔ rak, kandang sapi → rak susu, dan gerbang. Harus kosong.
- **Pita oranye** di denah desa: pohon pembatas otomatis yang berdiri 2–6 m di luar pagar barat/timur/selatan dan ikut
  bergeser. Jangan taruh benda desa di pita ini (6,5 m dari pagar Lv9).
- `desa_sekarang` dan `farm_sekarang` = susunan otomatis yang sekarang. Boleh dipakai sebagai titik awal atau diganti total.

Tetap otomatis dan tidak perlu kamu atur: mobil, warga, burung yang terbang (kamu boleh memberi pusat terbangnya),
pohon pembatas pagar, serta taburan kecil rumput/bunga/batu yang mengisi rumput kosong.

## Model yang boleh dipakai (ukuran lengkap di `zona.json` → `model`)
- Rumah: `house_1`..`house_6` (`house_3` = warung dengan papan nama). Lebar 3,9–5,9 m, dalam 4,4–5,8 m, tinggi 3,7–5,1 m.
  Warna dinding pilih dari `warna_dinding_rumah`.
- Halaman: `lamp_post` (3 m), `bench`, `well`, `cart`, `bicycle`, `planter`, `garden_bed`.
- Pohon dan semak: `tree_1`, `tree_2`, `tree_3` (pohon buah ±3 m), `tree_4` (kelapa 4,5 m), `tree_5` (pisang 2,5 m),
  `bush_1`, `bush_2`, `hay` (gulungan jerami).
- Satwa: `bird` (pusat terbang), `butterfly` (titik kupu-kupu).

## Aturan desa (di luar pagar)
1. Area desa: x −60..75, z −48..38, **di luar** lahan farm Lv9 dan pita pohon pembatas, tidak di jalan/trotoar,
   halaman balai (T2) atau truk (T3).
2. Baris rumah pertama di utara jalan: depan rumah paling jauh z −17,95 (sedikit di belakang trotoar), pintu menghadap
   jalan (rotasi 0). Rumah di selatan jalan (barat dan timur farm) sebaiknya rotasi 0 (menghadap kamera), atau 90/270 bila
   menghadap gang. Hindari rotasi 180 di selatan jalan (kamera hanya melihat punggung rumah).
3. Sisakan 1,3 m kosong di depan setiap pintu dan minimal 1,4 m antar rumah. Rumah tidak saling tumpang tindih.
4. Lampu jalan di sepanjang tepi utara trotoar (z ±−17,9) di celah antar rumah, kira-kira tiap 9–12 m. Bangku menghadap
   jalan. Warung (`house_3`) sebaiknya dekat gerbang farm, dengan gerobak dan bangku di sampingnya.
5. Yang paling sering terlihat kamera: baris utara jalan antara x −20 dan 30, dan sisi desa yang dekat pagar farm. Buat
   bagian itu paling hidup dan rapi. Bagian jauh boleh lebih sederhana.
6. Kelompokkan supaya terasa seperti kampung yang wajar: rumah dengan halaman (sumur + bedeng sayur, sepeda di teras),
   kebun pisang, deretan kelapa, pohon peneduh di sela rumah. Orisinal, jangan meniru denah game tertentu.

## Aturan dalam farm (pemilik memilih: hanya tanaman, kepadatan sedang, ikut tumbuh)
1. Model yang boleh: `planter`, `garden_bed`, `bush_1`, `bush_2`, `tree_5`, dan sedikit `tree_1..4`. Tidak ada bangku,
   lampu, sumur, gerobak, sepeda, jerami atau rumah di dalam farm.
2. Setiap benda muncul saat lahan tempatnya dibuka. Game menghitung levelnya sendiri dari posisi: level pagar pertama
   yang memuatnya. Taruh benda minimal 0,6 m di dalam pagar level yang kamu inginkan.
3. Tidak boleh menyentuh zona T (beri jarak 0,3 m), jalur ramai, atau gerbang. Di zona K hanya tanaman kecil (lihat atas).
4. Pohon tinggi (`tree_1..4`) hanya di tempat yang tidak menutupi apa pun dari kamera: dekat pagar utara, di tepi barat,
   atau di tepi timur lahan, dan tidak di selatan petak, rak, kandang atau sawah dalam jarak 5 m. Pisang (2,5 m) lebih
   bebas, tapi juga jangan tepat di selatan petak.
5. Kepadatan: 10–15 benda di lahan Lv1 (Lv1 kecil dan banyak zona K, jadi kebanyakan pot dan bedeng), lalu 4–8 benda
   tambahan di tiap lahan baru Lv2–Lv9. Total dalam farm paling banyak 80.

## Batas jumlah (game dimainkan di HP)
Rumah ≤ 45. Barang halaman desa ≤ 90. Pohon + semak + jerami di desa ≤ 150. Benda dalam farm ≤ 80. Pusat burung ≤ 10.
Titik kupu-kupu ≤ 12 (sebagian di farm dekat bunga/bedeng, sebagian di desa). Jarak antar benda minimal 0,3 m di luar
kotaknya.

## Yang saya minta darimu
1. **`Panen_Jaya_14_Peta.json`** dengan format persis ini (angka meter, 2 desimal):
```json
{
  "versi": 1,
  "desa": [
    { "model": "house_2", "x": -20.5, "z": -18.4, "rotasi": 0, "warna": "#9EE5CB" },
    { "model": "lamp_post", "x": -12.0, "z": -15.5, "rotasi": 0 },
    { "model": "tree_4", "x": -30.2, "z": -27.0, "rotasi": 35 }
  ],
  "farm": [
    { "model": "planter", "x": -6.9, "z": -10.3, "rotasi": 0 }
  ],
  "burung": [ { "x": 0.0, "z": 4.0, "rx": 10.0, "rz": 6.0, "tinggi": 5.0 } ],
  "kupu": [ { "x": -6.0, "z": -4.0 } ],
  "catatan": "ringkasan rancangan"
}
```
   `warna` hanya untuk rumah. `rx`/`rz` = jari-jari lintasan elips burung (4–14 m), `tinggi` 4–7 m.
2. **Gambar pratinjau tampak atas** dengan skala dan kisi yang sama seperti denah terlampir, kotak setiap benda diberi
   warna per jenis: satu untuk seluruh peta, satu untuk farm saat Lv1, satu untuk farm saat Lv9.
3. **Hasil pemeriksaan** dengan skrip (misalnya Python) terhadap `zona.json`: jumlah per model, dan nol pelanggaran untuk
   tumpang tindih dengan zona T, jalan, jalur ramai, pita pohon pembatas, depan pintu, antar benda, benda besar di zona K,
   serta batas jumlah. Tulis tabel hasilnya.

Rancang sekali, lalu periksa dan perbaiki sampai tidak ada pelanggaran sebelum mengirim.
