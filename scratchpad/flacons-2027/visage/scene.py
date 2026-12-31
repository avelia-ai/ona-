import cv2,numpy as np
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
W,H=2000,2500;K=2.2223;OX,OY=0,75                      # recadrage de la photo (900x1200), simple agrandissement, sans IA
f=cv2.imread('face.jpg').astype(np.float32);M=np.array([[K,0,-OX*K],[0,K,-OY*K]],np.float32);im=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE);im=np.clip(im+(im-G(im,2.4))*.12,0,255)
z=np.load('/home/claude/photo/anim/mat.npz');T=cv2.resize(z['s'],(2508,2508),interpolation=cv2.INTER_AREA).astype(np.float32);al=cv2.resize(z['a'][1],(2508,2508),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# la matière : tournée, aplatie et étirée comme une touche posée au doigt sur la pommette
CX,CY=1532.,1452.;L=425.;a0=np.deg2rad(-40);a1=np.deg2rad(-17)
R=lambda a:np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);S=R(a1)@np.diag([L/2020,L/2020*.80])@R(-a0);inv=np.linalg.inv(S)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=xx-CX;v=yy-CY
# extrémité droite effilée
ca,sa=np.cos(a1),np.sin(a1);s=(u*ca+v*sa);t=(-u*sa+v*ca);ta=1+.75*ss(20,L*.55,s);t=t*ta+26*np.sin(s/L*2.6);u2=s*ca-t*sa;v2=s*sa+t*ca
mx=(inv[0,0]*u2+inv[0,1]*v2+1238).astype(np.float32);my=(inv[1,0]*u2+inv[1,1]*v2+1236).astype(np.float32)
pr=L/2020;T=G(T,.42/pr);al=G(al,.42/pr);g=cv2.remap(T,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);A=np.clip(cv2.remap(al,mx,my,cv2.INTER_LINEAR,borderValue=0),0,1)
sk=im/255;ge=np.clip(g/255,0,1);loc=G(im,40).mean(2,keepdims=True)/255
# ombre de contact sur la peau, vers le bas
sh=lambda dx,dy,q:G(cv2.warpAffine(A,np.array([[1,0,dx],[0,1,dy]],np.float32),(W,H)),q)
o=np.clip(.42*sh(-6,15,10)+.30*sh(-3,6,4),0,.6)[...,None];sk=sk*(1-o*np.array([.95,.85,.62]))
# gel translucide : la peau se devine dessous, les reflets blancs restent des reflets
hl=ss(.80,.97,ge.min(2))[...,None];col=ge*(.80+.30*loc);tr=G(sk,3)*(ge**.8)*1.2;b=col*.66+tr*.34;b=b*(1-hl)+np.clip(.96*np.ones(3),0,1)*hl
A=A[...,None]*.97;r=sk*(1-A)+b*A
# lumière : voile chaud et discret sous le texte, peau inchangée ailleurs
q=ss(.60,.80,yy/H)*(.35+.65*ss(.35,.62,xx/W));r=r*(1-(q*.46)[...,None]*np.array([1.0,.92,.82]))
cv2.imwrite('fond.png',np.clip(r*255+.5,0,255).astype(np.uint8));print(CX,CY)
