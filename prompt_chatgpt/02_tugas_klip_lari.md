# Tugas 02: klip lari dan cara membawa barang untuk Nara dan Raka

Di game, orang bergerak jauh lebih cepat daripada klip Walk (0,76 m/detik): pembeli 3,0–3,4, pegawai 3,3–6,6, dan pemain
4,2–6,6 m/detik (ukuran game; dalam skala paket kalikan 1,18). Klip Walk yang dipercepat 5× membuat kaki tergelincir.
Nara dan Raka akan menjadi karakter pemain yang dipilih sendiri oleh pemain, dan barang bawaannya ditumpuk di PUNGGUNG.

Untuk **Nara dan Raka**, tanpa mengubah Idle dan Walk:
1. **Run**: lari kecil yang ceria (jog), tangan berayun, badan condong ±8°, kepala stabil, ada fase kedua kaki sedikit
   melayang. Pada 1× langkahnya cocok dengan perpindahan **4,5 m/detik dalam skala paket**. Satu siklus (dua langkah)
   = 0,55 detik. Harus tetap enak dilihat dari 0,8× sampai 1,75× (game mengatur kecepatan putar sesuai kecepatan gerak).
2. **BackIdle** (3 dtk) dan **BackRun** (sama dengan Run): membawa tumpukan tinggi di punggung. Badan condong ke depan
   ±10°, kedua tangan memegang tali ransel di depan bahu, langkah sedikit lebih berat. Tambahkan tulang **StackSocket** di
   punggung atas (lihat prompt dasar). Uji dengan tumpukan kotak setinggi 1 m yang ditempel di StackSocket: tumpukan
   tidak menembus kepala, topi, atau kuncir Nara.
3. Hapus peti telur (`EggCrate`, `EggCrate_Raka`) dan klip CarryIdle/CarryWalk dari kedua GLB ini.
4. **Raka:** kombinasi kumis + kaus merah + overall biru + topi mirip tokoh game yang sangat terkenal. Hapus kumisnya dan
   beri ciri lain yang terbaca dari atas (misalnya handuk kecil di leher atau topi dengan warna/bentuk berbeda), tetap
   serasi dengan Nara sebagai pasangan petani.

Untuk **Bimo, Lila, Sari, dan Joko** (pembeli; tetap dipakai sebagai pembeli tetap/khusus):
5. Tambahkan **Run** seperti di atas, lalu ganti CarryIdle/CarryWalk menjadi **BasketIdle**, **BasketWalk**, dan
   **BasketRun** dengan keranjang belanja kosong (lihat prompt dasar, tulang **BasketTop**). Isi keranjang lama (roti, buah,
   telur, wortel) dihapus karena game mengisi keranjang dengan barang dagangannya sendiri. Pay tetap.

Serahkan: keenam `.glb` yang diperbarui (nama file sama), `.blend`-nya, video/GIF pendek Run, BackRun, dan BasketRun, serta
catatan panjang langkah (m) per siklus.
