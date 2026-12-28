from sk2 import *
cos,sin,pi=math.cos,math.sin,math.pi
def sd(t,R,p): return R/((abs(cos(t))**p+abs(sin(t))**p)**(1/p))
def shape(f,sx=1,sy=1,n=96):
    p=polar(f,n);q=Path();p.draw(TransformPen(q.getPen(glyphSet=None),(sx,0,0,sy,120-120*sx,120-120*sy)));return q
def soft(R,p,k): # losange doux: melange losange/cercle, coins fondus
    N=180;v=[sd(2*pi*i/N,R,p) for i in range(N)]
    for _ in range(k): v=[(v[i-1]+2*v[i]+v[(i+1)%N])/4 for i in range(N)]
    return lambda t:(lambda x:v[int(x)%N]*(1-x%1)+v[(int(x)+1)%N]*(x%1))((t/(2*pi)*N)%N)
lob=lambda R,a:(lambda t:R-a*cos(4*t))
co=lambda L=58,w=22,a=45:noyau(L,w,.5,a)
K={}
K['1']=U(S(shape(lob(97,8)),shape(soft(86,1.35,40))),co())
K['2']=U(S(shape(lob(96,11)),shape(soft(82,1.2,60))),co(52,20))
K['3']=U(S(shape(lob(96,9),.92,1.06),shape(soft(84,1.25,50),.9,1.06)),co(54,20,55))
K['4']=U(S(shape(lob(94,14)),shape(lambda t:58+20*cos(4*t))),co(50,18))
K['5']=S(shape(lob(94,14)),shape(lambda t:58+20*cos(4*t)))
# torsion : le liquide tourne
K['6']=U(S(shape(lob(96,9)),shape(lambda t:62+20*cos(4*(t-.18)-.0)+5*cos(8*(t-.18)))),co(54,20,52))
# asymetrique 2 masses inclinees (axe de l'accent)
K['7']=U(S(shape(lambda t:96+7*cos(2*(t-pi/4))-5*cos(4*(t-pi/4))),shape(lambda t:60+27*cos(2*(t-pi/4))+5*cos(4*(t-pi/4)))),co(58,20))
K['8']=U(S(shape(lambda t:97-7*cos(4*(t-pi/4))),shape(lambda t:58+24*cos(2*(t-pi/4))+8*cos(4*(t-pi/4)))),co(56,20))
if __name__=='__main__': sheet(K,'lq.png')
