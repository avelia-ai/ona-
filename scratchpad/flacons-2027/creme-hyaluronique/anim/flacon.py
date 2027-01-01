import sys,cv2;sys.path.insert(0,'../solo');import scene as s
h=s.hx
for n,H_,hb,base in(('fiche',2160,1330,1950),('story',2880,1520,2400)):
    s.rendu(1620,H_,hb,810,base,h('#dccbf6'),h('#a98cda'),h('#c3abeb'),h('#dccdf5'),f'fl_{n}.png',True,s.lil);i=cv2.imread(f'fl_{n}.png');cv2.imwrite(f'flacon_{n}.png',cv2.resize(i,(1080,H_*2//3),interpolation=cv2.INTER_AREA))
