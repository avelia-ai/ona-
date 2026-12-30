"""« La formule », tous les soins — étape 2 : fond rendu transparent, développement de la photo, contour, exports.
python3 fin2.py <id> [N]     N=1024 : essai (/tmp/wk/d-<id>.png) ; N=4096 : exports formule4k-<id>-1440|2048|2880|4096.avif|webp
Matières opaques (crèmes) : la crème reste pleine, seule son ombre se pose sur la scène.
Gels transparents : la lumière de la scène passe à travers, les reflets restent blancs, les bulles et les bords gardent leur dessin (comme une vraie goutte posée sur un fond coloré)."""
import sys,os,json,time,cv2,numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R='/home/claude/ona-/';H='/home/claude/tx/hd/'
# g : gel (corps = voile minimal, hl = écart de lumière qui devient un reflet) ; expo/g/nb/wb : même développement que les photos déjà en ligne
T={'creme-anti-age-peptides':dict(expo=.80),'soin-hydratant-cheveux-boucles':dict(expo=.6,nb=.10),'creme-contour-cannabidiol':dict(expo=.62,nb=.10),'serum-contour-yeux-retinol':dict(expo=.46,nb=.22,clar=.9),'creme-contour-yeux-peptides':dict(),'serum-hydratant-reparateur':dict(expo=.92),'serum-alternatif-retinol':dict(expo=.88),
 'serum-correcteur-pigmentation':dict(expo=.9,wb=[.99,.985,1.]),
 'creme-onctueuse-nourrissante':dict(expo=.33,nb=.30,clar=1.25),'creme-alternative-retinol':dict(expo=.42,nb=.24,clar=.4),'creme-contour-yeux-lissante':dict(expo=.46,nb=.12,clar=1.5),'creme-jour-hydratante-anti-age':dict(expo=.72),'creme-anti-rides-acide-hyaluronique':dict(expo=.42,nb=.12,clar=.8),
 'serum-gelee-prebiotiques':dict(gel=.2,hl=19),'serum-booster-cafeine':dict(gel=.16,hl=19),'serum-vitamine-c-boost':dict(gel=.3,hl=20,expo=.85),
 'peeling-visage-aha':dict(gel=.16,hl=24,expo=.9,net=26,q=72),'serum-niacinamide':dict(gel=.14,hl=26,expo=.62,net=24,q=72),
 'serum-cuir-chevelu-revitalisant':dict(gel=.10,hl=25,expo=.48,nb=.55),
 'huile-fortifiante-romarin':dict(gel=.3,hl=20,expo=.85),
 'shampoing-boucles':dict(gel=.14,hl=22,expo=.6,nb=.3,sat=2,mousse=(.55,1.0,.95)),
 'apres-shampoing-hydratant':dict(expo=.5,nb=.1,clar=1.3),
 'apres-shampoing-agrumes':dict(expo=.42,nb=.12,clar=.8),
 'shampoing-doux-hydratant':dict(gel=.14,hl=22,expo=.6,nb=.3,sat=3,mousse=(.75,1.3,.9)),
 'gel-contour-yeux-hydratation-booster':dict(gel=.14,hl=22,expo=.70)}
OM={'creme-anti-age-peptides':'6b2a36','shampoing-boucles':'6b4a14','apres-shampoing-hydratant':'6b4a14','apres-shampoing-agrumes':'3b2d63','shampoing-doux-hydratant':'6b4a14','huile-fortifiante-romarin':'6b4a14','serum-cuir-chevelu-revitalisant':'6b4a14','soin-hydratant-cheveux-boucles':'6b4a14','creme-contour-cannabidiol':'6a2c3a','serum-contour-yeux-retinol':'5d4423','creme-contour-yeux-peptides':'6b2a36','serum-hydratant-reparateur':'6b2a36','serum-alternatif-retinol':'5d4423','serum-correcteur-pigmentation':'6b4029','creme-onctueuse-nourrissante':'6a2c3a','creme-alternative-retinol':'63431c','creme-anti-rides-acide-hyaluronique':'3b2d63','creme-jour-hydratante-anti-age':'6b4a14','creme-contour-yeux-lissante':'6b2a3a','serum-gelee-prebiotiques':'3b2d63','serum-booster-cafeine':'1f3f63','serum-vitamine-c-boost':'6b4a14','peeling-visage-aha':'6b2a3a','serum-niacinamide':'5a2a4c','gel-contour-yeux-hydratation-booster':'1f3f63'}
def dev(a,c):
    if c.get('nb'):
        g=cv2.cvtColor(np.asarray(a,np.float32),cv2.COLOR_BGR2GRAY);d=(255-g)*c['nb'];a=cv2.merge([np.clip(g-d,0,255),np.clip(g-d*.28,0,255),g])   # balance des blancs : le gris verdâtre du cliché redevient un blanc chaud
    a=a.astype(np.float32)
    if c.get('wb'):a*=np.where(a.min(2,keepdims=True)<250,np.float32(c['wb']),1)
    if c.get('expo'):a=255*(1-(1-a/255)*c['expo'])
    return np.clip(a,0,255).astype(np.float32)
