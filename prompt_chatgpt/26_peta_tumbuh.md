# Tugas 26: peta V5, tumbuh bertahap dari Farm Lv1 sampai Lv9

Denah V4 buatanmu (`Panen_Jaya_V4.json`, `V4_rumah.jpg`, `V4_festival.jpg`) saya setujui sebagai **tampilan akhir di Farm Lv9**. Susunannya tetap: pasar di utara, pabrik di tengah, bahan di selatan.
Yang belum ada: denah Farm Lv1–8. Pemain mulai dari lahan kecil, dan sawah sudah dipakai sejak Lv1, padahal di V4 letaknya jauh di selatan.
Saya memilih **peta yang tumbuh bertahap**: pasar langsung di tempat akhirnya sejak Lv1, sawah dan kandang mulai di dekat pasar, lalu mundur ke selatan saat lahan meluas dan pabrik dibuka.

**Ini tugas tata letak, bukan model 3D.** Jangan membuat GLB. Hasilnya satu berkas JSON dan gambar-gambarnya.

Isi ZIP ini:
- `Panen_Jaya_V4.json`, `V4_rumah.jpg`, `V4_festival.jpg`: denahmu yang disetujui.
- `sekarang_lv1.jpg` … `sekarang_lv9.jpg`: peta di game **sekarang**, tampak atas, kisi 2 m. Hanya untuk memahami isi dan ukuran benda; letaknya akan diganti.
- `ukuran_26.json`: nama dan ukuran semua benda yang harus ada di tiap level, diukur dari game.
- `draf_26.json` dan `draf_lv1.jpg` … `draf_lv9.jpg`: draf kasar yang **sudah lolos pemeriksa**. Ini bukti bahwa aturannya bisa dipenuhi, bukan hasil yang saya mau. Perbaiki dan rapikan.
- `periksa_denah_26.py`: pemeriksa. `gambar_denah_26.py`: penggambar denah dari JSON (perlu Pillow).

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1, konsep:** denah tampak atas Lv1, Lv3, Lv5, Lv7, dan Lv9; daftar benda yang pindah (level berapa, dari mana, ke mana); dan penjelasan singkat kenapa.
2. **Tahap 2, denah final:** `Panen_Jaya_26_Denah.json` yang lolos pemeriksa, denah sembilan level, dan gambar suasana 3D untuk Lv1, Lv5, dan Lv9 dengan gaya `V4_rumah.jpg`.

## A. Perbaikan untuk V4 (Lv9)
1. **Truk pindah ke antara kasir dan rumah.** Di V4 truk ada di barat, sehingga keju (±35 m) dan susu (±48 m) terlalu jauh. Truk menempel ke pagar utara dengan gerbang sendiri, dan petak ISI TRUK tepat di
   selatannya. Jalannya tidak boleh memotong jalur pembeli yang keluar. Stan festival yang tergusur dipindah: tetap **9 stan**, tidak menutup truk, panggung, atau jalan.
2. **Tempat pembeli mengambil beras, kue, dan keju harus jelas.** Di V4 rute pembeli hanya melewati stan telur dan susu. Semua olahan dijual di Toko Olahan, jadi beri tempat berdiri pembeli di sana.
3. **Petak taruh Toko Olahan cukup satu** untuk ketiga olahan, di sisi selatan toko. Di V4 ada tiga; di game hanya ada satu.
4. **Stan Telur dan Stan Susu berukuran asli 4,14 × 2,24 m**, bukan ±2,08 m seperti di V4. Sesuaikan tempatnya.
5. **Antrean untuk ramai.** Paling banyak 50 pembeli ada di farm. Jarak antar orang 0,8 m, dan tiap rak menampung 3–4 orang per baris. Pembeli yang masuk tidak boleh menembus antrean kasir.

## B. Yang dibuka di tiap level

| Farm | Yang baru |
| --- | --- |
| Lv1 | Sawah 4 × 4 petak, Meja Padi, 1 kasir, Papan Upgrade |
| Lv2 | Sawah 6 × 6 |
| Lv3 | Sawah 9 × 6, kandang ayam, Stan Telur, sampai 4 kasir |
| Lv4 | Sawah 9 × 9, kandang sapi, Stan Susu, truk |
| Lv5 | Penggilingan. Saat dibeli, Meja Padi hilang dan Toko Olahan muncul |
| Lv6 | Pabrik Keju |
| Lv7 | Dapur Kue |
| Lv8 | Kandang dan bangunan lebih besar |
| Lv9 | Festival, sesudah itu Rumah Mewah di tanah yang sama |

