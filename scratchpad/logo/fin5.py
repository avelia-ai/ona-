import fin4
from fin4 import *
from lq3 import goutte,circ
W=D("M126 16 C182 30 200 78 168 116 C142 146 120 166 114 224 C58 210 40 162 72 124 C98 94 120 74 126 16 Z")
G=dict(mass=S(circ,goutte(b=70,bot=212,yb=140)),core=noyau(66,25,.5,50,120,151))
sG=dict(mass=S(circ,goutte(b=74,bot=212,yb=138)),core=noyau(76,32,.5,50,120,150))
O=dict(mass=S(circ,W),core=noyau(58,21,.5,50));sO=dict(mass=S(circ,W),core=noyau(64,27,.5,50))
if __name__=='__main__':
    H=bl.HEAD.replace('family=Hanken+Grotesk:wght@400;500;600','family=JetBrains+Mono:wght@500')
    import json
    b=json.load(open(P+'canvas.json'))
    for m,s,u,fn,png,t,x in((G,sG,'g','LiquideGoutte.dc.html','Onae logo goutte liquide.png','NOUVEAU 1 : la goutte liquide',0),(O,sO,'o','LiquideOnde.dc.html','Onae logo onde.png',"NOUVEAU 2 : l'onde",1680)):
        c=wrap(scene(m,s,u),1600,1000,t);cairosvg.svg2png(c.encode(),write_to=png,output_width=1600)
        open(P+fn,'w').write(H%t+f'<div style="width: 1600px; height: 1000px">{c}</div>\n'+tail(1600,1000))
        b['boards'][fn]=dict(x=x,y=3360,w=1600,h=1000,title=t,page='tour2')
        if fn not in b['order']: b['order'].append(fn)
    json.dump(b,open(P+'canvas.json','w'),ensure_ascii=False)
