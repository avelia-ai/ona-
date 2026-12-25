import cv2,numpy as np,io
from PIL import Image,ImageCms
from rembg import remove,new_session
from scipy.ndimage import binary_fill_holes,label
Image.MAX_IMAGE_PIXELS=None
R='/home/claude/ona-/';S=new_session('isnet-general-use')
IDS='creme-alternative-retinol creme-anti-age-peptides creme-onctueuse-nourrissante peeling-visage-aha serum-alternatif-retinol serum-anti-age-peptides serum-booster-cafeine serum-correcteur-pigmentation serum-gelee-prebiotiques serum-hydratant-reparateur serum-niacinamide serum-vitamine-c-boost'.split()
import os
for i in IDS:
    f=f'hd/{i}.png'
    if os.path.exists(f):im=Image.open(f).convert('RGB')
    else:
        im=Image.open(f'{R}texture-{i}.jpg')
        ic=im.info.get('icc_profile')
        if ic:im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(ic)),ImageCms.createProfile('sRGB'),outputMode='RGB')
    a=np.asarray(im);h,w=a.shape[:2]
    s=cv2.resize(a,(w*1400//max(h,w),h*1400//max(h,w)),interpolation=cv2.INTER_AREA)
    bg=np.median(np.concatenate([s[:30].reshape(-1,3),s[-30:].reshape(-1,3)]),0)
    d=np.abs(s.astype(np.float32)-bg).max(2);m=d>5
    ys,xs=np.where(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0);k=max(h,w)/1400
    cx,cy=(xs.min()+xs.max())/2*k,(ys.min()+ys.max())/2*k;side=max(xs.max()-xs.min(),ys.max()-ys.min())*k*1.18
    x0,y0=int(cx-side/2),int(cy-side/2);side=int(side)
    c=np.full((side,side,3),bg,np.uint8);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(w,x0+side),min(h,y0+side);c[Y0-y0:Y1-y0,X0-x0:X1-x0]=a[Y0:Y1,X0:X1]
    c=cv2.resize(c,(3600,3600),interpolation=cv2.INTER_AREA if side>3600 else cv2.INTER_CUBIC)
    n=np.clip(c.astype(np.float32)*(255/np.maximum(bg-1.5,1)),0,255).astype(np.uint8)
    cv2.imwrite(f'mk/{i}.png',n[...,::-1],[16,1])
    q=Image.fromarray(cv2.resize(n,(1200,1200),interpolation=cv2.INTER_AREA));r=np.asarray(remove(q,session=S,only_mask=True))
    cv2.imwrite(f'mk/{i}-r.png',r);print(i,'bg',bg,'côté',side,flush=True)
sh=[]
for i in IDS:
    n=cv2.resize(cv2.imread(f'mk/{i}.png'),(400,400),interpolation=cv2.INTER_AREA);r=cv2.resize(cv2.imread(f'mk/{i}-r.png'),(400,400));sh.append(np.vstack([n,r]))
cv2.imwrite('o/mk.jpg',np.vstack([np.hstack(sh[:6]),np.hstack(sh[6:])]))
