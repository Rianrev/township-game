"""Satu ZIP untuk ChatGPT: prompt (BACA_DULU.md) dan semua lampiran. Pakai: python3 prompt_chatgpt/buat_paket.py <22 | 23 | 24 | 25 | 26 | 27> <keluaran.zip>
Untuk tugas baru, tambahkan ke TUGAS, dan ke MODEL kalau tugasnya membuat model (lampirannya lain daripada tugas hiasan)."""
import glob, os, sys, zipfile
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TUGAS = {'22': ('22_hiasan_lv1-7.md', '22_hiasan'), '23': ('23_hiasan_papan.md', '23_hiasan_papan'), '24': ('24_panggung_festival.md', '24_panggung'), '25': ('25_rumah_petani.md', '25_rumah'), '26': ('26_peta_tumbuh.md', '26_peta'), '27': ('27_kandang_pabrik.md', '27_kandang')} # prompt, folder lampiran
NO = sys.argv[1]; PROMPT = 'prompt_chatgpt/' + TUGAS[NO][0]
LAMPIRAN = {'': [f'prompt_chatgpt/{TUGAS[NO][1]}/*', 'assets/models/tugas21/Palet_21.png', 'assets/models/tugas21/Panen_Jaya_21_Peta.json'], 'GLB/': ['assets/models/tugas21/GLB/*.glb']}
NAMA_LAIN = {'preview/51_hiasan_semua_level.jpg': 'hiasan_sekarang.jpg'}
PENGANTAR = '''# Baca dulu: tugas untuk game "Panen Jaya"

Berkas ini adalah permintaan saya, dan semua lampirannya ada di ZIP yang sama. Baca sampai habis, buka gambar dan `zona_%s.json`, lalu mulai dari **Tahap 1**.
Jawab dalam bahasa Indonesia.

"Panen Jaya" adalah game arcade idle pertanian 3D (three.js) yang dimainkan di HP tegak. Bertindaklah sebagai penata taman dan level designer-nya.
Gayanya kartun 3D hangat dan membulat, dengan warna bersih dan rumput hijau. Kamera: perspektif dari selatan, condong 53°, jarak ±24 m, FOV 36°.

---

''' % NO
MODEL = { # tugas model: lampiran per folder ZIP, berkas yang namanya diganti
    '24': ({'': ['prompt_chatgpt/24_panggung/*'],
            'GLB/': ['assets/models/tugas18/GLB/shop_5.glb', 'assets/models/tugas17/GLB/bakery_5.glb', 'assets/models/tugas18/GLB/upgrade_board.glb', 'assets/characters/tugas02/Nara_Mobile.glb']
                    + [f'assets/models/tugas21/GLB/{n}.glb' for n in ('gazebo', 'banner_pole', 'lamp_post', 'fruit_crates')],
            'Ikon_contoh/': ['assets/models/tugas18/Ikon/*.png', 'assets/models/tugas17/Ikon/bakery.png']},
           {'assets/models/tugas18/Ukuran.json': 'Ukuran_contoh.json'}),
    '25': ({'': ['prompt_chatgpt/25_rumah/*'],
            'GLB/': ['assets/models/tugas18/GLB/shop_5.glb', 'assets/models/tugas17/GLB/bakery_5.glb', 'assets/models/tugas18/GLB/upgrade_board.glb', 'assets/characters/tugas02/Nara_Mobile.glb',
                     'assets/models/tugas13/GLB/house_1.glb', 'assets/models/tugas13/GLB/house_4.glb']
                    + [f'assets/models/tugas21/GLB/{n}.glb' for n in ('gazebo', 'pond', 'flower_bed', 'garden_fence', 'tree_3', 'bench', 'lamp_post')],
            'Ikon_contoh/': ['assets/models/tugas18/Ikon/*.png', 'assets/models/tugas17/Ikon/bakery.png']},
           {'assets/models/tugas18/Ukuran.json': 'Ukuran_contoh.json'}),
}
if NO in MODEL:
    LAMPIRAN, NAMA_LAIN = MODEL[NO]
    PENGANTAR = '''# Baca dulu: tugas model 3D untuk game "Panen Jaya"

Berkas ini adalah permintaan saya, dan semua lampirannya ada di ZIP yang sama. Baca sampai habis, buka gambar dan GLB contohnya, lalu mulai dari **Tahap 1**.
Jawab dalam bahasa Indonesia.

"Panen Jaya" adalah game arcade idle pertanian 3D (three.js) yang dimainkan di HP tegak. Bertindaklah sebagai pembuat model 3D low-poly-nya (Blender, ekspor GLB).
Kamera: perspektif dari selatan, condong 53°, jarak ±24 m, FOV 36°.

---

'''
if NO in ('26', '27'): # tugas tata letak: hanya folder lampirannya
    LAMPIRAN, NAMA_LAIN = {'': [f'prompt_chatgpt/{TUGAS[NO][1]}/*']}, {}
    PENGANTAR = PENGANTAR.replace(f'buka gambar dan `zona_{NO}.json`', {'26': 'buka gambar dan `ukuran_26.json`', '27': 'buka gambar, `tingkat_27.json` dan `data_27.json`'}[NO]).replace('penata taman dan level designer-nya', 'level designer-nya')
with zipfile.ZipFile(sys.argv[2], 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('BACA_DULU.md', PENGANTAR + open(f'{R}/{PROMPT}', encoding='utf8').read())
    for d, pola in LAMPIRAN.items():
        for p in pola:
            files = sorted(f for f in glob.glob(f'{R}/{p}') if os.path.isfile(f)); assert files, p
            for f in files: z.write(f, d + os.path.basename(f))
    for f, n in NAMA_LAIN.items(): z.write(f'{R}/{f}', n)
    print(len(z.namelist()), 'berkas')
