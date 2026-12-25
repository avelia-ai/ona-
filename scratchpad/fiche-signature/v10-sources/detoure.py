"""Texture posée sous le flacon (« Face au burn-out cutané ») : la photo fournie, détourée, couleurs réelles sous une lumière à peine teintée -> film-<id>-d.webp. Complète film.json (T : fond de section, D : taille). Soins sans photo de texture : pas de texture sous le flacon."""
import json,cv2,numpy as np,sys
sys.path[:0]=['/home/claude/tx']
from PIL import Image
from plans import S
R='/home/claude/ona-/';F=R+'film.json';O=json.load(open(F))
SOFT={'serum-anti-age-peptides':'#fbe0d8','creme-anti-age-peptides':'#fbe3df','serum-gelee-prebiotiques':'#ece4f9','serum-booster-cafeine':'#deeaf8','serum-vitamine-c-boost':'#fcefd2','serum-correcteur-pigmentation':'#f6e8de','serum-alternatif-retinol':'#f9eed4','creme-alternative-retinol':'#f9ecd0','peeling-visage-aha':'#fae4e6','serum-niacinamide':'#fae4e6','serum-hydratant-reparateur':'#fae7e2','creme-onctueuse-nourrissante':'#f5e4da','gel-contour-yeux-hydratation-booster':'#e6edf2'}
hx=lambda s:np.array([int(s[k:k+2],16) for k in(5,3,1)],np.float32)/255
def ecrit(i,a,al):
    ys,xs=np.where(al>.4);x0,x1,y0,y1=xs.min()-8,xs.max()+8,ys.min()-8,ys.max()+8;x0,y0=max(0,x0),max(0,y0)
    d=np.dstack([a[y0:y1,x0:x1][...,::-1],(al[y0:y1,x0:x1]*255).clip(0,255).astype(np.uint8)]);d=np.ascontiguousarray(np.rot90(d) if d.shape[0]>d.shape[1]*1.08 else d);k=1500/max(d.shape[:2])
    d=Image.fromarray(d).resize((round(d.shape[1]*k),round(d.shape[0]*k)),Image.LANCZOS);d.save(f'{R}film-{i}-d.webp',quality=88,method=5);return[d.width,d.height]
for i in(sys.argv[1:] or S):
    if i not in O:continue
    o=O[i];o['T']=SOFT.get(i,'#f4e8dd')
    if S[i]['p'][0].get('tex'):
        a=cv2.imread(f'{R}film-{i}-0.webp');n=a.shape[0];m=cv2.GaussianBlur(cv2.resize(cv2.cvtColor(cv2.imread(f'{R}scratchpad/fiche-signature/v10-sources/masques/{i}.webp'),cv2.COLOR_BGR2RGB)[...,0],(n,n),interpolation=cv2.INTER_CUBIC),(0,0),5).astype(np.float32)/255
        m=np.clip((m-.42)/.4,0,1);L=.45+.55*hx(o['T']);b=(a.astype(np.float32)*L).clip(0,255).astype(np.uint8);o['D']=ecrit(i,b,m*(.93 if o['p'][0]['g'] else .985))
    elif i.startswith('patchs'):
        from photos import sr2
        a=cv2.imread(R+{'patchs-yeux-hydrogel-anti-fatigue':'patchs-yeux-hydrogel-9.jpg','patchs-yeux-cafeine-vitamine-c':'patchs-yeux-cafeine-7.jpg','patchs-yeux-niacinamide-acide-hyaluronique':'patchs-yeux-niacinamide-7.jpg'}[i]);bg=np.median(a[:12].reshape(-1,3),0);b=sr2(a,3.2)
        d=np.abs(cv2.GaussianBlur(a,(0,0),1.2).astype(np.float32)-bg).max(2);m=(d>(4 if 'cafeine' in i else 22)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)))
        from scipy.ndimage import label,binary_fill_holes
        m=binary_fill_holes(m);l,k=label(m);sz=[(l==j).sum() for j in range(1,k+1)];m=np.isin(l,[j+1 for j in np.argsort(sz)[::-1][:2]]).astype(np.float32);m=cv2.resize(cv2.GaussianBlur(m,(0,0),1.6),(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC);m=np.clip((m-.45)/.3,0,1)
        o['D']=ecrit(i,b,m)
    else:o.pop('D',None)
json.dump(O,open(F,'w'),ensure_ascii=False,separators=(',',':'))
print({k:v.get('D') for k,v in O.items()})
