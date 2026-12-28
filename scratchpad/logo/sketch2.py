from lib import *
import cairosvg
M={}
def four(rx,ry,sup=None):
    if sup: 
        import fontTools.misc.transform as T
        def r(p,a):
            q=Path(); from fontTools.pens.transformPen import TransformPen
            p.draw(TransformPen(q.getPen(glyphSet=None),T.Identity.translate(120,120).rotate(math.radians(a)).translate(-120,-120))); return q
        return X(r(squ(120,120,rx,ry,sup),45),r(squ(120,120,rx,ry,sup),135))
    return X(ell(120,120,rx,ry,45),ell(120,120,rx,ry,135))
M['P1']=four(112,68); M['P2']=four(114,76); M['P3']=four(112,66,.62); M['P4']=four(112,74,.68)
def accent(x0,y0,x1,y1,w0,w1):  # accent arrondi qui s'evase
    dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
    a=(x0+nx*w0,y0+ny*w0);b=(x1+nx*w1,y1+ny*w1);c=(x1-nx*w1,y1-ny*w1);d=(x0-nx*w0,y0-ny*w0)
    return U(ell(x0,y0,w0),ell(x1,y1,w1),D("M"+" L".join(f"{p[0]} {p[1]}" for p in(a,b,c,d))+" Z"))
# é onde : anneau, barre ondulante d'epaisseur constante, ouverture fine
def ewave(cx,cy,R,r,amp,bw,gap,acc=True,cut=10):
    ring=S(ell(cx,cy,R),ell(cx,cy,r))
    wl=R
    def wave(y,h): 
        return stroke(f"M{cx-R-20} {y+amp} C{cx-R*.45} {y+amp*1.5} {cx-R*.35} {y+amp*.3} {cx} {y} C{cx+R*.35} {y-amp*.3} {cx+R*.45} {y-amp*1.5} {cx+R+20} {y-amp}",h,'butt')
    bar=I(wave(cy,bw),ell(cx,cy,R-1))
    g=I(wave(cy+bw/2+gap/2,gap),D(f"M{cx+r*.55} 0 H400 V400 H{cx+r*.55} Z"))
    e=S(U(ring,bar),S(g,bar))
    return e
M['E1']=U(ewave(120,144,84,52,9,24,17),accent(140,38,166,12,6,12))
M['E2']=U(ewave(120,144,84,46,14,28,14),accent(140,38,166,12,6,12))
M['E3']=U(ewave(120,144,84,56,0,24,18),accent(140,38,166,12,6,12))
# lissage
def liss(n,w,amp,per=2):
    d=ell(120,120,102);out=Path()
    for i in range(n):
        y=120-102+ (i+.5)*204/n; a=amp*(1-i/(n-1))**1.1; seg=240/(per*2); s=f"M0 {y}"
        for j in range(per*2):
            sg=-1 if j%2==0 else 1; x=j*seg
            s+=f" C{x+seg*.3642} {y+sg*a*1.3} {x+seg*.6358} {y+sg*a*1.3} {x+seg} {y}"
        out=U(out,stroke(s,w,'butt'))
    return I(d,out)
M['L5']=liss(5,25,17,1);M['L6']=liss(6,21,15,1);M['L5b']=liss(5,25,13,2);M['L7']=liss(7,18,12,1)
# lunes tangentes
def lunes(rs,angs):
    c=[120.,120.];p=ell(120,120,rs[0]);R=rs[0]
    for r,a in zip(rs[1:],angs):
        d=(R-r)*.94;c=[c[0]+d*math.cos(math.radians(a)),c[1]-d*math.sin(math.radians(a))];p=X(p,ell(*c,r));R=r
    return p
M['N1']=lunes([102,76,52,30],[45,45,45]);M['N2']=lunes([102,74,50],[45,225]);M['N3']=lunes([102,78,56,36],[50,140,230]);M['N4']=lunes([102,74,48,24],[45,-135,45])
# mue : O + O decale
M['Q1']=S(U(S(ell(96,132,84,84),ell(96,132,50)),S(ell(144,108,84),ell(144,108,50))),S(ell(144,108,58),ell(144,108,50)))
M['Q2']=X(S(ell(98,120,86),ell(98,120,44)),S(ell(142,120,86),ell(142,120,44)))
# O+accent dans la contreforme : fente
M['R1']=S(ell(120,120,102),accent(98,156,142,84,13,30))
M['R2']=S(squ(120,120,96,104,.62),accent(104,158,138,86,12,28))
if __name__=='__main__':
    cells='';n=5
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*290,(i//n)*290
        cells+=f'<g transform="translate({x+15},{y+10})"><path fill-rule="evenodd" d="{svgd(p)}"/></g><g transform="translate({x+245},{y+225}) scale(.12)"><path d="{svgd(p)}"/></g><text x="{x+20}" y="{y+272}" font-size="18">{k}</text>'
    H=((len(M)-1)//n+1)*290
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 {H}"><rect width="1450" height="{H}" fill="#fff"/>{cells}</svg>'.encode(),write_to='s2.png',output_width=1450)