def masque(o):   # silhouette de la matière, à 1024 px
    s=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA);d=255-cv2.GaussianBlur(s,(0,0),1).min(2);return s,d
def fait(i,N,ex=1):
    c=T[i];t=time.time();a=cv2.imread(f'{H}base-{i}.png') if N>1024 or os.path.exists(f'{H}base-{i}.png') else None
    if a is None:
        import base as B;q=B.ouvre(f'{R}texture-{i}.jpg');a=B.decoupe(q,*B.cadre(q))
    n0=a.shape[0];o=cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA if n0>N else cv2.INTER_LANCZOS4);del a
    s=cv2.resize(o,(700,700),interpolation=cv2.INTER_AREA);bg=np.median(np.concatenate([s[:14].reshape(-1,3),s[-14:].reshape(-1,3)]),0)
    o=cv2.convertScaleAbs(o,alpha=float(255/(bg.min()-1.2))) # fond ramené au blanc
    if N>1024:o=cv2.addWeighted(o,1.4,cv2.GaussianBlur(o,(0,0),1.6*N/4096),-.4,0)
    # silhouette (sans l'ombre portée, plus grise et plus douce que la matière)
    s=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA);M=sil(i,s,c);json.dump(0,open('/tmp/wk/x','w'))
    K=N/1024;G=cv2.resize(M.astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
    if N>1024:G=cv2.GaussianBlur(G,(0,0),1.2*K)
    o=o.astype(np.float32)
    if c.get('gel') is not None and N>1024:   # en virgule flottante : la transparence amplifie la moindre marche de couleur
        o=cv2.bilateralFilter(o,11,c.get('net',11),4.5)
    o=dev(o,c)
    if c.get('clar'):
        q=cv2.resize(o,(512,512),interpolation=cv2.INTER_AREA).mean(2);m5=cv2.resize(M,(512,512));b=cv2.GaussianBlur(q*m5,(0,0),34)/np.maximum(cv2.GaussianBlur(m5,(0,0),34),.02);o=np.clip(o+(cv2.resize((q-b)*c['clar']*cv2.GaussianBlur(m5,(0,0),1.5),(N,N),interpolation=cv2.INTER_CUBIC))[...,None],0,254)
    mn=o.min(2);um=np.clip((255-mn)/255-.008,0,1)*1.008
    dl=cv2.dilate((M>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(91,91)));far=cv2.resize(cv2.GaussianBlur(dl.astype(np.float32),(0,0),9),(N,N),interpolation=cv2.INTER_LINEAR);um*=far
    e_=3 if c.get('gel') is None else 9;ins=cv2.erode((M>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(e_,e_)));ins=cv2.resize(cv2.GaussianBlur(ins.astype(np.float32),(0,0),1.1 if e_==3 else 2.2),(N,N),interpolation=cv2.INTER_CUBIC).clip(0,1)
    if c.get('gel') is None:A=np.maximum(ins,um)
    else:
        l=cv2.resize(mn,(512,512),interpolation=cv2.INTER_AREA);m5=cv2.resize((M>.5).astype(np.float32),(512,512));b=cv2.GaussianBlur(np.minimum(l,cv2.medianBlur(l.astype(np.uint8),31).astype(np.float32))*m5,(0,0),16)/np.maximum(cv2.GaussianBlur(m5,(0,0),16),1e-3)
        hl=np.clip((cv2.GaussianBlur(mn,(0,0),max(.4,1.6*N/4096))-cv2.resize(b,(N,N),interpolation=cv2.INTER_CUBIC)-1.5)/c['hl'],0,1);hl=hl*hl*(3-2*hl);A=np.maximum(um,ins*np.maximum(c['gel'],hl*.94))
        if c.get('mousse'):   # mousse : là où la photo montre son grain, elle reste blanche et pleine (elle ne laisse pas passer la scène)
            gq=cv2.cvtColor(cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32);v=cv2.GaussianBlur(np.abs(cv2.Laplacian(gq,cv2.CV_32F)),(0,0),10)
            fm=np.clip((v-c['mousse'][0])/(c['mousse'][1]-c['mousse'][0]),0,1)*cv2.erode((M>.5).astype(np.uint8),np.ones((15,15),np.uint8));fm=cv2.GaussianBlur(fm.astype(np.float32),(0,0),6);A=np.maximum(A,ins*cv2.resize(fm,(N,N),interpolation=cv2.INTER_CUBIC)*c['mousse'][2])
    A3=np.maximum(A,1e-3)[...,None];C=np.clip((o-255*(1-A3))/A3,0,255);C[A<=.004]=255
    # deux couches : la matière, et dessous son ombre portée, teintée par la scène (une ombre grise paraît bleue sur un fond chaud)
    om=np.float32([int(OM[i][j:j+2],16) for j in(4,2,0)]);g1=G.clip(0,1);As=np.clip(um*1.12,0,1)*(1-g1);A=A*g1;
    if N>1024 and c.get('gel') is not None:   # voile transparent : la couleur, presque invisible, est lissée (sinon elle amplifie le bruit et alourdit le fichier) ; le dessin est porté par la transparence
        w_=np.clip((A-.3)/.4,0,1)[...,None];C=cv2.GaussianBlur(C,(0,0),.9 if c.get('net') else 3)*(1-w_)+C*w_
    if N>1024 and not c.get('net') and c.get('gel') is None:
        g=np.zeros((N,N),np.float32);cv2.randn(g,0,1);g=cv2.GaussianBlur(g,(0,0),.8);g*=.65/g.std();C=np.clip(C+(g*(A>.4))[...,None],0,255)
    As*=(1-A);P=np.dstack([C[...,::-1]*A[...,None]+om[::-1]*As[...,None],(A+As)*255]).astype(np.float32);del o,C
    def rgba(w):
        p=P if w==N else cv2.resize(P,(w,w),interpolation=cv2.INTER_AREA);al=p[...,3:4]/255;q=np.where(al>.004,p[...,:3]/np.maximum(al,1e-3),255)
        if w<N and N>1024:q=np.where(al>.98,q+(q-cv2.GaussianBlur(q,(0,0),.8))*.45,q)
        return Image.fromarray(np.dstack([q,al*255]).clip(0,255).round().astype(np.uint8),'RGBA')
    rgba(1024).save(f'/tmp/wk/d-{i}.png',compress_level=1);p=contour(M);json.dump(p,open(f'/tmp/wk/p-{i}.json','w'),separators=(',',':'))
    if N>1024 and ex:
        for w in(1440,2048,2880,4096):
            im=rgba(w);f=f'{R}formule4k-{i}-{w}';im.save(f+'.avif',quality=c.get('q',84),subsampling='4:4:4',speed=6);im.save(f+'.webp',quality=c.get('q',84)+2,method=4,use_sharp_yuv=True,alpha_quality=92);print(' ',w,*[os.path.getsize(f+x)//1024 for x in('.avif','.webp')],'Ko',flush=True)
    print(i,N,round(time.time()-t,1),'s',flush=True)
def sil(i,s,c):
    if i=='creme-contour-yeux-lissante':return bord(i,'bord-yeux-lissante.json')
    if i=='creme-jour-hydratante-anti-age':return neutre(i)
    if i=='apres-shampoing-agrumes':return lisse(neutre(i),64)   # crème blanche sur ombre d'un gris neutre
    if i in('huile-fortifiante-romarin','shampoing-doux-hydratant','shampoing-boucles'):   # matière teintée sur un cliché à liseré blanc et ombre d'un gris neutre : seule la couleur de la matière compte
        q=cv2.GaussianBlur(s.astype(np.float32),(0,0),1.2);m=binary_fill_holes(cv2.morphologyEx(((q.max(2)-q.min(2))>c.get('sat',26)).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(m);return lisse((l==1+int(np.argmax(st[1:,4]))).astype(np.float32),60)
    if i=='soin-hydratant-cheveux-boucles':m=neutre(i);w=np.clip((np.arange(1024,dtype=np.float32)-830)/40,0,1);return lisse(m,64)*(1-w)+m*w   # bord lissé, sauf à droite (filet de crème et petite languette, gardés tels quels)
    if i=='creme-contour-cannabidiol':m=neutre(i);w=np.clip((np.arange(1024,dtype=np.float32)-740)/60,0,1);return lisse(m,48)*(1-w)+lisse(m,120)*w   # même ombre grise neutre ; bord lissé, sauf la pointe (à droite), gardée nette
    f=s.astype(np.float32);d=255-cv2.GaussianBlur(f,(0,0),.8).min(2);sat=cv2.GaussianBlur(f,(0,0),1.5);sat=sat.max(2)-sat.min(2)
    if i in('creme-anti-age-peptides','creme-contour-yeux-peptides','serum-hydratant-reparateur','serum-alternatif-retinol'):m=(sat>np.maximum(2.2,.3*d))&(d>2.2)        # l'ombre est grise, la crème est colorée
    elif c.get('gel') is not None:m=d>4
    else:m=d>5
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));m=binary_fill_holes(m).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+int(np.argmax(st[1:,4]))).astype(np.uint8);m=m.astype(np.float32)
    if i=='creme-alternative-retinol':return meme(s,m)
    if i=='creme-anti-rides-acide-hyaluronique':   # pointe très fine : serre() la rogne, son bord est relevé à la main sur la photo
        q=serre(s,m,*BD[i]);t=np.zeros((1024,1024),np.uint8);cv2.fillPoly(t,[np.round(np.float32([[880,270],[900,271.5],[915,275],[926,274.5],[935,273],[941,273.5],[942,276.5],[939,281],[929,290],[917,299],[899,310],[880,320]])*16).astype(np.int32)],255,cv2.LINE_AA,4);return lisse(np.maximum(q,t/np.float32(255)),200)
    return lisse(serre(s,m,*BD[i]) if i in BD else m,{'gel-contour-yeux-hydratation-booster':13}.get(i,60 if i in BD else 170))
BD={'apres-shampoing-hydratant':(60,1.),'serum-contour-yeux-retinol':(64,1.6),'gel-contour-yeux-hydratation-booster':(64,1.6),'creme-anti-rides-acide-hyaluronique':(60,1.),'creme-onctueuse-nourrissante':(60,1.),'creme-alternative-retinol':(60,1.),'peeling-visage-aha':(70,1.),'serum-niacinamide':(80,1.),'serum-vitamine-c-boost':(46,1.)}
def neutre(i):
    # crème très blanche à fines pointes : l'ombre portée est d'un gris strictement neutre, la crème est très légèrement teintée (ou plus claire que le fond) -> relevé sur l'original, à 2048 px
    import base as B;q=B.ouvre(f'{R}texture-{i}.jpg');q=B.decoupe(q,*B.cadre(q));g=cv2.GaussianBlur(cv2.resize(q,(2048,2048),interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),1.2)
    m=((g.max(2)-g.min(2)>1.6)|(g.mean(2)>253.7)).astype(np.uint8);E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(9));m=binary_fill_holes(m).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,E(7))
    n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+int(np.argmax(st[1:,4]))).astype(np.float32);m=np.clip((cv2.GaussianBlur(m,(0,0),3.2)-.5)*3.2+.5,0,1)
    return cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA)
