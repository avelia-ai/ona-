from mix3 import *
def parts(wu=39,wb=20,wl=44,amp=15,t=11,end=30,acc=None):
    R=88;c=(120,146)
    return [acc or lp(133,46,188,9,25,-3),crois(t,180+t,wu,R,c),barre(wb,amp,R,0,c,180+t,t),crois(180+t,360+t-end,wl,R,c)]
P1=parts();P2=parts(43,23,48,16)
def join(ps): return U(*ps)
def lens_o(cx,cy,R,wu,wl,t=11):
    c=(cx,cy);return U(crois(t,180+t,wu,R,c),crois(180+t,360+t,wl,R,c))
def word(petals):
    y=100;R=50;k=R/88;W=21
    o=lens_o(50,y,R,24,24)
    n=U(crois(0,180,26,R,(180,y)),D(f"M130 {y-3} H{130+W-4} V{y+R} H130 Z"),D(f"M{230-W+4} {y-3} H230 V{y+R} H{230-W+4} Z"))
    a=U(lens_o(310,y,R,24,24),D(f"M{360-W+4} {y-12} H360 V{y+R} H{360-W+4} Z"))
    e=tr(petals,k,390,y-146*k);return U(o,n,a,e)
WA=word(join(P1))
WB=Wd['quatre']
if __name__=='__main__':
    c='';g=lambda p,x,y,s:f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
    for i,ps in enumerate((P1,P2)):
        p=join(ps);c+=g(p,20+i*460,10,300);
        for j,s in enumerate((64,32,24,16)): c+=g(p,330+i*460,20+j*75,s)
    for p,x in((WA,20),(WB,560)):
        vb,ar=box(p);c+=f'<svg x="{x}" y="340" width="420" height="{420/ar}" viewBox="{vb}"><path fill-rule="evenodd" d="{svgd(p)}"/></svg>'
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 480"><rect width="1050" height="480" fill="#fff"/>{c}</svg>'.encode(),write_to='w.png',output_width=1050)
