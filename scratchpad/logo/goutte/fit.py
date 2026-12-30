import io, json, sys, cairosvg, numpy as np
from PIL import Image
from scipy.optimize import minimize
SRC='/home/claude/goutte/logo-goutte.png'
im=np.array(Image.open(SRC).convert('L')).astype(float)/255
CX=311.5
def drop_path(p):
    ty,e,p1x,p1y,th,l1,l2,p2x,p2y,l3,l4,by,l5=p
    m=lambda x:2*CX-x
    c1=(CX-e,ty+ (p1y-ty)*0.45)
    ca=(p1x+l1*np.cos(th),p1y-l1*np.sin(th))
    cb=(p1x-l2*np.cos(th),p1y+l2*np.sin(th))
    c3=(p2x,p2y-l3); c4=(p2x,p2y+l4); c5=(CX-l5,by)
    L=[(CX,ty),c1,ca,(p1x,p1y),cb,c3,(p2x,p2y),c4,c5,(CX,by)]
    f=lambda q:f"{q[0]:.3f} {q[1]:.3f}"
    fm=lambda q:f"{m(q[0]):.3f} {q[1]:.3f}"
    d=f"M{f(L[0])}C{f(L[1])} {f(L[2])} {f(L[3])}C{f(L[4])} {f(L[5])} {f(L[6])}C{f(L[7])} {f(L[8])} {f(L[9])}"
    d+=f"C{fm(L[8])} {fm(L[7])} {fm(L[6])}C{fm(L[5])} {fm(L[4])} {fm(L[3])}C{fm(L[2])} {fm(L[1])} {fm(L[0])}Z"
    return d
def render(p,cy,r):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="625" height="625"><rect width="625" height="625" fill="#fff"/><circle cx="{CX}" cy="{cy}" r="{r}" fill="#000"/><path d="{drop_path(p)}" fill="#fff"/></svg>'
    return np.array(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('L')).astype(float)/255
mask=np.ones_like(im,bool); mask[412:]=False; mask[268:356,328:418]=False
tgt=np.clip((im-0.07)/(0.99-0.07),0,1)  # noir du logo = #121212
th0=np.arctan2(42,38)
p0=[52,0.5,250,168,th0,np.hypot(38,42),np.hypot(38,42),189.5,288,42,66,385,73.5]
def loss(x):
    p=x[:13]; cy,r=x[13],x[14]
    return ((render(p,cy,r)-tgt)[mask]**2).sum()
x0=np.array(p0+[225,178.5])
print('départ',loss(x0))
res=minimize(loss,x0,method='Nelder-Mead',options={'maxiter':6000,'xatol':1e-3,'fatol':1e-3,'adaptive':True})
print('fin',res.fun,res.nit)
json.dump({'p':list(res.x[:13]),'cy':res.x[13],'r':res.x[14],'d':drop_path(res.x[:13])},open('/home/claude/gt/fit.json','w'),indent=1)
print(json.load(open('/home/claude/gt/fit.json')))
