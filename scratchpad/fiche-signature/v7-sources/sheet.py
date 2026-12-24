import sys,glob
from PIL import Image
d,c,o=sys.argv[1],int(sys.argv[2]),sys.argv[3]
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob(d+'/*.png'))];w=L[0].width;r=-(-len(L)//c)
S=Image.new('RGB',(w*c,w*r))
for i,im in enumerate(L):S.paste(im,(i%c*w,i//c*w))
S.save(o,quality=90)
