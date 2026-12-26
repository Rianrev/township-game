// stand-in for the Toko Olahan (facing south) + a separate stock board planted in the ground
window.shop=(o)=>{const T=PJ.THREE,g=new T.Group();g.position.set(o.x,0,o.z);PJ.scene.add(g);const M=c=>new T.MeshLambertMaterial({color:c,flatShading:true});
 const add=(w,h,d,x,y,z,c,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=m.receiveShadow=true;g.add(m);return m};
 const {W,D,H}=o,wall=H*.55;add(W-.5,wall,D-.7,0,wall/2,-D/2-.05,0xf0e2c0);
 for(const s of [1,-1]){const len=Math.hypot((D+.1)/2,H-wall);add(W,.16,len,0,(wall+H)/2-.05,-D/2+s*(D+.1)/4,0x7a4b9a,s*Math.atan((H-wall)/((D+.1)/2)));}
 add(1.3,1.0,.5,-W*.28,.5,-.25,0xc58247);add(1.15,.85,.08,-W*.28,1.45,-.4,0x2b1d15);add(1.9,1.0,.5,W*.26,.5,-.25,0xc58247);add(1.7,.85,.08,W*.26,1.45,-.4,0x2b1d15);add(.8,1.7,.08,-W*.02,.85,-.38,0x8a4f28);
 const plane=(w,h,x,y,z,tilt,draw,bg,fr)=>{const q=PJ.boardCanvas(w/h,bg,fr);draw(q);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:PJ.boardTexture(q.c)}));m.position.set(x,y,z);m.rotation.x=-tilt*Math.PI/180;g.add(m)};
 const sw=o.sign,sh=sw/4;plane(sw,sh,0,wall+sh*.42,.02,20,({g:x,W,H})=>{x.fillStyle='#FFF9E7';x.textAlign='center';x.textBaseline='middle';PJ.fitFont(x,'TOKO OLAHAN',H*.6,W*.88);x.fillText('TOKO OLAHAN',W/2,H*.53)},'#5b3578','#FFF0CA');
 const [bx,bz,bw,bh,by]=o.board;for(const s of [-1,1])add(.16,by+bh,.16,bx+s*(bw/2-.1),(by+bh)/2,bz-.18,0x8a4f28);add(bw+.24,bh+.24,.1,bx,by+bh/2,bz-.07,0xc58247,-25*Math.PI/180);
 plane(bw,bh,bx,by+bh/2,bz,25,({g:x,W,H})=>{const n=o.items.length,cols=n>3?2:1,rows=Math.ceil(n/cols);x.textAlign='center';x.textBaseline='middle';o.items.forEach(([ic,v,k],i)=>{const cw=W/cols,ch=H/rows,cx=cw*(i%cols),cy=ch*(i/cols|0),s=Math.min(ch*.86,cw*.42);PJ.drawIcon(x,ic,cx+cw*.27,cy+ch*.5,s);x.fillStyle=v?'#FFF9E7':'#FF6B5E';const t=v?String(v):'HABIS';PJ.fitFont(x,t,ch*.52,cw*.5);x.fillText(t,cx+cw*.7,cy+ch*.42);x.fillStyle='#06251b';x.fillRect(cx+cw*.5,cy+ch*.76,cw*.4,ch*.1);x.fillStyle=k>.5?'#74d66b':'#ffcf4a';x.fillRect(cx+cw*.5,cy+ch*.76,cw*.4*k,ch*.1)})},'#0f4a38','#FFF0CA');
 new PJ.Pad({x:o.x-2.05,z:o.z+1.05,w:1.45,d:1.1,icon:'rice_sack',text:'TARUH'});
 for(const [dx,dz] of [[1.75,.75],[2.6,.8],[2.2,1.7]]){const p=PJ.makeBuyer(),m=p.root||p.group||p;m.position.set(o.x+dx,0,o.z+dz);m.rotation.y=Math.PI;PJ.scene.add(m)}};
