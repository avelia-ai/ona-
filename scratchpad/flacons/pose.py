import cv2,numpy as np
C=cv2.imread('/tmp/pk/clean.png').astype(np.float32);M=cv2.imread('/tmp/pk/mask.png',0).astype(np.float32)/255
ys,xs=np.where(M>.5);X0,X1,Y0,Y1=xs.min(),xs.max(),ys.min(),ys.max();R=(X1-X0)/2;CX=(X0+X1)/2
W,H=2350,2450
def pose(plate,teinte=None,out=None):
    c=C.copy()
    if teinte is not None:   # simulation d'un autre sérum : même lumière, autre couleur
        L=C/np.float32([160,170,245]);t=np.float32(teinte)[::-1];L=L.mean(2,keepdims=True);c=c*(1-M[...,None])+np.clip(t*L**.8,0,255)*M[...,None]
    P=cv2.imread(plate,-1).astype(np.float32);P=P if P.shape[2]==4 else np.dstack([P,np.full(P.shape[:2],255,np.float32)]);a=P[...,3:]/255;P=np.dstack([P[...,:3]*a,P[...,3]])
    yy,xx=np.mgrid[0:C.shape[0],0:C.shape[1]].astype(np.float32);s=np.clip((xx-CX)/R,-.9995,.9995);th=np.arcsin(s);cs=np.cos(th)
    v=(yy-Y0)/(Y1-Y0);v=yy-(np.clip(v,0,1)*34-4)*cs;u=(th/np.pi+.5)*W;v=(v-Y0)/(Y1-Y0)*H
    q=cv2.remap(cv2.GaussianBlur(P,(0,0),.7),u.astype(np.float32),v.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);al=q[...,3]/255*M
    # lumière du flacon relevée sur la photo, colonne par colonne
    r=C[int(Y0+300):int(Y1-300)].mean((0,2));r=cv2.GaussianBlur(r[None],(0,0),20)[0];r=(r/np.percentile(r[int(X0+200):int(X1-60)],90)).clip(0,1.03)
    x=(np.arange(C.shape[1])-CX)/R;sh=(r**.55)*(1-.16*np.clip(np.abs(x),0,1)**6);sh=.42+.58*sh;hl=np.exp(-((x-.52)/.10)**2)*.9+np.exp(-((x+.80)/.05)**2)*.5
    f=q[...,:3]*M[...,None]*sh[None,:,None];lum=1-q[...,:3].mean(2)/np.maximum(q[...,3],1);f+=(hl[None]*lum*al*26)[...,None]
    o=f+c*(1-al[...,None]);e=np.clip(cv2.GaussianBlur(al,(0,0),7)-al,0,1)*M;o*=1-.22*e[...,None]   # épaisseur de l'encre sur le verre
    if out:cv2.imwrite(out,o.clip(0,255).astype(np.uint8))
    return o.clip(0,255)
