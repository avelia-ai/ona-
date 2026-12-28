from ro import *
def slit(R,r,sw,g0,g1,bend=0):
    # fente courbe, de l'interieur (angle 90) a l'exterieur (90-sw), largeur g0->g1
    def P_(rad,a): return (120+rad*math.cos(math.radians(a)),120-rad*math.sin(math.radians(a)))
    n=40;A=[];Bb=[];pts=[P_(r-6+(R+8-r+6)*(i/n),90+sw/2-sw*((i/n)**(1+bend))) for i in range(n+1)]
    for i,p in enumerate(pts):
        q0=pts[max(0,i-1)];q1=pts[min(n,i+1)];dx,dy=q1[0]-q0[0],q1[1]-q0[1];L=math.hypot(dx,dy);w=(g0+(g1-g0)*i/n)/2
        A.append((p[0]-dy/L*w,p[1]+dx/L*w));Bb.append((p[0]+dy/L*w,p[1]-dx/L*w))
    return D("M"+" L".join(f"{x:.2f} {y:.2f}" for x,y in A+Bb[::-1])+" Z")
def rond(p,q): # arrondit les angles d'un petale
    e=Path(p);s=Path(p);s.stroke(2*q,LineCap.ROUND_CAP,LineJoin.ROUND_JOIN,4);s.convertConicsToQuads(.05);s.simplify(fix_winding=True)
    inn=S(p,s);t=Path(inn);t.stroke(2*q,LineCap.ROUND_CAP,LineJoin.ROUND_JOIN,4);t.convertConicsToQuads(.05);t.simplify(fix_winding=True);return U(inn,t)
V.clear()
V['A']=ring4(104,54,slit(104,54,50,6,6));V['B']=ring4(104,56,slit(104,56,85,5,7));V['C']=ring4(104,52,slit(104,52,110,4,8,.3))
V['D']=rond(ring4(104,54,slit(104,54,0,8,8)),12)
V['E']=rond(ring4(104,54,slit(104,54,60,7,7)),7);V['F']=ring4(104,60,slit(104,60,75,3,9))
# petales chevauches : croissants qui se recouvrent
def cres_(d,r1): return S(ell(120,120,104),ell(120,120,60))
V['G']=ring4(104,58,slit(104,58,-85,4,8));V['H']=rond(ring4(104,56,slit(104,56,85,6,8)),4)
if __name__=='__main__':
    c=''
    for i,(k,p) in enumerate(V.items()):
        x,y=(i%4)*350,(i//4)*300
        c+=f'<svg x="{x+10}" y="{y+5}" width="210" height="210" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
        for j,s in enumerate((60,32,16)): c+=f'<svg x="{x+235}" y="{y+20+j*65}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
        c+=f'<text x="{x+20}" y="{y+240}" font-size="20">{k}</text>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 600"><rect width="1400" height="600" fill="#fff"/>{c}</svg>'.encode(),write_to='r2.png',output_width=1400)
