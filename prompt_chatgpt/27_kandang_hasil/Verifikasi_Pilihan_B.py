"""Jalankan: python3 Verifikasi_Pilihan_B.py /path/ke/folder/Tugas_27_Kandang_Pabrik
Sumber tidak diubah. Pemeriksa bawaan disalin persis ke folder sementara.
"""
import json, pathlib, tempfile, shutil, subprocess, sys, importlib.util, math, copy
BASE=pathlib.Path(sys.argv[1]).resolve()
FINAL=pathlib.Path(__file__).resolve().parent/'Panen_Jaya_27_Kandang.json'
J=json.loads(FINAL.read_text(encoding='utf8'))
source=json.loads((BASE/'data_27.json').read_text(encoding='utf8'))
D=copy.deepcopy(source)
def geser(b,dx,dz):return [round(b[0]+dx,3),round(b[1]+dx,3),round(b[2]+dz,3),round(b[3]+dz,3)]
for n, kelompok in J['pergeseran_kandang_lama'].items():
 for jenis,p in kelompok.items():
  dx,dz=p['delta_x'],p['delta_z'];q=D['level'][n];B=q['benda']
  names=['Kandang sapi lama','Peti susu lama','Petak ambil susu lama'] if jenis=='sapi' else ['Kandang ayam lama','Peti telur lama','Petak ambil telur lama']
  old=[B[k] for k in names]
  for k,b in zip(names,old):B[k]=geser(b,dx,dz)
  q['penghalang']=[geser(b,dx,dz) if b in old else b for b in q['penghalang']]
with tempfile.TemporaryDirectory() as tmp:
 T=pathlib.Path(tmp)
 for f in ('periksa_denah_27.py','tingkat_27.json'):shutil.copy2(BASE/f,T/f)
 (T/'data_27.json').write_text(json.dumps(D,ensure_ascii=False),encoding='utf8')
 subprocess.run([sys.executable,str(T/'periksa_denah_27.py'),str(FINAL)],check=True)
 spec=importlib.util.spec_from_file_location('P',T/'periksa_denah_27.py');P=importlib.util.module_from_spec(spec);spec.loader.exec_module(P)
 print('Tambahan: bandingkan semua rute lama terhadap data asli (sebelum geser).')
 for n,L in J['level'].items():
  q=source['level'][n]; x=D['level'][n]; F=q['pagar']
  original=P.Jalan(F,q['penghalang']+[o['kotak'] for o in q['hiasan'] if not o['datar']])
  H=[]; H_all=[]
  for o in x['hiasan']:
   b=o['kotak']; v=L.get('hiasan_pindah',{}).get(str(o['no']),'keep')
   if v is None:continue
   if v!='keep':
    c=P.mid(b);b=geser(b,v[0]-c[0],v[1]-c[1])
   H_all.append((o,b))
   if not o['datar']:H.append(b)
  K=[P.kandang(j,L[j],[t for t in P.T[j] if t['farm']<=int(n)][-1]) for j in ('sapi','ayam') if j in L]
  now=P.Jalan(F,x['penghalang']+H+[k[s] for k in K for s in ('pagar','peti')]); changes=[]
  for a,b in P.rute(q['benda']):
   d0=original.jarak(P.mid(q['benda'][a]),P.mid(q['benda'][b]));d1=now.jarak(P.mid(x['benda'][a]),P.mid(x['benda'][b]))
   assert d1 is not None and (d0 is None or d1<=d0+2.5+1e-8), (n,a,b,d0,d1)
   if d0 is not None:changes.append(d1-d0)
  # Tambahan: cek kandang lama yang dipindah, termasuk peti/petak, terhadap objek tetap.
  for jenis in J['pergeseran_kandang_lama'].get(n,{}):
   B=x['benda']; names=['Kandang sapi lama','Peti susu lama','Petak ambil susu lama'] if jenis=='sapi' else ['Kandang ayam lama','Peti telur lama','Petak ambil telur lama']
   parts=[B[k] for k in names]; other=[b for b in x['penghalang'] if b not in parts]
   assert all(min(b[0]-F['x0'],F['x1']-b[1],b[2]-F['z0'],F['z1']-b[3])>=.59 for b in parts)
   assert all(P.sela(a,b)>=.99 for a in parts[:2] for b in other)
   assert all(P.sela(parts[2],b)>=.59 for b in other)
   assert all(P.sela(a,b)>=.01 for a in parts for b in x['dilarang'].values())
   assert all(P.sela(a,B['Sawah'])>=.59 for a in parts)
   assert all(P.sela(a,b)>=.59 for a in parts for k,b in B.items() if k.startswith('Petak') and k not in names)
   assert all(P.sela(a,b)>=.2-.01 if o['model'].startswith('tree') else P.sela(a,b)>=.01 for a in parts for o,b in H_all)
  print(f"Lv{n}: {len(changes)} rute; maksimum tambahan {max(0,max(changes)):.2f} m; hiasan dihapus {sum(v is None for v in L.get('hiasan_pindah',{}).values())}")
 print('LOLOS pemeriksaan tambahan.')
