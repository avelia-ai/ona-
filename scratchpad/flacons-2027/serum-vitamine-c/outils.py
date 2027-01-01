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
def goutte(I,f,protege,sig=8.5,ref=None,nk_=None,ancres=None,ferme=None):
    """f = zone (0-1) où le bord bleu/blanc est lissé ; protege = zones [x0,y0,x1,y1] laissées telles quelles"""
    J=I;lu=J.mean(2);c=(J[...,0]-J[...,2])/np.maximum(lu,30)*200;mx=G(cv2.dilate(J.max(2),np.ones((61,61))),12)
    ink=(((J.max(2)/mx)<.70)).astype(np.uint8);ink=cv2.dilate(ink,np.ones((9,9)))
    for x0,y0,x1,y1 in protege:ink[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=1
    S=78.
    if ref is not None:  # intensité du bleu colonne par colonne (le flacon s'éclaircit vers la droite)
        a=np.where(ink[ref[0]*2:ref[1]*2]>0,np.nan,c[ref[0]*2:ref[1]*2])
        import warnings;warnings.simplefilter('ignore');S=np.nanpercentile(a,65,axis=0);S=np.where(np.isfinite(S),S,78);S=np.clip(S,22,110);S=cv2.GaussianBlur(S[None].astype(np.float32),(0,0),6)
    m=np.clip((c-.2*S)/(.6*S),0,1).astype(np.float32)
    m8=cv2.inpaint((cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.resize(ink,(m.shape[1]//2,m.shape[0]//2),interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA);mi=cv2.resize(m8,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    mf=np.where(ink>0,mi,m);mf=(mf*(f>.3)).astype(np.float32);g=G(mf,sig);ms=ss(.44,.56,g)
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
    pol=np.concatenate([[cv_[0]+t0*40],cv_,[cv_[-1]+t1*40],fin]);ms=G(plein(pol,J.shape[:2],1),.9);trace=pol;fm=(f>.98)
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
    w=(bd*G(k,3)*np.clip(f*3-2,0,1))[...,None];return J*(1-w)+N*w,ms
