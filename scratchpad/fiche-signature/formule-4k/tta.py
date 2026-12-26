import sys,cv2,numpy as np,time
sys.path.insert(0,'/home/claude/tx')
import sr as S, onnxruntime as o
im=cv2.imread('/home/claude/ona-/texture-serum-anti-age-peptides.jpg');base=cv2.imread('/home/claude/tx/hd/pep-plus.png')
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
d=np.abs(cv2.GaussianBlur(g,(0,0),1)-cv2.GaussianBlur(g,(0,0),4))
gel=cv2.erode((cv2.GaussianBlur(im,(0,0),3).min(2)<225).astype(np.uint8),np.ones((3,3)))
m=((d>5)&(g<246)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
n,l,st,_=cv2.connectedComponentsWithStats(m)
box=[]
for x,y,w,h,a in st[1:]:
    if a<6 or max(w,h)>90 or max(w,h)/max(1,min(w,h))>2.6:continue
    box.append([x-4,y-4,x+w+4,y+h+4])
# fusion des boîtes qui se touchent
ch=True
while ch:
    ch=False
    for i in range(len(box)):
        for j in range(i+1,len(box)):
            a,b=box[i],box[j]
            if a[0]<=b[2] and b[0]<=a[2] and a[1]<=b[3] and b[1]<=a[3] and max(max(a[2],b[2])-min(a[0],b[0]),max(a[3],b[3])-min(a[1],b[1]))<110:
                box[i]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3])];box.pop(j);ch=True;break
        if ch:break
print(len(box),'bulles, surface',sum((b[2]-b[0]+28)*(b[3]-b[1]+28) for b in box),flush=True)
so=o.SessionOptions();so.intra_op_num_threads=2;s=o.InferenceSession(S.build('plus'),so,providers=['CPUExecutionProvider'])
run=lambda c:np.clip(s.run(None,{'x':np.ascontiguousarray(c[...,::-1].transpose(2,0,1)[None]/255,dtype=np.float32)})[0][0],0,1).transpose(1,2,0)[...,::-1]*255
out=base.astype(np.float32);t=time.time();P=14
sm=cv2.GaussianBlur(im,(0,0),.62)
for q,(x0,y0,x1,y1) in enumerate(box):
    X0,Y0,X1,Y1=max(0,x0-P),max(0,y0-P),min(1200,x1+P),min(1200,y1+P);acc=0
    for k in range(8):
        c=(sm if k%2 else im)[Y0:Y1,X0:X1].astype(np.float32);f=k>=4;r=k%4
        if f:c=c[:,::-1]
        e=np.rot90(run(np.rot90(c,r)),-r);e=e[:,::-1] if f else e;acc=acc+e
    acc/=8;h,w=acc.shape[:2]
    a=np.zeros((h,w),np.float32);a[P*2:h-P*2,P*2:w-P*2]=1;a=cv2.GaussianBlur(a,(0,0),7)[...,None]
    b=out[Y0*4:Y1*4,X0*4:X1*4];b[:]=b*(1-a)+acc*a
print(round(time.time()-t),'s',flush=True)
cv2.imwrite('/home/claude/tx/hd/pep-tta.png',out.clip(0,255).round().astype(np.uint8))
