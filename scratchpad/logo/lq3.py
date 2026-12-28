from lq2 import *
def goutte(top=19,bot=209,b=63,yb=147,n=30,neck=10):
    return D(f"M120 {top} C{120+3} {top+38} {120+neck+16} {top+52} {120+b*.70} {yb-38} C{120+b*.964} {yb-13} {120+b} {yb+4} {120+b} {yb+16} C{120+b} {yb+16+(bot-yb-16)*.6} {120+b*.58} {bot} 120 {bot} C{120-b*.58} {bot} {120-b} {yb+16+(bot-yb-16)*.6} {120-b} {yb+16} C{120-b} {yb+4} {120-b*.964} {yb-13} {120-b*.70} {yb-38} C{120-neck-16} {top+52} {117} {top+38} 120 {top} Z")
def onde(A,w,p,y0=17,sk=0):
    def c(u):
        v=u-.5;return (120-A*sin(2*pi*v)*(1-.0*v),y0+(240-2*y0)*u)
    return ribbon(lambda u:(240-c(u)[0],c(u)[1]),lambda u:w*sin(pi*u)**p+.05,60)
circ=ell(120,120,104)
K={}
K['A1']=U(S(circ,goutte()),noyau(58,21,.5,50,120,156))
K['A2']=U(S(circ,goutte(b=70,bot=212,yb=140)),noyau(64,24,.5,50,120,150))
K['A3']=U(S(circ,goutte(b=56,bot=207,yb=150,neck=6)),noyau(52,19,.5,50,120,160))
K['A4']=U(S(polar(lambda t:101-3*cos(2*t)-2*sin(t)),goutte(b=66,top=20,bot=209,yb=143)),noyau(60,22,.5,50,120,153))
K['C1']=U(S(circ,onde(-26,44,1.0)),noyau(56,20,.5,50))
K['C2']=U(S(circ,onde(-34,42,.9)),noyau(54,19,.5,50))
K['C3']=U(S(circ,onde(26,44,.9)),noyau(56,20,.5,50))
K['C4']=U(S(circ,rot(onde(-30,46,.95),20)),noyau(56,20,.5,45))
if __name__=='__main__': sheet(K,'lq3.png')
