# Tugas 10 — Integrasi petak, papan, ikon Panen Jaya
Baca spesifikasi_petak_papan.md dan Ukuran.json terlebih dahulu. Kerjakan pada proyek Three.js yang sekarang dan identifikasi implementasi pad, trigger, SignArea, status progres, emoji, sistem resource. Jangan merombak gameplay, logika pembelian, cooldown, penempatan atau collision; visual saja.
1. Load 4 GLB, cache, rakit ukuran existing menurut rumus (faktor 0,85 sekali). PadRim/PadFill dapat berubah per petak. Rim dan isi selalu menyambung; dash tiap 0,5 m. Gunakan instancing/merge bila perlu untuk HP.
2. Terapkan lima state, indikator waktu action dan fill kemajuan pembelian mengikuti data aktual. Label game pakai Poppins 700/400 SIL OFL. Simpan font lokal beserta lisensinya, tidak mengandalkan emoji OS atau font online.
3. Gunakan SignArea asli Tugas 07/09, transform lokal benar; implementasikan label produk dan 8 bintang sesuai level, BALAI DESA, nomor kasir aktual. Jangan geser marker lama.
4. Impor 21 PNG Ikon/, mapping ke resource game. Cache canvas, update label hanya ketika berubah. Tidak ada teks/ikon baked ke material GLB.
5. Uji desktop/mobile, state 0/60/100%, locked, alasan dinamis, font siap, semua ukuran, kinerja. Laporkan file diubah, hasil tes, screenshot kamera aktual, bagian belum diuji. Adaptasi ke API game tanpa mengubah semantik.
ZIP tidak menyertakan gambar pratinjau desain; diberikan terpisah. .blend adalah sumber kit modular; ikon PNG siap pakai.
