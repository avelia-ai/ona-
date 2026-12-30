import io, json, cairosvg, numpy as np
from PIL import Image
from scipy.optimize import minimize
im=np.array(Image.open('/home/claude/goutte/logo-goutte.png').convert('RGB')).astype(float)
tgt=np.clip((im[:,:,2]-im[:,:,0])/43.0,0,1)
Y0,Y1,X0,X1=262,362,323,423
def leaf_path(x0,y0,w,h,k):
    rx,ry=k*w,k*h
    x1,y1=x0+w,y0+h
    # TL arrondi, TR pointu, BR arrondi, BL pointu (comme border-radius 66% 0 66% 0)
    return (f"M{x0+rx:.3f} {y0:.3f}L{x1:.3f} {y0:.3f}L{x1:.3f} {y1-ry:.3f}"
            f"A{rx:.3f} {ry:.3f} 0 0 1 {x1-rx:.3f} {y1:.3f}L{x0:.3f} {y1:.3f}L{x0:.3f} {y0+ry:.3f}"
            f"A{rx:.3f} {ry:.3f} 0 0 1 {x0+rx:.3f} {y0:.3f}Z")
def render(x):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="625" height="625"><rect width="625" height="625" fill="#000"/><path d="{leaf_path(*x)}" fill="#fff"/></svg>'
    return np.array(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('L')).astype(float)/255
loss=lambda x:((render(x)-tgt)[Y0:Y1,X0:X1]**2).sum()
x0=np.array([338,277,70,70,.66]); print('départ',loss(x0))
r=minimize(loss,x0,method='Nelder-Mead',options={'maxiter':2000,'xatol':1e-3,'fatol':1e-4})
print('fin',r.fun,r.x)
json.dump({'x':list(r.x),'d':leaf_path(*r.x)},open('/home/claude/gt/leaf.json','w'))
