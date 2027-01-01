import cv2,numpy as np,sys
rng=np.random.default_rng(4);z=np.load('b4.npz');E=(z['E'].astype(np.float32)/255)**2.2;A=z['A'].astype(np.float32)/255
G=lambda i,sx,sy=None:cv2.GaussianBlur(i,(0,0),sx,sigmaY=sy or sx,borderType=cv2.BORDER_REPLICATE)
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# bords du verre parfaitement droits, petites marques de l'agrandissement effacées
hh_,ww_=A.shape;c0,c1=int(.43*hh_),int(.915*hh_);b_=A[c0:c1]>.5;l_=np.median(np.argmax(b_,1));r_=ww_-1-np.median(np.argmax(b_[:,::-1],1));x_=np.arange(ww_)
dr=np.clip((x_-l_)/3+.5,0,1)*np.clip((r_-x_)/3+.5,0,1);
for y_ in range(c0,c1):
    q_=min(1,(y_-c0)/260,(c1-y_)/90);L_=np.argmax(A[y_]>.5);R_=ww_-1-np.argmax(A[y_][::-1]>.5);L_=L_*(1-q_)+l_*q_;R_=R_*(1-q_)+r_*q_
    A[y_]=np.clip((x_-L_)/3+.5,0,1)*np.clip((R_-x_)/3+.5,0,1)
def lisse(x0,y0,x1,y1):
    x0,y0,x1,y1=(x0-572)*4,(y0-252)*4,(x1-572)*4,(y1-252)*4;t=np.linspace(0,1,y1-y0)[:,None,None];f=E[y0-10:y0,x0:x1].mean(0)[None]*(1-t)+E[y1:y1+10,x0:x1].mean(0)[None]*t
    m=np.zeros((y1-y0,x1-x0),np.float32);m[8:-8,30:-30]=1;m=cv2.GaussianBlur(m,(0,0),7)[...,None];E[y0:y1,x0:x1]=E[y0:y1,x0:x1]*(1-m)+cv2.GaussianBlur(f,(0,0),4)*m
lisse(664,674,770,712)
def flacon(h,teinte):
    k=h/3904.;w,hh=round(E.shape[1]*k),round(E.shape[0]*k);e=cv2.resize(E,(w,hh),interpolation=cv2.INTER_AREA);a=cv2.resize(A,(w,hh),interpolation=cv2.INTER_AREA)
    a=np.clip((a-.12)/.80,0,1)
    yy,xx=np.mgrid[0:hh,0:w].astype(np.float32);cols=np.where(a.max(0)>.5)[0]
    # largeur locale du flacon : u de -1 (gauche) à 1 (droite), pour un modelé cylindrique
    l=np.argmax(a>.5,1).astype(np.float32);r=w-1-np.argmax(a[:,::-1]>.5,1).astype(np.float32);ok=a.max(1)>.5;l[~ok]=0;r[~ok]=w
    l=cv2.GaussianBlur(l[:,None],(1,0),0,sigmaY=3) if False else l[:,None];r=r[:,None];u=np.clip((xx-(l+r)/2)/np.maximum((r-l)/2,1),-1,1)
    ry=yy/hh;verre=ss(.378,.386,ry)
    m=1-.50*ss(.28,1.0,-u)**1.5-.20*ss(.74,1.0,u)**1.8           # lumière venant de la droite
    cap=1-verre;m=m*(1-cap*(.16*ss(-.1,1,-u)))
    o=e*m[...,None]
    # ombre propre teintée par le décor
    s=(1-m)[...,None];o=o+teinte*s*.20*e.max(2,keepdims=True)
    # reflet de boîte à lumière, net et fin, sur le flacon et le capot
    def bande(c,b,f):return ss(c-b-f,c-b,u)*(1-ss(c+b,c+b+f,u))
    rv=bande(.80,.035,.045)*ss(.405,.44,ry)*(1-ss(.915,.94,ry))*.34+bande(-.86,.012,.03)*ss(.41,.45,ry)*(1-ss(.91,.94,ry))*.16
    rc=bande(.62,.10,.16)*ss(.165,.19,ry)*(1-ss(.35,.372,ry))*.30
    o=o+(1-o)*(rv*verre+rc*cap)[...,None]
    # le verre du fond laisse passer la couleur du décor
    b=ss(.938,.95,ry)[...,None];o=o*(1-b)+o*(teinte/teinte.max()*.55+.45)*b
    return o,a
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
    o,a=flacon(hb,teinte);h,w=a.shape;cols=np.where(a[int(h*.6)]>.5)[0];x0=int(round(cx-(cols[0]+cols[-1])/2));rows=np.where(a.max(1)>.5)[0];y0=int(round(base-rows[-1]))
    fa=np.zeros((H,W),np.float32);fa[y0:y0+h,x0:x0+w]=a;fo=np.zeros((H,W,3),np.float32);fo[y0:y0+h,x0:x0+w]=o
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
GAMMES={'bleu':('#cfe4fb','#8fbbe9','#a9ccf1','#c6def8',(.66,.96,1.14))}
if __name__=='__main__':
    for n,(m1,m2,so,sc,oc) in GAMMES.items(): rendu(2400,3000,1960,1200,2560,hx(m1),hx(m2),hx(so),hx(sc),n+'.png',True,oc)
