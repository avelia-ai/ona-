import re
s=open('/home/claude/photo/bienfaits/scene.py').read()
s=re.sub(r's\.rendu\(.*',"",s)
exec(s)
for n,H_,hb,base in(('fiche',2160,1420,1930),('story',2880,1560,2360)): s_=__import__('scene_gammes');s_.rendu(1620,H_,hb,810,base,h(m1),h(m2),h(so),h(sc),f'anim/fl_{n}.png',True,oc)
