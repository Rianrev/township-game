"""Satu ZIP untuk ChatGPT: prompt (BACA_DULU.md) dan semua lampiran. Pakai: python3 prompt_chatgpt/buat_paket.py <keluaran.zip>
Untuk tugas baru, ganti PROMPT, PENGANTAR, dan LAMPIRAN."""
import glob, os, sys, zipfile
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PROMPT = 'prompt_chatgpt/22_hiasan_lv1-7.md'
LAMPIRAN = {'': ['prompt_chatgpt/22_hiasan/*', 'assets/models/tugas21/Palet_21.png', 'assets/models/tugas21/Panen_Jaya_21_Peta.json'], 'GLB/': ['assets/models/tugas21/GLB/*.glb']}
NAMA_LAIN = {'preview/51_hiasan_semua_level.jpg': 'hiasan_sekarang.jpg'}
PENGANTAR = '''# Baca dulu: tugas untuk game "Panen Jaya"

Berkas ini adalah permintaan saya, dan semua lampirannya ada di ZIP yang sama. Baca sampai habis, buka gambar dan `zona_22.json`, lalu mulai dari **Tahap 1**.
Jawab dalam bahasa Indonesia.

"Panen Jaya" adalah game arcade idle pertanian 3D (three.js) yang dimainkan di HP tegak. Bertindaklah sebagai penata taman dan level designer-nya.
Gayanya kartun 3D hangat dan membulat, dengan warna bersih dan rumput hijau. Kamera: perspektif dari selatan, condong 53°, jarak ±24 m, FOV 36°.

---

'''
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('BACA_DULU.md', PENGANTAR + open(f'{R}/{PROMPT}', encoding='utf8').read())
    for d, pola in LAMPIRAN.items():
        for p in pola:
            files = sorted(f for f in glob.glob(f'{R}/{p}') if os.path.isfile(f)); assert files, p
            for f in files: z.write(f, d + os.path.basename(f))
    for f, n in NAMA_LAIN.items(): z.write(f'{R}/{f}', n)
    print(len(z.namelist()), 'berkas')
