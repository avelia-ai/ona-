import sys,cv2,numpy as np,time
sys.path.insert(0,'/home/claude/tx');from sr import sr
a=cv2.imread('/mnt/user-data/uploads/12bd8908-image.jpg');k=1942/1668
c=a[int(980*k):int(1960*k),int(600*k):int(1070*k)];t=time.time()
b=sr(c,'plus',tile=240,pad=24);print(b.shape,time.time()-t);cv2.imwrite('hd.png',b)
l=cv2.imread('/mnt/user-data/uploads/414df82f-image.png').astype(np.float32)
def up(m,s=6):m=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);m=cv2.GaussianBlur(m,(0,0),s*.75);return np.clip((m-.5)*3.2+.5,0,1)
blk=np.clip((255-l[...,2])/238,0,1);leaf=((l[...,0]-l[...,2])>18).astype(np.float32);blk[leaf>0]=0;leafs=cv2.dilate(leaf,np.ones((3,3)));blk[(leafs>0)&(blk<.3)]=0
E=blk.copy();E[412:]=0;W=blk.copy();W[:412]=0
def sav(n,m):
    u=(up(m)*255).astype(np.uint8);cv2.imwrite(n+'.png',np.dstack([np.zeros_like(u)]*3+[u]))
sav('emb',E);sav('mot',W);sav('leaf',leaf)
for n,m in(('emb',E),('mot',W),('leaf',leaf)):
    y,x=np.where(m>.5);print(n,x.min(),x.max(),y.min(),y.max())
