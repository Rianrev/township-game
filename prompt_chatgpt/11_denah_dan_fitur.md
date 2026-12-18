# Prompt 11: minta rekomendasi denah dan fitur ke ChatGPT

Cara pakai: buka chat baru di ChatGPT, lampirkan gambar `11_denah_sekarang.png` (dan boleh 1–2 tangkapan layar game dari
HP), lalu salin semua teks di bawah garis.

---

Saya sedang membuat game 3D di browser/HP bernama **Panen Jaya** (idle arcade, three.js). Karakter dan gaya visualnya
dibuat bersamamu sebelumnya (paket "Pasar Pagi": Nara/Raka, pembeli Bimo/Lila/Sari/Joko, pegawai, kasir). Sekarang saya
butuh rekomendasi **denah tempat main** dan **urutan fitur** berikutnya. Gambar terlampir adalah denah sekarang, tampak
atas, berskala dalam meter.

## Cara main sekarang
- Pemain berjalan dengan joystick (4,2–6,6 m/detik). Barang ditumpuk di punggung (padi, telur, susu; kapasitas tas 8–150).
- Barang diambil otomatis saat pemain menginjak petaknya: panen padi di sawah, petak AMBIL TELUR di depan kandang ayam,
  petak AMBIL SUSU di depan peternakan sapi.
- Barang ditaruh di **rak** pasar dengan berdiri di petak TARUH di depan rak. Tiap rak hanya menerima produknya sendiri.
- Pembeli masuk dari jalan lewat gerbang, jalan di belakang rak, mengambil barang dari belakang rak ke keranjang, antre di
  salah satu dari 4 kasir, membayar, lalu pulang. Uang langsung terbang ke dompet.
- Uang dipakai di **petak beli/upgrade** (kotak kuning): berdiri di atasnya untuk membayar sedikit demi sedikit.
- Pegawai (sawah, kandang ayam, sapi) bekerja otomatis: mengambil barang lalu membawanya ke raknya. Ada upgrade kecepatan
  dan tas tiap pegawai, Pegawai Kasir, Kecepatan Kasir, Tambah Kasir (sampai 4).
- Upgrade tanpa batas: Perluas Sawah, Pupuk, Meja (rak) Padi/Telur/Susu (Lv1–8 punya model sendiri), Tambah Ayam/Sapi,
  Pakan, Upgrade Kandang (5 tingkat model).
- **Perluas Farm** (8 level) memperluas pagar ke timur dan ke selatan (lihat garis tipis Lv2–Lv8 di gambar).
- Kamera dari atas-depan (sudut 53°, jarak ±24 m, FOV 36°) mengikuti pemain. Layar HP tegak, jadi yang terlihat
  kira-kira 14 m lebar × 20 m dalam di sekitar pemain.

## Posisi sekarang (x ke timur, z ke selatan, meter)
- Pagar Farm Lv1: x −15,5..3,4, z −11..11. Farm Lv8: x −15,5..35, z −11..23. Jalan di z −13,2, gerbang x −3..1.
- Balai desa (−8,5, −9,4). Kasir 1–4: meja di x −1,4 / 0,5 / 2,4 / 4,3, z −7,4; antrean memanjang ke selatan.
- Rak di z 0: padi x −2,4, telur x 1,2, susu x 4,8 (rak 2,1 × 1,1 m, Lv5–8 lebih lebar ±3,2 m). Petak TARUH di z 1,6.
- Kandang ayam di tengah x 11,2, pagar depan z 4 (Lv1 3,8 × 3,3 m, Lv5 7 × 4,8 m). Petak AMBIL TELUR (11,2, 4,75).
- Peternakan sapi di tengah x 20, pagar depan z 4 (Lv1 4,4 × 3,6 m, Lv5 7 × 4,7 m). Petak AMBIL SUSU (20, 4,65).
- Sawah mulai di (−3,5, 6,6): awalnya 4 × 3 petak (1 m), tumbuh sampai 10 × 16.
- Petak upgrade umum di barat laut (x −11..−5, z −7,5..−2,4). Petak upgrade kandang di z 6,6 dan 8,6 di depan tiap kandang.
- Ukuran petak beli 2,2 × 1,7 m.

## Masalah yang ingin saya perbaiki
1. Peternakan sapi terlalu jauh dari rak susu (±15 m tiap jalan).
2. Saat membawa susu ke rak, pemain melewati petak AMBIL TELUR, jadi telur ikut terambil tanpa sengaja.
3. Secara umum saya ingin tiap produk punya alur yang jelas dan pendek (sumber → rak), tanpa jalur yang saling memotong.

## Fitur yang direncanakan (urutan belum pasti)
- **Penggilingan padi**: padi → beras (rak beras baru, harga lebih tinggi). Nanti rantai lain: susu → keju, telur + beras → kue.
- Tanaman baru (jagung untuk pakan ayam, tebu, sayur), hewan baru (kambing, lebah/madu, kolam ikan).
- Truk/papan pesanan ("kirim 50 telur + 30 susu dalam 3 menit" untuk bonus).
- Dekorasi yang memberi bonus produksi di sekitarnya.
- Penghasilan saat offline, prestise "Panen Raya" (reset untuk bonus permanen), misi/hadiah harian, event.
- Efek "juice": partikel, perayaan milestone, suara combo.

## Batasan
- Game idle arcade untuk HP: jalan kaki singkat, petak cukup besar untuk diinjak, tidak ada yang tertutup bangunan tinggi
  dari sudut kamera (kamera di selatan menghadap utara).
- Pembeli tetap datang dari jalan di utara lewat gerbang dan membayar di kasir.
- Area bertambah bertahap lewat Perluas Farm. Area yang terbuka di awal (Farm Lv1) harus terasa lengkap.
- Desain harus orisinal: boleh mengambil prinsip umum game sejenis, tapi jangan meniru denah atau aset game tertentu.
- Rak tetap satu per produk, bisa ditambah untuk produk baru.

## Yang saya minta darimu
1. **Analisis singkat** denah sekarang: apa yang membuat jalan pemain panjang atau membingungkan.
2. **2 pilihan denah baru** (misalnya "zona per produk" dan "pasar di tengah"). Untuk tiap pilihan:
   - gambar denah tampak atas dengan grid meter, gaya diagram yang jelas (bukan render 3D), memakai sistem koordinat yang
     sama dengan gambar terlampir;
   - **tabel posisi** semua objek: nama, x, z, lebar, dalam, arah hadap, dibuka di Farm Lv berapa;
   - jarak jalan kaki sumber → rak untuk padi, telur, susu (meter);
   - di mana fitur baru nanti diletakkan (penggilingan, rak beras, tanaman/hewan baru, truk pesanan), dan di Farm Lv berapa.
3. **Aturan petak ambil**: usulan agar barang tidak terambil tanpa sengaja (misalnya posisi petak, atau mengambil hanya saat
   pemain berhenti), beserta kelebihan dan kekurangannya.
4. **Urutan fitur** yang kamu sarankan untuk 5 tahap berikutnya, dengan alasan singkat (apa yang membuat pemain betah) dan
   perkiraan kapan pemain membukanya (menit ke berapa).
5. Pilihan mana yang kamu rekomendasikan, dan kenapa.

Tulis jawaban dalam bahasa Indonesia. Tabel posisi tolong dibuat lengkap, karena akan langsung dipakai untuk mengubah game.
