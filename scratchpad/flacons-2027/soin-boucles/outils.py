"""Flacon opaque droit à pompe + étui haut : contours tracés sur la photo, bord de goutte lissé. Travail à l'échelle 2."""
import cv2,numpy as np
from scipy.interpolate import splprep,splev
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def charge(d):
    b=cv2.imread(d+'b.png').astype(np.float32);h,w=b.shape[:2];L=cv2.resize(b,(w*2,h*2),interpolation=cv2.INTER_LANCZOS4);L=np.clip(L+(L-G(L,2.2))*.75,0,255)
    sr=cv2.imread(d+'b4.png');I=L.copy() if sr is None else cv2.resize(sr,(w*2,h*2),interpolation=cv2.INTER_AREA).astype(np.float32);return b,L,I
def plein(p,sh,ech=2):
    return cv2.fillPoly(np.zeros(sh,np.uint8),[np.round((np.array(p)*ech-.0)*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
def courbe(p,lis=.12):
    p=np.array(p,np.float32);t,_=splprep(p.T,s=len(p)*lis,k=3);return np.array(splev(np.linspace(0,1,300),t)).T
def reprend(I,L,zones):
    t=np.zeros(I.shape[:2],np.float32)
    for x0,y0,x1,y1 in zones:t[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=1
    t=G(t,4)[...,None];return I*(1-t)+L*t
def teinte_(J,lu,g):
    """présence de la couleur de gamme : True/'jaune', 'lilas', sinon bleu"""
    d=(J[...,0]+J[...,2])/2-J[...,1] if g=='lilas' else (J[...,0]-J[...,2])*(-1 if g else 1)
    return G(d/np.maximum(lu,30)*200,1.6 if g=='lilas' else .6)
def goutte(I,f,protege,sig=8.5,ref=None,nk_=None,ancres=None,ferme=None,jaune=False,trace=None):
    """f = zone (0-1) où le bord bleu/blanc est lissé ; protege = zones [x0,y0,x1,y1] laissées telles quelles"""
    J=I;lu=J.mean(2);c=teinte_(J,lu,jaune);mx=G(cv2.dilate(J.max(2),np.ones((61,61))),12)
    ink=(((J.max(2)/mx)<.70)).astype(np.uint8);ink=cv2.dilate(ink,np.ones((9,9)))
    for x0,y0,x1,y1 in protege:ink[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=1
    S=26. if jaune=='lilas' else 78.
    if ref is not None:  # intensité du bleu colonne par colonne (le flacon s'éclaircit vers la droite)
        a=np.where(ink[ref[0]*2:ref[1]*2]>0,np.nan,c[ref[0]*2:ref[1]*2])
        import warnings;warnings.simplefilter('ignore');S=np.nanpercentile(a,65,axis=0);S=np.where(np.isfinite(S),S,78);S=np.clip(S,22,140);S=cv2.GaussianBlur(S[None].astype(np.float32),(0,0),6)
    m=np.clip((c-.2*S)/(.6*S),0,1).astype(np.float32)
    m8=cv2.inpaint((cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.resize(ink,(m.shape[1]//2,m.shape[0]//2),interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA);mi=cv2.resize(m8,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    mf=np.where(ink>0,mi,m);mf=(mf*(f>.3)).astype(np.float32);g=G(mf,sig);ms=ss(.44,.56,g)
    if trace is not None:ms=G(plein(trace,J.shape[:2]),.9);g=G(ms,6)   # contour donné à la main
    else:
        # courbe lisse passant par les points du bord qui ne touchent aucun texte
        cs,_=cv2.findContours((g>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=max(cs,key=cv2.contourArea)[:,0].astype(np.float32)
        pres=cv2.dilate(ink,np.ones((33,33)))[P[:,1].astype(int),P[:,0].astype(int)]>0;bord_=cv2.erode((f>.5).astype(np.uint8),np.ones((15,15)))[P[:,1].astype(int),P[:,0].astype(int)]==0
        i0=int(np.argmax(P[:,0]*0-P[:,1]));P=np.roll(P,-i0,0);pres=np.roll(pres,-i0);bord_=np.roll(bord_,-i0)
        if P[30,0]>P[-30,0]:P=P[::-1];pres=pres[::-1];bord_=bord_[::-1]   # du haut vers le bas par la gauche
        L_=np.where(~bord_)[0];k0,k1=L_[0],L_[-1];seg=P[k0:k1+1];ok=~pres[k0:k1+1]
        if ancres is not None:
            an=np.array(ancres,np.float32)*2;kc=int(np.argmin(np.hypot(*(seg-an[0]).T)));t_=np.linspace(0,len(an)-1,len(an)*25);an=np.stack([np.interp(t_,range(len(an)),an[:,j]) for j in(0,1)],1)
            seg=np.concatenate([seg[:max(kc-12,10)],an]).astype(np.float32);ok=np.r_[ok[:max(kc-12,10)],np.ones(len(an),bool)]
        lg=np.r_[0,np.cumsum(np.hypot(*np.diff(seg,axis=0).T))]
        from scipy.interpolate import LSQUnivariateSpline as SP
        nk=7 if nk_ is None else nk_;qx=lg[ok];kn=np.quantile(qx,np.linspace(0,1,nk+2)[1:-1])
        for _ in range(3):
            fx,fy=[SP(qx,seg[ok][:,j],kn,k=3) for j in(0,1)];r=np.hypot(fx(lg)-seg[:,0],fy(lg)-seg[:,1]);ok=ok&(r<max(2.5,2.2*np.median(r[ok])));qx=lg[ok]
            kn=np.quantile(qx,np.linspace(0,1,nk+2)[1:-1])
        u=np.linspace(0,lg[-1],900);cv_=np.stack([fx(u),fy(u)],1);print('bord goutte : points',ok.sum(),'/',len(ok),'écart max',r[ok].max())
        t0=(cv_[0]-cv_[12]);t0/=np.hypot(*t0);t1=(cv_[-1]-cv_[-12]);t1/=np.hypot(*t1);W_=J.shape[1]+400
        H_=J.shape[0]+400
        fin={None:[(W_,cv_[-1][1]+t1[1]*40),(W_,cv_[0][1]+t0[1]*40)],'bas':[(cv_[-1][0]+t1[0]*40,H_),(W_,H_),(W_,cv_[0][1]+t0[1]*40)],'haut':[(W_,cv_[-1][1]+t1[1]*40),(W_,-400),(cv_[0][0]+t0[0]*40,-400)]}[ferme]
        pol=np.concatenate([[cv_[0]+t0*40],cv_,[cv_[-1]+t1*40],fin]);ms=G(plein(pol,J.shape[:2],1),.9);pass
    fm=(f>.98)
    def champ(w):
        w=(w&fm).astype(np.float32);s=[14,60];o=0;k=0
        for q in s:
            d=G(w,q);a=np.stack([G(J[...,i]*w,q)/(d+1e-5) for i in range(3)],2);p=np.clip(d*12,0,1)*(1-k);o=o+a*p[...,None];k=k+p
        return o/np.maximum(k,1e-4)[...,None]
    B=champ((mf>.93)&(ink==0));Wh=champ((mf<.05)&(ink==0));bd=np.maximum(ss(.02,.12,g)*(1-ss(.88,.98,g)),ss(.02,.3,G(np.abs(ms-mf),4)))*ss(.0,.25,G((np.abs(G(ms,14)-.5)<.49).astype(np.float32),2))
    rf=np.minimum(B.mean(2),Wh.mean(2));tr=np.clip(lu/np.maximum(rf,1)*1.03,0,1)   # encre = plus sombre que le bleu ; un reste de bord n'est pas de l'encre
    tr=np.where(cv2.dilate(ink,np.ones((3,3)))>0,tr,1);cl=(lu>.88*rf).astype(np.float32);bd=np.maximum(bd,ss(.05,.35,G(np.abs(ms-m)*cl,3))*ss(0,.25,G((np.abs(G(ms,11)-.5)<.49).astype(np.float32),2)))
    N=(Wh*(1-ms[...,None])+B*ms[...,None])*tr[...,None];k=f.copy()
    for x0,y0,x1,y1 in protege:k[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=0
    a_=ss(.35,.8,tr)[...,None];N=N*a_+J*(1-a_)   # l'encre garde sa couleur d'origine
    w=(bd*G(k,3)*np.clip(f*3-2,0,1))[...,None];return J*(1-w)+N*w,ms

def flacon_pompe(sh,dx=0,dy=0,db=0):
    """flacon opaque à pompe cylindrique (o·hydraline) : contour commun au flacon seul et au duo, décalé de (dx,dy)"""
    an=np.linspace(0,np.pi,80);el=lambda cx,cy,a,b,s:np.stack([cx-a*np.cos(an),cy+s*b*np.sin(an)],1)
    cap=np.concatenate([[(197.6,47)],el(272.4,46.5,74.8,13,-1),[(347.2,47),(347.4,196),(197.5,196)]])
    bec=courbe([(206,66.8),(197.5,66.9),(188,66.5),(183,68.7),(180.3,74),(180,80),(180.6,87),(182.8,91.8),(187,94.6),(197.5,96.2),(206,96.5)],.05)
    col=np.concatenate([[(164,197)],el(272.3,196.5,108.3,18,-1),[(380.8,197),(382.5,280),(383,412),(161.4,412),(162.7,280)]])
    f1=np.concatenate([[(127.8,412)],el(272.2,411.5,144.4,23.5,-1),[(416.7,412),(417.6,445),(127.5,445)]])
    f2=np.concatenate([[(107.6,447)],el(272.3,446.5,164.8,25.5,-1),[(437.2,447),(438.3,470),(439.6,482),(106.3,482),(106.8,470)]])
    q=courbe([(443.1,1120),(442,1131),(439,1139),(433,1147),(420,1154.6),(400,1160.8),(360,1168.6),(320,1172.8),(275,1174.3),(230,1172.8),(190,1169.2),(152.5,1162.2),(127.5,1154.5),(112,1146),(105.6,1139),(103.4,1131),(102.9,1120)],.06)
    q=q+[0,db];cor=np.concatenate([[(106.3,480),(439.6,480),(443.3,1112+db)],q,[(102.7,1112+db)]])
    return np.maximum.reduce([plein(np.array(p)+[dx,dy],sh) for p in(cap,bec,col,f1,f2,cor)])
def etiquette(I,A,X,Y,dx=0,dy=0,db=0,pr=None,ref=(914,934),pleins=(),geo=None,gamme=True):
    """db = allongement du corps ; pr = zones protégées, ref = lignes toutes jaunes, pleins = polygones forcés en jaune (texte ou picto posé sur le bord), dans le repère de l'image"""
    AX=273+dx;el=np.sqrt(np.clip(1-((X-AX)/168)**2,0,1));eh=474+dy+24*el;eb=1119+dy+db+34*el
    xl,xr=107.5+dx,438.5+dx;rr=169
    if geo:AX,rr,yh,bh,yb,bb,xl,xr=geo;el=np.sqrt(np.clip(1-((X-AX)/rr)**2,0,1));eh=yh+bh*el;eb=yb+bb*el   # centre, demi-largeur, haut, bas, bords de l'étiquette
    f=A*np.clip(Y-eh+.5,0,1)*np.clip(eb-4-Y,0,1)*np.clip((X-xl)/2,0,1)*np.clip((xr-X)/2,0,1)
    if pr is None:ref=(914+dy,934+dy);pr=[(a+dx,b+dy,c+dx,d+dy) for a,b,c,d in((105,484,200,538),(424,482,446,726),(103,1062,120,1116),(428,1046,447,1118),(354,979,427,1089))]
    # goutte entière, sans texte sur son bord : contour de la couleur, lissé, recomposé dans une bande étroite
    from scipy import ndimage as nd
    lu=I.mean(2);c=teinte_(I,lu,gamme);ro=slice(int(ref[0])*2,int(ref[1])*2);S=np.median(c[ro],0);S=G(np.clip(S,*((15,50) if gamme=='lilas' else (60,140)))[None].astype(np.float32),6)
    m=np.clip((c-.2*S)/(.6*S),0,1)*(f>.3);ht=eh+1;q=(c/S>.5)&(A>.5)&(Y>ht)&(Y<eb-4)&(np.abs(X-AX)<rr)
    for p in pleins:q|=plein(p,q.shape)>.5
    q=nd.binary_closing(q,iterations=6);l,k=nd.label(q);q=l==1+np.argmax(nd.sum(q,l,range(1,k+1)));q=nd.binary_fill_holes(q)
    cs,_=cv2.findContours(q.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=max(cs,key=cv2.contourArea)[:,0].astype(np.float32);P=np.roll(P,-int(np.argmin(P[:,1])),0)
    Q=nd.gaussian_filter1d(P,16,axis=0,mode='wrap');R=nd.gaussian_filter1d(P,2.5,axis=0,mode='wrap');i=np.minimum(np.arange(len(P)),len(P)-np.arange(len(P)));t=ss(20,90,i)[:,None];P=R*(1-t)+Q*t
    ms=G(plein(P+.5,I.shape[:2],1),.9);d=G(ms,5);w=ss(.01,.10,d)*(1-ss(.90,.99,d))
    for x0,y0,x1,y1 in pr:w[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=0
    w=G(w*(f>.9),1.2)*f;hb_=I.max(2);en=hb_<.66*G(cv2.dilate(hb_,np.ones((41,41))),8);en&=Y>eh+18;w=w*(1-G(cv2.dilate(en.astype(np.uint8),np.ones((5,5))).astype(np.float32),1.))
    def champ(z):
        z=z.astype(np.float32);o=0;k=0
        for g in(9,30,90):
            e=G(z,g);a=np.stack([G(I[...,j]*z,g)/(e+1e-5) for j in range(3)],2);p=np.clip(e*12,0,1)*(1-k);o=o+a*p[...,None];k=k+p
        return o/np.maximum(k,1e-4)[...,None]
    dd=ms>.5;cl=(f>.9)&(lu>120);B=champ(nd.binary_erosion(dd,iterations=7)&cl&(m>.93)&(lu>.90*G(lu,12)));Wh=champ(~nd.binary_dilation(dd,iterations=7)&cl&(m<.1)&(lu>.97*G(lu,12)))
    N=Wh*(1-ms[...,None])+B*ms[...,None];return I*(1-w[...,None])+N*w[...,None],eh

def pompe_noire(I,eh,X,Y,x0=0,x1=1e9):
    """silhouette d'une pompe noire sur fond clair, par la lumière ; couleurs du bord reprises vers l'intérieur (pas de liseré clair)"""
    from scipy import ndimage as nd
    g=G(I.mean(2),1.);q=(g<188)&(Y<eh+1)&(X>x0)&(X<x1);l,k=nd.label(q);q=l==1+np.argmax(nd.sum(q,l,range(1,k+1)));q=nd.binary_fill_holes(nd.binary_closing(np.pad(q,20),iterations=8)[20:-20,20:-20])
    cs,_=cv2.findContours(q.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=nd.gaussian_filter1d(max(cs,key=cv2.contourArea)[:,0].astype(np.float32),2.2,axis=0,mode='wrap')
    a=G(plein(P+.5,g.shape,1),.7);d=nd.distance_transform_edt(q);return a,(d>3)|(Y>eh-2)
def bord_propre(I,a,inn):
    from scipy import ndimage as nd
    z=(a>.01)&~inn;_,ix=nd.distance_transform_edt(~inn,return_indices=True);J=I.copy();J[z]=I[ix[0][z],ix[1][z]];return J
def flacon_noir(I,X,Y,dx=0,dy=0,k=1.):
    """flacon droit 50 ml à pompe et culot noirs ; repère du flacon seul, (x-268.3)*k+268.3+dx, y+dy"""
    T=lambda P:(np.array(P,float)-[268.3,0])*[k,1]+[268.3+dx,dy];cx=268.3+dx;r=160*k
    el=np.sqrt(np.clip(1-((X-cx)/r)**2,0,1));eh=360.5+dy+25*el;eb=1498+dy+30.7*el
    a,inn=pompe_noire(I,eh,X,Y,cx-180,cx+180)
    q=courbe([(426.6,1500),(424,1505.5),(417,1511.5),(400,1520.3),(360,1530.8),(315,1537),(268,1539),(221,1537.2),(176,1530.5),(136,1519.8),(119,1511),(113.2,1505),(111.6,1500)],.05)
    cor=plein(T(np.concatenate([[(108.4,361),(427.8,361),(427.3,1440),(426.8,1499)],q,[(111.4,1499),(110.4,1440)]])),I.shape[:2])*(Y>eh-1.5)
    A=np.maximum(a,cor);cul=(Y>eb+.5)&(cor>.01);d=np.clip(eb+6.5-Y,-50,50);return A,a,inn,cul,eh,eb
GEO=lambda dx=0,dy=0,k=1.:(268.3+dx,160*k,360.5+dy,25,1498+dy,30.7,268.3+dx-157*k,268.3+dx+156.8*k)
PR=[(384,386,430,622),(106,1417,133,1484),(400,1412,430,1496),(388,1236,430,1420)]
PL=[[(267.5,386.8),(269,386.8),(272.2,410),(264.2,410)],[(104,745),(140,745),(140,1482),(127.5,1471.5),(118,1461.5),(112,1451),(107,1436)],[(432,752),(395,752),(395,1481),(403.5,1476.5),(417,1466.5),(424,1457),(430,1445)]]

def encre(I):
    """l'encre noire reste neutre (la netteté la brunit)"""
    l=I.mean(2);k=(1-ss(85,135,l))*(1-ss(28,50,I.max(2)-I.min(2)));g=l[...,None]*np.array([1.03,1.,.97],np.float32);return I*(1-k[...,None])+g*k[...,None]
def flacon_15(T=lambda p:np.array(p,float)):
    """contours du flacon blanc 15 ml à pompe (contours des yeux), repère du flacon seul ; T = passage vers une autre photo"""
    bec=np.concatenate([courbe([(129.8,200),(130,180),(131,150),(132.5,110),(133.4,95),(132.8,82),(130,74.5),(125.5,69.8)],.05),courbe([(121.6,66.5),(121,56),(121.4,46),(123.3,42.5),(128,40.6),(140,40.3),(160,42),(190,46.3),(220,52),(250,58.5),(280,66),(299,72.5),(309.5,78),(315.8,86),(319,100),(321.3,115),(323.4,130),(324.7,150),(325.3,175),(325.6,200)],.05)])
    col=np.concatenate([courbe([(113.4,250),(113.8,230),(114.6,213),(116,203.5),(120,195.5),(126,190),(133,186.5)],.05),courbe([(322,186),(331,190),(337,195.5),(340.3,203),(341.4,215),(342,235),(342,250)],.05)])
    dis=np.concatenate([courbe([(75,290),(71.5,281),(69.3,273),(70.3,266),(74.5,259),(79,252),(84,247),(93,242),(104,238.3),(118,235.5)],.05),courbe([(338,233.5),(352,237),(363,240.3),(372,246),(379,256),(384,265),(385,272),(383.8,279),(382,290)],.05)])
    ep=np.concatenate([courbe([(52.2,396),(52.6,387),(53.6,381),(52.2,374),(52.8,350),(54,325),(55.3,302),(57,292.5),(61,286.5),(68,282.7),(78,279.5)],.05),courbe([(378,277.5),(390.5,281.5),(396,287),(399,294),(400.1,303),(400.5,325),(400.9,350),(400.9,374),(399.8,381),(400.6,388),(400.9,396)],.05)])
    ep[:,0]=np.clip(ep[:,0],51.9,401)
    q=courbe([(400.2,855),(399.2,872),(397.3,884),(394,889.5),(387,894.2),(370,900.2),(340,907.8),(310,913),(280,916.3),(250,918.3),(226,918.8)],.06)
    cor=np.concatenate([[(51.9,394),(401,394),(400.3,854)],q,q[::-1]*[-1,1]+[452,0],[(51.8,854)]])
    return [T(p) for p in(bec,col,dis,ep,cor)]

def flacon_cyl(T=lambda p:np.array(p,float)):
    """contours du flacon blanc 15 ml à pompe cylindrique (contour des yeux alternatif au rétinol), repère du flacon seul"""
    an=np.linspace(0,np.pi,80);el=lambda cx,cy,a,b:np.stack([cx-a*np.cos(an),cy-b*np.sin(an)],1)
    cap=np.concatenate([[(134.8,47)],el(210,46.5,75.2,12.5),[(285.2,47),(285.2,188),(134.8,188)]])
    bec=courbe([(138,67.6),(128,67.9),(122,69.3),(118.6,74),(117.3,81),(118.3,88.5),(121.3,94.5),(127,97.3),(138,98.4)],.05)
    col=np.concatenate([[(101.3,186)],el(209.8,184.5,108.5,16.5),[(318.3,186),(319,300),(319,400),(99.5,400),(100.3,300)]])
    f1=np.concatenate([[(80,398)],el(209,397.5,129,24),[(338,398),(338.5,436),(79.8,436)]])
    f2=np.concatenate([[(64.3,435)],el(210.7,434,146.4,26.5),[(357.1,435),(357.8,470),(63.7,470)]])
    q=courbe([(360.7,905),(360.6,917),(359.8,927),(357,936),(351,942.3),(340,948),(320,954.5),(300,959),(280,962),(260,964.3),(235,965.9),(210.7,966.3)],.06)
    cor=np.concatenate([[(63.7,466),(357.8,466),(360.7,904)],q,q[::-1]*[-1,1]+[421.4,0],[(60.7,904)]])
    return [T(p) for p in(cap,bec,col,f1,f2,cor)]
