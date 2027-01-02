import sys;sys.path.insert(0,'..');import cv2,numpy as np;import outils as o
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
S=cv2.imread('src.jpg').astype(np.float32);b=S[720:2020,480:1500];
L=cv2.resize(b,(2040,2600),interpolation=cv2.INTER_LANCZOS4);L=np.clip(L+(L-G(L,2.2))*.75,0,255);I=L.copy()
poly=lambda p,s=2:cv2.fillPoly(np.zeros((2600,2040),np.uint8),[np.round(np.array(p)*s*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
def rect(m,x0,y0,x1,y1):m[y0*2:y1*2,x0*2:x1*2]=1
# petits textes : repris de la photo d'origine, que l'agrandissement déforme
# flacon : contours géométriques calés sur la photo
yy,xx=np.mgrid[0:2600,0:2040].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2;AX=809.6;C=lambda v,k=2.:np.clip(v*k+.5,0,1);el=lambda x,c,r:np.sqrt(np.clip(1-((x-c)/r)**2,0,1))
from scipy.interpolate import splprep,splev
def cour(pts,lis=.6):
    p=np.array(pts,np.float32)/2.4+[580,150];t,_=splprep(p.T,s=len(p)*lis,per=0);q=np.array(splev(np.linspace(0,1,500),t)).T
    return cv2.fillPoly(np.zeros((2600,2040),np.uint8),[np.round(q*2*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
bulbe=cour([(330,470),(330,430),(330,380),(331,330),(331,270),(328,225),(320,190),(309,167),(297,143),(288,121),(287,106),(296,92),(318,84),(350,83),(400,87),(470,97),(560,113),(640,128),(700,139),(732,152),(753,176),(762,205),(766,250),(768,320),(770,400),(771,470)],.35)
gg=np.interp(Y,[336,556],[691.6,676.2]);dd_=np.interp(Y,[336,556],[927.2,942.4]);cx_=(gg+dd_)/2;hw_=(dd_-gg)/2
col=C(X-gg)*C(dd_-X)*C(Y-(334-11*np.clip(1-((X-cx_)/hw_)**2,0,1)**.5))*C(558+29*np.clip(1-((X-809.3)/134)**2,0,1)**.5-Y)
gx=np.interp(Y,[605,1160],[633.3,636.2]);dx=np.interp(Y,[605,1160],[983.8,984.2]);ax=(gx+dx)/2;hw=(dx-gx)/2
corps=C(X-gx)*C(dx-X)*C(Y-(598-57*el(X,808.6,175.4)))*C(1168+54.5*el(X,810.2,174.2)**.82-Y)
fl=np.maximum(np.maximum(bulbe,col),corps)
# verre : tout le corps sauf l'étiquette et le capuchon
eh=659+4*(X-633)/350+20.5*el(X,809,178);eb=1078.5+33.5*el(X,809.5,176);eti=C(Y-eh)*C(eb-Y);V=corps*(1-eti)*(1-col)*(1-bulbe)
def encre(I):   # l'encre noire reste neutre (la netteté la brunissait)
    l=I.mean(2);k=1-o.ss(85,135,l);k*=1-o.ss(28,50,I.max(2)-I.min(2));g=l[...,None]*np.array([1.03,1.,.97],np.float32);return I*(1-k[...,None])+g*k[...,None]
# goutte du flacon et grande goutte de l'étui : bords lissés (points relevés par bord.py)
I,_=o.etiquette(I,fl,X,Y,pr=[(966,660,990,824),(630,1022,648,1070),(968,1022,990,1078),(765,1084,861,1099)],ref=(938,946),pleins=[[(812.1,681),(812.6,681),(813.2,686),(814.5,692.5),(816.3,700),(809.3,700),(810.8,692.5),(811.8,686)],[(760,1078),(866,1078),(861,1090.5),(845,1095),(812,1097),(780,1095.5),(765,1091)]],geo=(809.5,177,661,20,1078.5,33.5,637,980),gamme=False)
fa=poly([(131,118),(543.5,106),(538.5,1202),(131,1232)])
ha=[(545.5,147),(540.2,170),(536.1,185),(531.4,200),(526.3,215),(520.5,230),(514.3,245),(507.4,260),(500.0,275),(491.9,290),(483.2,305),(473.9,320),(464.0,335),(453.6,350),(442.8,365),(431.5,380),(420.0,395),(408.2,410),(396.2,425),(384.0,440),(371.7,455),(359.5,470),(347.2,485),(335.1,500),(323.0,515),(311.2,530),(299.6,545),(288.2,560),(277.0,575),(266.2,590),(255.8,605),(245.7,620),(236.1,635),(226.9,650),(218.2,665),(209.9,680),(202.3,695),(195.1,710),(188.4,725),(182.3,740),(176.7,755),(171.6,770),(167.1,785),(163.2,800),(159.7,815),(156.9,830),(154.6,845),(152.9,860),(151.8,875),(151.2,890),(151.3,905),(152.1,920),(153.6,935),(155.8,950),(158.9,965),(162.9,980),(167.7,995),(200,1058.7),(212,1073.8),(224,1087.4),(236,1099.6),(248,1110.5),(260,1120.2),(272,1129.0),(284,1136.9),(296,1144.0),(308,1150.3),(320,1156.1),(332,1161.3),(344,1165.9),(356,1170.2),(368,1174.0),(380,1177.3),(392,1180.3),(404,1183.0),(416,1185.2),(428,1187.1),(440,1188.6),(452,1189.7),(464,1190.6),(476,1191.1),(488,1191.3),(500,1191.3),(512,1191.0),(524,1190.5),(536,1189.7),(545,1189)]
I,_=o.goutte(I,fa,[(360,1168,420,1201),(248,1174,310,1210)]+[(219-(45**2-(y-1057)**2)**.5,y-3,219+(45**2-(y-1057)**2)**.5,y+3) for y in range(1014,1101,6)],trace=np.concatenate([o.courbe(ha,.12),[(800,1185),(800,120),(551,120)]]))
I=encre(I).astype(np.float32);bf=cv2.bilateralFilter(I.clip(0,255).astype(np.uint8),13,16,6).astype(np.float32);k=np.maximum(bulbe,col)[...,None];I=I*(1-k)+bf*k
# culot : l'image d'origine y est cassée (noirs, dents), on garde ses formes mais adoucies
gz=ss(-1,4,Y-eb)*(X>628)*(X<994);bs=1168+54.5*el(X,810.2,174.2)**.82;x0,x1,n=1256,1988,340
sx=np.arange(x0,x1);Eb=eb[0,x0:x1];Bs=bs[0,x0:x1];t=np.linspace(0,1,n)[:,None]
my=((Eb+t*(Bs-Eb))*2-.5).astype(np.float32);mx=np.repeat(sx[None].astype(np.float32),n,0);D=cv2.remap(np.clip(I,0,255).astype(np.uint8),mx,my,cv2.INTER_LINEAR);D=cv2.medianBlur(D,9).astype(np.float32)
l=D.mean(2,keepdims=True)/255;cor=np.array([150,166,172],np.float32);k=(1-ss(.25,.72,l))*.9;D=D*(1-k)+cor*k
D0=cv2.GaussianBlur(D,(0,0),18,sigmaY=2.2,borderType=cv2.BORDER_REFLECT);D1=cv2.GaussianBlur(D,(0,0),9,sigmaY=2.2,borderType=cv2.BORDER_REFLECT);bdv=np.minimum(sx-1270,1980-sx)/60.;w=np.clip(1-bdv,0,1)[None,:,None]**1.5;D=D0*(1-w)+D1*w
B=I.copy();yy2=((Y[:,x0:x1]-Eb)/np.maximum(Bs-Eb,1)*(n-1)).astype(np.float32);B[:,x0:x1]=cv2.remap(D,(xx[:,x0:x1]-x0).astype(np.float32),yy2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);I=I*(1-gz[...,None])+B*gz[...,None]
hz_=V*(Y<720);bf=cv2.bilateralFilter(I.astype(np.uint8),9,30,4).astype(np.float32);I=I*(1-hz_[...,None])+bf*hz_[...,None]
gr=I.mean(2,keepdims=True)*np.array([1.0,1.0,.995],np.float32);I=I*(1-.72*V[...,None])+gr*.72*V[...,None]
et=poly([(22.5,40.5),(24.5,39),(434,24.2),(437,24.6),(543.8,74),(545,76),(538.6,1224.5),(536,1228),(127,1258.2),(125,1257.8),(24.5,1177),(23,1175)])
# bas de l'étui : éclats noirs de la languette, recouverts par le bleu du bandeau juste au-dessus
ba=1258-(X-127)*30/411;q=np.clip((Y-(ba-6))*1.,0,1)*(X>127)*(X<539.5);J=I.copy();J[14:]=I[:-14];I=I*(1-q[...,None])+J*q[...,None]
np.savez_compressed('duo.npz',I=I.clip(0,255).astype(np.uint8),fl=(fl*255).astype(np.uint8),et=(et*255).astype(np.uint8),V=(V*255).astype(np.uint8))
A=np.maximum(fl,et)[...,None];v=I*A+np.array([60,70,200])*(1-A);cv2.imwrite('/tmp/z1.jpg',v.astype(np.uint8)[:, :]);cv2.imwrite('/tmp/z3.jpg',(b*.0+np.clip((S[720:2020,480:1500]-205)*5,0,255)).astype(np.uint8)[150:700,600:1010]);cv2.imwrite('/tmp/z2.jpg',np.hstack([v[340:1440,1220:2040],v[1500:2600,1220:2040]]).astype(np.uint8))
