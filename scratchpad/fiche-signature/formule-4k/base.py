"""« La formule », tous les soins — étape 1 : la photo de texture de Guillaume, recadrée en carré, en très haute définition.
python3 base.py [ids]  ->  /home/claude/tx/hd/base-<id>.png
· 'v' : la photo est déjà riche en détails (microbulles) : simple recadrage de l'original 6030x8000 ;
· 'n' : le fichier est grand mais la photo est molle (agrandie par le logiciel d'origine) : ramenée à sa vraie définition puis nettoyée/agrandie x4 (Real-ESRGAN) ;
· 'p' : petite photo (1200 px) : agrandie x4 par up.py, puis recadrée. Aucune matière n'est inventée ni empruntée."""
import sys,io,os,time,json,cv2,numpy as np
sys.path.insert(0,'/home/claude/tx')
from PIL import Image,ImageCms
Image.MAX_IMAGE_PIXELS=None
R='/home/claude/ona-/';H='/home/claude/tx/hd/'
M={'creme-anti-age-peptides':'n','soin-hydratant-cheveux-boucles':'n','creme-contour-cannabidiol':'n','serum-contour-yeux-retinol':'n','creme-contour-yeux-peptides':'n','serum-vitamine-c-boost':'n','serum-alternatif-retinol':'n','serum-hydratant-reparateur':'n','creme-onctueuse-nourrissante':'n','creme-alternative-retinol':'n','creme-anti-rides-acide-hyaluronique':'n','creme-jour-hydratante-anti-age':'n','creme-contour-yeux-lissante':'n',
   'serum-cuir-chevelu-revitalisant':'n','huile-fortifiante-romarin':'n','shampoing-doux-hydratant':'n','apres-shampoing-agrumes':'n','apres-shampoing-hydratant':'n','shampoing-boucles':'n','peeling-visage-aha':'v','serum-niacinamide':'v','gel-contour-yeux-hydratation-booster':'v','serum-gelee-prebiotiques':'p','serum-booster-cafeine':'p','serum-correcteur-pigmentation':'p'}
def ouvre(p):
    im=Image.open(p);ic=im.info.get('icc_profile')
    if ic and im.mode=='RGB':im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(ic)),ImageCms.createProfile('sRGB'),outputMode='RGB')
    return cv2.cvtColor(np.asarray(im.convert('RGB')),cv2.COLOR_RGB2BGR)
def cadre(a,part=.855):
    h,w=a.shape[:2];k=max(h,w)/1400;s=cv2.resize(a,(round(w/k),round(h/k)),interpolation=cv2.INTER_AREA);bg=np.median(np.concatenate([s[:30].reshape(-1,3),s[-30:].reshape(-1,3)]),0)
    d=cv2.GaussianBlur(cv2.absdiff(s,np.full_like(s,bg.astype(np.uint8))).max(2),(0,0),1.2);m=cv2.morphologyEx((d>9).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m);keep=[i for i in range(1,n) if st[i,4]>st[1:,4].max()*.02];x0=min(st[i,0] for i in keep);y0=min(st[i,1] for i in keep);x1=max(st[i,0]+st[i,2] for i in keep);y1=max(st[i,1]+st[i,3] for i in keep)
    sd=int(max(x1-x0,y1-y0)*k/part);return int((x0+x1)/2*k-sd/2),int((y0+y1)/2*k-sd/2),sd,bg
def decoupe(a,x,y,s,bg):
    h,w=a.shape[:2];o=np.full((s,s,3),bg,np.uint8);X0,Y0,X1,Y1=max(0,x),max(0,y),min(w,x+s),min(h,y+s);o[Y0-y:Y1-y,X0-x:X1-x]=a[Y0:Y1,X0:X1];return o
def ton(a,s):
    # l'agrandissement se fait par carreaux : on lui rend la lumière exacte de la photo d'origine (plus de raccord ni de dérive de couleur)
    q=cv2.resize(a,(s.shape[1],s.shape[0]),interpolation=cv2.INTER_AREA);d=cv2.GaussianBlur(s.astype(np.float32)-q,(0,0),3);d=cv2.resize(d,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC);cv2.setRNGSeed(5);n=np.zeros(a.shape[:2],np.float32);cv2.randu(n,-.5,.5)
    return np.clip(a+d+n[...,None],0,255).round().astype(np.uint8)
def fait(i):
    t=time.time();k=M[i]
    if k=='p':a=ton(cv2.imread(f'{H}{i}-plus.png'),ouvre(f'{R}texture-{i}.jpg'))
    else:a=ouvre(f'{R}texture-{i}.jpg')
    x,y,s,bg=cadre(a);o=decoupe(a,x,y,s,bg);print(i,k,a.shape,'cadre',x,y,s,'fond',bg,flush=True)
    if k=='n':
        from sr import sr
        q=cv2.resize(o,(1200,1200),interpolation=cv2.INTER_AREA);f=f'{H}{i}-plus.png'
        if not os.path.exists(f):cv2.imwrite(f,sr(q,'plus',tile=240,pad=24),[cv2.IMWRITE_PNG_COMPRESSION,1])
        o=ton(cv2.imread(f),q)
    cv2.imwrite(f'{H}base-{i}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,1]);print('  ->',o.shape,round(time.time()-t),'s',flush=True)
if __name__=='__main__':
    for i in (sys.argv[1:] or M):fait(i)
