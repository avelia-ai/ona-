from b3 import *
import re
def out(name,k,tint,cols):
    T=lambda x,y,s,t:f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Hanken Grotesk" font-weight="500" font-size="{s}" fill="#111">{t}</text>'
    b=bottle(k,800).replace('<svg ','<svg x="819" y="60" ',1)
    c=f'<rect width="1600" height="{1420 if cols else 920}" fill="#fff"/><rect x="800" width="460" height="920" fill="{tint}"/><rect x="1260" width="340" height="460" fill="#111"/><rect x="1260" y="460" width="340" height="460" fill="#F3F4F5"/>'
    c+=nest(k,400,130,440)+nest(k,400,660,360,'w')+b+nest(k,1430,110,230,'e','#fff')+nest(k,1350,650,96)+nest(k,1500,618+50,160,'w').replace('y="668"','y="684"')
    if cols:
        for q,(n,i,cc,bg) in enumerate(G4):
            c+=f'<rect x="{q*400}" y="920" width="400" height="500" fill="{bg}"/><svg x="{q*400+70}" y="985" width="260" height="260" viewBox="0 0 240 240">'+''.join(f'<path fill-rule="evenodd" fill="{cc if z==i else "#111"}" d="{svgd(p)}"/>' for z,p in enumerate(win.P1))+'</svg>'+T(q*400+200,1335,34,n)
    H=1420 if cols else 920
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 {H}">{c}</svg>'.encode(),write_to=name,output_width=1600)
out('Onae logo e en quatre petales.png','mix','#D6E8F7',True)
out('Onae logo variante petale leve.png','leve','#E2DCF4',False)
