# Tugas 27: letak dua kandang baru khusus pabrik

Di game sekarang, telur dan susu dari satu kandang dipakai untuk dua tujuan: dijual langsung, dan diolah menjadi kue dan keju. Akibatnya mereka berebut bahan.
Saya mau menambah **dua kandang baru yang hanya memasok pabrik**, dan kamu yang menentukan letaknya:

| Kandang baru | Terbuka di | Memasok | Diantar ke petak |
| --- | --- | --- | --- |
| **Sapi pabrik** | Farm Lv6 | Pabrik Keju | OLAH |
| **Ayam pabrik** | Farm Lv7 | Dapur Kue | ADON |

Kandang lama tetap ada di tempatnya. Kandang baru mulai dari tingkat 1 dan di-upgrade sendiri sampai tingkat 5, jadi **tempatnya harus cukup untuk ukuran sesudah di-upgrade**, bukan hanya ukuran awalnya.

**Ini tugas tata letak, bukan model 3D.** Jangan membuat GLB. Hasilnya satu berkas JSON dan gambar-gambarnya.

Isi ZIP ini:
- `sekarang_lv6.jpg` … `sekarang_lv9.jpg`: peta game sekarang dari atas, kisi 2 m, angka di tepi = koordinat x dan z.
- `suasana_lv7.jpg`, `suasana_lv9.jpg`: peta yang sama dilihat miring dari selatan, seperti di game.
- `kandang_tingkat1-5.jpg`: kelima tingkat kandang dengan pagarnya, semuanya dalam skala yang sama.
- `tingkat_27.json`: ukuran pagar dan bangunan tiap tingkat, dan level farm yang dibutuhkan.
- `data_27.json`: letak semua benda, penghalang, dan hiasan di Farm Lv6 sampai Lv9, diukur dari game.
- `periksa_denah_27.py`: pemeriksa. `gambar_denah_27.py`: penggambar denah dari JSON (perlu Pillow).

**Kerjakan bertahap. Setelah tiap tahap, berhenti dan tunggu sampai saya bilang "lanjut".**
1. **Tahap 1, dua pilihan:** dua susunan yang benar-benar berbeda (A dan B). Untuk masing-masing: denah Farm Lv7 dan Lv9, jarak dari kandang ke pabriknya, kelebihan dan kekurangannya, dan hasil pemeriksa.
   Tutup dengan saran kamu, A atau B. Saya yang memilih.
2. **Tahap 2, denah final:** `Panen_Jaya_27_Kandang.json` yang lolos pemeriksa, denah Lv6, Lv7, Lv8, dan Lv9, dan dua gambar suasana (Lv7 dan Lv9) dengan sudut pandang yang sama seperti `suasana_lv7.jpg` dan
   `suasana_lv9.jpg`.

## A. Ukuran kandang sesudah di-upgrade

Pagar dan bangunan = lebar (x) × dalam (z), dalam meter.

| Tingkat | Ayam: pagar | Ayam: bangunan | Bisa dibeli di | Sapi: pagar | Sapi: bangunan | Bisa dibeli di |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 3,8 × 3,3 | 2,1 × 1,4 | Farm Lv7 | 5,0 × 4,0 | 2,1 × 1,4 | Farm Lv6 |
| 2 | 4,4 × 3,5 | 2,7 × 1,8 | Farm Lv7 | 5,4 × 4,2 | 2,8 × 1,8 | Farm Lv6 |
| 3 | 5,0 × 3,8 | 3,0 × 2,3 | Farm Lv7 | 5,8 × 4,3 | 3,1 × 2,1 | Farm Lv6 |
| 4 | 5,8 × 4,2 | 4,2 × 2,6 | Farm Lv7 | 6,2 × 4,5 | 4,0 × 2,4 | Farm Lv8 |
| 5 | 6,6 × 4,7 | 5,7 × 3,1 | Farm Lv9 | 7,6 × 5,0 | 5,4 × 2,6 | Farm Lv9 |

- Di setiap level farm, sediakan tempat untuk **tingkat terbesar yang sudah bisa dibeli** di level itu.
- `titik` adalah tengah sisi pagar tempat peti berdiri. Titik ini tidak bergeser saat di-upgrade; pagarnya tumbuh menjauhinya. Ayam tumbuh ke selatan, barat, dan timur. Sapi tumbuh menjauhi pintunya, ke
  utara, dan ke selatan.
