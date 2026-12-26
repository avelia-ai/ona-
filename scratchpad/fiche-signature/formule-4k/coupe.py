import sys,cv2,numpy as np
from PIL import Image
import sheet_th as S
R=[]
for a in sys.argv[1:]:
    i,x,y=a.split(',');x,y=int(x),int(y);im=Image.open(f'/home/claude/ona-/formule4k-{i}-4096.avif').convert('RGBA').crop((x,y,x+760,y+760));p=np.asarray(im).astype(np.float32);al=p[...,3:]/255;b=S.hx(S.TH[i].split(',')[1])[::-1];R.append((p[...,:3]*al+b*(1-al)).round().clip(0,255).astype(np.uint8)[...,::-1])
while len(R)%2:R.append(R[0]*0)
cv2.imwrite('/tmp/f/c.jpg',np.vstack([np.hstack(R[k:k+2]) for k in range(0,len(R),2)]),[1,92])
