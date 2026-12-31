import cv2,numpy as np,sys
rng=np.random.default_rng(4);z=np.load(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/fl.npz');E=(z['E'].astype(np.float32)/255)**2.2;A=z['A'].astype(np.float32)/255
G=lambda i,sx,sy=None:cv2.GaussianBlur(i,(0,0),sx,sigmaY=sy or sx,borderType=cv2.BORDER_REPLICATE)
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
V=z['V'].astype(np.float32)/255;F0=(z['fond'].astype(np.float32)/255)**2.2;E=E[184:4452];A=A[184:4452];V=V[184:4452]
def flacon(h,teinte):
    k=h/E.shape[0];w,hh=round(E.shape[1]*k),round(h);e=cv2.resize(E,(w,hh),interpolation=cv2.INTER_AREA);a=cv2.resize(A,(w,hh),interpolation=cv2.INTER_AREA);v=cv2.resize(V,(w,hh),interpolation=cv2.INTER_AREA);a=np.clip((a-.10)/.84,0,1)
    yy,xx=np.mgrid[0:hh,0:w].astype(np.float32);ry=yy/hh;u=np.clip((xx/w*540-271)/187,-1,1);uc=np.clip(u*187/129,-1,1);verre=ss(.379,.381,ry)
    m=1-verre*(.24*ss(.30,1.0,-u)**1.5+.12*ss(.80,1.0,u)**1.8)-(1-verre)*(.20*ss(.1,1,-uc)+.10*ss(.72,1.,uc))
    o=e*m[...,None]+teinte*(1-m)[...,None]*.20*e.max(2,keepdims=True)
    lu=o.min(2,keepdims=True);o=o*(1-.10*lu*(1-teinte/teinte.max()))
    bande=lambda c,b,f:ss(c-b-f,c-b,u)*(1-ss(c+b,c+b+f,u))
    rv=bande(.86,.028,.03)*ss(.40,.43,ry)*(1-ss(.925,.945,ry))*.30+bande(-.93,.010,.02)*ss(.40,.44,ry)*(1-ss(.92,.95,ry))*.22
    return np.dstack([o+(1-o)*(rv*verre)[...,None],np.clip(e/F0,0,1.5),v,rv*verre]),a
def rendu(W,H,hb,cx,base,mur1,mur2,sol,socle,nom,goutte=True,oc=None):
    teinte=mur1;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);OC=np.array([1.12,1.0,.66],np.float32) if socle is not None else np.array([1.05,1.0,.88],np.float32)
    if oc is not None: OC=np.array(oc,np.float32)
    d=np.sqrt(((xx-cx-W*.05)/(W*.62))**2+((yy-H*.40)/(H*.50))**2);t=ss(.05,1.25,d)[...,None];im=mur1*(1-t)+mur2*t
    # halo en forme de goutte projeté sur le mur
    if goutte:
        gm=np.zeros((H,W),np.float32);gh=hb*1.27;gy=base-gh*.985;gx=cx+W*.012;P=[]
        def bz(p0,p1,p2,p3,n=60):
            t=np.linspace(0,1,n)[:,None];p0,p1,p2,p3=map(np.array,(p0,p1,p2,p3));return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3
        R=np.concatenate([bz((100,2),(104,44),(124,68),(148,100)),bz((148,100),(168,127),(182,151),(182,183))]);an=np.linspace(0,np.pi,120)[:,None];arc=np.concatenate([100+82*np.cos(an),183+82*np.sin(an)],1);Lf=R[::-1]*[-1,1]+[200,0]
        P=np.concatenate([R,arc,Lf]);P=(P-[100,0])*gh/268+[gx,gy];cv2.fillPoly(gm,[np.round(P*16).astype(np.int32)],1.,cv2.LINE_AA,4)
        gl=G(gm,W*.011);f=(.62+.38*ss(-.5,.6,(xx-gx)/(gh*.4)))*(1-.55*ss(.55,1,(yy-gy)/gh))
        im=im+(1-im)*(gl*f*.46)[...,None]
    # sol
    hz=base-hb*.085;im2=sol*(1-.12*ss(0,1,(yy-hz)/(H-hz)))[...,None];k=ss(-hb*.10,hb*.10,yy-hz)[...,None];im=im*(1-k)+im2*k
    # socle rond mat
    bw=hb*.3485;rx=bw*1.18;ry=rx*.085;sy=base-ry*.12;ht=hb*.115
    if socle is not None:
        top=np.clip((1-np.sqrt(((xx-cx)/rx)**2+((yy-sy)/ry)**2))*ry*.9+.5,0,1)
        bas=np.clip((1-np.sqrt(((xx-cx)/rx)**2+((yy-sy-ht)/ry)**2))*ry*.9+.5,0,1);cor=np.clip(rx-np.abs(xx-cx)+.5,0,1)*(yy>=sy)*(yy<=sy+ht);corps=np.maximum(cor,bas)*(yy>=sy)
        # ombre du socle au sol (vers la gauche)
        o=np.zeros((H,W),np.float32)
        for i in range(34):
            q=i/33;o=np.maximum(o,(1-q)**1.3*np.exp(-(((xx-cx+rx*1.15*q)/(rx*(1.0+.12*q)))**2+((yy-sy-ht-ry*.35*q)/(ry*(1.05+.5*q)))**2)**2.2))
        im*=(1-.50*G(o,hb*.012,hb*.006))[...,None]*np.array([.93,.97,1.]) if False else 1-(.52*G(o,hb*.012,hb*.006))[...,None]*OC
        im*=1-(.45*G(bas,hb*.007))[...,None]*OC
        v=np.clip((xx-cx)/rx,-1,1);mod=(.60+.40*ss(-1.,.55,v))*(1-.13*ss(.75,1,v));im=im*(1-corps[...,None])+socle*(1-(1-mod)[...,None]*OC)*(1-.10*ss(0,1,(yy-sy)/ht))[...,None]*corps[...,None]
        tp=socle*1.0+(1-socle)*(.26*(.55+.45*ss(-1,1,v)))[...,None];im=im*(1-top[...,None])+tp*top[...,None]
        ar=G(np.clip(1-np.abs(np.sqrt(((xx-cx)/rx)**2+((yy-sy)/ry)**2)-1)*ry/1.6,0,1)*(yy>=sy),.8);im+=(1-im)*(ar*.30*(.4+.6*ss(-1,1,v))*(1-ss(.93,.985,np.abs(v))))[...,None]
        zone=top
    else: zone=np.ones((H,W),np.float32)
    o,a=flacon(hb,teinte);rat,gv,rvv=o[...,3:6],o[...,6],o[...,7];o=o[...,:3];h,w=a.shape;fond=G(im,14);cols=np.where(a[int(h*.6)]>.5)[0];x0=int(round(cx-(cols[0]+cols[-1])/2));rows=np.where(a.max(1)>.5)[0];y0=int(round(base-rows[-1]))
    fa=np.zeros((H,W),np.float32);fa[y0:y0+h,x0:x0+w]=a;fo=np.zeros((H,W,3),np.float32);fo[y0:y0+h,x0:x0+w]=o
    # verre : ce qu'il y a derrière se voit au travers, avec les ombres et reflets de la photo
    r_=np.clip(rat,0,1);hi=np.clip(rat-1,0,1)*1.6;be=fond[y0:y0+h,x0:x0+w];g_=be*r_**.92;g_=g_+(1-g_)*np.clip(hi+.10*(r_>.97),0,.9);g_=g_*.88+o*.12;g_=g_+(1-g_)*rvv[...,None];q_=gv[...,None];fo[y0:y0+h,x0:x0+w]=o*(1-q_)+g_*q_
    by=base-bw*.018
    # reflet doux du flacon sur la surface, puis ombre portée et contact
    n=min(H-base,int(hb*.10));ref=fo[base-n:base][::-1];ra=fa[base-n:base][::-1]*np.linspace(.26,0,n)[:,None]*zone[base:base+n];ra=G(ra,2.5,4);im[base:base+n]=im[base:base+n]*(1-ra[...,None])+G(ref,3,6)*ra[...,None]
    omb=np.zeros((H,W),np.float32);lon=1.15 if socle is None else .85
    for i in range(40):
        q=i/39;omb=np.maximum(omb,(1-q)**1.15*np.exp(-(((xx-cx+bw*lon*q)/(bw*(.50+.10*q)))**2+((yy-by-bw*.03*q)/(bw*(.036+.045*q)))**2)**1.8))
    im*=1-(.60*G(omb,hb*.007,hb*.003)*zone)[...,None]*OC
    ct=np.exp(-(((xx-cx)/(bw*.485))**2+((yy-by-2)/(bw*.026))**2)**2.5);im*=1-(.74*G(ct,hb*.0022)*zone)[...,None]*np.minimum(OC*1.05,1)
    im=im*(1-fa[...,None])+fo*fa[...,None]
    # rendu final : grain fin, légère vignette
    vg=1-.10*ss(.55,1.15,np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H/2)/(H*.62))**2));im=np.clip(im*vg[...,None],0,1)**(1/2.2)
    im=im+rng.normal(0,.0042,(H,W,1));cv2.imwrite(nom,(np.clip(im,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96] if nom.endswith('jpg') else [])
# une ligne par gamme : fond, bord, sol, socle, teinte des ombres (B,V,R)
lil=(.78,1.10,.98);iv=(1.05,1.0,.88)
if __name__=='__main__':
    rendu(2400,3000,1960,1200,2560,hx('#dccbf6'),hx('#a98cda'),hx('#c3abeb'),hx('#dccdf5'),'lilas.png',True,lil)
    rendu(2400,2400,1720,1200,2130,hx('#fbf7f2'),hx('#eee4da'),hx('#f5ede4'),None,'ivoire.png',False,iv)
