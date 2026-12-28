import fin
from ro2 import *
from mix2 import lensp
def comps(p):
    out=[]
    for d in svgd(p).split('M')[1:]:
        q=D('M'+d);b=q.bounds
        if (b[2]-b[0])*(b[3]-b[1])>200: out.append(q)
    assert len(out)==4,len(out);return out
def mk(r,sw,g): 
    cs=comps(ring4(104,r,slit(104,r,sw,g*.8,g)));ang=lambda q:math.degrees(math.atan2(120-(q.bounds[1]+q.bounds[3])/2,(q.bounds[0]+q.bounds[2])/2-120))%360
    cs.sort(key=ang);return cs
cs=mk(57,46,5.5);sm=mk(56,42,12)
def setsym(cs):
    fin.TR=cs[0];fin.REST=U(*cs[1:]);fin.SYM=U(*cs)
setsym(cs);SMALL=U(*sm)
def wparts(H=100,ov=1.05,gaps=(33,30,31),src=cs,ah=30,arot=0):
    k=H*ov/208;dy=H/2-120*k;dx=-16*k
    ink=tr(U(*src[1:]),k,dx,dy);acc=tr(src[0],k,dx,dy);x=H*ov
    for c,g in zip('NAE',gaps):
        q=at(fit(glyph(c,600),H),x+g,H);ink=U(ink,q);x=q.bounds[2];last=q.bounds
    a=mini(lensp(0,40,46,0,20,-3),ah*.95);cx=(last[0]+last[2])/2+4;a=tr(a,1,cx-(a.bounds[0]+a.bounds[2])/2,-9-a.bounds[3])
    return ink,U(acc,a)
fin.WI,fin.WC=wparts();fin.vb,fin.AR=box(U(fin.WI,fin.WC),0)
wsI,wsC=wparts(src=sm,ah=32)
fin.W0=fin.W_
def W_(x,y,w,ink=INK,ac=None):
    if w>=150: return fin.W0(x,y,w,ink,ac)
    v,ar=box(U(wsI,wsC),0);return f'<svg x="{x}" y="{y}" width="{w}" height="{w/ar:.1f}" viewBox="{v}"><path fill-rule="evenodd" fill="{ink}" d="{svgd(U(wsI,wsC))}"/></svg>'
S0=fin.S_
def S_(x,y,s,ink=INK,ac=None):
    if s>=60: return S0(x,y,s,ink,ac)
    return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" fill="{ink}" d="{svgd(SMALL)}"/></svg>'
fin.W_=W_;fin.S_=S_
if __name__=='__main__':
    wrap=fin.wrap;m=fin.main().replace('Les 4 pétales sont le O.','4 pétales en cercle forment le O.').replace("Le même pétale devient l'accent du É.","Un pétale s'envole et devient l'accent du É.");g=fin.gam()
    cairosvg.svg2png(wrap(m+f'<g transform="translate(0,1000)">{g}</g>',1600,1640).encode(),write_to='Onae logo rond.png',output_width=1600)
    for fn,c,h,t in(('OnaeRond.dc.html',m,1000,'Les 4 pétales en cercle'),('OnaeRondGammes.dc.html',g,640,'Le cercle, une couleur par gamme')):
        open(P+fn,'w').write(HEAD%t+f'<div style="width: 1600px; height: {h}px">{wrap(c,1600,h,t)}</div>\n'+tail(1600,h))
    j=json.load(open(P+'canvas.json'))
    for k in('OnaeNom.dc.html','OnaeNomGammes.dc.html'): j['boards'][k]['title']=j['boards'][k]['title'].replace('NOUVEAU : ','Version carrée : ')
    for fn,x,h,t in(('OnaeRond.dc.html',0,1000,'NOUVEAU : les 4 pétales en cercle'),('OnaeRondGammes.dc.html',1680,640,'NOUVEAU : une couleur par gamme')):
        j['boards'][fn]=dict(x=x,y=-2240,w=1600,h=h,title=t,page='tour2')
        if fn not in j['order']: j['order'].append(fn)
    json.dump(j,open(P+'canvas.json','w'),ensure_ascii=False)
