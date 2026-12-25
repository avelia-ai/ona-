import sys,cv2,numpy as np,onnxruntime as o
S=None
def depth(p):
    global S
    if S is None:
        so=o.SessionOptions();so.intra_op_num_threads=2;S=o.InferenceSession('/home/claude/v10/model-f6b98070.onnx',so,providers=['CPUExecutionProvider'])
    im=cv2.imread(p) if isinstance(p,str) else p;h,w=im.shape[:2]
    x=cv2.resize(im,(384,384),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255
    x=((x-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
    y=S.run(None,{S.get_inputs()[0].name:x})[0].squeeze();y=(y-y.min())/(y.max()-y.min())
    return cv2.resize(y,(w//2,h//2),interpolation=cv2.INTER_CUBIC).clip(0,1),im
if __name__=='__main__':
    T=[]
    for p in sys.argv[2:]:
        d,im=depth(p);a=cv2.resize(im,(420,560));b=cv2.applyColorMap((cv2.resize(d,(420,560))*255).clip(0,255).astype(np.uint8),cv2.COLORMAP_INFERNO);T.append(np.vstack([a,b]))
    cv2.imwrite(sys.argv[1],np.hstack(T))
