import sys;sys.path.insert(0,'/tmp/pk');import cv2,numpy as np,pose as p
cv2.imwrite('/tmp/f/o.jpg',np.hstack([cv2.resize(p.pose(f'/tmp/pk/p-{n}1.png',out=f'/tmp/pk/o-{n}1.png').astype(np.uint8),(660,1377),interpolation=cv2.INTER_AREA) for n in 'ABC']),[1,93])
