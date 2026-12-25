"""Films « La formule » : les séquences neutres (rend.py) recolorées soin par soin -> formule-<id>.mp4|webm|jpg, et la flaque texture-sig-<id>.webp.
   python3 films.py [ids]   (séquences dans SEQ)"""
import sys,os,json,glob,subprocess,numpy as np,cv2
ROOT='/home/claude/ona-/';SEQ=os.environ.get('SEQ','/home/claude/v8/s_');n=640;N=104
S=json.load(open(ROOT+'signature.json'))['p']
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
Y,X=np.mgrid[0:n,0:n].astype(np.float32)/n
gg=np.exp(-(((X-.5)/.46)**2+((Y-.56)/.40)**2)*1.1)[...,None];BG=(np.array([31,6,13],np.float32)+np.array([91,28,53],np.float32)*gg)
def curve(cols,xs):return np.stack([np.interp(np.arange(256)/255.,xs,[c[k] for c in cols]) for k in range(3)],1).astype(np.float32)
W=np.array([255,252,248],np.float32)
def luts(mode,li,de):
    if mode in('creme','lait','patch'):
        xs={'creme':[0,.30,.60,.80,.93,1],'lait':[0,.30,.62,.80,.93,1],'patch':[0,.17,.36,.60,.86,1]}[mode]
        return curve([de*.28,de*.72,de*.55+li*.45,li,li*.35+W*.65,W],xs)
    return curve([de*.45,de*.78,de*.80+li*.22,li*.95,li*.30+W*.70,W],[0,.13,.25,.46,.78,1])
def comp(mode,L,m,li,de,bg=BG,alpha=False):
    """L : luminance 0-255 ; m : masque 0-1"""
    if mode=='brume':m=cv2.GaussianBlur(m,(0,0),.7);m=m*np.clip(cv2.GaussianBlur(m,(0,0),3.2)*1.7,.30,1);u=np.clip((.47-Y)/.10,0,1);m=m*(1-u)+u*(cv2.GaussianBlur(m,(0,0),1.5)*.50+cv2.GaussianBlur(m,(0,0),9)*.55)      # brume vaporeuse en haut, rosée nette en bas
    c=luts(mode,li,de)[L];sf=cv2.GaussianBlur(m,(0,0),22)[...,None] if mode in('clair','brume') else 0;m=m[...,None]
    if mode in('clair','brume'):
        l=L[...,None].astype(np.float32)/255;e=m-cv2.GaussianBlur(m[...,0],(0,0),9)[...,None];k=np.clip((.70 if mode=='clair' else .72)+.6*(l-.13),0,1);c=c*k+bg*(1-k)+li*np.clip(e,0,1)*.42+li*np.clip(l-.42,0,1)*.35+((li*.30-de*.02)*np.clip((sf-.45)*1.5,0,1)*(.35+.9*np.clip((Y[...,None]-.42)*3.4,0,1)) if mode=='clair' else 0)
    fl=np.clip((L[...,None].astype(np.float32)-44)/255,0,1)*(de*.55+li*.45)*.85       # reflets et halo au sol
    if mode=='brume':fl=fl+li*cv2.GaussianBlur(m[...,0],(0,0),14)[...,None]*.16
    return np.clip(c*m+(bg+fl)*(1-m),0,255)
