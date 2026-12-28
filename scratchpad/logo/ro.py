from fin import *
from mix2 import hole
def ring4(R,r,cut): 
    p=S(ell(120,120,R),ell(120,120,r))
    for a in(0,90,180,270): p=S(p,rot(cut,a))
    return p
V={}
for n,b in(('1',14),('2',9),('3',4)): V[n]=S(ell(120,120,104),hole(104,b))
# petales pointus, vide rond : arc interieur circulaire, extremites effilees
def pet(R,r,e):  # pointe a R au N et E ; interieur suit cercle r
    a=f"M120 {120-R} A{R} {R} 0 0 1 {120+R} 120 C{120+R-e*.9} {120-e*.55} {120+r+2} {120-r*.35-6} {120+r*.7071} {120-r*.7071} C{120+r*.35+6} {120-r-2} {120+e*.55} {120-R+e*.9} 120 {120-R} Z"
    return D(a)
def four_(p): return U(*[rot(p,a) for a in(0,90,180,270)])
V['4']=four_(pet(104,60,34));V['5']=four_(pet(104,68,26));V['6']=four_(pet(104,54,42))
V['7']=ring4(104,52,D("M120 4 C128 30 128 50 120 76 C112 50 112 30 120 4 Z M112 4H128L120 40Z"))
V['8']=ring4(104,54,D("M118 0 H122 C124 30 132 50 150 76 L100 80 C112 60 117 30 118 0Z"))
if __name__=='__main__':
    c=''
    for i,(k,p) in enumerate(V.items()):
        x,y=(i%4)*350,(i//4)*300
        c+=f'<svg x="{x+10}" y="{y+5}" width="210" height="210" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
        for j,s in enumerate((60,32,16)): c+=f'<svg x="{x+235}" y="{y+20+j*65}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
        c+=f'<text x="{x+20}" y="{y+240}" font-size="20">{k}</text>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 600"><rect width="1400" height="600" fill="#fff"/>{c}</svg>'.encode(),write_to='r.png',output_width=1400)
