import sys;sys.path.insert(0,'..');from outils import *
b,L,I=charge('');sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
# pot à couvercle plat : couvercle (ellipse du dessus relevée sur la photo) et corps
an=np.linspace(0,np.pi,160);ex=520.2-476.9*np.cos(an);ey=128.5-82.3*np.sin(an)+6.5*ss(700,985,ex)
cou=np.concatenate([[(43.3,400),(43.3,130)],np.stack([ex,ey],1),[(997.2,136),(997.2,420)]])
bas=courbe([(999.2,900),(999,922),(997.6,936),(993.5,948.5),(985,959.5),(972,969.5),(955,979.5),(920,996),(880,1008.2),(820,1021.2),(760,1031),(700,1037.3),(600,1042.8),(520,1044.3),(440,1042.7),(360,1036.8),(300,1029.7),(220,1016.5),(180,1008.8),(140,997.8),(100,981.5),(76,968),(60,957),(50,945),(44.5,933),(42.3,920),(42,900)],.06)
cor=np.concatenate([[(42.6,404),(520,470),(998.6,412),(999.2,430),(999.2,899)],bas,[(42,899),(42,420)]])
A=np.maximum(plein(cou,sh),plein(cor,sh));A=np.maximum(A,plein([(43.3,395),(997.2,395),(997.2,520),(43.3,520)],sh))
# pointe de la goutte centrale : pointillée dans la photo, refaite à la même largeur (mesurée ligne par ligne)
w=[(538.5,.3),(541.5,1),(544.5,1.9),(547.5,2.9),(550.5,3.8),(553.5,4.9),(556.5,5.9),(559.5,7.1),(562.5,8.2),(566,9.6),(569,11)]
t=plein([(531+v/2,y) for y,v in w]+[(531-v/2,y) for y,v in w[::-1]],sh);z=np.clip(Y-534,0,1)*np.clip(565-Y,0,1)*(np.abs(X-531)<9+np.clip(Y-550,0,9));y_=np.clip(yy,0,sh[0]-1).astype(int)
bl=np.stack([np.interp(X[0],[518,521,542,545],[I[j,1036,c],I[j,1042,c],I[j,1084,c],I[j,1090,c]]) for c in range(3) for j in[1150]],0).T;ja_=I[1136:1146,1056:1068].reshape(-1,3).mean(0)
N=bl[None]*(1-t[...,None])+ja_*t[...,None];m=(G(z.astype(np.float32),1.2)*(I.max(2)>120))[...,None];I=I*(1-m)+N*m
I=encre(I)
# couvercle : grain et stries de compression adoucis
bf=cv2.bilateralFilter(I.clip(0,255).astype(np.uint8),13,14,6).astype(np.float32);u=np.clip((X-520)/478,-1,1);k=(1-ss(-8,-2,Y-(402+84*np.sqrt(1-u*u))))[...,None];I=I*(1-k)+bf*k
np.savez_compressed('fl.npz',E=I.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8))
a=A[...,None];v=(I*a+np.array([60,70,200])*(1-a)).clip(0,255).astype(np.uint8);cv2.imwrite('/tmp/m1.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA));cv2.imwrite('/tmp/m2.png',np.hstack([v[1700:2120,60:800],v[1700:2120,1400:2060]]));cv2.imwrite('/tmp/m3.png',v[1040:1500,800:1320])
