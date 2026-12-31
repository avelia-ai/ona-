#!/usr/bin/env python3
"""Nouvelle palette sans rose : remplace dans le code chaque rose/bordeaux par la teinte équivalente
(ivoire, sable, pêche, terracotta, aubergine), à luminosité égale. Ne touche ni textes ni structure."""
import re,glob,sys
from colorsys import rgb_to_hls
R=[(0,'0a0508'),(5,'140a11'),(11,'22101c'),(16,'2e1726'),(20,'3b1f31'),(26,'5e2d30'),(31,'8a3d28'),(40,'a24a30'),(52,'b4583c'),(60,'c4704f'),
   (68,'dba27c'),(75,'e3bc94'),(82,'ead0b0'),(88,'f1dfc8'),(93,'f7ecdd'),(97,'fbf5ec'),(100,'fffdf9')]
R=[(l,[int(h[i:i+2],16) for i in(0,2,4)]) for l,h in R]
def conv(r,g,b):
    H,L,S=rgb_to_hls(r/255,g/255,b/255);H*=360;L*=100;S*=100
    if (r,g,b) in((255,255,255),(0,0,0)): return None
    if 292<=H<318 and L>86 and S>25: return (253,231,216)              # o·répare : rose pâle -> pêche
    if not(H>=318 or H<=14 or(H<=27 and L>=80)): return None
    if S<(20 if L>=93 else 9): return None
    if S<27 and 20<L<82:                                               # gris rosés des textes -> taupe
        from colorsys import hls_to_rgb
        return tuple(round(v*255) for v in hls_to_rgb(20/360,L/100,S*.6/100))
    if S>88 and 35<L<52 and (H<=6 or H>=354): return None   # rouges d'alerte, drapeau
    for (a,c),(d,e) in zip(R,R[1:]):
        if a<=L<=d:
            t=(L-a)/(d-a);return tuple(round(x+(y-x)*t) for x,y in zip(c,e))
def hx(m):
    h=m[2]
    if h.lower()=='a87aaa': return m[1]+'c4704f'
    if len(h) in(3,4): f=''.join(c*2 for c in h)
    else: f=h
    n=conv(*[int(f[i:i+2],16) for i in(0,2,4)])
    return m[0] if n is None else m[1]+'%02x%02x%02x'%n+f[6:]
def rg(m):
    n=conv(*[min(255,int(m[i])) for i in(2,3,4)])
    return m[0] if n is None else m[1]+','.join(map(str,n))
def run(s):
    s=re.sub(r'((?<!&)#|%23)([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])',hx,s)
    return re.sub(r'(rgba?\(\s*)(\d+)[ ,]+(\d+)[ ,]+(\d+)',rg,s)
if __name__=='__main__':
    js=re.findall(r"'([\w-]+\.js)'",re.search(r'PUBLIC_JS = new Set\(\[(.*?)\]',open('server.js').read())[1])
    n=0
    for f in glob.glob('*.html')+glob.glob('*.css')+js+['seo.js']+sys.argv[1:]:
        if f=='onae-noel.css' or f=='onae-noel.js': continue
        s=open(f).read()
        t=run(s)
        if s!=t: open(f,'w').write(t);n+=1
    s=open('products.json').read()   # couleurs d'interface de la gamme, pas les fonds mesurés sur les photos
    t=re.sub(r'("(?:accent_color|gallery_gradient)": *")([^"]*)',lambda m:m[1]+run(m[2]),s).replace('"page_bg": "#ffefff"','"page_bg": "#fde7d8"')
    open('products.json','w').write(t);print(n,'fichiers')
