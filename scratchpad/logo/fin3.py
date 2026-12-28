import fin
from fin import *
from pc2 import petals
def setp(ps):
    fin.TR=ps[0];fin.REST=U(*ps[1:]);fin.SYM=U(*ps)
big=petals(104,104,79);sm=petals(104,104,75)
setp(sm);SI,SC=fin.wparts(ov=1.06);SV,SA=box(U(SI,SC));SMALL=fin.SYM
setp(big);fin.WI,fin.WC=fin.wparts(ov=1.06);fin.vb,fin.AR=box(U(fin.WI,fin.WC))
W0,S0=fin.W_,fin.S_
def W1(x,y,w,ink=INK,ac=None):
    if w>=125: return W0(x,y,w,ink,ac)
    return f'<svg x="{x}" y="{y}" width="{w}" height="{w/SA:.1f}" viewBox="{SV}"><path fill-rule="evenodd" fill="{ink}" d="{svgd(U(SI,SC))}"/></svg>'
def S1(x,y,s,ink=INK,ac=None):
    if s>=60: return S0(x,y,s,ink,ac)
    return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" fill="{ink}" d="{svgd(SMALL)}"/></svg>'
fin.W_,fin.S_=W1,S1
if __name__=='__main__':
    wrap=fin.wrap;m=fin.main().replace('Les 4 pétales sont le O.','Les 4 pétales forment un rond : le O.');g=fin.gam()
    cairosvg.svg2png(wrap(m+f'<g transform="translate(0,1000)">{g}</g>',1600,1640).encode(),write_to='Onae logo rond.png',output_width=1600)
    for fn,c,h,t in(('OnaeRond.dc.html',m,1000,'Les 4 pétales en rond'),('OnaeRondGammes.dc.html',g,640,'Le rond, une couleur par gamme')):
        open(P+fn,'w').write(HEAD%t+f'<div style="width: 1600px; height: {h}px">{wrap(c,1600,h,t)}</div>\n'+tail(1600,h))
