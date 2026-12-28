from lq import *
def ribbon(cf,wf,n=40):
    P_=[cf(i/n) for i in range(n+1)];L=[];R=[]
    for i,p in enumerate(P_):
        a=P_[max(0,i-1)];b=P_[min(n,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);w=wf(i/n)
        L.append((p[0]-dy/l*w,p[1]+dx/l*w));R.append((p[0]+dy/l*w,p[1]-dx/l*w))
    return blob(L+R[1:-1][::-1])
def sym(pts): # contour symetrique gauche/droite ; pts du haut vers le bas cote droit (dx,y)
    F=[(120+x,y) for x,y in pts];G=[(120-x,y) for x,y in pts if x>0.01][::-1]
    return blob(F+G)
ov=lambda a=94,b=104:ell(120,120,a,b)
def drop(top,sh,bel,bot,yb): # goutte liquide concave
    return D(f"M120 {top} C{120+4} {top+34} {120+sh} {top+52} {120+bel*.72} {yb-46} C{120+bel*1.0} {yb-22} {120+bel} {yb+26} {120+bel*.78} {bot-22} C{120+bel*.56} {bot-6} {120+bel*.28} {bot} 120 {bot} C{120-bel*.28} {bot} {120-bel*.56} {bot-6} {120-bel*.78} {bot-22} C{120-bel} {yb+26} {120-bel} {yb-22} {120-bel*.72} {yb-46} C{120-sh} {top+52} {116} {top+34} 120 {top} Z")
K={}
K['A goutte']=U(S(ov(96,104),drop(24,26,62,212,150)),noyau(54,20,.5,50,120,154))
K['B goutte pleine']=U(S(polar(lambda t:101-4*cos(2*t)),drop(26,34,70,214,146)),noyau(60,23,.5,50,120,150))
s_=lambda A:(lambda u:(120+A*sin(2*pi*(u-.5)) ,20+200*u))
K['C onde']=U(S(ell(120,120,100),ribbon(s_(-24),lambda u:42*sin(pi*u)**.55)),noyau(54,20,.5,50))
K['D onde forte']=U(S(ell(120,120,102),ribbon(s_(-34),lambda u:36*sin(pi*u)**.5)),noyau(48,17,.5,50))
K['E 4 petales liquide']=U(S(shape(lob(101,3)),shape(soft(95,1.12,45))),co(60,22))
K['F idem epais']=U(S(shape(lob(101,3)),shape(soft(92,.98,70))),co(56,21))
# bouton de fleur : vide a 2 epaules
K['G corolle']=U(S(ov(100,102),sym([(0,30),(20,44),(30,70),(52,88),(74,112),(74,146),(52,184),(24,206),(0,212)])),noyau(56,21,.5,50,120,144))
K['H petale vertical']=U(S(ov(92,104),D("M120 24 C150 52 186 84 186 126 C186 172 152 200 120 216 C88 200 54 172 54 126 C54 84 90 52 120 24Z")),noyau(64,24,.5,50,120,126))
if __name__=='__main__': sheet(K,'lq2.png')
