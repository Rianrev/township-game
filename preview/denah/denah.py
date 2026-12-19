import math, sys
from PIL import Image, ImageDraw, ImageFont
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
F=lambda n,b=True: ImageFont.truetype(FB if b else FR,n)
S=20; X0,X1,Z0,Z1=-19,41,-21,24
PAD=(255,226,120); PADL=(170,120,20); PICK=(150,210,255); PICKL=(30,100,190); RED=(220,30,30); GREEN=(0,120,0)
def new(title):
    W,H=int((X1-X0)*S),int((Z1-Z0)*S)
    im=Image.new('RGB',(W,H+70),(126,196,96)); d=ImageDraw.Draw(im)
    d.rectangle([0,H,W,H+70],fill=(250,248,240))
    d.text((12,H+8),title,fill='black',font=F(24))
    return im,d,H
def P(x,z): return ((x-X0)*S,(z-Z0)*S)
def rect(d,x,z,w,h,fill=None,outline=None,label=None,font=None,col=(0,0,0),width=2):
    a=P(x-w/2,z-h/2); b=P(x+w/2,z+h/2); d.rectangle([a,b],fill=fill,outline=outline,width=width)
    if label:
        font=font or F(10); lines=label.split('\n'); lh=font.size+2; y=(a[1]+b[1])/2-len(lines)*lh/2
        for ln in lines:
            tw=d.textlength(ln,font=font); d.text(((a[0]+b[0])/2-tw/2,y),ln,fill=col,font=font); y+=lh
def box(d,x0,z0,x1,z1,**k): rect(d,(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,**k)
def dashed(d,x0,z0,x1,z1,col,w=2,seg=7):
    pts=[(x0,z0),(x1,z0),(x1,z1),(x0,z1),(x0,z0)]
    for (ax,az),(bx,bz) in zip(pts,pts[1:]):
        A=P(ax,az);B=P(bx,bz); L=max(abs(B[0]-A[0]),abs(B[1]-A[1])); n=max(2,int(L//seg))
        for i in range(0,n,2):
            t0=i/n;t1=min(1,(i+1)/n)
            d.line([(A[0]+(B[0]-A[0])*t0,A[1]+(B[1]-A[1])*t0),(A[0]+(B[0]-A[0])*t1,A[1]+(B[1]-A[1])*t1)],fill=col,width=w)
def arrow(d,pts,col,w=4):
    d.line([P(*p) for p in pts],fill=col,width=w,joint='curve')
    (ax,az),(bx,bz)=P(*pts[-2]),P(*pts[-1]); ang=math.atan2(bz-az,bx-ax)
    for s in(0.5,-0.5): d.line([(bx,bz),(bx-12*math.cos(ang+s),bz-12*math.sin(ang+s))],fill=col,width=w)
def cross(d,x,z,r=0.7):
    a=P(x-r,z-r);b=P(x+r,z+r); d.line([a,b],fill=RED,width=5); d.line([(a[0],b[1]),(b[0],a[1])],fill=RED,width=5)
    d.ellipse([P(x-r*1.4,z-r*1.4),P(x+r*1.4,z+r*1.4)],outline=RED,width=3)
def text(d,x,z,t,col=(0,0,0),font=None):
    d.multiline_text(P(x,z),t,fill=col,font=font or F(13),spacing=2)
def grid(d,H):
    for gx in range(-15,X1,5): d.text((P(gx,Z0)[0]+2,2),f'x{gx}',fill=(40,70,30),font=F(11,False))
    for gz in range(-15,Z1,5): d.text((2,P(X0,gz)[1]-7),f'z{gz}',fill=(40,70,30),font=F(11,False))
def road(d):
    box(d,X0,-15.2,X1,-11.2,fill=(222,205,170)); box(d,X0,-14.7,X1,-11.7,fill=(112,112,118))
    for x in range(X0,X1,3): box(d,x,-13.28,x+1.4,-13.12,fill=(250,240,200))
def fences(d,levels,x0s):
    for i,(lv,(x1,z1)) in enumerate(levels):
        x0=x0s[i]
        if i==0: box(d,x0,-11,x1,z1,outline=(90,50,15),width=5); d.text((P(x0,z1)[0]+4,P(x0,z1)[1]-18),'pagar Lv1',fill=(90,50,15),font=F(13))
        else:
            dashed(d,x0,-11,x1,z1,(120,80,30),2); d.text((P(x1,z1)[0]-34,P(x1,z1)[1]-15),f'Lv{lv}',fill=(100,60,20),font=F(11))
def pad(d,x,z,lab,w=2.2,h=1.7,warn=False):
    rect(d,x,z,w,h,fill=PAD,outline=PADL,label=lab,font=F(9))
def pick(d,x,z,w,h,lab): rect(d,x,z,w,h,fill=PICK,outline=PICKL,label=lab,font=F(9))
def taruh(d,x,z): rect(d,x,z,1.6,1.2,fill=(255,255,255),outline=(140,140,140),label='TARUH',font=F(9))
def shelf(d,x,name,col):
    dashed(d,x-1.6,-0.7,x+1.6,0.7,(80,50,20),1,4); rect(d,x,0,2.1,1.0,fill=col,outline=(60,40,20),label=name,font=F(10),col='white')
def lanes(d):
    for i,x in enumerate([-1.9+i*1.904 for i in range(4)]):
        rect(d,x+0.5,-7.4,0.6,1.5,fill=(170,120,70),outline=(90,60,30))
        d.text(P(x+0.2,-8.75),f'K{i+1}',fill='black',font=F(10))
        for q in range(5): c=P(x,-6.6+0.8*q); d.ellipse([c[0]-3,c[1]-3,c[0]+3,c[1]+3],fill=(80,80,200))
    rect(d,-1,-11,4,0.35,fill=(255,240,120)); text(d,-2.2,-10.75,'gerbang',font=F(10))
def field(d,fx,cap1,label=True,mx=9,my=9):
    p=1.003
    box(d,fx-(mx-1)*p-0.5,3.4-0.5,fx+0.5,3.4+(my-1)*p+0.5,fill=(186,140,90),outline=(110,70,30))
    c,r={16:(4,4),36:(6,6),12:(4,3)}[cap1]
    box(d,fx-(c-1)*p-0.5,2.9,fx+0.5,3.4+(r-1)*p+0.5,fill=(140,95,50),outline=(80,50,20),width=2)
    if label: text(d,fx-8.2,9.3,f'SAWAH maks 9x9\n(gelap = maks di Lv1)',col='white',font=F(12))
def pen(d,x0,z0,x1,z1,mx0,mz0,mx1,mz1,col,lab):
    dashed(d,mx0,mz0,mx1,mz1,col,2); box(d,x0,z0,x1,z1,fill=(232,207,122) if 'AYAM' in lab else (160,212,115),outline=col,label=lab,font=F(10))
