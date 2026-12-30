import sys,json,cv2,numpy as np
sys.path.insert(0,'/home/claude/ona-/scratchpad/fiche-signature/formule-4k')
import fin2 as F, sheet_th as S
I='serum-cuir-chevelu-revitalisant';W=900;L=[]
for c in [dict(gel=.12,hl=24,expo=.46,nb=.35),dict(gel=.10,hl=26,expo=.50,nb=.65)]:
    F.T[I]=c;F.fait(I,1024)
    a,b,d=[S.hx(x) for x in S.TH[I].split(',')];y,x=np.mgrid[0:W,0:W]/W;r=np.sqrt(((x-.48)/1.1)**2+((y-.44)/.9)**2)[...,None];g=np.where(r<.46,a+(b-a)*(r/.46),b+(d-b)*((r-.46)/.54).clip(0,1))
    p=cv2.resize(cv2.imread(f'/tmp/wk/d-{I}.png',-1).astype(np.float32),(W,W),interpolation=cv2.INTER_AREA);al=p[...,3:]/255;o=(g*(1-al)+p[...,:3]*al).clip(0,255).astype(np.uint8)
    q=np.array(json.load(open(f'/tmp/wk/p-{I}.json')))*W;cv2.polylines(o,[np.round(q*16).astype(np.int32)],True,(99,160,201),1,16,4)
    for k in range(1,10):cv2.putText(o,f'.{k}',(k*W//10,12),0,.4,(0,0,200),1);cv2.putText(o,f'.{k}',(1,k*W//10),0,.4,(0,0,200),1)
    L.append(o)
cv2.imwrite('/home/claude/vid/apv.png',np.hstack(L))
