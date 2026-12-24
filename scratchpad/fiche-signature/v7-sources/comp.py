import sys,json
from PIL import Image,ImageFilter,ImageChops
R='/home/claude/ona-/';mode,src,out=sys.argv[1:4]
P=Image.open(src).convert('RGB');W=P.width;J=json.load(open(src+'.json'))
import numpy as np
# ombres de contact : jamais noires, un rose profond
A=np.asarray(P,float);l=A.mean(2,keepdims=True);t=np.clip((92-l)/72,0,1);P=Image.fromarray(np.uint8(A*(1-t)+t*(np.array([118,52,62])*(.72+.28*l/92))))
SRC={'s':('serum-peptides-detoure.webp',0),'c':('rituel-creme-peptides.webp',-12.4),'y':('rituel-contour-peptides.webp',-9.2)}
order={'solo':'s','duo':'sc','routine':'scy'}[mode]
for k,(x0,y0,x1,y1) in zip(order,J):
    f,a=SRC[k];im=Image.open(R+f).convert('RGBA')
    if a: im=im.rotate(a,Image.BICUBIC,expand=True)
    im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox())
    h=int((y0-y1)*W);im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    al=im.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6));im.putalpha(al)
    x=int(x0*W-im.width/2);y=int(y0*W)-h
    # reflet doux sur le podium
    rf=im.transpose(Image.FLIP_TOP_BOTTOM).crop((0,0,im.width,int(h*.07)));m=rf.getchannel('A');g=Image.linear_gradient('L').resize(rf.size).point(lambda v:int((255-v)*.22));rf.putalpha(ImageChops.multiply(m,g));rf=rf.filter(ImageFilter.GaussianBlur(W/500))
    P.paste(rf,(x,int(y0*W)-int(W*.004)),rf)
    # lumière rose ambiante sur le flacon, pour l'accorder au décor
    t=Image.new('RGB',im.size,(255,238,234));c=ImageChops.multiply(im.convert('RGB'),t);c=Image.blend(im.convert('RGB'),c,.55);c.putalpha(im.getchannel('A'))
    P.paste(c,(x,y),c)
import numpy as np
from PIL import ImageDraw
# gouttes : corail lumineux
m=Image.new('L',P.size,0);d=ImageDraw.Draw(m);u=W/1400
for a,b,c,e in ([(1035,1160,1125,1220),(985,1208,1032,1240)] if mode=='solo' else [])+[(1235,1280,1392,1382),(1376,1290,1400,1335),(8,1308,106,1372)]:d.ellipse([a*u,b*u,c*u,e*u],fill=255)
k=np.asarray(m.filter(ImageFilter.GaussianBlur(3*u)),float)[...,None]/255;A=np.asarray(P,float);B=np.clip(255*(A/255)**np.array([.55,1.02,1.06]),0,255)
P=Image.fromarray(np.uint8(A*(1-k)+B*k));P.save(out,quality=88,progressive=True,subsampling=0)
