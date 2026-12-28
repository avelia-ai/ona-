from sk2 import *
from pc2 import petals
import bl,shutil
from bl import tail,P
from fin import R_,wrap,INK,GG
f=TTFont(glob.glob('f/*jetbrains*/package/files/jetbrains-mono-latin-500-normal.woff2')[0]);f.flavor=None;f.save('/root/.fonts/jbm.ttf')
A=dict(mass=S(disc,noyau(200,68,.5)),core=noyau(66,22,.5))
sA=dict(mass=S(disc,noyau(200,72,.5)),core=noyau(74,28,.5))
q=petals(104,104,71);B=dict(mass=U(*q),core=noyau(58,20,.5));sB=dict(mass=U(*petals(104,104,69)),core=noyau(66,26,.5))
def Sy(x,y,s,m,ink=INK,ac=None):
    return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" fill="{ink}" d="{svgd(m["mass"])}"/><path fill="{ac or ink}" d="{svgd(m["core"])}"/></svg>'
def nm(gap=26,H=100):
    x=0;out=Path()
    for c in 'ONAE':
        h=H*(1.03 if c=='O' else 1);g=at(fit(glyph(c,700),h),x,H+(h-H)/2);out=U(out,g);x=g.bounds[2]+gap;l=g.bounds
    a=mini(noyau(66,24,.5),30);cx=(l[0]+l[2])/2+4;return U(out,tr(a,1,cx-(a.bounds[0]+a.bounds[2])/2,-10-a.bounds[3]))
N=nm();nv,nr=box(N)
def Nm(x,y,w,ink=INK): return f'<svg x="{x}" y="{y}" width="{w}" height="{w/nr:.1f}" viewBox="{nv}"><path fill-rule="evenodd" fill="{ink}" d="{svgd(N)}"/></svg>'
MO=lambda x,y,s,t,ls=1:f'<text x="{x}" y="{y}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="500" font-size="{s}" letter-spacing="{ls}" fill="#111">{t}</text>'
def bot(x,y,h,m,uid,ac=None):
    o=bl.nest;n=[0]
    def nest(*a,**k):
        n[0]+=1;return Sy(135,282,130,m,INK,ac)+Nm(145,434,110) if n[0]==1 else ''
    bl.nest=nest;b=bl.bottle('quatre',h,('','','',''));bl.nest=o
    b=b.replace('</svg>\n','</svg>\n') ;i=b.rindex('</svg>');b=b[:i]+MO(200,552,17,'O·RÉPARE')+MO(200,580,17,'CONTOUR DES YEUX')+MO(200,618,11.5,'Crème apaisante',0)+MO(200,636,11.5,'au Cannabidiol',0)+MO(200,676,12,'15 mL',0)+b[i:]
    for g in('g1','g2','g3','g4'): b=b.replace(f'"{g}"',f'"{uid}{g}"').replace(f'#{g})',f'#{uid}{g})')
    return b.replace('<svg ',f'<svg x="{x}" y="{y}" ',1)
def scene(m,s,uid):
    c=R_(0,0,1600,1000,'#fff')+R_(0,0,760,700,'#E9EBED')+Sy(200,70,360,m)+Nm(260,470,240)+MO(380,606,25,'O·RÉPARE',2)+MO(380,642,25,'CONTOUR DES YEUX',2)
    c+=R_(760,0,460,1000,'#D6E8F7')+bot(780,100,800,m,uid)
    c+=R_(1220,0,380,380,'#111')+Sy(1290,70,240,m,'#fff')+Sy(1262,480,96,m)+Nm(1375,498,170)
    c+=R_(1220,690,380,310,'#F3F4F5')+Sy(1262,800,90,s)+Sy(1385,821,48,s)+Sy(1466,833,24,s)+Sy(1520,837,16,s)
    for i,(n,a,b) in enumerate(GG): c+=R_(i*190,700,190,300,b)+Sy(i*190+35,755,120,m,INK,a)+MO(i*190+95,935,16,n,0)
    return c
if __name__=='__main__':
    H=bl.HEAD.replace('family=Hanken+Grotesk:wght@400;500;600','family=JetBrains+Mono:wght@500')
    for m,s,u,fn,png,t in((A,sA,'a','SculptAccent.dc.html','Onae logo A accent au coeur.png',"A : le O et l'accent au cœur"),(B,sB,'b','SculptPetales.dc.html','Onae logo B quatre petales sculptes.png','B : les 4 pétales sculptés')):
        c=wrap(scene(m,s,u),1600,1000,t);cairosvg.svg2png(c.encode(),write_to=png,output_width=1600)
        open(P+fn,'w').write(H%t+f'<div style="width: 1600px; height: 1000px">{c}</div>\n'+tail(1600,1000))