- Di Lv5, Meja Padi dan Toko Olahan sama-sama ditulis di denah. Hanya keduanya yang boleh memakai tanah yang sama.
- Bangunan dan kandang membesar saat di-upgrade. `ukuran_26.json` memuat ukuran **terbesar** untuk tiap level, jadi pakai itu.

## C. Aturan pindah
- **Tidak boleh pindah sama sekali:** kasir, Meja Padi, stan, Toko Olahan, ketiga pabrik, truk, Papan Upgrade, dan petaknya. Semuanya langsung di tempat akhirnya sejak dibuka.
- **Boleh pindah:** sawah, kandang ayam, dan kandang sapi, **paling banyak 2 kali** masing-masing. Sekali lebih baik.
- Pindah hanya saat naik level, dan harus ada alasannya, misalnya tempatnya dipakai Penggilingan. Sebaiknya hanya satu benda besar yang pindah dalam satu kenaikan level, supaya pemain tidak bingung.
- Saat hanya membesar, sawah tumbuh dari sudut timur lautnya (ke barat dan selatan), kandang ayam dari tengah sisi utaranya, dan kandang sapi dari tengah sisi baratnya.
- Petak ambil telur di sisi utara kandang ayam, petak ambil susu di sisi barat kandang sapi. Keduanya di luar pagar kandang.

## D. Aturan ukuran dan jalan
- Meter game: **x ke timur, z ke selatan**. Pagar utara selalu di z −11, tepat di tepi jalan raya. Pagar tidak pernah mengecil, dan di Lv9 sama dengan V4.
- Lahan dibuat secukupnya: luas pagar tidak melebihi `luas_maks` di `ukuran_26.json`. Lahan awal yang terlalu luas terasa kosong.
- Layar HP tegak hanya memperlihatkan kira-kira **10 m lebar dan 20 m dalam** di sekitar pemain. Di Lv1, sawah, meja, dan kasir harus saling dekat.
- Lorong yang dilewati pemain dan pegawai sebaiknya 1,2 m atau lebih, minimal 0,7 m. Petak boleh diinjak; bangunan, stan, kandang, kasir, dan truk tidak.
- Jarak di Lv9 dibatasi pemeriksa, misalnya keju ke toko paling jauh 21 m dan susu ke truk 33 m. **Jangan mendekatkan kandang lebih jauh dari V4:** di Lv8–9 pemain membeli drone, dan drone hanya berguna
  kalau jaraknya terasa.
- Di Lv9, sawah, kandang, kasir, dan pabrik paling jauh 1,5 m dari V4.

## E. Format `Panen_Jaya_26_Denah.json`
Sama dengan `draf_26.json`. Semua kotak = `[x0, x1, z0, z1]`. Pakai nama benda persis seperti di `ukuran_26.json`.

```json
{ "level": { "1": {
    "pagar": { "x0": -10.2, "x1": 7.2, "z0": -11, "z1": 8 },
    "benda": { "Sawah": [-4.71, -0.7, 3.2, 7.21], "Meja Padi": [-4.67, -0.53, -1.32, 0.92] },
    "tempat_pembeli": { "Meja Padi": [-4.6, -0.6, -3.3, -1.4], "Antrean kasir": [5.5, 7, -5, 0.85] },
    "gerbang": { "masuk": [2.3, 4.4], "keluar": [5.1, 7.2] } } },
  "festival": { "stan": [[17.2, 19.4, -10.6, -9.3]] } }
```

- `tempat_pembeli`: satu kotak untuk tiap stan, meja, dan Toko Olahan (minimal 7 m²), ditambah `Antrean kasir` (minimal 5,6 m dari utara ke selatan). Kotak ini tidak boleh bertumpuk dengan benda.
- `gerbang`: rentang x di pagar utara: `masuk` dan `keluar` minimal 2 m, `truk` minimal 2,4 m (mulai Lv4).
- `festival.stan`: 9 kotak, masing-masing minimal 2,2 × 1,3 m. Tanah panggung dan rumah: x 24,7–35,7, z −11 sampai −2.

## F. Sebelum menyerahkan
Jalankan `python3 periksa_denah_26.py Panen_Jaya_26_Denah.json` sampai keluar **LOLOS**, lalu tempelkan hasilnya. Jangan mengubah pemeriksa. Kalau tidak bisa menjalankannya, katakan terus terang; jangan
menulis LOLOS tanpa menjalankannya. Pemeriksa hanya memeriksa ukuran, jalan, dan perpindahan. Keindahan, kemudahan dibaca, dan kerapian adalah tugasmu.

Serahkan satu ZIP berisi JSON, sembilan denah, dan tiga gambar suasana.
