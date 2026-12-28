from on import *
from bl import HEAD,tail,P,bottle
import bl,json
INK='#111111'
B_=61
SYM=four(116,B_);TR=I(SYM,Q['tr']);REST=S(SYM,Q['tr'])
def wparts(H=100,ov=1.07,gaps=(37,30,31)):
    k=H*ov/(SYM.bounds[3]-SYM.bounds[1]);dy=H/2-120*k;dx=-SYM.bounds[0]*k
    ink=tr(REST,k,dx,dy);acc=tr(TR,k,dx,dy);x=H*ov
    for c,g in zip('NAE',gaps):
        q=at(fit(glyph(c,600),H),x+g,H);ink=U(ink,q);x=q.bounds[2];last=q.bounds
    # accent : le petale, retourne, meme dessin
    a=mini(I(SYM,Q['br']),29);cx=(last[0]+last[2])/2+5;a=tr(a,1,cx-(a.bounds[0]+a.bounds[2])/2,-9-a.bounds[3])
    return ink,U(acc,a)
WI,WC=wparts();vb,AR=box(U(WI,WC),0)
def W_(x,y,w,ink=INK,ac=None):
    return f'<svg x="{x}" y="{y}" width="{w}" height="{w/AR:.1f}" viewBox="{vb}"><path fill-rule="evenodd" fill="{ink}" d="{svgd(WI)}"/><path fill-rule="evenodd" fill="{ac or ink}" d="{svgd(WC)}"/></svg>'
def S_(x,y,s,ink=INK,ac=None):
    return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" fill="{ink}" d="{svgd(REST)}"/><path fill-rule="evenodd" fill="{ac or ink}" d="{svgd(TR)}"/></svg>'
def bt(x,y,h,ac,line,uid):
    orig=bl.nest;n=[0]
    def nest(k,cx,cy,s,what='e',c=INK):
        n[0]+=1
        return W_(98,330,204,INK,ac) if n[0]==1 else ''
    bl.nest=nest;b=bl.bottle('quatre',h,line);bl.nest=orig
    for g in('g1','g2','g3','g4'): b=b.replace(f'"{g}"',f'"{uid}{g}"').replace(f'#{g})',f'#{uid}{g})')
    return b.replace('<svg ',f'<svg x="{x}" y="{y}" ',1)
T=lambda x,y,s,t,a='start',w=500,c=INK:f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="Hanken Grotesk, sans-serif" font-weight="{w}" font-size="{s}" fill="{c}">{t}</text>'
R_=lambda x,y,w,h,c:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>'
BL='#3E86C2'
EYE=('o·répare','Contour des yeux','Crème apaisante au Cannabidiol','15 mL')
def main():
    c=R_(0,0,1600,1000,'#fff')+R_(1140,0,460,1000,'#D6E8F7')
    c+=W_(130,190,880)
    c+=T(570,570,24,"Les 4 pétales sont le O. Le même pétale devient l'accent du É.",'middle',400,'#333')
    c+=R_(0,640,380,360,'#111')+S_(80,710,220,'#fff')+R_(380,640,380,360,'#F3F4F5')+S_(460,710,220,INK,BL)+R_(760,640,380,360,'#fff')
    c+=W_(850,700,200)+W_(890,800,120)+W_(915,868,70)+S_(885,922,40)+S_(945,930,24)+S_(990,934,16)
    c+=bt(1160,100,800,None,EYE,'m');return c
GG=[('o·boost',BL,'#D6E8F7'),('o·care','#7A64BD','#E2DCF4'),('o·hydraline','#23857A','#D5EBE6'),('o·répare','#C96F3B','#F8E3D6')]
def gam():
    c=''
    for i,(n,a,b) in enumerate(GG): c+=R_(i*400,0,400,640,b)+S_(i*400+90,80,220,INK,a)+W_(i*400+95,370,210,INK,a)+T(i*400+200,530,30,n,'middle')
    return c
def wrap(c,w,h,lab=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="display: block" role="img" aria-label="{lab}">{c}</svg>'
if __name__=='__main__':
    m,g=main(),gam()
    cairosvg.svg2png(wrap(m+f'<g transform="translate(0,1000)">{g}</g>',1600,1640).encode(),write_to='Onae logo petales dans le nom.png',output_width=1600)
    for fn,c,h,t in(('OnaeNom.dc.html',m,1000,'Les 4 pétales écrivent Onaé'),('OnaeNomGammes.dc.html',g,640,'Une couleur par gamme')):
        open(P+fn,'w').write(HEAD%t+f'<div style="width: 1600px; height: {h}px">{wrap(c,1600,h,t)}</div>\n'+tail(1600,h))
    j=json.load(open(P+'canvas.json'))
    j['launch']['page']='tour2'
    for fn,x,h,t in(('OnaeNom.dc.html',0,1000,'NOUVEAU : les 4 pétales écrivent Onaé'),('OnaeNomGammes.dc.html',1680,640,'NOUVEAU : une couleur par gamme')):
        j['boards'][fn]=dict(x=x,y=-1120,w=1600,h=h,title=t,page='tour2')
        if fn not in j['order']: j['order'].append(fn)
    json.dump(j,open(P+'canvas.json','w'),ensure_ascii=False)
