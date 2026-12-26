from PIL import Image,ImageDraw,ImageFont
import math
W='/tmp/claude-0/s/663683491331/scratchpad/w/'
fp='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';F=lambda s:ImageFont.truetype(fp,s)
# camera at height 90, fov 29 vertical over 1040 px, looking at (9.1, 8.5)
k=1040/(2*90*math.tan(math.radians(14.5)));P=lambda x,z:(650+(x-9.1)*k,520+(z-8.5)*k)
def lab(d,x,y,t,c,s=17):
    w=d.textlength(t,font=F(s));d.rounded_rectangle((x-w/2-9,y-s*.85,x+w/2+9,y+s*.85),9,fill='#201418',outline=c,width=3);d.text((x,y),t,font=F(s),fill='#fff',anchor='mm')
def dash(d,b,c):
    x0,y0=P(b[0],b[1]);x1,y1=P(b[2],b[3])
    for (ax,ay,bx,by) in((x0,y0,x1,y0),(x1,y0,x1,y1),(x1,y1,x0,y1),(x0,y1,x0,y0)):
        n=max(1,int(math.hypot(bx-ax,by-ay)/16))
        for i in range(n):
            a,e=i/n,(i+.6)/n;d.line((ax+(bx-ax)*a,ay+(by-ay)*a,ax+(bx-ax)*e,ay+(by-ay)*e),fill=c,width=4)
def area(im,b,c):
    o=Image.new('RGBA',im.size,(0,0,0,0));x0,y0=P(b[0],b[1]);x1,y1=P(b[2],b[3]);ImageDraw.Draw(o).rectangle((x0,y0,x1,y1),fill=c+(70,));im.alpha_composite(o)
old=Image.open(W+'land_old.png').convert('RGBA');new=Image.open(W+'land_new.png').convert('RGBA')
pink='#ff8cc8';pr=(255,140,200);blue='#5cc8ff';bl=(92,200,255);yel='#ffd23c'
Z=[((-13,-10,-5.9,-2.6),'Toko Olahan',pink,pr),((-12.5,15.6,-3.6,21.6),'Dapur Kue',pink,pr)]
Z2=[((25,-10,35,4),'LAHAN BARU A',blue,bl),((25,6,35,18),'LAHAN BARU B',blue,bl),((0,18.5,22,27),'LAHAN BARU C',blue,bl)]
for im,zs in((old,Z),(new,Z+Z2)):
    for b,t,c,rgb in zs: area(im,b,rgb)
    d=ImageDraw.Draw(im)
    for b,t,c,rgb in zs: dash(d,b,c);x,y=P((b[0]+b[2])/2,(b[1]+b[3])/2);lab(d,x,y,t,c)
d=ImageDraw.Draw(new)
dash(d,(-17.8,-11,24.5,21),'#ffffff');x,y=P(24.5,20.2);lab(d,x-90,y+30,'batas sekarang (Lv9)','#ffffff',14)
for (ax,az,bx,bz,t) in((11.5,7.6,15.6,8.6,'Sapi +4 m'),(1.2,8.2,2.6,8.2,'Ayam +1,2 m'),(14.6,-7.4,18.6,-7.4,'Pabrik Keju +4 m')):
    (x0,y0),(x1,y1)=P(ax,az),P(bx,bz);d.line((x0,y0,x1,y1),fill=yel,width=8);n=math.atan2(y1-y0,x1-x0)
    d.polygon([(x1+16*math.cos(n),y1+16*math.sin(n)),(x1+12*math.cos(n+2),y1+12*math.sin(n+2)),(x1+12*math.cos(n-2),y1+12*math.sin(n-2))],fill=yel);lab(d,(x0+x1)/2,y1+(24 if az>0 else -22),t,yel,15)
CW=1300;out=Image.new('RGB',(CW,2*1040+2*64+470),'#201418');d=ImageDraw.Draw(out)
d.text((30,32),'SEKARANG: Farm Lv9, 1.354 m²',font=F(30),fill='#fff',anchor='lm');out.paste(old.convert('RGB'),(0,64))
d.text((30,64+1040+32),'USULAN: Farm Lv9, 2.098 m² (+55%)',font=F(30),fill='#fff',anchor='lm');out.paste(new.convert('RGB'),(0,128+1040))
y=128+2080+36;d.text((30,y),'Luas tiap level (m²)',font=F(26),fill='#fff',anchor='lm')
O=[250,279,482,850,1016,1100,1179,1269,1354];N=[250,328,580,986,1260,1462,1656,1861,2098]
d.rectangle((420,y-9,440,y+9),fill='#8b7f86');d.text((450,y),'sekarang',font=F(19),fill='#fff',anchor='lm');d.rectangle((600,y-9,620,y+9),fill='#6cc65a');d.text((630,y),'usulan',font=F(19),fill='#fff',anchor='lm')
base=y+370
for i,(a,b) in enumerate(zip(O,N)):
    x=50+i*137;ha,hb=a/2098*280,b/2098*280
    d.rectangle((x,base-ha,x+48,base),fill='#8b7f86');d.rectangle((x+52,base-hb,x+100,base),fill='#6cc65a')
    d.text((x+24,base-ha-13),str(a),font=F(15),fill='#d8cfd4',anchor='mm');d.text((x+76,base-hb-13),str(b),font=F(15),fill='#fff',anchor='mm');d.text((x+50,base+20),f'Lv{i+1}',font=F(18),fill='#fff',anchor='mm')
out.save('/home/user/township-game/preview/37_usulan_perluasan_tanah.jpg',quality=86)
