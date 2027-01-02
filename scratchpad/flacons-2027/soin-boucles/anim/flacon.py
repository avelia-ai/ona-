import sys,cv2;sys.path.insert(0,'../solo');import scene as s
h=s.hx
for n,H_,hb,base in(('fiche',2160,960,1780),('story',2880,1000,2260)):
    s.rendu(1620,H_,hb,810,base,h('#fdf1cf'),h('#ecd18a'),h('#f4dfa6'),h('#fbedc6'),f'fl_{n}.png',True,s.ja);i=cv2.imread(f'fl_{n}.png');cv2.imwrite(f'flacon_{n}.png',cv2.resize(i,(1080,H_*2//3),interpolation=cv2.INTER_AREA))
