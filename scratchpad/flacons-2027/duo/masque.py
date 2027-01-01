import cv2,numpy as np
S=cv2.imread('src.jpg').astype(np.float32);H,W=S.shape[:2];k=W/1668
obj=np.zeros((H,W),np.uint8)
P=lambda p:np.round(np.array(p)*k).astype(np.int32)
box=[(432,655),(787,639),(880,682),(874,1672),(519,1700),(434,1627)]
bot=[(1015,775),(1190,775),(1200,890),(1225,1090),(1265,1110),(1268,1640),(1230,1680),(980,1680),(948,1640),(950,1110),(985,1090),(1000,890)]
g=np.full((H,W),cv2.GC_BGD,np.uint8)
for p in(box,bot):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[P(p)],1);g[cv2.dilate(m,np.ones((25,25)))>0]=cv2.GC_PR_BGD;g[m>0]=cv2.GC_PR_FGD;g[cv2.erode(m,np.ones((61,61)))>0]=cv2.GC_FGD
# le blanc du capot est chaud, le fond est froid : ce signal les sépare
f=cv2.GaussianBlur(S,(0,0),1.2);ch=np.clip((f[...,0]-f[...,2])*9+110,0,255);lu=f.mean(2);X=np.dstack([ch,np.clip((lu-180)*3.2,0,255),f[...,1]]).astype(np.uint8)
cv2.grabCut(X,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
m=((g==1)|(g==3)).astype(np.uint8)*255;cv2.imwrite('m0.png',m);cv2.imwrite('ch.png',ch)
v=S*(m[...,None]/255)+np.array([40,40,220])*(1-m[...,None]/255);cv2.imwrite('z.png',np.hstack([v[720:2000,480:1500],np.repeat(ch[720:2000,480:1500,None],3,2)]))
