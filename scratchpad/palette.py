#!/usr/bin/env python3
"""Palette pêche / ivoire / aubergine / or (31/12/2026). À lancer une seule fois, sur le code d'avant refonte.
Textes : pêche soutenue en grand, prune douce en petit. Fonds et boutons : pêche ou aubergine. Les couleurs des gammes ne changent pas."""
import re,glob
from colorsys import rgb_to_hls,hls_to_rgb
def mk(R): return [(l,[int(h[i:i+2],16) for i in(0,2,4)]) for l,h in R]
bas=[(0,'0a0508'),(5,'150912'),(11,'23101d'),(16,'2b1424'),(20,'371b2e'),(26,'4a2740')]
haut=[(60,'f4b08b'),(68,'f8c3a3'),(75,'fad0b5'),(82,'fcdcc7'),(88,'fde7d8'),(93,'fef0e6'),(97,'fff8f2'),(100,'fffdfb')]
SURF=mk(bas+[(31,'5b3350'),(37,'7a4a5e'),(43,'e79a74'),(52,'f3a681')]+haut)
SOMB=mk(bas+[(31,'5b3350'),(40,'74465c'),(52,'935f6e')]+haut)
GRAND=mk(bas+[(29,'c9673f'),(40,'d4744b'),(52,'de8159'),(60,'ec9a74')]+haut[1:])
PETIT=mk(bas+[(29,'5b3350'),(40,'74465c'),(52,'85566a'),(60,'b58a92')]+haut[1:])
def conv(r,g,b,R):
    H,L,S=rgb_to_hls(r/255,g/255,b/255);H*=360;L*=100;S*=100
    if (r,g,b) in((255,255,255),(0,0,0)): return None
    if not(H>=318 or H<=14 or(H<=27 and L>=80)): return None
    if S<(20 if L>=93 else 9): return None
    if S<27 and 20<L<82: return tuple(round(v*255) for v in hls_to_rgb(335/360,min(L,48)/100 if L<62 else L/100,S*.5/100))
    if S>88 and 35<L<52 and(H<=6 or H>=354): return None
    for(a,c),(d,e) in zip(R,R[1:]):
        if a<=L<=d: t=(L-a)/(d-a);return tuple(round(x+(y-x)*t) for x,y in zip(c,e))
HX=re.compile(r'((?<!&)#|%23)([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])');RG=re.compile(r'(rgba?\(\s*)(\d+)[ ,]+(\d+)[ ,]+(\d+)')
def cols(s):
    for m in HX.finditer(s):
        h=m[2];h=''.join(c*2 for c in h) if len(h)<5 else h;yield tuple(int(h[i:i+2],16) for i in(0,2,4))
    for m in RG.finditer(s): yield tuple(min(255,int(m[i])) for i in(2,3,4))
def run(s,R=SURF):
    def hx(m):
        h=m[2];f=''.join(c*2 for c in h) if len(h)<5 else h;n=conv(*[int(f[i:i+2],16) for i in(0,2,4)],R)
        return m[0] if n is None else m[1]+'%02x%02x%02x'%n+f[6:]
    def rg(m):
        n=conv(*[min(255,int(m[i])) for i in(2,3,4)],R);return m[0] if n is None else m[1]+','.join(map(str,n))
    return RG.sub(rg,HX.sub(hx,s))
def L(c): return rgb_to_hls(*[x/255 for x in c])[1]*100
def rose(c): H,l,S=rgb_to_hls(*[x/255 for x in c]);return (H*360>=330 or H*360<=10) and S>.3 and 38<=l*100<=66
BL=re.compile(r'(?<![\w-])color:\s*(#fff(?:fff)?|white)(?![\w])')
def regle(b):
    clip='background-clip:text' in b.replace(' ','')
    fs=re.search(r'font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px',b);petit=fs and float(fs[1])<=17 and 'clamp' not in fs[0]
    out=[];swap=False
    for d in re.split(r'(;)',b):
        k=d.split(':')[0].strip()
        if k=='color': out.append(run(d,PETIT if petit else GRAND))
        elif clip and k.startswith('background'): out.append(run(d,GRAND))
        elif k.startswith('background'):
            cs=list(cols(d))
            if any(rose(c) for c in cs) and 'rgba' not in d:
                if any(L(c)<36 for c in cs): out.append(run(d,SOMB))
                else: swap=True;out.append(run(d))
            else: out.append(run(d))
        else: out.append(run(d))
    b=''.join(out)
    return BL.sub('color:#2b1424',b) if swap else b
def css(s):
    s=re.sub(r'\{([^{}]*)\}',lambda m:'{'+regle(m[1])+'}',s)
    return s
def html(s):
    s=re.sub(r'(<style[^>]*>)([\s\S]*?)(</style>)',lambda m:m[1]+css(m[2])+m[3],s)
    s=re.sub(r'(style=")([^"]*)(")',lambda m:m[1]+regle(m[2])+m[3],s)
    parts=re.split(r'(<style[^>]*>[\s\S]*?</style>|style="[^"]*")',s)
    return ''.join(p if i%2 else run(p) for i,p in enumerate(parts))
def tout():
    js=re.findall(r"'([\w-]+\.js)'",re.search(r'PUBLIC_JS = new Set\(\[(.*?)\]',open('server.js').read())[1])
    for f in glob.glob('*.html')+glob.glob('*.css')+js+['seo.js','signature.json','film.json','formule.json']:
        if f.startswith(('onae-noel','homme','gamme-')): continue
        s=open(f).read()
        if f.endswith('.html'): t=html(s)
        elif f.endswith('.css'): t=css(s)
        elif f.endswith('.json'): t=run(s)
        else: t=re.sub(r'\{([^{}`$]*)\}',lambda m:'{'+regle(m[1])+'}' if ':' in m[1] and ';' in m[1] else m[0],s);t=run(t)
        t=re.sub(r'#(141414|1a1a1a|111111|111)\b','#2b1424',t) if not f.endswith('.json') else t
        t=re.sub(r'rgba\(20, ?20, ?20,','rgba(43,20,36,',t)
        if t!=s: open(f,'w').write(t)
    for f in glob.glob('gamme-*.html'):     # pages gammes : leur couleur reste, seul le noir passe en aubergine
        s=open(f).read();open(f,'w').write(re.sub(r'#(141414|1a1a1a|111111|111)\b','#2b1424',s))
if __name__=='__main__': tout()
