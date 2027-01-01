import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
A,a,inn,cul,eh,eb=flacon_noir(I,X,Y)
I,_=etiquette(I,A,X,Y,pr=PR,ref=(1072,1108),pleins=PL,geo=GEO(),gamme='lilas')
k=(Y<eh-1)[...,None];I=np.where(k,bord_propre(I,a,inn),I)
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,200,120])*(1-a)).astype(np.uint8);cv2.imwrite('/tmp/m.jpg',np.hstack([v[40:1080],v[1060:2100],v[2060:3100]]))
