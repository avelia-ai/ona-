import sys,cv2,numpy as np,time
sys.path.insert(0,'/home/claude/tx')
from sr import sr
R='/home/claude/ona-/'
im=cv2.imread(R+'texture-serum-anti-age-peptides.jpg'); print(im.shape,flush=True)
t=time.time(); a=sr(im,'plus',tile=240,pad=24); cv2.imwrite('/home/claude/tx/hd/pep-plus.png',a); print(a.shape,round(time.time()-t),'s',flush=True)
