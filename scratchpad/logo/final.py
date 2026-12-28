from lib import *
import cairosvg,glob
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
def tr(p,sx=1,dx=0,dy=0,sy=None):
    q=Path();p.draw(TransformPen(q.getPen(glyphSet=None),(sx,0,0,sx if sy is None else sy,dx,dy)));return q
def wedge(x0,y0,x1,y1,w0,w1):
    dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
    return D(f"M{x0+nx*w0} {y0+ny*w0} L{x1+nx*w1} {y1+ny*w1} L{x1-nx*w1} {y1-ny*w1} L{x0-nx*w0} {y0-ny*w0} Z")
def eo(cx,cy,R,r,amp,bw,gap):
    # barre en S lisse d'un bord a l'autre
    def w(y,h,x0,x1): return stroke(f"M{x0} {y+amp} C{cx-R*.1} {y+amp} {cx+R*.1} {y-amp} {x1} {y-amp}",h,'butt')
    ring=S(ell(cx,cy,R),ell(cx,cy,r)); a,b=cx-R-6,cx+R+6
    bar=I(w(cy,bw,a,b),ell(cx,cy,R))
    cut=I(S(tr(w(cy,bw,a,b),1,0,gap),w(cy,bw,a,b)),D(f"M{cx+r*.4} 0 H900 V900 H{cx+r*.4} Z"))
    return S(U(ring,bar),cut)
E={}
E['oe']=U(eo(120,146,84,45,13,27,14),wedge(134,49,156,10,10,17))
E['quatre']=X(ell(120,120,116,75,45),ell(120,120,116,75,135))
def lunes(rs,angs,k=.95):
    c=[120.,120.];p=ell(120,120,rs[0]);R=rs[0]
    for r,a in zip(rs[1:],angs):
        d=(R-r)*k;c=[c[0]+d*math.cos(math.radians(a)),c[1]-d*math.sin(math.radians(a))];p=X(p,ell(*c,r));R=r
    return p
E['lune']=lunes([104,79,53,31],[52,52,52],.93)
def liss():
    p=ell(120,120,104)
    for i,(y,a) in enumerate([(66,30),(103,20),(140,11),(177,0)]):
        p=S(p,stroke(f"M0 {y+a*.4} C55 {y-a*1.5} 85 {y-a} 120 {y} C155 {y+a} 185 {y+a*1.5} 240 {y-a*.4}",12,'butt'))
    return p
E['lissage']=liss()
# mot modulaire onaé : meme cercle partout
def modular():
    R,r=50,27;W=R-r;y=100
    o=S(ell(50,y,R),ell(50,y,r))
    nx=128
    n=U(D(f"M{nx} {y} V{y+R} H{nx+W} V{y} Z"),D(f"M{nx+2*R-W} {y} V{y+R} H{nx+2*R} V{y} Z"),I(S(ell(nx+R,y,R),ell(nx+R,y,r)),D(f"M{nx} 0 H{nx+2*R} V{y+.5} H{nx} Z")))
    ax=256;a=U(S(ell(ax+R,y,R),ell(ax+R,y,r)),D(f"M{ax+2*R-W} {y-0} V{y+R} H{ax+2*R} V{y} Z"))
    ex=384;e=eo(ex+R,y,R,r,7.7,16,8.5);ac=wedge(ex+R+8.3,42.3,ex+R+21.4,19,6,10.1)
    return U(o,n,a,e,ac)
Wd={'oe':modular()}
def text(font,s,track,size=100):
    f=TTFont(glob.glob(font)[0]);gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm;x=0;out=Path()
    for ch in s:
        g=gs[cm[ord(ch)]];g.draw(TransformPen(out.getPen(glyphSet=gs),(k,0,0,-k,x,130)));x+=g.width*k+track
    out.simplify(fix_winding=True);return out
Wd['quatre']=text('f/*hanken*/package/files/*latin-500-normal.woff2','ONAÉ',34)
Wd['lune']=text('f/*bodoni*/package/files/*latin-500-normal.woff2','ONAÉ',20)
Wd['lissage']=text('f/*unbounded*/package/files/*latin-500-normal.woff2','onaé',2)
def box(p,pad=0):
    b=p.bounds;return f"{b[0]-pad:.1f} {b[1]-pad:.1f} {b[2]-b[0]+2*pad:.1f} {b[3]-b[1]+2*pad:.1f}",(b[2]-b[0]+2*pad)/(b[3]-b[1]+2*pad)
if __name__=='__main__':
    c=''
    for i,k in enumerate(E):
        x=i*380;vb,ar=box(Wd[k]);w=min(280,ar*95)
        c+=f'<g transform="translate({x+70},20)"><path d="{svgd(E[k])}"/></g><svg x="{x+190-w/2}" y="300" width="{w}" height="{w/ar}" viewBox="{vb}"><path d="{svgd(Wd[k])}"/></svg>'
        for j,s in enumerate((48,24,16)): c+=f'<svg x="{x+100+j*70}" y="430" width="{s}" height="{s}" viewBox="0 0 240 240"><path d="{svgd(E[k])}"/></svg>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1520 500"><rect width="1520" height="500" fill="#fff"/>{c}</svg>'.encode(),write_to='s3.png',output_width=1520)
