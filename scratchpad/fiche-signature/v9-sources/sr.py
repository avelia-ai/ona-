"""Agrandissement x4 Real-ESRGAN sans torch : poids .pth -> ONNX (graphe reconstruit), exécution onnxruntime par tuiles."""
import zipfile,pickle,sys,os,numpy as np,time,cv2
M='/home/claude/tx/m/'
def load(p):
    z=zipfile.ZipFile(p);root=z.namelist()[0].split('/')[0]
    T={'FloatStorage':np.float32,'HalfStorage':np.float16}
    class S:
        def __init__(s,n):s.n=n
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2':return lambda st,off,size,stride,*a:np.lib.stride_tricks.as_strided(st[off:],size,[x*st.itemsize for x in stride]).copy()
            if n in T:return T[n]
            if (m,n)==('collections','OrderedDict'):
                from collections import OrderedDict;return OrderedDict
            if n=='_rebuild_parameter':return lambda d,*a:d
            raise Exception((m,n))
        def persistent_load(s,q):return np.frombuffer(z.read(f'{root}/data/{q[2]}'),dtype=q[1])
    d=U(z.open([n for n in z.namelist() if n.endswith('data.pkl')][0])).load()
    return d.get('params_ema',d.get('params',d))
def build(kind):
    out=M+kind+'.onnx'
    if os.path.exists(out):return out
    import onnx;from onnx import helper as H,numpy_helper as N,TensorProto as TP
    W=load(M+{'plus':'RealESRGAN_x4plus.pth','gen':'realesr-general-x4v3.pth'}[kind]);no=[];ini=[];k=[0]
    def nm():k[0]+=1;return f't{k[0]}'
    def conv(x,p):
        for s in('weight','bias'):ini.append(N.from_array(W[f'{p}.{s}'].astype(np.float32),f'{p}.{s}'))
        o=nm();no.append(H.make_node('Conv',[x,p+'.weight',p+'.bias'],[o],kernel_shape=[3,3],pads=[1,1,1,1]));return o
    def op(t,i,**a):o=nm();no.append(H.make_node(t,i,[o],**a));return o
    def c(v,n,t=np.float32):ini.append(N.from_array(np.array(v,t),n));return n
    if kind=='plus':
        pt=c(.2,'pt');sc=c([1,1,2,2],'sc');lr=lambda x:op('LeakyRelu',[x],alpha=.2)
        f=conv('x','conv_first');b=f
        for i in range(23):
            r=b
            for j in(1,2,3):
                x=r;L=[x]
                for q in range(1,5):L.append(lr(conv(op('Concat',L,axis=1) if len(L)>1 else x,f'body.{i}.rdb{j}.conv{q}')))
                r=op('Add',[op('Mul',[conv(op('Concat',L,axis=1),f'body.{i}.rdb{j}.conv5'),pt]),x])
            b=op('Add',[op('Mul',[r,pt]),b])
        f=op('Add',[f,conv(b,'conv_body')])
        up=lambda x:op('Resize',[x,'',sc],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor')
        f=lr(conv(up(f),'conv_up1'));f=lr(conv(up(f),'conv_up2'));y=conv(lr(conv(f,'conv_hr')),'conv_last')
    else:
        def pr(x,p):ini.append(N.from_array(W[p+'.weight'].astype(np.float32).reshape(-1,1,1),p+'.w'));return op('PRelu',[x,p+'.w'])
        n=max(int(a.split('.')[1]) for a in W);f=pr(conv('x','body.0'),'body.1')
        for i in range(2,n,2):f=pr(conv(f,f'body.{i}'),f'body.{i+1}')
        f=conv(f,f'body.{n}');f=op('DepthToSpace',[f],blocksize=4,mode='CRD');sc=c([1,1,4,4],'sc');y=op('Add',[f,op('Resize',['x','',sc],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor')])
    no[-1].output[0]='y'
    g=H.make_graph(no,'g',[H.make_tensor_value_info('x',TP.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',TP.FLOAT,[1,3,None,None])],ini)
    m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]);m.ir_version=9;onnx.save(m,out);return out
def sr(im,kind='plus',tile=300,pad=16):
    import onnxruntime as o;so=o.SessionOptions();so.intra_op_num_threads=2;s=o.InferenceSession(build(kind),so,providers=['CPUExecutionProvider'])
    h,w=im.shape[:2];O=np.zeros((h*4,w*4,3),np.uint8);t=time.time()
    for y in range(0,h,tile):
        for x in range(0,w,tile):
            y0,x0,y1,x1=max(0,y-pad),max(0,x-pad),min(h,y+tile+pad),min(w,x+tile+pad);c=im[y0:y1,x0:x1]
            if c.min()>250:q=cv2.resize(c,None,fx=4,fy=4)
            else:q=(np.clip(s.run(None,{'x':(c[...,::-1].transpose(2,0,1)[None]/255).astype(np.float32)})[0][0],0,1)*255+.5).astype(np.uint8).transpose(1,2,0)[...,::-1]
            ye,xe=min(h,y+tile),min(w,x+tile);O[y*4:ye*4,x*4:xe*4]=q[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]
        print(kind,y,round(time.time()-t),flush=True)
    return O
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]);cv2.imwrite(sys.argv[2],sr(im,sys.argv[3] if len(sys.argv)>3 else 'plus'),[cv2.IMWRITE_JPEG_QUALITY,97])