def seq(mode):
    d=SEQ+mode if mode!='lait' else '/home/claude/v7/seqb';F={int(os.path.basename(f)[:3]):f for f in glob.glob(d+'/[0-9]*.png')};K=sorted(F);A=[];M=[]
    def rd(i):
        im=cv2.imread(F[i]);g=im.max(2) if mode=='lait' else cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
        if mode=='lait':
            b,gr,r=[im[...,k].astype(np.float32) for k in range(3)];m=np.clip((r-105)/60,0,1);m=cv2.GaussianBlur(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),.8)
            pn=json.load(open('/home/claude/v7/pins.json')) or PINS;hole=np.zeros((n,n),np.uint8)
            for x,y in pn:cv2.circle(hole,(int(x*n/100),int(y*n/100)),17,255,-1)
            # les perles colorées du film d'origine sont effacées, sauf là où la couronne passe devant
            hu=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)[...,0]
            if 21<i<52:odd=((hu>8)&(hu<170)).astype(np.uint8)*255;big=cv2.dilate(hole,np.ones((7,7),np.uint8));hole=cv2.bitwise_and(cv2.dilate(cv2.bitwise_and(odd,hole),np.ones((13,13),np.uint8)),big)
            m=np.maximum(m,cv2.GaussianBlur(hole.astype(np.float32)/255,(0,0),1.2)*(cv2.GaussianBlur(m,(0,0),12)>.5))
            g=cv2.inpaint((gr*.62+r*.38).astype(np.uint8),hole,7,cv2.INPAINT_TELEA);g=np.clip((g.astype(np.float32)-60)*1.24,0,255).astype(np.uint8)
            g=np.where(m>.02,g,np.clip(im.max(2)*.9,0,255).astype(np.uint8))
        else:m=cv2.imread(f'{d}/m{i:03d}.png',cv2.IMREAD_UNCHANGED)[...,3].astype(np.float32)/255
        if g.shape[0]!=n:g=cv2.resize(g,(n,n),interpolation=cv2.INTER_CUBIC);m=cv2.resize(m,(n,n))
        return g,m
    C={i:rd(i) for i in K};out=[]
    for i in range(N):
        if i in C:out.append(C[i]);continue
        a=max(j for j in K if j<i) if any(j<i for j in K) else K[0];b=min([j for j in K if j>i],default=K[0]);b_=b if b>i else N;u=(i-a)/(b_-a)
        D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);A_,B_=C[a][0],C[b][0];f1=D.calc(A_,B_,None);f2=D.calc(B_,A_,None);yy,xx=np.mgrid[0:n,0:n].astype(np.float32)
        w=lambda im,f,k:cv2.remap(im,xx-f[...,0]*k,yy-f[...,1]*k,cv2.INTER_LINEAR).astype(np.float32)
        out.append((np.clip(w(A_,f1,u)*(1-u)+w(B_,f2,1-u)*u,0,255).astype(np.uint8),C[a][1]*(1-u)+C[b][1]*u))
    return out
PINS=[[40.04,51.5],[56.71,62.12],[29.19,66.48],[64.85,46.67]]
def flaque(i,mode,Q,li,de):
    """la matière au repos, détourée"""
    g,m=Q[{'creme':0,'lait':80,'clair':80,'patch':85,'brume':80}[mode]];bg=np.zeros((n,n,3),np.float32)+de*.34;c=comp(mode,g,np.ones_like(m),li,de,bg);a=m if mode in('creme','lait','patch') else np.clip(m*(.62+.8*(g/255.)),0,1)
    ys,xs=np.where(m>.3);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();r=np.dstack([c[...,::-1],a*255]).astype(np.uint8)[max(0,y0-6):y1+6,max(0,x0-6):x1+6]
    r=cv2.resize(r,None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC);cv2.imwrite(f'{ROOT}texture-sig-{i}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,86])
if __name__=='__main__':
    ids=[a for a in sys.argv[1:] if not a.startswith('-')] or list(S);by={}
    for i in ids:by.setdefault(S[i]['g'][0],[]).append(i)
    by.pop('patch',0)      # les patchs ont leur propre moteur : patchs.py
    for mode,L in by.items():
        Q=seq(mode)
        for i in L:
            li,de=hx(S[i]['g'][1]),hx(S[i]['g'][2])
            if not os.path.exists(f'{ROOT}texture-{i}-m.webp'):flaque(i,mode,Q,li,de)
            o=f'{ROOT}formule-{i}';e=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'];vf=['-vf','split[a][b]' ]
            p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{n}x{n}','-r','24','-i','-','-an',
              '-vf','scale=out_color_matrix=bt709','-map','0:v','-c:v','libx264','-preset','slow','-crf','27' if mode=='brume' else '22','-pix_fmt','yuv420p',*e,'-g','24','-movflags','+faststart',o+'.mp4',
              '-vf','scale=out_color_matrix=bt709','-map','0:v','-c:v','libvpx-vp9','-crf','42' if mode=='brume' else '33','-b:v','0','-row-mt','1','-cpu-used','4','-pix_fmt','yuv420p',*e,o+'.webm'],stdin=subprocess.PIPE)
            for k in range(N):
                a=comp(mode,Q[k][0],Q[k][1],li,de)+np.random.default_rng(k).random((n,n,1))*.8;a=np.uint8(np.clip(a,0,255))
                if k==(0 if mode not in('brume',) else 60):cv2.imwrite(o+'.jpg',a[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,86])
                p.stdin.write(a.tobytes())
            p.stdin.close();p.wait();print(i,mode,[os.path.getsize(o+x)//1024 for x in('.jpg','.mp4','.webm')],flush=True)
