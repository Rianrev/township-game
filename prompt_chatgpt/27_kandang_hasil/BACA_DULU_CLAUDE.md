# Panen Jaya — Tugas 27 final (Pilihan B)

Keputusan desain: **Pilihan B telah disetujui pengguna**. Implementasikan dua kandang khusus pabrik dengan koordinat yang disediakan. Ini tugas tata letak dan pemisahan sumber bahan, bukan pembuatan GLB.

## Sumber koordinat

Gunakan `Panen_Jaya_27_Kandang.json` sebagai sumber kebenaran, bukan mengukur ulang gambar.
- Koordinat meter game: x positif ke timur; z positif ke selatan.
- `level[n].sapi` dan `level[n].ayam` menentukan titik jangkar tengah sisi pagar yang menghadap peti.
- Sapi pabrik terbuka di farm Lv6; ayam pabrik di Lv7. Mulai tingkat 1, upgrade sendiri-sendiri sampai tingkat 5.
- Pagar tumbuh menjauhi titik jangkar; peti/petak tetap pada titik yang diperiksa. Ayam menghadap utara, petak di barat; sapi mengikuti pintu dan petak pada JSON.
- Sapi pabrik hanya memasok petak **OLAH** pada Pabrik Keju. Ayam pabrik hanya memasok petak **ADON** pada Dapur Kue. Kandang lama tetap untuk penjualan langsung: stan telur/stan susu.
- Jangan menggabungkan stok sumber retail dengan sumber pabrik. Jangan mengganti ID/posisi objek secara kumulatif saat load atau upgrade.
- Hiasan: `hiasan_pindah` adalah ID `no` pada data asli level tersebut → koordinat **tengah baru**, bukan offset. Pertahankan rotasi/model awal. Tidak ada hiasan yang dihapus.

## Izin pemindahan kandang lama
Pengguna mengizinkan kandang lama dipindah. Di Lv6 dan Lv7 saja, kandang sapi jual lama, pagar, bangunan, conveyor, peti, petak ambil dan anak objeknya **semua** bergeser relatif terhadap posisi asli pada level itu dengan delta x = -3 m dan delta z = -4 m. Tidak ada rotasi baru. Di Lv8 dan Lv9, gunakan posisi asli level tersebut (delta 0), bukan posisi Lv7.
Ekstensi `pergeseran_kandang_lama` pada JSON mendokumentasikan ini. Jangan abaikan ekstensi tersebut. Kandang ayam jual lama tidak dipindahkan manual di level mana pun.

## Posisi jangkar kandang pabrik
| Farm | Sapi (x,z) | Pintu/petak sapi | Ayam (x,z) | Petak ayam |
|---|---|---|---|---|
| 6 | 17.5, 8.5 | timur/utara | belum terbuka | - |
| 7 | 17.5, 8.5 | timur/utara | -2, 16 | barat |
| 8 | 25, -4 | barat/selatan | -1.5, 21 | barat |
| 9 | 19, 10.5 | timur/selatan | -1.5, 21 | barat |

Kandang sapi pabrik relokasi saat peningkatan farm ke Lv8 dan Lv9; kandang ayam pabrik relokasi sekali di Lv8. Pertahankan progres upgrade kandang dan isi penyimpanan ketika relokasi. Kandang lama tidak kehilangan stok/progres ketika dipindah.

## Uji penerimaan
- Lihat `Hasil_Pemeriksaan.txt`: pemeriksa asli LOLOS pada salinan data yang mengakomodasi delta kandang lama dan pemeriksaan tambahan semua rute terhadap data asli LOLOS.
- Bila ingin mengulangi validasi: ekstrak ZIP tugas asli (yang berisi `periksa_denah_27.py`, `data_27.json`, `tingkat_27.json`) ke sebuah folder, lalu jalankan `python3 Verifikasi_Pilihan_B.py "/path/folder/tugas/asli"`. Skrip mempertahankan pemeriksa/data asli di tempatnya.
- Uji di runtime three.js: farm Lv6, Lv7, Lv8 dan Lv9, setiap tahap upgrade yang tersedia. Cek pickup, collision, jarak angkut, navigasi pembeli, festival, visibilitas kamera pada HP, dan stok terpisah.
- Uji save/load, relokasi antarlevel dan penyelesaian upgrade kandang (jangan duplikasi objek).
- Gambar denah memakai ukuran maksimal yang tersedia per level, bukan sekadar ukuran kandang saat dibeli. Kotak magenta = batas tiap tingkat kandang pabrik; cokelat = peti; hijau kebiruan = petak; tanda silang/garis biru = relokasi hiasan.
- Gambar suasana adalah **simulasi blok tata letak 3D** dengan geometri ilustratif, sudut selatan 53°, framing diperlebar agar dua kandang baru terlihat. Model visual dan jalur tanah perkiraan; bukan render runtime/aset asli. JSON tetap otoritatif.
