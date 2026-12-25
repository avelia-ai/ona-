"""Détoure le flacon de chaque soin -> soin-<id>.webp (hauteur 1000) et soin-<id>-m.webp (hauteur 420). Relancer avec un id pour un seul soin."""
import sys,json,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import label
from rembg import remove,new_session
S=new_session('isnet-general-use')
Z=(.36,.2,1,.97)      # packshots « fond de gamme » : le produit est à droite, les pictos à gauche
SRC={'huile-fortifiante-romarin':('huile-fortifiante-romarin.jpg',(.1,0,.95,.95)),'masque-cheveux-keratine':('masque-keratine-1.jpg',Z),'shampoing-keratine':('shampoing-keratine-1.jpg',Z),
'shampoing-boucles':('shampoing-boucles-1.jpg',Z),'apres-shampoing-hydratant':('apres-shampoing-hydratant-1.jpg',Z),'shampoing-sec-quick-refresh':('shampoing-sec-quick-refresh-1.jpg',Z),
'apres-shampoing-agrumes':('apres-shampoing-agrumes-1.jpg',(.36,.27,1,.97)),'shampoing-doux-hydratant':('shampoing-doux-hydratant-1.jpg',Z),'gommage-cuir-chevelu-romarin-menthe':('gommage-cuir-chevelu-romarin-menthe-5.jpg',(0,.3,1,.85)),
'brume-capillaire-keratine':('brume-capillaire-keratine.jpg',Z),'serum-cuir-chevelu-revitalisant':('serum-cuir-chevelu-revitalisant.jpg',(.66,.33,.93,.86)),'creme-anti-age-peptides':('creme-anti-age-peptides-0.jpg',(.655,.3,.9,.9)),
'serum-gelee-prebiotiques':('serum-gelee-prebiotiques-0.jpg',(.60,.33,.95,.88)),'serum-booster-cafeine':('serum-booster-cafeine.jpg',(.645,.4,1,.95)),'serum-vitamine-c-boost':('serum-vitamine-c-boost.jpg',Z),
'serum-correcteur-pigmentation':('serum-correcteur-pigmentation.jpg',(.62,.38,.9,.9)),'serum-alternatif-retinol':('serum-alternatif-retinol.jpg',Z),'creme-contour-yeux-lissante':('creme-contour-yeux-lissante.jpg',Z),
'gel-contour-yeux-hydratation-booster':('gel-contour-yeux-hydratation-booster.jpg',Z),'creme-contour-yeux-peptides':('creme-contour-yeux-peptides-3.jpg',(.3,.33,.8,.85)),'serum-contour-yeux-retinol':('serum-contour-yeux-retinol-v2.jpg',Z),
'creme-contour-cannabidiol':('creme-contour-cannabidiol-2.jpg',(.15,.1,.85,1)),'patchs-yeux-hydrogel-anti-fatigue':('patchs-yeux-hydrogel-1.jpg',(0,.1,1,1)),'patchs-yeux-cafeine-vitamine-c':('patchs-yeux-cafeine-5.jpg',(0,.1,1,1)),
'patchs-yeux-niacinamide-acide-hyaluronique':('patchs-yeux-niacinamide-5.jpg',(0,.1,1,1)),'peeling-visage-aha':('peeling-visage-aha-1-v2.jpg',Z),'serum-niacinamide':('serum-niacinamide-1.jpg',Z),'serum-hydratant-reparateur':('serum-hydratant-reparateur-1.jpg',Z),
'creme-onctueuse-nourrissante':('creme-onctueuse-nourrissante-1.jpg',Z),'creme-alternative-retinol':('creme-retinol-1.jpg',Z),'soin-hydratant-cheveux-boucles':('soin-hydratant-cheveux-boucles-12.jpg',Z),
'brume-capillaire-anti-frisottis':('brume-capillaire-anti-frisottis-10.jpg',Z),'creme-anti-rides-acide-hyaluronique':('creme-anti-rides-acide-hyaluronique.jpg',Z),'brume-visage-prebiotiques-acide-hyaluronique':('brume-visage-prebiotiques-acide-hyaluronique.jpg',Z),
'creme-jour-hydratante-anti-age':('creme-jour-hydratante-anti-age.jpg',Z)}
out=sys.argv[1]
for i,(f,z) in SRC.items():
    if len(sys.argv)>2 and i not in sys.argv[2:]:continue
    im=Image.open(f).convert('RGB');W,H=im.size;c=im.crop((int(z[0]*W),int(z[1]*H),int(z[2]*W),int(z[3]*H)))
    k=max(1,1100/c.height);c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    a=remove(c,session=S,only_mask=True,post_process_mask=False);A=np.asarray(a.convert('L')).astype(np.float32)
    L,n=label(A>90);s=np.bincount(L.ravel());s[0]=0;K=s>s.max()*.12;M=np.where(np.isin(L,np.where(K)[0])|(A<=90),A,0);
    A=np.clip((M-40)/190*255,0,255).astype(np.uint8);m=Image.fromarray(A).filter(ImageFilter.MinFilter(13 if i=='masque-cheveux-keratine' else 3)).filter(ImageFilter.GaussianBlur(.7))
    o=c.convert('RGBA');o.putalpha(m);o=o.crop(m.point(lambda v:255*(v>50)).getbbox());o.save(f'{out}/{i}.png');print(i,o.size,flush=True)
