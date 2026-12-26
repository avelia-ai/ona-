"""Photo de texture du Sérum Peptides → 4096 px : recadrage identique, fond rendu transparent, contour relevé, exports."""
import cv2,numpy as np,sys,json,os
from PIL import Image
from scipy.ndimage import binary_fill_holes
R='/home/claude/ona-/';NM='formule4k-serum-anti-age-peptides';N=4096
src=sys.argv[1] if len(sys.argv)>1 else '/home/claude/tx/hd/pep-tta.png'
a=cv2.imread(src);k=.854568556*1200/N;s=k*4
# P (4096) -> film (1200) -> photo d'origine -> x4
f=lambda t:((.854568556*((0+.5)*1200/N-.5)+t)+.5)*4-.5
M=np.float32([[s,0,f(87.2257060)],[0,s,f(119.227672)]])
o=cv2.warpAffine(a,M,(N,N),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_CONSTANT,borderValue=(254,254,254)).astype(np.float32)
o=np.clip(o*255/253.6,0,255)
o=np.clip(o+(o-cv2.GaussianBlur(o,(0,0),1.6))*.4,0,255)
mn=o.min(2)
m=(cv2.GaussianBlur(mn,(0,0),2)<238).astype(np.uint8)
q=cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA);q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));q=binary_fill_holes(q).astype(np.uint8);q=cv2.morphologyEx(q,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
G=cv2.resize(q.astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
inn=cv2.erode((G>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(37,37))).astype(np.float32);inn=cv2.GaussianBlur(inn,(0,0),9)
um=np.clip((255-mn)/255,0,1);um=np.where(um<.012,0,um)                     # fond blanc -> transparent, ombre de la matière gardée
far=cv2.GaussianBlur(cv2.dilate((G>.5).astype(np.uint8),np.ones((3,3)),iterations=60).astype(np.float32),(0,0),25);um=um*far
A=np.maximum(inn,um);A3=np.maximum(A,1e-3)[...,None]
C=np.clip((o-255*(1-A3))/A3,0,255);C=np.where(A[...,None]>.004,C,255)
# grain photographique très léger : évite les aplats « plastiques » et les bandes dans les dégradés
rng=np.random.default_rng(7);g=cv2.GaussianBlur(rng.normal(0,1,(N,N)).astype(np.float32),(0,0),.8);C=np.clip(C+(g/g.std()*.7*np.clip((248-mn)/40,0,1))[...,None]*(A[...,None]>.5),0,255)
P=np.dstack([C[...,::-1]*A[...,None],A*255])                                       # prémultiplié pour des réductions propres
def ex(w):
    p=P if w==N else cv2.resize(P,(w,w),interpolation=cv2.INTER_AREA)
    al=p[...,3:4]/255;c=np.where(al>.004,p[...,:3]/np.maximum(al,1e-3),255)
    if w<N:c=np.where(al>.98,c+(c-cv2.GaussianBlur(c,(0,0),.8))*.45,c)
    im=Image.fromarray(np.dstack([c,al*255]).clip(0,255).round().astype(np.uint8),'RGBA')
    im.save(f'{R}{NM}-{w}.avif',quality=90,subsampling='4:4:4',speed=5);im.save(f'{R}{NM}-{w}.webp',quality=92,method=5,use_sharp_yuv=True,alpha_quality=95)
    print(w,*[os.path.getsize(f'{R}{NM}-{w}.{x}')//1024 for x in('avif','webp')],'Ko',flush=True);return im
if 'noex' not in sys.argv:
    for w in(1440,2048,2880,4096):ex(w)
Image.fromarray(np.dstack([C[...,::-1],A*255]).round().clip(0,255).astype(np.uint8),'RGBA').resize((1024,1024),3).save('/tmp/wk/a1024.png')
# contour de la flaque : silhouette, écartée de .0115, lissée
cn,_=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cn=max(cn,key=cv2.contourArea)
t=np.zeros((1024+200,)*2,np.uint8);cv2.drawContours(t,[cn+100],-1,1,-1);dt=cv2.distanceTransform(1-t,cv2.DIST_L2,5);t=(cv2.GaussianBlur(dt,(0,0),6)<.0125*1024).astype(np.uint8)
cn=max(cv2.findContours(t,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0].astype(np.float64)-100+.5
z=cn[:,0]+1j*cn[:,1];d=np.abs(np.diff(z,append=z[0]));L=np.concatenate([[0],np.cumsum(d)]);u=np.linspace(0,L[-1],2048,endpoint=False);z=np.interp(u,L,np.append(z.real,z.real[0]))+1j*np.interp(u,L,np.append(z.imag,z.imag[0]))
F=np.fft.fft(z);fr=np.abs(np.fft.fftfreq(2048,1/2048));F*=np.exp(-(fr/26)**2);z=np.fft.ifft(F)[::2048//96] if 2048%96==0 else np.fft.ifft(F)[(np.arange(96)*2048/96).astype(int)]
p=[[round(v.real/1024,4),round(v.imag/1024,4)] for v in z];X=[a for a,_ in p];Y=[b for _,b in p];print('contour',len(p),min(X),max(X),min(Y),max(Y));json.dump(p,open('/tmp/wk/path.json','w'),separators=(',',':'))
