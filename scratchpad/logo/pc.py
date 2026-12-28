from on import *
def petal_tr(t,phi,bul,R=104):
    c=120;f=math.radians
    a=(c+R*math.sin(f(phi)),c-R*math.cos(f(phi)));b=(c+R*math.cos(f(phi)),c-R*math.sin(f(phi)))
    L=math.hypot(a[0]-c,a[1]-(c-t))*.45
    ta=(math.cos(f(phi)),math.sin(f(phi)))  # tangente au cercle
    p1=(c+L*.75,c-t-L*.55);p2=(a[0]-ta[0]*L*.8,a[1]-ta[1]*L*.8)
    q2=(c+t+L*.55,c-L*.75);q1=(b[0]+ta[1]*L*.8,b[1]+ta[0]*L*.8)
    # q1 : symetrique de p2 par la diagonale
    sy=lambda p:(c+(c-p[1]),c-(p[0]-c));q1=sy(p2);q2=sy(p1)
    i1=(c+t*.36+bul,c-t*.70-bul);i2=sy(i1)
    F=lambda p:f"{p[0]} {p[1]}"
    return D(f"M{c} {c-t} C{F(p1)} {F(p2)} {F(a)} A{R} {R} 0 0 1 {F(b)} C{F(q1)} {F(q2)} {c+t} {c} C{F(i2)} {F(i1)} {c} {c-t} Z")
def petals(*a): return [rot(petal_tr(*a),x) for x in(0,90,180,270)]  # TR, BR, BL, TL
VV={'base':four(116,61),'1':U(*petals(92,24,4)),'2':U(*petals(96,18,4)),'3':U(*petals(94,22,0)),'4':U(*petals(90,28,2)),'5':U(*petals(98,16,8)),'6':U(*petals(94,22,8)),'7':U(*petals(100,12,2))}
if __name__=='__main__':
    c=''
    for i,(k,p) in enumerate(VV.items()):
        x,y=(i%4)*350,(i//4)*300;d=f'<path fill-rule="evenodd" d="{svgd(p)}"/>'
        c+=f'<svg x="{x+10}" y="{y+5}" width="220" height="220" viewBox="0 0 240 240">{d}</svg>'
        for j,s in enumerate((60,32,16)): c+=f'<svg x="{x+240}" y="{y+20+j*65}" width="{s}" height="{s}" viewBox="0 0 240 240">{d}</svg>'
        c+=f'<text x="{x+20}" y="{y+250}" font-size="20">{k}</text>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 600"><rect width="1400" height="600" fill="#fff"/>{c}</svg>'.encode(),write_to='pc.png',output_width=1400)
