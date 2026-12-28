from mix2 import *
M={}
C0=(120,142)
def pt(a,R,c=C0): return (c[0]+R*math.cos(math.radians(a)),c[1]-R*math.sin(math.radians(a)))
def crois(a0,a1,w,R=86,c=C0):
    # petale : arc exterieur du O, arc interieur plus tendu, pointes nettes
    p0,p1=pt(a0,R,c),pt(a1,R,c);ch=math.dist(p0,p1);sag=R*(1-math.cos(math.radians((a1-a0)/2)));s=sag-w
    r=(ch*ch/4+s*s)/(2*abs(s));big=1 if a1-a0>180 else 0
    big2=1 if s>ch/2 else 0
    return D(f"M{p0[0]} {p0[1]} A{R} {R} 0 {big} 0 {p1[0]} {p1[1]} A{r} {r} 0 {big2} {1 if s>0 else 0} {p0[0]} {p0[1]} Z")
def barre(w,amp,R=86,tilt=0,c=C0,a0=180,a1=0):
    p0,p1=pt(a0,R,c),pt(a1,R,c);dx,dy=p1[0]-p0[0],p1[1]-p0[1];L=math.hypot(dx,dy);nx,ny=dy/L,-dx/L
    f=lambda t,h:f"{p0[0]+dx*t+nx*h} {p0[1]+dy*t+ny*h}"
    return D(f"M{f(0,0)} C{f(.28,-amp+w)} {f(.66,amp+w)} {f(1,0)} C{f(.72,amp-w)} {f(.34,-amp-w)} {f(0,0)} Z")
def lp(x0,y0,x1,y1,u,d): return lensp(x0,y0,x1,y1,u,d)
def G(tilt,wu,wb,wl,end,amp,acc,R=86,g=0):
    up=crois(tilt,180+tilt,wu,R);lo=crois(180+tilt+g,360+tilt-end,wl,R);b=barre(wb,amp,R,a0=180+tilt,a1=tilt)
    return U(up,lo,b,acc)
a1=lp(136,44,186,8,20,-1); a2=lp(140,46,178,4,17,5); a3=crois(38,72,17,108); a4=lp(128,42,190,22,22,-2)
M['G1']=G(8,34,17,38,28,14,a1);M['G2']=G(12,38,20,42,30,16,a2);M['G3']=G(10,36,18,40,30,12,a3);M['G4']=G(14,40,22,46,26,18,a4)
M['G5']=G(0,36,18,40,32,16,a3)
# petale leve, poids de la piste 2, sans barre
def Lift(a,b,d,sc,k=1,rr=0):
    p=four(a,b);t=I(p,Q['tr']);r=S(p,Q['tr']);return tr(U(r,rot(t,rr,120,120,d,-d)),sc,120-120*sc-4,120-120*sc+8)
M['H1']=Lift(116,68,20,.9)
w1=wedge(136,46,158,8,8,15)
M['K1']=G(12,34,17,40,30,14,w1);M['K2']=G(12,40,22,46,34,16,w1)
# petale accent = petale de voute reduit, meme dessin
def mini(p,k,x,y,r):
    b=p.bounds;cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2;return rot(p,r,cx,cy,x-cx,y-cy,k)
pet=I(four(116,62),Q['tl'])
M['K3']=G(12,36,19,42,32,15,mini(pet,.42,164,28,-10));M['K4']=G(12,36,19,42,32,15,mini(I(four(116,62),Q['br']),.42,162,28,0))
# trois petales + petale leve, version e : voute = 2 petales, onde fine , coupe
def L(b,d,bw,amp,k=.9):
    p=four(116,b);o=outer(116,b);t=I(p,Q['tr'])
    r=U(S(p,Q['tr'],Q['br']),I(wave(120,bw,amp),o));low=I(p,Q['br'])
    low=S(low,tr(wave(120,bw,amp),1,0,13))
    return tr(U(r,low,rot(t,0,120,120,d,-d)),k,120-120*k-4,120-120*k+8)
M['K5']=L(62,18,20,7)
if __name__=='__main__':
    c='';n=5
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*290,(i//n)*310
        c+=f'<g transform="translate({x+15},{y+20})"><path fill-rule="evenodd" d="{svgd(p)}"/></g><g transform="translate({x+245},{y+225}) scale(.13)"><path fill-rule="evenodd" d="{svgd(p)}"/></g><text x="{x+20}" y="{y+290}" font-size="17">{k}</text>'
    H=((len(M)-1)//n+1)*310
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 {H}"><rect width="1450" height="{H}" fill="#fff"/>{c}</svg>'.encode(),write_to='m3.png',output_width=1450)