def bord(i,f):
    # crème et ombre du même gris : on suit le bord le plus net (ligne de partage des eaux, original à 2048 px) ; le bout découpé est relevé à la main (f)
    import base as B;q=B.ouvre(f'{R}texture-{i}.jpg');q=B.decoupe(q,*B.cadre(q));g=cv2.GaussianBlur(cv2.resize(q,(2048,2048),interpolation=cv2.INTER_AREA).astype(np.float32).mean(2),(0,0),1.6)
    E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));al=binary_fill_holes(g<251).astype(np.uint8);sh=(g<172).astype(np.uint8);w=cv2.erode(al,E(91));w[cv2.dilate(sh,E(15))>0]=0
    gr=np.clip(cv2.magnitude(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1))*2.2,0,255).astype(np.uint8);k=np.zeros(g.shape,np.int32);k[(al==0)|(sh>0)]=1;k[w>0]=2;cv2.watershed(cv2.merge([gr]*3),k);m=(k==2).astype(np.uint8)
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(15)),cv2.MORPH_OPEN,E(15))
    d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f)));p=np.float32(d['bord']);x0,y1=int(p[0][0]),int(p[-1][1]);m[:y1,x0:]=0;P=lambda z,v:cv2.fillPoly(m,[np.round(np.float32(z)*16).astype(np.int32)],v,8,4);P(np.vstack([p,[[x0,y1]]]),1);m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)
    h=np.zeros(m.shape,np.uint8);cv2.fillPoly(h,[np.round(np.float32(d['trou'])*16).astype(np.int32)],255,cv2.LINE_AA,4);m=np.clip((m-.5)*2.4+.5,0,1)*(1-cv2.GaussianBlur(h,(0,0),.8)/255.)
    return cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA)
