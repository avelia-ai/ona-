"""Prépare les photos de « La formule » : python3 photos.py [ids] -> film-<id>-<n>.webp, -m (téléphone), -z (profondeur ou masque) + film.json
Texture : la photo d'origine, recadrée, blanc du fond ramené à 255 ; rien n'est redessiné ni recoloré. Scène : photo d'origine x2 (moitié originale, moitié affinée ; originale seule dès qu'il y a un visage)."""
import sys,os,io,json,cv2,numpy as np
sys.path[:0]=['/home/claude/tx','/home/claude/v10']
from PIL import Image,ImageCms
from scipy.ndimage import label,distance_transform_edt,binary_fill_holes
from plans import S
from depth import depth
Image.MAX_IMAGE_PIXELS=None
R='/home/claude/ona-/';J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'points-macro.json')))
SOFT={'serum-anti-age-peptides','serum-booster-cafeine','serum-correcteur-pigmentation','serum-gelee-prebiotiques'}   # originaux de 1200 px
def ouvre(p):
    im=Image.open(p);ic=im.info.get('icc_profile')
    if ic and im.mode=='RGB':im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(ic)),ImageCms.createProfile('sRGB'),outputMode='RGB')
    return cv2.cvtColor(np.asarray(im.convert('RGB')),cv2.COLOR_RGB2BGR)
def sr2(im,k):
    from sr import sr
    a=sr(im,'gen');n=(round(im.shape[1]*k),round(im.shape[0]*k));A=cv2.resize(a,n,interpolation=cv2.INTER_AREA);L=cv2.resize(im,n,interpolation=cv2.INTER_LANCZOS4);return cv2.addWeighted(A,.5,L,.5,0)
W=lambda im,f,q:Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB) if im.ndim==3 else im).save(R+f,quality=q,method=5)
def scene(i,n,c):
    im=ouvre(f"{R}{c['src']}.jpg")
    if c['crop']=='fond':   # packshot : les pictogrammes de gauche et les logos sont remplacés par le même bleu, le flacon reste intact
        bg=np.median(im[1330:,:60].reshape(-1,3),0).astype(np.uint8);o=np.full((1400,1055,3),bg,np.uint8);k=im[395:1400,395:775];o[250:1255,337:717]=k;m=np.zeros((1400,1055),np.float32);m[262:1243,349:705]=1;m=cv2.GaussianBlur(m,(0,0),5)[...,None];o=(o*m+bg*(1-m)).astype(np.uint8);im=o
    h,w=im.shape[:2];z,_=depth(im);k=2100/w
    if not os.environ.get('CAD'):
     big=cv2.resize(im,(2100,round(h*k)),interpolation=cv2.INTER_LANCZOS4) if c['v'] else sr2(im,k)
     W(big,f'film-{i}-{n}.webp',84);W(cv2.resize(big,(1240,round(h*1240/w)),interpolation=cv2.INTER_AREA),f'film-{i}-{n}-m.webp',84)
    z=cv2.dilate((z*255).astype(np.uint8),np.ones((5,5),np.uint8));z=cv2.GaussianBlur(z,(0,0),1.6);z=cv2.resize(z,(560,round(h*560/w)),interpolation=cv2.INTER_AREA);W(cv2.cvtColor(z,cv2.COLOR_GRAY2BGR),f'film-{i}-{n}-z.webp',88)
    fd=round(float(np.median(z[int(z.shape[0]*(c['w'][1]-.05)):int(z.shape[0]*(c['w'][1]+.05)),int(560*(c['w'][0]-.05)):int(560*(c['w'][0]+.05))]))/255,3)
    pts=lambda x,y:round(float(np.median(z[max(0,int(z.shape[0]*y)-14):int(z.shape[0]*y)+14,max(0,int(560*x)-14):int(560*x)+14]))/255,3)
    return dict(k='s',r=round(w/h,4),w=c['w'],d=fd,**({'v':c['vie']} if c['vie'] else {}),**({'pl':1} if c['plat'] else {})),pts
