"""Photo produit « macro » du Sérum Peptides (comme une pub TikTok) : flacon couché en diagonale + sa vraie goutte de texture posée dessus.
Uniquement les photos de Guillaume : packshot du flacon (agrandi x4 Real-ESRGAN, /home/claude/tx/hd/flacon-x4.png) et la texture déjà détourée (formule4k-serum-anti-age-peptides-4096.webp).
python3 scratchpad/photo-serum-peptides.py  ->  /home/claude/vid/photo/*.jpg"""
import cv2,numpy as np,sys
from PIL import Image
R='/home/claude/ona-/'
W,H=2160,2880
f=cv2.imread('/home/claude/tx/hd/flacon-x4.png').astype(np.float32)
# détourage : masque rembg (isnet-general-use) calculé sur le recadrage d'origine, agrandi au format x4 puis lissé
mk=cv2.imread('/home/claude/tx/hd/flacon-mask-small.png',0).astype(np.float32)/255
mk=cv2.resize(mk,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_CUBIC)
m=(cv2.GaussianBlur(mk,(0,0),4)>.5).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
A=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)
x,y,w,h=cv2.boundingRect(m);F=np.dstack([f,A*255])[y:y+h,x:x+w]
tex=np.asarray(Image.open(R+'formule4k-serum-anti-age-peptides-4096.webp').convert('RGBA')).astype(np.float32)[...,[2,1,0,3]]
def rot(img,ang,sc):
    h,w=img.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),ang,sc);c,s=abs(M[0,0]),abs(M[0,1]);nw,nh=int(h*s+w*c),int(h*c+w*s);M[0,2]+=nw/2-w/2;M[1,2]+=nh/2-h/2
    return cv2.warpAffine(img,M,(nw,nh),flags=cv2.INTER_LANCZOS4,borderValue=(0,0,0,0))
def over(dst,src,cx,cy):
    h,w=src.shape[:2];x0,y0=int(cx-w/2),int(cy-h/2);X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(W,x0+w),min(H,y0+h)
    s=src[Y0-y0:Y1-y0,X0-x0:X1-x0];a=s[...,3:]/255;dst[Y0:Y1,X0:X1]=dst[Y0:Y1,X0:X1]*(1-a)+s[...,:3]*a
def scene(name,top,bot,shade,ang=-28,sc=1.0,bx=.52,by=.58,tx=.40,ty=.30,ts=.33,ta=-20):
    yy=np.linspace(0,1,H)[:,None,None];xx=np.linspace(0,1,W)[None,:,None]
    C=np.float32(top)[::-1]*(1-yy)+np.float32(bot)[::-1]*yy;r=np.sqrt((xx-.45)**2+(yy-.4)**2);C=C*(1+.06*(.6-r))
    C=np.broadcast_to(C,(H,W,3)).copy()
    B=rot(F,ang,sc*H*1.05/F.shape[0])
    # ombre portée douce, décalée vers le bas à droite
    sh=np.zeros((H,W),np.float32);a=B[...,3]/255;h,w=a.shape;x0,y0=int(W*bx-w/2+60),int(H*by-h/2+90)
    X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(W,x0+w),min(H,y0+h);sh[Y0:Y1,X0:X1]=a[Y0-y0:Y1-y0,X0-x0:X1-x0]
    sh=cv2.GaussianBlur(sh,(0,0),55)*.55;C=C*(1-sh[...,None])+np.float32(shade)[::-1]*sh[...,None]
    over(C,B,W*bx,H*by)
    T=rot(tex,ta,ts*W*1.0/tex.shape[1]*2.2)
    # ombre de la goutte
    ga=np.zeros((H,W),np.float32);a=T[...,3]/255;h,w=a.shape;x0,y0=int(W*tx-w/2+25),int(H*ty-h/2+35)
    X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(W,x0+w),min(H,y0+h);ga[Y0:Y1,X0:X1]=a[Y0-y0:Y1-y0,X0-x0:X1-x0]
    ga=cv2.GaussianBlur(ga,(0,0),18)*.28;C=C*(1-ga[...,None])+np.float32(shade)[::-1]*ga[...,None]
    over(C,T,W*tx,H*ty)
    out=np.clip(C,0,255).astype(np.uint8);cv2.imwrite(f'/home/claude/vid/photo/{name}.jpg',out,[cv2.IMWRITE_JPEG_QUALITY,92])
    return out
a=scene('Serum Peptides macro - ivoire',(246,238,228),(232,214,194),(120,80,55))
b=scene('Serum Peptides macro - aubergine',(78,46,66),(44,24,38),(10,4,8))
s=lambda x:cv2.resize(x,(540,720),interpolation=cv2.INTER_AREA)
cv2.imwrite('/home/claude/vid/photo/planche.jpg',np.hstack([s(a),s(b)]))
