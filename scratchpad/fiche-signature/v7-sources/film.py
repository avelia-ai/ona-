"""images -> film : fond de la section intégré, puis H.264 + VP9"""
import sys,glob,os,json,subprocess,numpy as np
from PIL import Image
src=sys.argv[1];out='/home/claude/ona-/goutte-film'
F=sorted(glob.glob(src+'/*.png'));N=104;n=640
have={int(os.path.basename(f)[:3]):f for f in F};idx=sorted(have)
Y,X=np.mgrid[0:n,0:n]/n
g=np.exp(-(((X-.5)/.46)**2+((Y-.56)/.40)**2)*1.1)[...,None]
G=(np.array([31,6,13])+(np.array([122,34,66])-np.array([31,6,13]))*g)/255
import cv2
rd=lambda j:np.asarray(Image.open(have[j]).convert('RGB'))
def src_(i):
    # image rendue, sinon interpolation par flux optique entre ses deux voisines
    if i in have:return rd(i).astype(np.float32)
    a=max([j for j in idx if j<i],default=idx[0]);b=min([j for j in idx if j>i],default=idx[0]);b_=b if b>i else N
    A=rd(a);B=rd(b);u=(i-a)/(b_-a);g=lambda x:cv2.cvtColor(x,cv2.COLOR_RGB2GRAY)
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);f1=D.calc(g(A),g(B),None);f2=D.calc(g(B),g(A),None)
    yy,xx=np.mgrid[0:n,0:n].astype(np.float32);w=lambda im,f,k:cv2.remap(im,xx-f[...,0]*k,yy-f[...,1]*k,cv2.INTER_LINEAR).astype(np.float32)
    return w(A,f1,u)*(1-u)+w(B,f2,1-u)*u
# reflets de la goutte sur le sol, sous la flaque : retirés (ils faisaient une tache)
_m=((rd(103).max(2)>92)*255).astype(np.uint8);_m=cv2.dilate(cv2.morphologyEx(_m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),np.ones((13,13),np.uint8))
KEEP=cv2.GaussianBlur(np.maximum(_m,(np.mgrid[0:n,0:n][0]<n*.62).astype(np.uint8)*255),(0,0),4)[...,None]/255.
def fr(i):
    A=src_(i)/255
    fl=np.array([44,0,10])/255*.9;S=np.clip(A-fl,0,1)/(1-fl)*KEEP
    lum=np.clip((A.max(2,keepdims=True)-.24)/.22,0,1)*KEEP;S=S**np.array([.90,.98,.98])
    return np.clip(S*lum+(1-(1-S)*(1-G))*(1-lum)+0*G,0,1)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{n}x{n}','-r','24','-i','-','-an','/home/claude/v7/film.mkv','-c:v','ffv1'],stdin=subprocess.PIPE) if 0 else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{n}x{n}','-r','24','-i','-','-an','-c:v','ffv1','/home/claude/v7/film.mkv'],stdin=subprocess.PIPE)
for i in range(N):
    a=fr(i);
    if i==0:Image.fromarray(np.uint8(a*255)).save(out+'.jpg',quality=88)
    p.stdin.write(np.uint8(a*255+np.random.default_rng(i).random((n,n,1))*.8).tobytes())
p.stdin.close();p.wait()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/home/claude/v7/film.mkv','-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-g','24',out+'.mp4'])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/home/claude/v7/film.mkv','-c:v','libvpx-vp9','-crf','32','-b:v','0','-row-mt','1','-cpu-used','3','-pix_fmt','yuv420p','-colorspace','bt709','-vf','scale=out_color_matrix=bt709',out+'.webm'])
print(len(idx),[os.path.getsize(out+e)//1024 for e in('.jpg','.mp4','.webm')])
