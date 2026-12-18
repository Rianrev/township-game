# Revisi tugas 08A: pintu hasil kandang ayam pindah ke belakang

(Tempel di chat ChatGPT yang sama dengan tugas 08A.)

Terima kasih, kelima kandang ayam sudah bagus. Tapi pintu hasilnya masih di **depan**, padahal di denah baru
(`12_usulan_kolom_produk.png`) meja telur ada di **belakang** kandang (−Z). Kalau model diputar 180°, kamera melihat sisi
belakang yang polos. Tolong revisi kelima model (`coop_1`–`coop_5`) dari file `.blend` yang sama:

1. **Fasad depan (+Z) tetap seperti sekarang** (pintu besar, jendela, hiasan), karena itu yang dilihat kamera. Pintu depan
   boleh tetap ada sebagai hiasan atau ditutup (pintu kandang biasa), tapi **tidak** dipakai untuk ban berjalan.
2. **Pintu hasil pindah ke tengah dinding belakang (−Z):** bukaan gelap, alas di tanah, lebar minimal 0,7, tinggi minimal 0,8
   (Lv1 boleh 0,6 × 0,5), dengan kanopi atau bingkai berwarna. Ban berjalan (lebar 0,6, permukaan y 0,37) keluar dari sini
   ke arah −Z.
3. **Titik asal pindah** ke tanah di tengah belakang, tepat di luar pintu hasil. Badan bangunan ke depan (+Z). Dinding
   belakang kira-kira di z +0,09; tidak ada bagian yang lewat z −0,15. Empty `ProductExit` di x 0, y 0,38, z +0,05.
4. **Bagian belakang dibuat rendah:** dalam 1,2 dari dinding belakang tingginya maks 2,0 (misalnya atap miring yang turun ke
   belakang), supaya ban berjalan dan wadah di belakang kandang tetap terlihat dari kamera game. Silo dan bagian tinggi
   pindah ke samping atau depan, tidak di belakang.
5. Dinding belakang jangan polos: beri papan kayu, jendela kecil, atau kotak sarang, karena dari kamera bagian atasnya
   tetap terlihat.
6. Ukuran, batas lebar, segitiga, material, dan palet tetap sama seperti tugas 08 sebelumnya.

**Uji:** kelima bangunan berjajar dari kamera game (53°, jarak 24 m, FOV 36°), dengan ban berjalan dummy sepanjang 1,8 keluar
dari pintu hasil ke arah −Z, wadah telur dummy di ujungnya, dan Nara berdiri di samping wadah. Ban berjalan, wadah, dan
Nara harus terlihat, tidak tertutup bangunan. Tambahkan juga tampak belakang.

**Serahkan:** `.glb`, `.blend`, gambar uji, dan catatan teknis dengan ukuran baru (z min/maks dan `ProductExit` tiap level).
Setelah ini lanjut ke tahap 2 (`barn_1`–`barn_5`) dengan pintu hasil di **sisi kiri** (−X) seperti tertulis di prompt 08.