- **Ayam:** pintu dan peti selalu di utara. Petak ambil di `barat` atau `timur` peti.
- **Sapi:** pintu dan peti di `barat` atau `timur`, pilihanmu. Petak ambil di `utara` atau `selatan` peti.
- Peti ayam 1,82 × 0,97 m dan petaknya 1,4 × 1,0 m. Peti sapi 0,96 × 1,52 m dan petaknya 1,1 × 1,0 m. Semuanya di luar pagar kandang. Pemeriksa menghitung letaknya dari `titik`.

## B. Jarak
Semua diukur pada ukuran terbesar di level itu.
- Pagar dan peti kandang baru ke bangunan, kandang lama, peti, stan, dan ban berjalan: **minimal 1 m**.
- Ke petak mana pun (OLAH, ADON, TARUH, dan lainnya): minimal 0,6 m, supaya pemain tidak berdiri di dua petak sekaligus.
- Ke pagar farm dan ke sawah: minimal 0,6 m.
- Jalan kaki dari petak ambil ke pabriknya: sapi 3–12 m, ayam 3–14 m.
- Jalan angkut yang sudah ada tidak boleh buntu, dan paling banyak menjadi 2,5 m lebih jauh.

## C. Tempat yang tidak boleh dipakai
- Tempat pembeli dan kasir, dan tempat truk di utara.
- Di Farm Lv9: lahan festival dan rumah (x 12,2–36, z −11 sampai −2,2, dan x 24,9–36, z −2,2 sampai 9,4), juga petak FESTIVAL.
- Batas tepatnya ada di `dilarang` di `data_27.json`.

## D. Yang boleh dan tidak boleh diubah
- **Tetap di tempatnya:** semua bangunan, kandang lama, stan, sawah, petak, dan pagar farm.
- **Hiasan boleh dipindah** kalau terkena kandang baru. Menghapus hiasan paling banyak 8 per level.
- Pabrik Keju pindah di Farm Lv8 dan Lv9, jadi **kandang sapi boleh ikut pindah di Lv8 dan Lv9**. Tidak boleh pindah di Lv7.
- Dapur Kue tidak pernah pindah, jadi **kandang ayam boleh pindah paling banyak satu kali**, di Lv8 atau Lv9.

## E. Kamera
- Kamera melihat dari selatan, condong 53°. Benda di belakang (utara) bangunan tinggi tertutup. Petak ambil tidak boleh tertutup bangunan, dan kandang baru tidak boleh menutupi petak lain.
- Layar HP tegak memperlihatkan kira-kira 10 m lebar dan 20 m dalam di sekitar pemain.

## F. Format `Panen_Jaya_27_Kandang.json`

```json
{ "level": {
  "6": { "sapi": { "titik": [x, z], "pintu": "barat | timur", "petak": "utara | selatan" }, "hiasan_pindah": {} },
  "7": { "sapi": { "titik": [x, z], "pintu": "barat | timur", "petak": "utara | selatan" },
         "ayam": { "titik": [x, z], "petak": "barat | timur" },
         "hiasan_pindah": { "nomor": [x, z], "nomor lain": null } } } }
```

- Isi `x`, `z`, dan pilihannya sendiri. Meter game: **x ke timur, z ke selatan**.
- `hiasan_pindah`: nomor hiasan (`no` di `data_27.json`, berlaku untuk level itu saja) → titik tengahnya yang baru `[x, z]`, atau `null` kalau dihapus. Arah hadapnya tidak berubah.
- Isi keempat level: 6, 7, 8, dan 9.

## G. Sebelum menyerahkan
Jalankan `python3 periksa_denah_27.py Panen_Jaya_27_Kandang.json` sampai keluar **LOLOS**, lalu tempelkan hasilnya. Jangan mengubah pemeriksa atau berkas datanya. Kalau tidak bisa menjalankannya, katakan terus
terang; jangan menulis LOLOS tanpa menjalankannya. Buat denahnya dengan `python3 gambar_denah_27.py Panen_Jaya_27_Kandang.json hasil`. Pemeriksa hanya memeriksa ukuran, jarak, dan jalan. Kerapian dan
kemudahan dibaca adalah tugasmu.

Serahkan satu ZIP berisi JSON, empat denah, dan dua gambar suasana.
