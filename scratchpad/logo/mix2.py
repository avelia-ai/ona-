from mix import *
M={}
def hole(R,bul,c=120):
    # carre arrondi N-E-S-O, arcs bombes
    pts=[(c,c-R),(c+R,c),(c,c+R),(c-R,c)];d=f"M{pts[0][0]} {pts[0][1]}"
    for i in range(4):
        a,b=pts[i],pts[(i+1)%4];ox=(1 if i in(0,1) else -1)*bul;oy=(1 if i in(1,2) else -1)*bul
        p1=(a[0]+(b[0]-a[0])*.33+ox,a[1]+(b[1]-a[1])*.33+oy);p2=(a[0]+(b[0]-a[0])*.67+ox,a[1]+(b[1]-a[1])*.67+oy)
        d+=f" C{p1[0]} {p1[1]} {p2[0]} {p2[1]} {b[0]} {b[1]}"
    return D(d+"Z")
def disc(R=100): return ell(120,120,R)
def A(bul,d,barw,amp,shape='round',cutg=0,sc=.9,ox=6,oy=20,opn=0):
    o=disc() if shape=='round' else outer(112,70)
    h=hole(100,bul) if shape=='round' else I(ell(120,120,112,70,45),ell(120,120,112,70,135))
    p=S(o,h);t=I(p,Q['tr']);r=S(p,Q['tr'])
    if barw: 
        b=I(wave(120,barw,amp),o); r=U(S(r,I(tr(wave(120,barw,amp),1,0,opn),D('M150 0H260V260H150Z')) if opn else Path()),b)
    return tr(U(r,rot(t,0,120,120,d,-d)),sc,ox,oy)
M['A1']=A(12,16,0,0);M['A2']=A(12,17,24,8);M['A3']=A(4,17,26,8,opn=14);M['A4']=A(4,17,26,0,opn=14)
M['A5']=A(0,17,24,8,'pet',opn=14)
# B : e plein dont les vides sont des petales, accent = petale souleve du bord
def lensp(x0,y0,x1,y1,up,dn):
    dx,dy=x1-x0,y1-y0;nx,ny=dy,-dx;L=math.hypot(dx,dy);nx/=L;ny/=L
    f=lambda t,h:(x0+dx*t+nx*h,y0+dy*t+ny*h)
    a,b,c,d=f(.25,up),f(.75,up),f(.75,-dn),f(.25,-dn)
    return D(f"M{x0} {y0} C{a[0]} {a[1]} {b[0]} {b[1]} {x1} {y1} C{c[0]} {c[1]} {d[0]} {d[1]} {x0} {y0} Z")
def B(acc):
    e=S(ell(120,142,86),lensp(74,140,172,122,48,4),lensp(72,160,240,148,2,42) if 0 else D("M72 158 C100 164 150 142 216 144 L216 160 C188 158 176 196 128 196 C98 196 78 180 72 158 Z"))
    return U(e,acc)
M['B1']=B(lensp(140,46,180,6,3,22));M['B2']=B(lensp(136,44,186,16,16,2))
# C : anneau, quatre petales negatifs? é en petales positifs : arcs en croissant
def cres(a0,a1,R=88,w=34,c=(120,140)):
    p0=(c[0]+R*math.cos(math.radians(a0)),c[1]-R*math.sin(math.radians(a0)));p1=(c[0]+R*math.cos(math.radians(a1)),c[1]-R*math.sin(math.radians(a1)))
    ch=math.dist(p0,p1);sag=R*(1-math.cos(math.radians((a1-a0)/2)));r2=lambda s:(ch*ch/4+s*s)/(2*s)
    si=sag-w; rr=r2(abs(si));sw=1 if si>0 else 0
    big=1 if a1-a0>180 else 0
    pts=[];n=48
    out=[(c[0]+R*math.cos(math.radians(a0+(a1-a0)*i/n)),c[1]-R*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
    inn=[]
    for i in range(n+1):
        t=i/n;a=a0+(a1-a0)*t;rad=R-w*math.sin(math.pi*t)**.8;inn.append((c[0]+rad*math.cos(math.radians(a)),c[1]-rad*math.sin(math.radians(a))))
    return D("M"+" L".join(f"{x} {y}" for x,y in out+inn[::-1])+" Z")
bar=lambda w=13,amp=16,y=140:lens(amp,w,32,208,y)
M['C1']=U(cres(4,92),cres(92,180),cres(180,268),cres(268,336),bar())
M['C2']=U(tr(cres(4,88),1,12,-12),cres(92,180),cres(180,268),cres(268,340),bar())
M['C3']=U(tr(cres(4,88,w=42),1,11,-13),cres(92,180,w=42),cres(180,268,w=42),cres(268,342,w=42),bar(15,18))
# D : e entier epais segmente en 4 petales par incisions fines, petale TR souleve
def Dd(R,r,off,bw,amp,gap,op=14):
    e=eo(120,136,R,r,amp,bw,op);t=I(e,D(f'M120 0H260V{136-amp-bw/2+3}H120Z'));
    return e,t
def E_(bend,gap,d,R=92,r=44):
    e=eo(120,138,R,r,12,28,15)
    cutn=lens(0,gap/2.6,120-3,120+3,60)
    c1=stroke(f"M120 {138-R-8} C{120+bend} {138-R+14} {120+bend} {138-r-12} 120 {138-r+6}",gap,'butt')
    c2=stroke(f"M120 {138+R+8} C{120-bend} {138+R-14} {120-bend} {138+r+12} 120 {138+r-6}",gap,'butt')
    c3=stroke(f"M{120-R-8} 138 C{120-R+14} {138-bend} {120-r-12} {138-bend} {120-r+6} 138",gap,'butt')
    return S(e,c1,c2,c3)
M['D1']=U(E_(10,7,0),wedge(134,40,156,2,9,16));M['D2']=E_(-12,7,0)
# F : quatre petales epais, e lu au centre via vide : quatre petales + coeur e sans cadre
M['F1']=S(disc(),D("M62 116 C62 60 178 60 178 100 C150 98 110 118 62 116Z"),D("M64 134 C110 136 150 114 224 118 L224 132 C190 128 172 182 124 182 C90 182 70 160 64 134Z"))
if __name__=='__main__':
    c='';n=5
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*290,(i//n)*310
        c+=f'<g transform="translate({x+15},{y+20})"><path d="{svgd(p)}"/></g><g transform="translate({x+245},{y+225}) scale(.13)"><path d="{svgd(p)}"/></g><text x="{x+20}" y="{y+290}" font-size="17">{k}</text>'
    H=((len(M)-1)//n+1)*310
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 {H}"><rect width="1450" height="{H}" fill="#fff"/>{c}</svg>'.encode(),write_to='m2.png',output_width=1450)
