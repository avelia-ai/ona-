import sys;sys.path.insert(0,'/tmp/pk');import cv2,numpy as np,pose as p
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
for w in(300,500):
    f=TTFont(f'/tmp/fnt/node_modules/@fontsource/outfit/files/outfit-latin-{w}-normal.woff2');f.flavor=None;f.save(f'/tmp/pk/o{w}.ttf')
F=lambda w,s:ImageFont.truetype(f'/tmp/pk/o{w}.ttf',s)
BG=np.float32([238,234,232])
def fl(n,t=None):
    o=p.pose(f'/tmp/pk/p-{n}.png',t);g=np.median(p.C[:80,:200].reshape(-1,3),0);return o,g
def scene(L,h,gap,out,titre=None,cap=None,m=170):
    w=round(2188*h/4564);W=len(L)*w+(len(L)-1)*gap+2*m;T=230 if titre else 120;H=T+h+(230 if cap else 130);g=None;S=None
    for k,(n,t) in enumerate(L):
        o,g=fl(n,t)
        if S is None:S=np.ones((H,W,3),np.float32)*g
        o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA);x=m+k*(w+gap);e=np.ones((h,w),np.float32);r=np.linspace(0,1,40);e[:,:40]*=r;e[:,-40:]*=r[::-1];e[:40]*=r[:,None];e[-40:]*=r[::-1][:,None]
        S[T:T+h,x:x+w]=S[T:T+h,x:x+w]*(1-e[...,None])+o*e[...,None]
    I=Image.fromarray(S.clip(0,255).astype(np.uint8)[...,::-1]);d=ImageDraw.Draw(I)
    if titre:d.text((W/2,120),titre,font=F(500,64),fill='#111',anchor='mm')
    for k,c in enumerate(cap or []):
        x=m+k*(w+gap)+w/2;d.text((x,T+h+40),c[0],font=F(500,50),fill='#111',anchor='mm');d.text((x,T+h+104),c[1],font=F(300,36),fill='#444',anchor='mm')
    I.save(out,quality=93);print(out,I.size)
hx=lambda s:[int(s[i:i+2],16) for i in(1,3,5)]

scene([('D1',None),('H1',None),('G1',None)],1700,40,'/home/claude/Onae flacons clairs trois versions.jpg',None,[('1 · Goutte blanche','blanc, le sérum dessine la goutte'),('2 · O bleu ciel','blanc, le logo à la couleur de la gamme'),('3 · Flacon bleu ciel','tout le flacon à la couleur de la gamme')])
scene([('D1',None)],2700,0,'/home/claude/Onae flacon Goutte blanche.jpg',m=420)
scene([('D1',None),('D2',hx('#d9c8f4')),('D3',hx('#f7dc8c')),('D4',hx('#f6c9d6'))],1400,0,'/home/claude/Onae gamme Goutte blanche.jpg',None,[('boost','peptides, la vraie couleur du sérum'),('care','lilas'),('hydraline','jaune soleil'),('répare','rose')],m=120)
