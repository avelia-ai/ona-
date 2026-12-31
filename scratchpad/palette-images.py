#!/usr/bin/env python3
"""Visuels o·répare : le FOND rose devient pêche. Seul le fond relié aux bords change : flacons, étiquettes, peau et textures restent intacts."""
import glob,re,numpy as np
from PIL import Image
from scipy import ndimage as nd
P=np.array([253,231,216.]);B=np.array([255,239,255.])
def fond(a,k,seuil=.3):
    w=np.clip(np.minimum(a[...,2]-a[...,1],a[...,0]-a[...,1])/k,0,1)
    l,n=nd.label(nd.binary_opening(w>.6,np.ones((7,7))) if a.shape[0]>500 else w>.6);ids=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]));m=np.isin(l,ids[ids>0])
    return w*nd.binary_dilation(m,iterations=5)
def main():
    ok=[]
    for f in sorted(glob.glob('*.jpg')+glob.glob('*.webp')):
        if f.startswith(('formule4k','ba-','email','texture')): continue
        im=Image.open(f)
        if im.mode!='RGB': continue
        a=np.asarray(im).astype(float)
        c=[a[2,2],a[2,-3],a[a.shape[0]//3,2],a[a.shape[0]//3,-3]]
        if sum(np.abs(p-B).max()<9 for p in c)<2: continue
        T=np.array([233,215,244.]) if ('care' in f and 'gamme' in f) or 'gelee' in f else P   # o·care reste lilas
        w=np.minimum(fond(a,15),1)[...,None]
        o=a+w*(T-B)*(a/B)
        Image.fromarray(o.clip(0,255).round().astype('uint8')).save(f,quality=92,**({'subsampling':0} if f.endswith('jpg') else {}));ok.append(f)
    for f in('routine-repare-avant.jpg','routine-repare-apres.jpg'):
        a=np.asarray(Image.open(f).convert('RGB')).astype(float);w=fond(a,14)[...,None]
        L=(a.max(2)+a.min(2))/2;C=(a.max(2)-a.min(2))*.8   # même lumière, teinte pêche
        o=np.stack([L+C/2,L-C/2+C*.36,L-C/2],2)
        Image.fromarray((a*(1-w)+o*w).clip(0,255).round().astype('uint8')).save(f,quality=93,subsampling=0);ok.append(f)
    print(len(ok),*ok)
main()
