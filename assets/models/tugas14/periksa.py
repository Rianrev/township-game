"""Python 3.9+, tanpa dependensi. Jalankan python periksa.py di folder paket."""
from pathlib import Path
import json,math,itertools,collections
HERE=Path(__file__).resolve().parent
Z=json.loads((HERE/'zona.json').read_text(encoding='utf8'))
M={a['model']:a for a in Z['model']}
T={i:([v['kotak']] if v['kotak'] else v['petak']) for i,v in enumerate(Z['selalu_terpakai'],1)}
K={i:v['kotak'] for i,v in enumerate(Z['dicadangkan_nanti'],1)}
J=[a['kotak'] for a in Z['jalur_ramai']]
levels=[tuple(q[t] for t in ('x0','x1','z0','z1')) for q in Z['pagar_farm']['level']]
l,r,t,b=levels[-1]
buffer=(l-6.5,r+6.5,t,b+6.5)
world=(-60,75,-48,38)
small={'planter','garden_bed','bush_1','bush_2'}
trees={f'tree_{n}' for n in range(1,6)}
green=trees|{'bush_1','bush_2','hay'}
houses={f'house_{n}' for n in range(1,7)}
props=set(M)-green-houses
EPS=1e-7
def spin(x,z,a):
 c,s=round(math.cos(math.radians(a)),12),round(math.sin(math.radians(a)),12)
 return x*c+z*s,z*c-x*s
def transform(o,x,z):
 u,v=spin(x,z,o['rotasi'])
 return round(o['x']+u,9),round(o['z']+v,9)
def box(o,local=None):
 x,y,z,w=local if local is not None else M[o['model']]['kotak_lokal']
 X,Y=zip(*(transform(o,i,j) for i in (x,y) for j in(z,w)))
 return min(X),max(X),min(Y),max(Y)
def door(o):
 m=M[o['model']];x,z=m['pintu_lokal']
 return box(o,(x-.8,x+.8,z,max(m['kotak_lokal'][3],z)+1.3))
def gap(a,b):
 return max(b[0]-a[1],a[0]-b[1],b[2]-a[3],a[2]-b[3])
def margin(a,b):
 return min(a[0]-b[0],b[1]-a[1],a[2]-b[2],b[3]-a[3])
def level(o):
 x,z=o['x'],o['z']
 return next((i for i,b in enumerate(levels,1) if margin((x,x,z,z),b)>=-EPS),0)
def reserve(o):
 return [i for i,b in K.items() if gap(box(o),b)<=EPS]
