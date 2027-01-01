import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
# étiquette = photo d'origine ; pompe = agrandissement IA (p4.png, 490 premières lignes)
eh=474+24*np.sqrt(np.clip(1-((X-273)/168)**2,0,1));P=cv2.resize(cv2.imread('p4.png'),(1080,980),interpolation=cv2.INTER_AREA).astype(np.float32);I=L.copy();k=((1-ss(-5,-1,Y-eh))*(1-ss(482,488,Y)))[:980,:,None];I[:980]=I[:980]*(1-k)+P*k
A=flacon_pompe(sh);I,_=etiquette(I,A,X,Y)
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,70,200])*(1-a)).astype(np.uint8);cv2.imwrite('/tmp/m.jpg',np.hstack([v[40:860],v[820:1640],v[1580:2400]]))
