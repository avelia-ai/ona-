import cv2,numpy as np
a=cv2.imread('/home/claude/tx/hd/pep-tta.png')
g=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32)
bg=cv2.resize(cv2.medianBlur(cv2.resize(a,(1200,1200),interpolation=cv2.INTER_AREA),21),(4800,4800),interpolation=cv2.INTER_CUBIC);bl=cv2.cvtColor(bg,cv2.COLOR_BGR2LAB).astype(np.float32)
d=np.abs(g-bl).max(2);m=(d>5).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)))
gel=(cv2.resize(cv2.GaussianBlur(cv2.resize(a,(600,600),interpolation=cv2.INTER_AREA),(0,0),4),(4800,4800)).min(2)<215)
n,l,s,_=cv2.connectedComponentsWithStats(m);k=np.zeros(n,np.uint8);c=0
for i in range(1,n):
    x,y,w,h,ar=s[i]
    if ar<20 or not gel[y+h//2,x+w//2]:continue
    dd=d[y:y+h,x:x+w][l[y:y+h,x:x+w]==i].max();mx=max(w,h)
    if mx<27 or (mx<60 and dd<20):k[i]=1;c+=1
M=cv2.dilate(k[l],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
f=cv2.GaussianBlur(M.astype(np.float32),(0,0),3)[...,None]
# la poussière est remplacée par la matière voisine (fond local de la photo), puis fondue
q=cv2.inpaint(cv2.resize(a,(2400,2400),interpolation=cv2.INTER_AREA),cv2.dilate(cv2.resize(M,(2400,2400)),np.ones((5,5))),6,cv2.INPAINT_TELEA);q=cv2.GaussianBlur(cv2.resize(q,(4800,4800),interpolation=cv2.INTER_CUBIC),(0,0),2)
o=a*(1-f)+q*f;cv2.imwrite('/home/claude/tx/hd/pep-net.png',o.round().astype(np.uint8));print(c,'poussières retirées')
r=[]
for x,y in((.27,.4),(.7,.4),(.28,.62)):
    X,Y=int(x*4800),int(y*4800);r.append(np.hstack([a[Y:Y+500,X:X+800],o[Y:Y+500,X:X+800]]))
cv2.imwrite('/tmp/wk/net.png',np.vstack(r))
