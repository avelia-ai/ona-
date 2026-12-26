import sys,json,cv2,numpy as np
TH=dict(l.split() for l in """creme-anti-age-peptides fffaf7,fdf0ea,f7dfd6
serum-gelee-prebiotiques fbf8ff,ece4fa,d8c9f0
serum-booster-cafeine f6fbff,e1edfa,c2daf2
serum-vitamine-c-boost fffaf0,fbebcc,f1d6a2
serum-correcteur-pigmentation fdf3ea,f6e2d2,eccbb4
serum-alternatif-retinol fdf8ef,f8ecd8,eed9b6
peeling-visage-aha fff7f7,fbe3e6,f1c6ce
serum-niacinamide fdf5fa,f5dfeb,e6bfd4
serum-hydratant-reparateur fffaf8,fdeee9,f7dad2
creme-onctueuse-nourrissante fbeeed,f4dcdb,e8c0c2
creme-alternative-retinol fcf2e2,f5e3c8,e9cda4""".splitlines())
hx=lambda s:np.float32([int(s[j:j+2],16) for j in(4,2,0)])
T=[];W=640
for i in ([x for x in sys.argv[1:] if not x.isdigit()] or TH):
    a,b,c=[hx(x) for x in TH[i].split(',')];y,x=np.mgrid[0:W,0:W]/W;r=np.sqrt(((x-.48)/1.1)**2+((y-.44)/.9)**2)[...,None];g=np.where(r<.46,a+(b-a)*(r/.46),b+(c-b)*((r-.46)/.54).clip(0,1))
    p=cv2.resize(cv2.imread(f'/tmp/wk/d-{i}.png',-1).astype(np.float32),(W,W),interpolation=cv2.INTER_AREA);al=p[...,3:]/255;o=(g*(1-al)+p[...,:3]*al).clip(0,255).astype(np.uint8)
    q=np.array(json.load(open(f'/tmp/wk/p-{i}.json')))*W;cv2.polylines(o,[np.round(q*16).astype(np.int32)],True,(99,160,201),1,cv2.LINE_AA,4);cv2.putText(o,i,(8,18),0,.45,(60,40,60),1,16);T.append(o)
while len(T)%4:T.append(np.full((W,W,3),255,np.uint8))
cv2.imwrite('/tmp/f/sh.jpg',np.vstack([np.hstack(T[k:k+4]) for k in range(0,len(T),4)]),[1,90])