def lisse(m,f):
    M=np.zeros((1024,1024),np.uint8);cv2.fillPoly(M,[np.round(np.array(contour(m,0,f,2048))*1024*16).astype(np.int32)],255,cv2.LINE_AA,4);return M.astype(np.float32)/255
def meme(s,m):
    # même cliché que la Crème aux Peptides (en blanc) : son bord, relevé sur la version rose, est recalé dessus
    import base as B;j='creme-anti-age-peptides';q=B.ouvre(f'{R}texture-{j}.jpg');q=cv2.resize(B.decoupe(q,*B.cadre(q)),(1024,1024),interpolation=cv2.INTER_AREA);q=cv2.convertScaleAbs(q,alpha=255/251.8);mr=sil(j,q,{})
    gr=lambda a:cv2.GaussianBlur(cv2.magnitude(*[cv2.Sobel(cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),(0,0),2).astype(np.float32),cv2.CV_32F,*d) for d in((1,0),(0,1))]),(0,0),2)
    W=np.eye(2,3,dtype=np.float32);r,W=cv2.findTransformECC(gr(s),gr(q),W,cv2.MOTION_AFFINE,(3,400,1e-7),None,5);print('  recalage',round(r,3),W.round(3).tolist());return cv2.warpAffine(mr,W,(1024,1024),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
def serre(s,m,w,sg):
    # l'ombre portée est encore dans le masque : on cherche, le long du bord, la ligne la plus nette (le vrai bord de la matière), fermée et continue
    z=np.array(contour(m.astype(np.float32),0.004,40,1600))*1024;n=len(z);t=np.roll(z,-3,0)-np.roll(z,3,0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;nr=np.stack([-t[:,1],t[:,0]],1)
    c=z.mean(0);nr*=np.sign(np.median(((c-z)*nr).sum(1)));K=np.arange(-6,w,.5);X=(z[:,None]+nr[:,None]*K[None,:,None]).astype(np.float32)
    g=cv2.GaussianBlur(cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),sg);v=cv2.remap(g,X[...,0],X[...,1],cv2.INTER_LINEAR);e=np.abs(np.gradient(v,axis=1));e=np.minimum(e,np.percentile(e.max(1),70));e/=e.max()
    e=e+.0*K[None];C=np.concatenate([e,e,e]);S=C.copy();B=np.zeros(C.shape,np.int8)
    for r in range(1,len(C)):
        a=np.stack([np.roll(S[r-1],1)-.12,S[r-1],np.roll(S[r-1],-1)-.12]);a[0,0]=a[2,-1]=-9e9;j=a.argmax(0);S[r]+=a[j,np.arange(a.shape[1])];B[r]=j-1
    q=np.zeros(len(C),int);q[-1]=S[-1].argmax()
    for r in range(len(C)-1,0,-1):q[r-1]=q[r]+B[r,q[r]]
    q=q[n:2*n];P=z+nr*K[q][:,None];M=np.zeros((1024,1024),np.uint8);cv2.fillPoly(M,[np.round(P*16).astype(np.int32)],255,cv2.LINE_AA,4);return M.astype(np.float32)/255
def contour(M,off=.017,lis=26,np_=120):
    q=(M>.5).astype(np.uint8)
    cn=max(cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)
    t=np.zeros((1224,)*2,np.uint8);cv2.drawContours(t,[cn+100],-1,1,-1);dt=cv2.distanceTransform(1-t,cv2.DIST_L2,5);t=(cv2.GaussianBlur(dt,(0,0),6)<off*1024).astype(np.uint8) if off else (dt<.5).astype(np.uint8)
    cn=max(cv2.findContours(t,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0].astype(np.float64)-100+.5
    z=cn[:,0]+1j*cn[:,1];L=np.concatenate([[0],np.cumsum(np.abs(np.diff(z,append=z[0])))]);u=np.linspace(0,L[-1],2048,endpoint=False);z=np.interp(u,L,np.append(z.real,z.real[0]))+1j*np.interp(u,L,np.append(z.imag,z.imag[0]))
    F=np.fft.fft(z);fr=np.abs(np.fft.fftfreq(2048,1/2048));z=np.fft.ifft(F*np.exp(-(fr/lis)**2))[(np.arange(np_)*2048/np_).astype(int)];return[[round(v.real/1024,4),round(v.imag/1024,4)] for v in z]
if __name__=='__main__':
    N=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 4096
    for i in([x for x in sys.argv[1:] if not x.isdigit()] or T):fait(i,N)
