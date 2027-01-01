import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
eh=479+24*np.sqrt(np.clip(1-((X-271)/168)**2,0,1));P=cv2.resize(cv2.imread('p4.png'),(1080,1000),interpolation=cv2.INTER_AREA).astype(np.float32);I=L.copy();k=((1-ss(-5,-1,Y-eh))*(1-ss(486,493,Y)))[:1000,:,None];I[:1000]=I[:1000]*(1-k)+P*k
A=flacon_pompe(sh,-2,5,314)
PR=[(409,488,440,780),(100,1357,122,1420),(416,1350,442,1428),(378,1205,440,1380)]
PL=[[(271,500.4),(272.6,500.4),(275,522),(268.8,522)],[(99,862),(140,862),(140,1402),(121,1402),(112,1390),(106,1376),(103,1360),(99,1345)],[(443,862),(402,862),(402,1390),(430,1390),(436,1376),(439,1360),(443,1345)]]
I,_=etiquette(I,A,X,Y,-2,5,314,PR,(1054,1072),PL)
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,70,200])*(1-a)).astype(np.uint8);cv2.imwrite('/tmp/m.jpg',np.hstack([v[40:1040],v[1020:2020],v[2020:3020]]))
