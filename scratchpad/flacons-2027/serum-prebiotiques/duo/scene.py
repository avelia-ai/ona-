import cv2,numpy as np
rng=np.random.default_rng(7);z=np.load('duo.npz');I=(z['I'].astype(np.float32)/255)**2.2;FL=z['fl'].astype(np.float32)/255;ET=z['et'].astype(np.float32)/255;VV=z['V'].astype(np.float32)/255
G=lambda i,a,b=None:cv2.GaussianBlur(i,(0,0),a,sigmaY=b or a,borderType=cv2.BORDER_REPLICATE)
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# vraies ombres de la photo : photo divisée par son fond lisse
S=cv2.GaussianBlur(cv2.imread('src.jpg').astype(np.float32).mean(2),(0,0),3);h0,w0=S.shape;yy,xx=np.mgrid[0:h0,0:w0].astype(np.float32);u=xx/w0*2-1;v=yy/h0*2-1
om=np.zeros((h0,w0),np.float32);om[720:2020,480:1500]=cv2.resize(np.maximum(FL,ET),(1020,1300),interpolation=cv2.INTER_AREA);far=(cv2.dilate((om>.02).astype(np.uint8),np.ones((161,161)))==0)&~((yy>1650)&(yy<2150)&(xx<560))
B=np.stack([np.ones_like(u),u,v,u*u,u*v,v*v,v**3,u*v*v,u**3],-1);co,*_=np.linalg.lstsq(B[far][::40],S[far][::40],rcond=None);fit=B@co
out=(cv2.dilate((om>.01).astype(np.uint8),np.ones((13,13)))==0).astype(np.float32);R=np.clip(S/fit,0,1.0)
for s_ in(4,10,30): d=G(out,s_);R=np.where((out<.5)&(d>.02),G(R*out,s_)/(d+1e-4),R);
R=np.where(yy<1500,1,R);R=1-(1-R)*ss(1500,1720,yy);R=G(R,2.5)
F0=(np.array([242,239,239],np.float32)/255)**2.2
CX,BY=988,1950   # repères dans la photo source
def rendu(W,H,ech,cx,by,m1,m2,sol,socle,oc,nom,goutte=.46,soleil=False,png=False):
    M=np.array([[ech,0,cx-CX*ech],[0,ech,by-BY*ech]],np.float32);M2=np.array([[ech/2,0,cx-(CX-480)*ech],[0,ech/2,by-(BY-720)*ech]],np.float32)
    wa=lambda i,m,bv=0,f=cv2.INTER_AREA:cv2.warpAffine(i,m,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=bv)
    o=np.clip(wa(G(I,.55),M2),0,1);fl=np.clip(wa(FL,M2),0,1);et=np.clip(wa(ET,M2),0,1);A=np.maximum(fl,et);r=np.clip(wa(R,M,1),0,1);sh=np.clip((1-r)*1.55,0,.86)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);U=ech;hg=1235*U;OC=np.array(oc,np.float32)
    d=np.sqrt(((xx-cx-W*.05)/(W*.64))**2+((yy-H*.40)/(H*.52))**2);t=ss(.05,1.25,d)[...,None];im=m1*(1-t)+m2*t
    if goutte:
        gh=hg*1.28;gx=cx+8;gy=by-gh*1.0;n=60;tt=np.linspace(0,1,n)[:,None];bz=lambda *p:sum(c*np.array(q) for c,q in zip(((1-tt)**3,3*(1-tt)**2*tt,3*(1-tt)*tt*tt,tt**3),p))
        Q=np.concatenate([bz((100,2),(104,44),(124,68),(148,100)),bz((148,100),(168,127),(182,151),(182,183))]);an=np.linspace(0,np.pi,120)[:,None];Q=np.concatenate([Q,np.concatenate([100+82*np.cos(an),183+82*np.sin(an)],1),Q[::-1]*[-1,1]+[200,0]]);Q=(Q-[100,0])*[gh/268*1.12,gh/268]+[gx,gy]
        gm=np.zeros((H,W),np.float32);cv2.fillPoly(gm,[np.round(Q*16).astype(np.int32)],1.,cv2.LINE_AA,4);gl=G(gm,W*.011);f=(.62+.38*ss(-.5,.6,(xx-gx)/(gh*.4)))*(1-.5*ss(.6,1,(yy-gy)/gh));im=im+(1-im)*(gl*f*goutte)[...,None]
    hz=by-hg*.20;k=ss(-hg*.15,hg*.15,yy-hz)[...,None];im=im*(1-k)+sol*(1-.10*ss(0,1,(yy-hz)/(H-hz)))[...,None]*k
    zone=1.
    if soleil:  # lumière de fenêtre, douce, en deux carreaux
        q=np.zeros((H,W),np.float32)
        for a in(0,1):
            x0=W*(.30+.33*a);cv2.fillPoly(q,[np.round(np.array([(x0,-50),(x0+W*.29,-50),(x0+W*.29-H*.44,H+50),(x0-H*.44,H+50)])*16).astype(np.int32)],1.,cv2.LINE_AA,4)
        q=G(q,W*.016);im=im*(1-.17*(1-q)[...,None]*OC)+(1-im)*(q*.17)[...,None]
    if socle is not None:
        rx=590*U*1.21;ry=rx*.205;sy=by-62*U;ht=150*U
        e=lambda c:np.sqrt(((xx-cx)/rx)**2+((yy-c)/ry)**2);top=np.clip((1-e(sy))*ry*.8+.5,0,1);bas=np.clip((1-e(sy+ht))*ry*.8+.5,0,1);corps=np.maximum(np.clip(rx-np.abs(xx-cx)+.5,0,1)*(yy>=sy)*(yy<=sy+ht),bas)*(yy>=sy)
        q=np.zeros((H,W),np.float32)
        for i in range(30):
            a=i/29;q=np.maximum(q,(1-a)**1.3*np.exp(-(((xx-cx+rx*.9*a)/(rx*(1.01+.08*a)))**2+((yy-sy-ht-ry*.12*a)/(ry*(1.03+.12*a)))**2)**3))
        im*=1-(.46*G(q,16,12))[...,None]*OC;im*=1-(.40*G(bas,9))[...,None]*OC
        w=np.clip((xx-cx)/rx,-1,1);mod=(.62+.38*ss(-1,.5,w))*(1-.12*ss(.75,1,w));im=im*(1-corps[...,None])+socle*(1-(1-mod)[...,None]*OC)*(1-.10*ss(0,1,(yy-sy)/ht))[...,None]*corps[...,None]
        tp=socle+(1-socle)*(.24*(.6+.4*ss(-1,1,w)))[...,None];im=im*(1-top[...,None])+tp*top[...,None]
        ar=G(np.clip(1-np.abs(e(sy)-1)*ry/1.5,0,1)*(yy>=sy),.8);im+=(1-im)*(ar*.30*(.4+.6*ss(-1,1,w))*(1-ss(.9,.985,np.abs(w))))[...,None];zone=top
    fond=G(im,12);ve=np.clip(wa(VV,M2),0,1)
    # ombres réelles + contact au pied
    im*=1-np.clip(sh*zone,0,1)[...,None]*np.minimum(OC,1.12)
    ct=np.zeros((H,W),np.float32)
    P=lambda a:np.round((np.array(a,np.float32)+[480,720]-[CX,BY])*U*16+[cx*16,by*16]).astype(np.int32)
    cv2.fillPoly(ct,[P([(24,1177),(127,1262),(538,1231),(538,1224),(127,1250),(30,1170)])],1.,cv2.LINE_AA,4);cv2.ellipse(ct,tuple(int(v) for v in P([(812.5,1168)])[0]),(int(172*U*16),int(54*U*16)),0,0,360,1.,-1,cv2.LINE_AA,4)
    im*=1-(np.clip(.62*G(ct,3.2,2.6)+.30*G(ct,14,8),0,.85)*zone)[...,None]*np.minimum(OC,1.12)
    # reflet léger au sol
    # produits : étui un peu éclairci, blancs teintés par le décor, verre du culot transparent
    te=m1/m1.max();ob=o*(1+.24*et)[...,None];ob=np.clip(ob,0,1);lu=ob.min(2,keepdims=True);ob=ob*(1-.10*lu*(1-te));
    ys=(yy-by)/U+BY-720;xs=(xx-cx)/U+CX-480;ug=np.clip((xs-810.5)/177,-1,1);cv_=fl*ss(596,640,ys)
    ob=ob*(1-(.14*ss(.45,1,-ug)**1.5+.08*ss(.8,1,ug))*cv_)[...,None]
    r=o/F0;rm=np.clip(r,0,1);hi=np.clip(r.min(2,keepdims=True)-.97,0,1)*2.2;g=fond*rm**.80;g=g+(1-g)*np.clip(hi,0,.42);g=g*.86+ob*.14;ob=ob*(1-ve[...,None])+g*ve[...,None]
    bd=lambda c,b,f:ss(c-b-f,c-b,ug)*(1-ss(c+b,c+b+f,ug));vr=fl*ss(612,650,ys)*(1-ss(1150,1190,ys));ob=ob+(1-ob)*((bd(.82,.03,.04)*.26+bd(-.90,.01,.025)*.18)*vr)[...,None]
    if png:
        cv2.imwrite(nom,(np.dstack([np.clip(ob,0,1)**(1/2.2),A])*255+.5).clip(0,255).astype(np.uint8));return
    im=im*(1-A[...,None])+ob*A[...,None]
    vg=1-.10*ss(.55,1.15,np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H/2)/(H*.62))**2));im=np.clip(im*vg[...,None],0,1)**(1/2.2);im=im+rng.normal(0,.0042,(H,W,1));cv2.imwrite(nom,(np.clip(im,0,1)*255+.5).astype(np.uint8))
lil=(.78,1.10,.98)
if __name__=='__main__':
    rendu(2400,3000,1.40,1200,2470,hx('#dccbf6'),hx('#a98cda'),hx('#c3abeb'),hx('#dccdf5'),lil,'socle.png')
    rendu(2400,2400,1.40,1235,2075,hx('#d8c6f5'),hx('#b096e0'),hx('#c8b2ee'),None,lil,'fenetre.png',0,True)
    rendu(2400,2400,1.40,1235,2075,hx('#fbf7f2'),hx('#eee4da'),hx('#f5ede4'),None,(1.05,1.0,.88),'ivoire.png',0)
