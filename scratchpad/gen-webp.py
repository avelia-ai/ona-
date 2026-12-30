"""Versions légères des photos (vitesse, 30/12/2026) : pour chaque photo de galerie des fiches (les visuels du menu et des fenêtres ont leurs versions -640.webp, faites à la main le 30/12),
écrit <nom>-w.webp (même cadrage, largeur max 1200 px, WebP qualité 80, aucune retouche). seo.js sert la version -w.webp quand elle existe.
python3 scratchpad/gen-webp.py   (relançable : ne refait que les fichiers manquants ou plus anciens que leur source)"""
import json,os,sys
from PIL import Image,ImageOps
d=json.load(open('products.json'))
L=set()
for p in d['products']:
    lead=p.get('gallery_lead') or [];lead=[lead] if isinstance(lead,str) else lead
    for f in [p.get('image')]+(p.get('gallery') or [])+lead:
        if f and os.path.exists(f) and f.lower().endswith(('.jpg','.jpeg','.png')):L.add(f)
avant=apres=0;n=0
for f in sorted(L):
    o=os.path.splitext(f)[0]+'-w.webp'
    if os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(f):avant+=os.path.getsize(f);apres+=os.path.getsize(o);continue
    if os.path.exists(o+'.non'):continue
    im=ImageOps.exif_transpose(Image.open(f));im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB')
    if im.width>1200:im=im.resize((1200,round(im.height*1200/im.width)),Image.LANCZOS)
    im.save(o,'WEBP',quality=80,method=5)
    if os.path.getsize(o)>os.path.getsize(f)*.85: os.remove(o);continue   # pas assez gagné : on garde la photo d'origine
    avant+=os.path.getsize(f);apres+=os.path.getsize(o);n+=1
print(n,'écrites sur',len(L),'·',avant//1048576,'Mo ->',apres//1048576,'Mo')
# miniatures des vignettes de la fiche (ordinateur) : <nom>-t.webp, 240 px de large
nt=0
for f in sorted(L):
    o=os.path.splitext(f)[0]+'-t.webp'
    if os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(f):continue
    im=ImageOps.exif_transpose(Image.open(f));im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB')
    im=im.resize((240,round(im.height*240/im.width)),Image.LANCZOS);im.save(o,'WEBP',quality=78,method=5);nt+=1
print(nt,'miniatures écrites')

