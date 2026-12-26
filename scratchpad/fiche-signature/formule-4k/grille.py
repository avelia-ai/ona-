import sys,json,cv2,numpy as np
import sheet_th as S
def g(i,W=1000):
    a,b,c=[S.hx(x) for x in S.TH[i].split(',')];p=cv2.resize(cv2.imread(f'/tmp/wk/d-{i}.png',-1).astype(np.float32),(W,W),interpolation=cv2.INTER_AREA);al=p[...,3:]/255;o=(b*(1-al)+p[...,:3]*al).clip(0,255).astype(np.uint8)
    for k in range(1,20):
        t=int(W*k/20);cl=(120,60,60) if k%2==0 else (190,160,160);cv2.line(o,(t,0),(t,W),cl,1);cv2.line(o,(0,t),(W,t),cl,1)
        if k%2==0:cv2.putText(o,f'.{k//2}',(t+2,10),0,.4,(0,0,200),1,16);cv2.putText(o,f'.{k//2}',(1,t-2),0,.4,(0,0,200),1,16)
    cv2.putText(o,i,(30,W-8),0,.5,(0,0,160),1,16);return o
L=sys.argv[2:];cv2.imwrite(sys.argv[1],np.hstack([g(i) for i in L]),[1,90])
