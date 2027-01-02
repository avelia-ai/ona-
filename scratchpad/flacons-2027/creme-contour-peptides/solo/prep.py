import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
A=np.maximum.reduce([plein(p,sh) for p in flacon_15()])
PR=[(380,403,404,608),(50,812,65,856),(386,814,404,862),(182,870,277.5,885)]
PL=[[(230.45, 421.5), (230.85, 425.5), (231.8, 430.5), (232.65, 435.5), (233.45, 440.5), (234.45, 445.5), (235.45, 450.5), (236.75, 455.5), (223.65, 455.5), (224.95, 450.5), (225.95, 445.5), (226.95, 440.5), (227.75, 435.5), (228.6, 430.5), (229.55, 425.5), (229.95, 421.5)],[(182,868),(278,868),(278,883.3),(262,886.3),(245,888.2),(228,888.8),(211,888.2),(196,886.2),(182,883)],[(330,628),(348.3,628),(351.5,652),(330,652)]]
I,eh=etiquette(I,A,X,Y,pr=PR,ref=(742,750),pleins=PL,geo=(226,174.5,392,26,871,23,58,396),gamme=False)
I=encre(I);bf=cv2.bilateralFilter(I.clip(0,255).astype(np.uint8),13,16,6).astype(np.float32);k=(1-ss(0,4,Y-eh))[...,None];I=I*(1-k)+bf*k
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,70,200])*(1-a)).clip(0,255).astype(np.uint8);cv2.imwrite('/tmp/m1.png',v[60:900,60:860]);cv2.imwrite('/tmp/m2.png',v[780:1860,60:860])