def texture(i,n,c):
    a=cv2.imread(f'/home/claude/tx/mk/{i}.png')          # la photo fournie, recadrée en 3600 px, fond blanc
    if i in SOFT:
        s=ouvre(f'{R}texture-{i}.jpg');hd=cv2.imread(f'/home/claude/tx/hd/{i}.png');k=hd.shape[1]/s.shape[1]   # même recadrage, 3/4 photo d'origine
        L=cv2.resize(s,(hd.shape[1],hd.shape[0]),interpolation=cv2.INTER_LANCZOS4);m=cv2.addWeighted(L,.75,hd,.25,0)
        bg=np.median(np.concatenate([hd[:100].reshape(-1,3),hd[-100:].reshape(-1,3)]),0);q=cv2.resize(hd,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);h,w=hd.shape[:2]
        sm=cv2.resize(hd,(w*1400//max(h,w),h*1400//max(h,w)),interpolation=cv2.INTER_AREA);b0=np.median(np.concatenate([sm[:30].reshape(-1,3),sm[-30:].reshape(-1,3)]),0);mm=np.abs(sm.astype(np.float32)-b0).max(2)>5
        ys,xs=np.where(cv2.morphologyEx(mm.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0);kk=max(h,w)/1400;cx,cy=(xs.min()+xs.max())/2*kk,(ys.min()+ys.max())/2*kk;sd=int(max(xs.max()-xs.min(),ys.max()-ys.min())*kk*1.18);x0,y0=int(cx-sd/2),int(cy-sd/2)
        o=np.full((sd,sd,3),b0,np.uint8);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(w,x0+sd),min(h,y0+sd);o[Y0-y0:Y1-y0,X0-x0:X1-x0]=m[Y0:Y1,X0:X1];o=cv2.resize(o,(3600,3600),interpolation=cv2.INTER_AREA if sd>3600 else cv2.INTER_CUBIC)
        a=np.clip(o.astype(np.float32)*(255/np.maximum(b0-1.5,1)),0,255).astype(np.uint8)
    if c.get('nb'):g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY);v=np.arange(256.);q=c['nb'];a=cv2.merge([cv2.LUT(g,(v-(255-v)*q).clip(0,255).astype(np.uint8)),cv2.LUT(g,(v-(255-v)*q*.28).clip(0,255).astype(np.uint8)),g])   # balance des blancs : le gris verdâtre du cliché redevient un blanc chaud
    if c.get('wb'):a=(a.astype(np.float32)*np.where(a.min(2,keepdims=True)<250,np.array(c['wb'],np.float32),1)).clip(0,255).astype(np.uint8)
    if c.get('expo'):   # développement : photo sous-exposée, on ouvre les gris sans toucher au dessin
        lut=np.array([255*(1-(1-v/255)**c.get('g',1.)*c['expo']) for v in range(256)]).clip(0,255).astype(np.uint8);a=cv2.LUT(a,lut)
    s=cv2.resize(a,(720,720),interpolation=cv2.INTER_AREA);r=cv2.resize(cv2.imread(f'/home/claude/tx/mk/{i}-r.png',0),(720,720),interpolation=cv2.INTER_AREA)
    M=(np.abs(s.astype(np.int16)-255).max(2)>7)&(cv2.dilate(r,np.ones((25,25)))>60) if i!='serum-anti-age-peptides' else np.abs(s.astype(np.int16)-255).max(2)>7
    M=cv2.morphologyEx(M.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
    if (J.get(i) or {}).get('k')=='g' and i!='serum-anti-age-peptides':q=cv2.copyMakeBorder(M,60,60,60,60,cv2.BORDER_CONSTANT);M=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(51,51)))[60:-60,60:-60]
    M=binary_fill_holes(M);lb,k=label(M);sz=[(lb==j).sum() for j in range(1,k+1)];keep=[j+1 for j in np.argsort(sz)[::-1] if sz[j]>max(sz)*.03][:3]
    ter=np.argmin([distance_transform_edt(lb!=j) for j in keep],0);mk=np.isin(lb,keep);C=[]
    for q,j in enumerate(keep):
        ys,xs=np.where(lb==j);C.append([round(float(xs.mean()/720),3),round(float(ys.mean()/720),3)])
    D=np.sqrt(np.clip(distance_transform_edt(mk)/90,0,1));aux=np.dstack([cv2.GaussianBlur(mk.astype(np.float32),(0,0),1.2)*255,D*255,ter*80]).clip(0,255).astype(np.uint8)
    Image.fromarray(aux).save(f'{R}film-{i}-{n}-z.webp',lossless=True)
    W(a,f'film-{i}-{n}.webp',90);W(cv2.resize(a,(2000,2000),interpolation=cv2.INTER_AREA),f'film-{i}-{n}-m.webp',88)
    ys,xs=np.where(mk);return dict(k='t',r=1,a=c['a'],c=c['c'],b=[round(float(v)/720,3) for v in(xs.min(),ys.min(),xs.max(),ys.max())],co=C,g=1 if (J.get(i) or {}).get('k','g')=='g' else 0),None
if __name__=='__main__':
    F=R+'film.json';O=json.load(open(F)) if os.path.exists(F) else {}
    for i in(sys.argv[1:] or S):
        c=S[i];ph=[];dp=[]
        for n,q in enumerate(c['p']):
            a,p=(texture if q.get('tex') else scene)(i,n,q) ;ph.append(a);dp.append(p)
            if q.get('v') and a['k']=='s':a['f']=1 # visage : jamais de geste d'actif devant
        o=dict(p=ph,o=c.get('o',0),e=c.get('e',0))
        if 'chute' in c:o['z']=c['chute']
        m=c.get('m')
        if m is None:o['m']=[[0,x,y,round(min(z,1.95) if i in SOFT else z,2)] for x,y,z in J[i]['f']]
        else:o['m']=[[t[0],t[1],t[2],t[3],dp[t[0]](*(t[4:6] or t[1:3]))] for t in m]
        O[i]=o;json.dump(O,open(F,'w'),ensure_ascii=False,separators=(',',':'))
        print(i,[os.path.getsize(f'{R}film-{i}-{n}{s}.webp')//1024 for n in range(len(ph)) for s in('','-m','-z')],flush=True)