def zone(o):return 'farm' if level(o) else 'desa'
def desc(o):return '%s(%s,%s)'%(o.get('model','kupu'),o['x'],o['z'])
def check(p,verbose=True):
 errors=collections.defaultdict(list)
 def chk(k,ok,*info):
  errors[k]
  if not ok:errors[k].append(' '.join(map(str,info)))
 D,F,B,U=[p[k] for k in ('desa','farm','burung','kupu')]
 chk('Struktur JSON',set(p)=={'versi','desa','farm','burung','kupu','catatan'} and p['versi']==1 and isinstance(p['catatan'],str))
 H=[o for o in D if o['model'] in houses]
 cnt=collections.Counter(level(o) for o in F)
 counts=[len(H),sum(o['model'] in props for o in D),sum(o['model'] in green for o in D),len(F),len(B),len(U)]
 for m,n in zip(counts,[45,90,150,80,10,12]):chk('Batas jumlah',m<=n,m,n)
 for i in range(1,10):chk('Kepadatan per level',(10<=cnt[i]<=15 if i==1 else 4<=cnt[i]<=8),i,cnt[i])
 # Kontrak koordinat dari Prompt 14 revisi jalan lebar.
 chk('Geometri acuan revisi 2',T[1][0][2:]==[-17.6,-11.2] and Z['jalan']['aspal_z']==[-16.4,-12.4] and Z['balai_desa']['pusat']==[-1,-19.4] and T[7][0]==[9.75,18.75,.5,8.7])
 lamps=sorted((o['x'],o['z']) for o in D if o['model']=='lamp_post')
 for x,z in lamps:chk('Tepi utara trotoar',abs(z+17.9)<=.2+EPS,x,z)
 for (x,_),(xx,_) in zip(lamps,lamps[1:]):
  # Satu pengecualian untuk halaman Balai Desa dan pikap.
  chk('Jarak lampu di luar T2 dan T3',9<=xx-x<=12 or (x<T[3][0][0] and xx>T[2][0][1]),x,xx)
 for o in D:
  if o['model']=='bench' and -21<o['z']<-17.6:chk('Bangku menghadap jalan',o['rotasi']==0,desc(o))
 for o in F:
  chk('Jarak ke T7 baru ≥ 0,30 m',gap(box(o),T[7][0])>=.30-EPS,desc(o))
 items=[]
 for region,obs in [('desa',D),('farm',F),('kupu',U)]:
  for o in obs:
   n=o.get('model','kupu');tag=desc(o);a=box(o) if n!='kupu' else (o['x'],o['x'],o['z'],o['z'])
   items.append((a,tag,n))
   chk('Struktur JSON',set(o)==({'x','z'} if region=='kupu' else {'model','x','z','rotasi'}|({'warna'} if n in houses else set())),tag)
   chk('Satuan dan presisi',all(math.isfinite(o[h]) and abs(o[h]-round(o[h],2))<EPS for h in ('x','z')),tag)
   if region=="kupu":chk("Titik kupu-kupu di K",all(gap(a,k)>EPS for k in K.values()),tag)
   if region!='kupu':
    chk('Model, rotasi dan warna',n in M and (o['rotasi'] in (0,90,180,270) or n in trees|{'bush_1','bush_2'}) and (n not in houses or o['warna'] in Z['warna_dinding_rumah']),tag)
   for i,rows in T.items():
    for y in rows:
     q=gap(a,y)
     chk('Jalan dan trotoar' if i==1 else 'Zona T2–T22',q>EPS,tag,'T'+str(i))
     if region=='farm' or (region=='kupu' and level(o)):chk('Jarak farm ke T ≥ 0,30 m',q>=.3-EPS,tag,i,q)
   for y in J:chk('Jalur ramai dan gerbang',gap(a,y)>EPS,tag)
   if region=='desa' or (region=='kupu' and not level(o)):
    chk('Batas desa',margin(a,world)>=-EPS,tag)
    chk('Pagar Lv9 dan pita 6,50 m',gap(a,buffer)>EPS,tag)
   else:
    lv=level(o)
    chk('Pagar saat muncul ≥ 0,60 m',lv>0 and margin(a,levels[lv-1])>=.6-EPS,tag,lv,margin(a,levels[lv-1]))
    if region=='farm':
     chk('Jenis tanaman farm',n in small|trees,tag)
     chk('Benda besar di K',n in small or not reserve(o),tag,reserve(o))
     if n in trees:
      chk('Pohon di tepi lahan',a[2]<=-8 or min(a[0]-l,r-a[1],levels[lv-1][1]-a[1])<=2.5,tag)
      for y in [v for i in T if i>=4 for v in T[i]]+[v for i,v in K.items() if i>=15]:
       if max(a[0],y[0])<=min(a[1],y[1]):
        chk('Pohon di selatan area aktif',not (0<=a[2]-y[3]<5),tag,y)
   if n in houses:
    chk('Arah dan batas rumah', (o['rotasi']==0 and a[3]<=-17.95) if a[3]<T[1][0][2] else o['rotasi']!=180, tag)
 for (a,ta,na),(b,tb,nb) in itertools.combinations(items,2):
  d=gap(a,b)
  chk('Tumpang tindih antarobjek',d>EPS,ta,tb)
  chk('Antarobjek ≥ 0,30 m',d>=.3-EPS,ta,tb,round(d,4))
  if na in houses and nb in houses:chk('Antarrumah ≥ 1,40 m',d>=1.4-EPS,ta,tb,d)
 for o in H:
  y=door(o)
  for a,tag,n in items:
   if tag!=desc(o):chk('Ruang pintu ≥ 1,30 m',gap(y,a)>EPS,desc(o),tag)
  for area in [buffer]+[v for i in T for v in T[i]]+J:
   chk('Ruang pintu ≥ 1,30 m',gap(y,area)>EPS,desc(o),area)
  chk('Ruang pintu ≥ 1,30 m',margin(y,world)>=0,desc(o))
 for u,v in itertools.combinations(H,2):chk('Ruang pintu ≥ 1,30 m',gap(door(u),door(v))>EPS,desc(u),desc(v))
 for o in B:
  x,z,h,r1,r2=(o[k] for k in ('x','z','tinggi','rx','rz'))
  point=(x,x,z,z)
  checked=[ar for ar,tag,n in items]+[door(house) for house in H]+J+list(K.values())+[ar for tt in T.values() for ar in tt]
  chk("Pusat terbang",all(gap(point,ar)>=.3-EPS for ar in checked) and (margin(point,levels[-1])>=.6 or gap(point,buffer)>EPS),o)
  errors["Ketinggian burung"]
  chk('Lintasan burung',len(o)==5 and 4<=h<=7 and 4<=r1<=14 and 4<=r2<=14 and margin((x-r1,x+r1,z-r2,z+r2),world)>=0 and all(round(v,2)==v for v in o.values()),o)
  for item in D+F:
   if M[item['model']]['tinggi']+.6>h:
    a,b,c,d=box(item)
    chk('Ketinggian burung', (max(0,a-x,x-b)/r1)**2+(max(0,c-z,z-d)/r2)**2>1,o,item)
 if verbose:
  print('Jumlah',counts,'Lv',sorted(cnt.items()))
  for key,v in errors.items():
   print(key,len(v))
   if v:print(*v[:10],sep='\n')
  print('Model / desa / farm')
  for k in M:print(k,*[sum(t['model']==k for t in reg) for reg in [D,F]])
  print('Total pelanggaran',sum(map(len,errors.values())))
 return errors
if __name__=='__main__':
 p=json.loads((HERE/'Panen_Jaya_14_Peta.json').read_text(encoding='utf8'))
 raise SystemExit(int(any(check(p).values())))
