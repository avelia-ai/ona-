import cv2,numpy as np
from scipy import ndimage as nd
S=cv2.imread('src.png').astype(np.float32);X,Y,W,H=572,252,392,1016
C=cv2.imread('/home/claude/da/serum-peptides-detoure.webp',-1).astype(np.float32)
# calage du contour connu du même flacon sur la photo
s0=343/402;M=np.array([[s0,0,594-X],[0,975/1141,272-Y]],np.float32)
src=cv2.cvtColor(S[Y:Y+H,X:X+W].astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
a=C[...,3:]/255;comp=(C[...,:3]*a+245*(1-a)).astype(np.uint8);tpl=cv2.cvtColor(comp,cv2.COLOR_BGR2GRAY).astype(np.float32)
mask=np.full(tpl.shape,255,np.uint8);mask[505:1035,20:]=0
g=lambda i:cv2.GaussianBlur(cv2.magnitude(cv2.Sobel(i,5,1,0),cv2.Sobel(i,5,0,1)),(0,0),1.5)
try:
    cc,M=cv2.findTransformECC(g(src),g(tpl),cv2.invertAffineTransform(M).astype(np.float32),cv2.MOTION_AFFINE,(3,200,1e-6),None,5) if False else cv2.findTransformECC(g(tpl),g(src),M.copy(),cv2.MOTION_AFFINE,(3,300,1e-7),mask,5);print('ECC',cc,M)
except Exception as e: print('ecc non',e)
A4=cv2.warpAffine(C[...,3],np.array(M)*4,(W*4,H*4),flags=cv2.INTER_CUBIC)/255
A4=cv2.GaussianBlur(A4,(0,0),3);A4=np.clip((A4-.5)*3.2+.42,0,1)
E=cv2.imread('b4.png').astype(np.float32)
O=S[Y:Y+H,X:X+W];L=cv2.resize(O,(W*4,H*4),interpolation=cv2.INTER_LANCZOS4)
# textes : couverture de l'encre mesurée sur la photo d'origine, puis contour net
blue=((L[...,0]-L[...,2])>42)&(L[...,0]>205)
rough=((L[...,0]-L[...,2])>18).astype(np.uint8);rough=cv2.morphologyEx(rough,cv2.MORPH_CLOSE,np.ones((45,45)))
inner=cv2.erode(rough,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))).astype(np.float32)
core=cv2.erode(blue.astype(np.uint8),np.ones((9,9))).astype(np.float32)
def bgd(sig=26):
    w=cv2.GaussianBlur(core,(0,0),sig)+1e-4;return np.stack([cv2.GaussianBlur(L[...,c]*core,(0,0),sig)/w for c in range(3)],2)
BG=bgd()
def texte(x0,y0,x1,y1,g=1.7,gr=0.):
    x0,y0,x1,y1=[int(v) for v in((x0-X)*4,(y0-Y)*4,(x1-X)*4,(y1-Y)*4)]
    r=L[y0:y1,x0:x1];bg=BG[y0:y1,x0:x1];d=np.clip((bg-r)[...,0:2].sum(2)/np.maximum(bg[...,0:2].sum(2)-70,60),0,1.1)*inner[y0:y1,x0:x1]
    pk=np.clip(cv2.GaussianBlur(cv2.dilate(d,np.ones((25,25))),(0,0),12),.42,1);t=np.clip((d/pk-.52)*g+.5+gr,0,1);t=t*np.clip((d-.09)*12,0,1)
    ink=np.array([44,38,36],np.float32);e=bg*(1-t[...,None])+ink*t[...,None]
    m=inner[y0:y1,x0:x1].copy();m[:6]=0;m[-6:]=0;m[:,:6]=0;m[:,-6:]=0;m=cv2.GaussianBlur(m,(0,0),3)[...,None];E[y0:y1,x0:x1]=E[y0:y1,x0:x1]*(1-m)+e*m
texte(640,906,896,964,2.2);texte(652,980,888,1041);texte(652,1040.5,821,1090);texte(706,1100,830,1114,1.5)
np.savez_compressed('b4.npz',E=E.clip(0,255).astype(np.uint8),A=(A4*255).astype(np.uint8))
p=np.full(E.shape,(60,60,200),np.float32);v=E*A4[...,None]+p*(1-A4[...,None]);cv2.imwrite('v1.png',cv2.resize(v,None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA));cv2.imwrite('v2.png',v[2300:3650,0:1568])
