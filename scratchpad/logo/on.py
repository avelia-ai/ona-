from mix import *
import mix3,win
def glyph(ch,w=500,size=100,cond='hanken-grotesk'):
    f=TTFont(glob.glob(f'f/*{cond}*/package/files/{cond}-latin-{w}-normal.woff2')[0]);gs=f.getGlyphSet();k=size/f['head'].unitsPerEm
    p=Path();gs[f.getBestCmap()[ord(ch)]].draw(TransformPen(p.getPen(glyphSet=gs),(k,0,0,-k,0,0)));p.simplify(fix_winding=True);return p
def at(p,x,ybase): # coin bas gauche
    b=p.bounds;return tr(p,1,x-b[0],ybase-b[3])
def fit(p,h):
    b=p.bounds;return tr(p,h/(b[3]-b[1]))
def mini(p,h,r=0):
    q=rot(p,r) if r else p;return fit(q,h)
def word(b=66,w=500,gap=40,ov=1.06,acc=0,ah=24,a=116,oshape=None):
    H=100;N,A,E=(fit(glyph(c,w),H) for c in 'NAE')
    o=fit(oshape or four(a,b),H*ov);x=0;out=at(o,0,H+H*(ov-1)/2);x=out.bounds[2]+gap
    for g in(N,A,E):
        g=at(g,x,H);out=U(out,g);last=g.bounds;x=g.bounds[2]+gap*(.8 if g is not E else 1)
    pt=mini(I(four(a,b),Q['br']),ah,acc);cx=(last[0]+last[2])/2+4
    pt=tr(pt,1,cx-(pt.bounds[0]+pt.bounds[2])/2,-10-pt.bounds[3]);return U(out,pt)
# rosace a trou rond : le vide est un vrai O
def rosO(a,b,r): return S(outer(a,b),ell(120,120,r))
def rosO2(a,b,r,g): 
    p=S(outer(a,b),ell(120,120,r))
    for t in(0,90): p=S(p,rot(D(f'M{120-g/2} -10H{120+g/2}V250H{120-g/2}Z'),t))
    return p
# sceau : une lettre par petale
def sceau(b=78,s=46,off=62):
    p=four(118,b)
    return p
def letters(b,h,pos,inner=None,w=600):
    p=S(outer(118,b),ell(120,120,inner)) if inner else four(118,b)
    for c,(x,y) in zip('ONAÉ',((-1,-1),(1,-1),(-1,1),(1,1))):
        g=glyph(c,w);base=glyph('E',w);k=h/(base.bounds[3]-base.bounds[1]);g=tr(g,k);bb=g.bounds
        g=tr(g,1,120+x*pos-(bb[0]+bb[2])/2,120+y*pos+h/2-0);p=S(p,g)
    return p
M={}
M['a']=word();M['b']=word(b=60,w=600,acc=0,ah=26);M['c']=word(b=62,w=600,acc=180);M['d']=word(oshape=rosO2(116,80,50,7),w=600)
EM={'e':rosO(116,80,52),'f':rosO2(116,80,50,7),'g':letters(80,30,56,30),'h':letters(88,34,54,24),
 'i':U(rosO2(116,80,50,7),Path()),'j':four(116,66)}
if __name__=='__main__':
    c=''
    for i,(k,p) in enumerate(M.items()):
        vb,ar=box(p,2);c+=f'<svg x="{20+(i%2)*720}" y="{20+(i//2)*210}" width="660" height="{660/ar}" viewBox="{vb}"><path fill-rule="evenodd" d="{svgd(p)}"/></svg><text x="{20+(i%2)*720}" y="{210+(i//2)*210}">{k}</text>'
    for i,(k,p) in enumerate(EM.items()):
        c+=f'<svg x="{i*235}" y="450" width="225" height="225" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg><text x="{i*235+10}" y="700">{k}</text>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1420 720"><rect width="1420" height="720" fill="#fff"/>{c}</svg>'.encode(),write_to='o.png',output_width=1420)
