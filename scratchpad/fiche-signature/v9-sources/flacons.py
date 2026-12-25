"""Flacons détourés en haute définition : /tmp/f/cut/<id>.png (detoure.py) -> flacon-<id>.webp (hauteur 1800)"""
import sys,json,glob,os,cv2,numpy as np
sys.path.insert(0,'/home/claude/tx');import sr
from PIL import Image
from scipy.ndimage import binary_fill_holes,binary_closing
ROOT='/home/claude/ona-/';CUT='/tmp/f/cut/'
ids=sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(CUT+'*.png'))]
for i in ids:
    im=Image.open(CUT+i+'.png').convert('RGBA');A=np.asarray(im.getchannel('A'))
    if 'patchs' in i:
        m=binary_fill_holes(binary_closing(np.pad(A>25,60),np.ones((41,41))))[60:-60,60:-60];A=cv2.GaussianBlur(cv2.erode(m.astype(np.uint8)*255,np.ones((3,3))),(0,0),1)
    ys,xs=np.where(A>60);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);a=np.asarray(im.convert('RGB').crop(b))[...,::-1].copy();A=A[b[1]:b[3],b[0]:b[2]]
    o=sr.sr(np.ascontiguousarray(a),os.environ.get('SRK','plus'),320);s=a.astype(np.float32);d=cv2.GaussianBlur(s-cv2.resize(o,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA),(0,0),5);o=np.clip(o+cv2.resize(d,(o.shape[1],o.shape[0])),0,255).astype(np.uint8)
    al=cv2.GaussianBlur(cv2.resize(A,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255,(0,0),2.2);al=np.clip((al-.34)/.42,0,1);al=al*al*(3-2*al)
    q=1800/o.shape[0] if o.shape[0]>o.shape[1]*1.3 else 1500/o.shape[0]
    z=Image.fromarray(np.dstack([o[...,::-1],(al*255).astype(np.uint8)])).resize((round(o.shape[1]*q),round(o.shape[0]*q)),Image.LANCZOS);z.save(f'{ROOT}flacon-{i}.webp',quality=90,method=5);print('>>',i,z.size,os.path.getsize(f'{ROOT}flacon-{i}.webp')//1024,flush=True)
