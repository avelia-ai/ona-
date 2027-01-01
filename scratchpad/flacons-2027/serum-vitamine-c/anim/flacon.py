import sys,cv2;sys.path.insert(0,'../solo');import scene as s
h=s.hx
for n,H_,hb,base in(('fiche',2160,1330,1950),('story',2880,1520,2400)):
    s.rendu(1620,H_,hb,810,base,h('#cfe4fb'),h('#8fbbe9'),h('#a9ccf1'),h('#c6def8'),f'fl_{n}.png',True,s.bl);i=cv2.imread(f'fl_{n}.png');cv2.imwrite(f'flacon_{n}.png',cv2.resize(i,(1080,H_*2//3),interpolation=cv2.INTER_AREA))
