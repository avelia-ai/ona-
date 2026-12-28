from lib import *
import cairosvg
M={}
acc=petal(142,40,186,2,11)
# A: O qui devient e : disque, oeil demi-lune, barre en vague, ouverture
def oe(wave=16,ry=88,rx=88,cy=140):
    disc=ell(120,cy,rx,ry)
    top=I(ell(120,cy,48,50),D(f"M0 0 H240 V{cy-4} C190 {cy-4-wave*1.6} 160 {cy-4-wave} 120 {cy-4} C80 {cy-4+wave} 60 {cy-4+wave} 0 {cy-4} Z"))
    low=D(f"M72 {cy+20} C92 {cy+34} 112 {cy+26} 128 {cy+20} C160 {cy+4} 186 {cy+2} 230 {cy+16} L230 {cy+30} C196 {cy+22} 186 {cy+50} 126 {cy+50} C98 {cy+50} 80 {cy+38} 72 {cy+20} Z")
    return S(disc,top,low)
M['A oé vague']=U(oe(),petal(136,42,184,4,12))
# B paupiere : disque + croissant (oeil clos/lune) + accent
M['B paupière']=U(S(ell(120,140,88),S(ell(120,138,56),ell(120,118,60))),petal(136,42,184,4,12))
M['B2 croissant']=S(ell(120,120,100),S(ell(120,120,62),ell(134,104,56)),petal(128,112,166,66,10))
# C quatre peaux
def quad(rx,ry,off,hole):
    ps=[ell(120+off*math.cos(math.radians(a)),120+off*math.sin(math.radians(a)),rx,ry,a) for a in(45,135,225,315)]
    r=ps[0]
    for p in ps[1:]: r=X(r,p)
    return S(r,ell(120,120,hole)) if hole else r
M['C 4 xor']=quad(52,42,50,0)
M['C2 4 orb']=X(X(ell(120,120,104,50,45),ell(120,120,104,50,135)),ell(120,120,24))
M['C3 xor2']=X(ell(120,120,104,62,45),ell(120,120,104,62,135))
# D ruban o->e
rib="M118 150 C100 112 40 104 34 146 C30 188 92 192 118 150 C140 114 200 100 204 134 C206 158 160 160 124 146 C130 192 180 196 206 172"
M['D ruban']=U(stroke(rib,17),petal(160,92,194,54,10))
# E lissage : bandes
def bands(n=6):
    d=ell(120,120,100);out=None
    for i in range(n):
        y=36+i*168/(n-1); a=15*(1-i/(n-1)); w=22-1.6*i*0
        b=stroke(f"M0 {y} C40 {y-a*2} 80 {y-a*2} 120 {y} C160 {y+a*2} 200 {y+a*2} 240 {y}",19,'butt')
        out=b if out is None else U(out,b)
    return I(d,out)
M['E lissage']=bands()
# F deux profils/ yin : O fait de 2 virgules
def comma(s):
    return None
yin=D("M120 20 C175 20 220 65 220 120 C220 175 175 220 120 220 C98 220 88 196 104 182 C140 158 160 150 160 120 C160 98 142 80 120 80 C96 80 92 24 120 20 Z")
# G deux croissants enlacés
c1=S(ell(120,120,100),ell(142,100,74)); c2=S(ell(134,106,54),ell(120,120,34))
M['G lunes']=U(c1,c2)
# H O vertical galet, compteur feuille inclinée
M['H galet']=S(squ(120,128,82,96,.66),petal(84,196,160,58,34))
M['H2 galet é']=U(S(squ(120,144,78,84,.64),petal(82,194,162,92,27)),petal(134,48,176,6,11))
# I O contrasté (didone) avec accent tranchant qui traverse
M['I taille']=S(S(ell(120,130,92,92),ell(120,130,46,78,24)),stroke("M120 130 L240 10",9,'butt'))
# J é dans O negatif
eneg=S(ell(120,130,58),I(ell(120,130,30),D("M0 0H240V122H0Z")),D("M96 138 H200 V152 H150 C142 160 132 160 120 160 C108 160 98 150 96 138 Z"))
M['J e négatif']=S(squ(120,120,104,104,.72),eneg,petal(128,62,160,34,8))
# K concentriques ouverts : peau en 3 couches ( e = 3 traits)
def arc(r,a0,a1,w):
    p0=(120+r*math.cos(math.radians(a0)),120-r*math.sin(math.radians(a0)));p1=(120+r*math.cos(math.radians(a1)),120-r*math.sin(math.radians(a1)))
    return stroke(f"M{p0[0]} {p0[1]} A{r} {r} 0 {1 if abs(a1-a0)>180 else 0} 0 {p1[0]} {p1[1]}",w)
M['K couches']=U(arc(92,70,400-20,18),arc(60,70,380,18),ell(120,120,24))
# L deux gouttes tête-bêche dans O
M['L duo']=S(ell(120,120,102),tear(92,146,140,58,30),)
M['L2 pétales']=U(petal(120,226,120,14,50),*[]) 
M['L3 vesica']=X(ell(92,120,72,100),ell(148,120,72,100))
M['M fleur é']=X(X(ell(120,84,40,68),ell(120,156,40,68)),X(ell(84,120,68,40),ell(156,120,68,40)))
if __name__=='__main__':
    cells='';n=5
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*290,(i//n)*320
        cells+=f'<g transform="translate({x+25},{y+20})"><path fill-rule="evenodd" d="{svgd(p)}"/></g><g transform="translate({x+225},{y+250}) scale(.12)"><path d="{svgd(p)}"/></g><text x="{x+20}" y="{y+290}" font-size="18">{k}</text>'
    H=((len(M)-1)//n+1)*320
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 {H}"><rect width="1450" height="{H}" fill="#fff"/>{cells}</svg>'.encode(),write_to='s.png',output_width=1450)
