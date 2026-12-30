import sys,cv2,numpy as np
sys.path.insert(0,'/home/claude/ona-/scratchpad/fiche-signature/formule-4k')
import fin2 as F
I='soin-hydratant-cheveux-boucles'
a=cv2.imread(f'/home/claude/tx/hd/base-{I}.png');s=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA);s=cv2.convertScaleAbs(s,alpha=255/251.8)
out=[]
def teinte():
    c=F.T[I];x=s.astype(np.float32);d=255-cv2.GaussianBlur(x,(0,0),.8).min(2);q=cv2.GaussianBlur(x,(0,0),1.5);print('ombre',x[770:775,250:256].mean((0,1)),'creme',x[600,300]);q=q.max(2)-q.min(2);m=((q>np.maximum(2.2,.3*d))&(d>2.2)).astype(np.uint8);return m.astype(np.float32)
for nm,f in [('teinte',lambda:teinte()),('serre',lambda:F.sil(I,s,F.T[I])),('neutre',lambda:F.neutre(I))]:
    m=f();v=cv2.convertScaleAbs(255-(255-s.astype(np.float32))*1.6);c=cv2.findContours((m>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0];cv2.drawContours(v,c,-1,(0,0,255),1);cv2.putText(v,nm,(20,40),0,1,(0,0,0),2);out.append(v)
    cv2.imwrite(f'/home/claude/vid/z-{nm}.png',np.hstack([cv2.resize(v[150:350,740:940],None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST),cv2.resize(v[600:800,300:500],None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST)]))
cv2.imwrite('/home/claude/vid/sil.png',np.hstack(out))
