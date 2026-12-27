# Cara memakai prompt ChatGPT untuk aset Panen Jaya

**Mulai tugas 22: satu file saja.** Prompt dan semua lampiran digabung dalam satu ZIP (`python3 prompt_chatgpt/buat_paket.py <nomor tugas> <keluaran.zip>`). Pemilik cukup
melampirkan ZIP itu di chat baru dan menulis "Buka ZIP ini, baca BACA_DULU.md, lalu kerjakan". Langkah di bawah ini berlaku untuk tugas 01–21.

1. Buka chat baru di ChatGPT untuk setiap file tugas (chat yang panjang membuat gaya melenceng).
2. Lampirkan `Referensi_6_Karakter.png` dari paket Pasar Pagi. Untuk bangunan dan lingkungan (05–10, 13), lampirkan juga
   `Referensi/Pasar_Pagi.png`. (`assets/models/assets.glb`, model Blender lama, sudah dihapus 19 Des 2026; untuk tugas 13
   lampirkan GLB tugas 09 yang disebut di tugasnya sebagai acuan gaya dan ukuran.) Untuk 05–10, lampirkan juga denah baru `prompt_chatgpt/12_usulan_kolom_produk.png`. Kalau ChatGPT bisa membaca file, lampirkan juga GLB karakter yang paling mirip sebagai acuan skala.
3. Tempel isi `01_prompt_dasar.md`, lalu langsung di bawahnya tempel SATU file tugas (`02_...`, `03_...`, dan seterusnya).
4. Minta hasil dalam satu ZIP: `.blend`, `.glb`, gambar pratinjau, dan catatan (jumlah segitiga, ukuran, nama tulang/klip
   atau penanda). Kirim ZIP itu ke Claude Code; Claude yang memasang dan menguji di game.
5. Tugas 07, 08, dan 10 dikerjakan bertahap: ChatGPT berhenti setelah tiap tahap. Periksa hasilnya, lalu ketik "lanjut"
   di chat yang sama (atau minta perbaikan dulu).

## Daftar tugas
| File | Isi |
| --- | --- |
| `02_tugas_klip_lari.md` | klip lari + cara membawa barang untuk keenam karakter Pasar Pagi |
| `03_tugas_pegawai.md` | empat pegawai (sawah, kandang ayam, sapi, kasir) |
| `04_tugas_kit_pembeli.md` | kit pembeli modular yang diacak game |
| `05_barang_hewan.md` | padi, telur, susu, wadah telur dan susu, ayam, sapi |
| `06_sawah.md` | petak tanah sawah dan tanaman padi (3 tahap tumbuh) |
| `07_pasar_kasir.md` | meja pasar Lv1–8, meja kasir |
| `08_kandang.md` | kandang ayam Lv1–5, kandang sapi Lv1–5, ban berjalan |
| `09_lingkungan.md` | balai desa, truk, pohon, semak, jerami, pagar, warna tanah |
| `10_petak_papan.md` | gaya petak di tanah, papan nama, ikon (opsional) |
| `13_desa_hidup.md` | desa prosedural di luar pagar: rumah, kendaraan, hiasan desa, pohon kelapa/pisang, burung, kupu-kupu (3 tahap) |
| `14_peta_desa_farm.md` | peta penempatan desa dan tanaman dalam farm (koordinat JSON), lampiran di `14_peta/` |
| `15_penggilingan.md` | penggilingan padi Lv1–5, karung beras, palet beras, ikon (2 tahap) |
| `16_pabrik_keju.md` | pabrik keju Lv1–5, roda keju, palet keju, ikon (2 tahap; lampirkan GLB tugas 15, `Panen_Jaya_05.glb`, `Nara_Mobile.glb`) |
| `17_dapur_kue.md` | dapur kue Lv1–5, kue, palet kue, ikon (2 tahap; lampirkan GLB tugas 16, `Panen_Jaya_05.glb`, `Panen_Jaya_08C.glb`, `Nara_Mobile.glb`) |
| `18_toko_olahan.md` | bangunan Toko Olahan Lv1–5, papan upgrade, ikon (3 tahap; lampirkan `18_skema_toko.png`, `creamery_5.glb`, `bakery_5.glb`, `stall_8.glb`, `Nara_Mobile.glb`) |
| `19_upgrade_pegawai.md` | bentuk upgrade pegawai: gerobak, sepeda kargo, traktor mini, robot, drone, portal, klip, ikon (3 tahap; lampirkan `Pegawai_Sawah.glb`, `Nara_Mobile.glb`, `Panen_Jaya_05.glb`, `Panen_Jaya_06.glb`, `rice_sack.glb`, `cheese.glb`) |
| `20_ufo_panen.md` | UFO Panen, bentuk terakhir pegawai, dan ikon (2 tahap; lampirkan `worker_drone.glb`, `worker_robot.glb`, `Nara_Mobile.glb`, `Panen_Jaya_05.glb`, `rice_sack.glb`, `cheese.glb`) |
| `21_hiasan_farm.md` | denah hiasan Farm Lv8 dan Lv9, 15 hiasan baru, perombakan 18 hiasan lama dan pohon (4 tahap; lampiran di `21_hiasan/`, ditambah GLB lama tugas 09 dan 13) |
| `22_hiasan_lv1-7.md` | denah hiasan Farm Lv1–7, calon Toko Olahan, bekas meja padi, sawah yang belum dibeli (2 tahap; satu ZIP dari `buat_paket.py`). Versi dengan petak upgrade di tanah |
| `23_hiasan_papan.md` | denah hiasan Farm Lv1–9 versi upgrade hanya di papan (yang dipakai game sekarang), empat tempat kosong (2 tahap; satu ZIP dari `buat_paket.py`) |

Urutan yang disarankan: 02 (wajib sebelum karakter dipasang) → 04 → 03 → 05 → 06 → 07 → 08 → 09 → 10.
Tata letak farm memakai denah baru "kolom produk" (`12_usulan_kolom_produk.png`): sawah maks 9 × 9 di belakang meja
padi, kandang ayam di depan meja telur dengan pintu hasil di belakang, kandang sapi di kanan meja susu dengan pintu hasil
di kiri. Model lama di `assets.glb` hanya acuan ukuran, bukan acuan letak.
