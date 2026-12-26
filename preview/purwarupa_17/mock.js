window.mock=()=>{const {THREE:T,Pad,scene}=PJ,k=1.4,st=PJ.stalls.keju;
 st.group.scale.setScalar(k); st.sellPad.group.position.z=-4.0; st.table.group&&(st.table.group.visible=false);
 for(const o of st.table.items) o.visible=false; if(st.table.label?.el) st.table.label.el.remove();
 const y=st.table.anchor.position.y*k;
 for(let s=0;s<2;s++)for(let c=0;c<5;c++)for(let r=0;r<3;r++)for(let l=0;l<4;l++){const o=PJ.makeItem(s?'kue':'keju');o.position.set(-9.4+(s?0.26:-1.62)+c*0.34,y+l*(s?0.187:0.17),-7.25+r*0.34);scene.add(o)}
 // board
 const g=new T.Group();g.position.set(-8.1,0,-0.3);scene.add(g);const M=c=>new T.MeshLambertMaterial({color:c});
 const add=(w,h,d,x,y,z,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 add(.16,2.1,.16,-1.35,1.05,0,0x8a4f28);add(.16,2.1,.16,1.35,1.05,0,0x8a4f28);add(3.1,.2,.5,0,2.2,0,0xd84a3c);add(2.7,1.5,.1,0,1.3,0,0xc58247);
 const {c,g:x,W,H}=PJ.boardCanvas(2.5/1.35,'#0f4a38','#FFF0CA');x.fillStyle='#FFF9E7';PJ.fitFont(x,'PAPAN UPGRADE',H*.2,W*.86);x.fillText('PAPAN UPGRADE',W/2,H*.19);
 ['farm','fertilizer','bag','stall','shoes','cashier'].forEach((n,i)=>PJ.drawIcon(x,n,W*(.22+.28*(i%3)),H*(.45+.3*(i/3|0)),H*.29));
 const b=new T.Mesh(new T.PlaneGeometry(2.5,1.35),new T.MeshBasicMaterial({map:PJ.boardTexture(c)}));b.position.set(0,1.3,.06);g.add(b);g.children.forEach(o=>0);
 new Pad({x:-8.1,z:1.2,w:2.0,d:1.3,icon:'stall',text:'UPGRADE'});
};
window.menu=()=>{const I='assets/models/tugas10/Ikon/',D=[['farm','Perluas Farm','Lv 8 · Lahan lebih luas','400 rb',1],['stall','Meja Beras','Lv 10 · ×2 di Lv 25','12,6 rb',1],['stall','Meja Telur','Lv 10 · ×2 di Lv 25','35,5 rb',1],['stall','Meja Susu','Lv 10 · ×2 di Lv 25','53,8 rb',1],['fertilizer','Pupuk','Lv 9 · ×2 di Lv 10','13,8 rb',1],['bag','Tas Besar','Lv 7 · muat 65','8 rb',1],['speed','Kecepatan Kasir','Lv 6 · 4× cepat','500 rb',0]];
 const e=document.createElement('div');e.style.cssText='position:fixed;left:14px;right:14px;top:130px;background:#fff9e9;border-radius:22px;padding:16px;z-index:99;box-shadow:0 10px 40px #0007;font-family:inherit;color:#4a2f1c';
 e.innerHTML='<div style="display:flex;justify-content:space-between;font-size:22px;font-weight:800;margin-bottom:8px"><span>Papan Upgrade</span><span>✕</span></div>'+D.map(d=>`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #ead9b8"><img src="${I}${d[0]}.png" width=42><div style="flex:1"><b style="font-size:16px">${d[1]}</b><div style="font-size:13px;opacity:.75">${d[2]}</div></div><div style="min-width:88px;text-align:center;padding:12px 6px;border-radius:12px;font-weight:800;color:#fff;background:${d[4]?'#2f8f4a':'#a9a294'}">${d[3]}</div></div>`).join('');document.body.append(e)};
