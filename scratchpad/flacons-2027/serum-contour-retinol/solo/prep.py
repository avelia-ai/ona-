import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
A=np.maximum.reduce([plein(p,sh) for p in flacon_cyl()])
PR=[(345,463,362,696),(59,860,75,906),(350,854,364,914),(170.3,918,257.3,931.8)]
PL=[[(218.3, 490.5), (218.7, 494.5), (219.35, 498.5), (220.1, 502.5), (220.85, 506.5), (221.6, 510.5), (222.45, 514.5), (223.3, 518.5), (224.15, 522.5), (225.1, 526.5), (211.1, 526.5), (212.05, 522.5), (212.9, 518.5), (213.75, 514.5), (214.6, 510.5), (215.35, 506.5), (216.1, 502.5), (216.85, 498.5), (217.5, 494.5), (217.9, 490.5)],[(170,917),(257.5,917),(257.5,926.5),(245,929.6),(228,931.8),(213,932.4),(200,932),(185,930),(170,926.8)]]
I,eh=etiquette(I,A,X,Y,pr=PR,ref=(777,785),pleins=PL,geo=(210.7,148.5,463,21,914,26.5,67,354),gamme=True)
I=encre(I);bf=cv2.bilateralFilter(I.clip(0,255).astype(np.uint8),13,16,6).astype(np.float32);k=(1-ss(0,4,Y-eh))[...,None];I=I*(1-k)+bf*k
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,70,200])*(1-a)).clip(0,255).astype(np.uint8);cv2.imwrite('/tmp/m1.png',v[60:1000,80:760]);cv2.imwrite('/tmp/m2.png',v[920:1960,80:760])
