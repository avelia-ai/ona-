# Goutte seule : pointe nette (pas de méplat) à la hauteur du haut du rond
import json, re, numpy as np, cairosvg
f=json.load(open('/home/claude/gt/fit.json')); lf=json.load(open('/home/claude/gt/leaf.json'))
CX,CY,R=311.5,f['cy'],f['r']; ytop=50.5
nums=list(map(float,re.findall(r'-?\d+\.?\d*',f['d'])))
pts=np.array(nums).reshape(-1,2)  # M + 6 cubiques
tip,c1,ca,p1=pts[0],pts[1],pts[2],pts[3]
B=lambda t:((1-t)**3)*tip+3*((1-t)**2)*t*c1+3*(1-t)*t*t*ca+t**3*p1
lo,hi=0,1
for _ in range(60):
    m=(lo+hi)/2
    if B(m)[1]<ytop: lo=m
    else: hi=m
t=(lo+hi)/2
def split(p0,p1_,p2,p3,t):
    a=p0+(p1_-p0)*t; b=p1_+(p2-p1_)*t; c=p2+(p3-p2)*t
    d=a+(b-a)*t; e=b+(c-b)*t; g=d+(e-d)*t
    return (g,e,c,p3)
q,e,c,_=split(tip,c1,ca,p1,t)
print('t',t,'largeur à ytop',2*abs(CX-q[0]))
newtip=np.array([CX,ytop])
rest=pts[4:]  # cb c3 P2 c4 c5 Bot  puis miroir
seq=[newtip,e,c,p1]+list(pts[4:10])
m=lambda p:np.array([2*CX-p[0],p[1]])
fmt=lambda p:f"{p[0]:.3f} {p[1]:.3f}"
L=seq
d=f"M{fmt(L[0])}C{fmt(L[1])} {fmt(L[2])} {fmt(L[3])}C{fmt(L[4])} {fmt(L[5])} {fmt(L[6])}C{fmt(L[7])} {fmt(L[8])} {fmt(L[9])}"
d+=f"C{fmt(m(L[8]))} {fmt(m(L[7]))} {fmt(m(L[6]))}C{fmt(m(L[5]))} {fmt(m(L[4]))} {fmt(m(L[3]))}C{fmt(m(L[2]))} {fmt(m(L[1]))} {fmt(m(L[0]))}Z"
json.dump({'d':d,'ytop':ytop},open('/home/claude/gt/drop_tip.json','w'))
print(d)
