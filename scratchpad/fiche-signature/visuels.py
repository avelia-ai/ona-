"""Visuels des fiches signature : flacons détourés (soin-<id>.webp, -m.webp), paires avant/après extraites des visuels de galerie, miniatures.
   CUT = dossier des PNG de detoure.py"""
import sys,json,os,numpy as np,cv2
from PIL import Image,ImageFilter
from scipy.ndimage import binary_fill_holes,binary_closing
ROOT='/home/claude/ona-/';CUT='/tmp/f/cut/';P={p['id']:p for p in json.load(open(ROOT+'products.json'))['products']};J=json.load(open(ROOT+'signature.json'));S=J['p']
def flacons():
    for i in S:
        if S[i].get('pep'):continue
        im=Image.open(CUT+i+'.png').convert('RGBA')
        if 'patchs' in i:
            a=np.asarray(im.getchannel('A'));m=binary_fill_holes(binary_closing(np.pad(a>25,60),np.ones((41,41))))[60:-60,60:-60];m=cv2.GaussianBlur(cv2.erode(m.astype(np.uint8)*255,np.ones((3,3))),(0,0),1);im.putalpha(Image.fromarray(m))
        A=np.asarray(im.getchannel('A'));ys,xs=np.where(A>60);im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
        for h,s in((1000,''),(420,'-m')):
            k=h/im.height;o=im.resize((round(im.width*k),h),Image.LANCZOS)
            if k>1.05:o=Image.merge('RGBA',(*o.convert('RGB').filter(ImageFilter.UnsharpMask(1.6,60,2)).split(),o.getchannel('A')))
            o.save(f'{ROOT}soin-{i}{s}.webp',quality=88,method=6)
        S[i]['im']=round(im.width/im.height,3)
DY={'huile-fortifiante-romarin':.02,'gommage-cuir-chevelu-romarin-menthe':.02,'shampoing-boucles':.10}
def paires():
    for i,o in S.items():
        if o.get('ba') and not o['ba'][0].startswith('ba-sig'):
            for b in o['ba']:o.get('pep') or mini(b)
            continue
        g=[x for x in P[i]['gallery'] if 'avant-apres' in x]
        if not g:continue
        o['ba']=[]
        for k,x in enumerate(g,1):
            a=Image.open(ROOT+x).convert('RGB')
            for X0,s in((28,'avant'),(533,'apres')):
                w=461;h=round(w*4/3);y=212+12+int((966-24-72-h)*DY.get(i,.42));c=a.crop((X0+14,y,X0+14+w,y+h)).resize((900,1200),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,70,2));c.save(f'{ROOT}ba-sig-{i}-{k}-{s}.jpg',quality=86,progressive=True)
            o['ba'].append(f'ba-sig-{i}-{k}');mini(o['ba'][-1])
def mini(b):
    a=Image.open(f'{ROOT}{b}-apres.jpg').convert('RGB');w=a.width;h=round(w*1.23);y=int((a.height-h)*.35) if a.height>h else 0;a.crop((0,y,w,min(a.height,y+h))).resize((168,207),Image.LANCZOS).save(f'{ROOT}{b}-mini.jpg',quality=84)
flacons();paires();json.dump(J,open(ROOT+'signature.json','w'),ensure_ascii=False,indent=1)
print(sum(1 for o in S.values() if o.get('ba')),'soins avec avant/après')
