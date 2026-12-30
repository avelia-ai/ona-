"""Vitesse (30/12/2026) : dans les pages HTML les plus visitées, remplace les photos JPEG/PNG de plus de 80 Ko par une version WebP légère
(<nom>-w.webp, même cadrage, 1200 px de large au plus, qualité 80, aucune retouche), seulement si elle est au moins 15 % plus légère.
python3 scratchpad/pages-webp.py"""
import os,re
from PIL import Image,ImageOps
PAGES=['index.html','soins-visage.html','soins-yeux.html','soins-cheveux.html','coffret-decouverte.html','coffrets-duos.html','nos-gammes.html','bar-a-routines.html','notre-histoire.html','routine-peptides.html','serum-peptides.html','alternatives-retinol.html','homme.html','banniere-noel-peptides.html','banniere-janvier-peptides.html']
def light(f):
    o=os.path.splitext(f)[0]+'-w.webp'
    if os.path.exists(o):return o
    im=ImageOps.exif_transpose(Image.open(f));im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB')
    if im.width>1200:im=im.resize((1200,round(im.height*1200/im.width)),Image.LANCZOS)
    im.save(o,'WEBP',quality=80,method=5)
    if os.path.getsize(o)>os.path.getsize(f)*.85:os.remove(o);return None
    return o
tot=0
for pg in PAGES:
    if not os.path.exists(pg):continue
    s=open(pg,encoding='utf-8').read();n=0
    def rep(m):
        global n
        q,pre,f=m.group(1),m.group(2),m.group(3)
        if not os.path.exists(f) or os.path.getsize(f)<80*1024:return m.group(0)
        o=light(f)
        if not o:return m.group(0)
        n+=1;return f'{q}{pre}{o}'
    s2=re.sub(r'''((?:src|srcset|data-src)=["'])(/?)([A-Za-z0-9_.-]+\.(?:jpe?g|png))(?=[?"' ])''',rep,s)
    if s2!=s:open(pg,'w',encoding='utf-8').write(s2)
    print(pg,n);tot+=n
print('total',tot)
