"""Flacons : mélange agrandissement + photo d'origine (les petites lettres restent exactes). À lancer une seule fois après flacons.py."""
import glob,os,sys,cv2,numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes,binary_closing
R='/home/claude/ona-/';os.makedirs('fl',exist_ok=True)
for f in sorted(glob.glob(R+'flacon-*.webp')):
    i=os.path.basename(f)[7:-5]
    if sys.argv[1:] and i not in sys.argv[1:]:continue
    F=Image.open(f).convert('RGBA');F.save(f'fl/{i}.png') if not os.path.exists(f'fl/{i}.png') or sys.argv[1:] else None;F=Image.open(f'fl/{i}.png')
    im=Image.open(f'/tmp/f/cut/{i}.png').convert('RGBA');A=np.asarray(im.getchannel('A'))
    if 'patchs' in i:
        m=binary_fill_holes(binary_closing(np.pad(A>25,60),np.ones((41,41))))[60:-60,60:-60];A=cv2.GaussianBlur(cv2.erode(m.astype(np.uint8)*255,np.ones((3,3))),(0,0),1)
    ys,xs=np.where(A>60);a=np.asarray(im.convert('RGB').crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)))
    L=cv2.resize(a,F.size,interpolation=cv2.INTER_LANCZOS4).astype(np.float32);k=F.height/a.shape[0];L=L+.9*(L-cv2.GaussianBlur(L,(0,0),k*.85))
    f0=np.asarray(F).astype(np.float32);g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY).astype(np.float32);e=np.abs(g-cv2.GaussianBlur(g,(0,0),2));e=cv2.resize(cv2.GaussianBlur(e,(0,0),5),F.size)
    lm=cv2.GaussianBlur(cv2.erode(g,np.ones((9,9))),(0,0),4);lm=cv2.resize(lm,F.size);w=(np.clip((e-1.0)/2.2,0,1)*(.28+.66*np.clip((lm-38)/38,0,1)))[...,None] # texte fin (gris) : photo d'origine ; gros titres : agrandissement
    o=f0[...,:3]*(1-w)+L*w
    Image.fromarray(np.dstack([np.clip(o,0,255).astype(np.uint8),f0[...,3].astype(np.uint8)])).save(f,quality=90,method=5)
