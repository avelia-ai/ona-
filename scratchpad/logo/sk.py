from on import *
from mix2 import lensp
def polar(f,n=64,c=(120,120)):
    P_=[(c[0]+f(2*math.pi*i/n)*math.cos(2*math.pi*i/n),c[1]-f(2*math.pi*i/n)*math.sin(2*math.pi*i/n)) for i in range(n)]
    d=f"M{P_[0][0]:.3f} {P_[0][1]:.3f}"
    for i in range(n):
        a,b,e,g=P_[i-1],P_[i],P_[(i+1)%n],P_[(i+2)%n]
        d+=f" C{b[0]+(e[0]-a[0])/6:.3f} {b[1]+(e[1]-a[1])/6:.3f} {e[0]-(g[0]-b[0])/6:.3f} {e[1]-(g[1]-b[1])/6:.3f} {e[0]:.3f} {e[1]:.3f}"
    return D(d+"Z")
def vide(mn,mx,p=1,rot_=0): # mn aux diagonales, mx aux axes
    return polar(lambda t:mn+(mx-mn)*((1+math.cos(4*(t+rot_)))/2)**p)
def noyau(L,w,u=.62,ang=45,cx=120,cy=120): # petale/accent arrondi incline
    dx,dy=math.cos(math.radians(ang))*L/2,math.sin(math.radians(ang))*L/2
    return lensp(cx-dx,cy+dy,cx+dx,cy-dy,w*u*1.6,w*(1-u)*1.6)
disc=ell(120,120,104)
K={}
K['1']=S(disc,vide(46,92,1.2))
K['2']=U(S(disc,vide(50,92,1.1)),noyau(50,17))
K['3']=U(S(disc,vide(54,88,1)),noyau(60,20,.7,50))
K['4']=U(S(disc,vide(52,95,1.6)),noyau(46,16,.5))
K['5']=U(S(disc,vide(44,90,1,math.pi/12)),noyau(44,15,.6,60))
K['6']=U(S(polar(lambda t:101-5*math.cos(4*t)),vide(48,86,1)),noyau(50,18,.6))
K['7']=U(S(disc,vide(44,88,1,math.pi/4)),noyau(48,17,.6))
K['8']=U(S(disc,vide(56,92,.8)),ell(120,120,0.01),noyau(70,24,.75,45))
def sheet(M,fn,n=4):
    c=''
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*350,(i//n)*300;d=f'<path fill-rule="evenodd" d="{svgd(p)}"/>'
        c+=f'<svg x="{x+10}" y="{y+5}" width="220" height="220" viewBox="0 0 240 240">{d}</svg>'
        for j,s in enumerate((60,32,16)): c+=f'<svg x="{x+240}" y="{y+20+j*65}" width="{s}" height="{s}" viewBox="0 0 240 240">{d}</svg>'
        c+=f'<text x="{x+20}" y="{y+250}" font-size="20">{k}</text>'
    H=((len(M)-1)//n+1)*300
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n*350} {H}"><rect width="{n*350}" height="{H}" fill="#fff"/>{c}</svg>'.encode(),write_to=fn,output_width=1400)
if __name__=='__main__': sheet(K,'sk.png')
