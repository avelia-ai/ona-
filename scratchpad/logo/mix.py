from final import *
from fontTools.misc.transform import Identity
def rot(p,a,cx=120,cy=120,dx=0,dy=0,k=1):
    q=Path();p.draw(TransformPen(q.getPen(glyphSet=None),Identity.translate(cx+dx,cy+dy).rotate(math.radians(a)).scale(k).translate(-cx,-cy)));return q
def four(a,b): return X(ell(120,120,a,b,45),ell(120,120,a,b,135))
Q=dict(tl=D('M0 0H120V120H0Z'),tr=D('M120 0H260V120H120Z'),br=D('M120 120H260V260H120Z'),bl=D('M0 120H120V260H0Z'))
def outer(a,b): return U(ell(120,120,a,b,45),ell(120,120,a,b,135))
def wave(y,h,amp,x0=0,x1=240): return stroke(f"M{x0} {y+amp} C105 {y+amp} 135 {y-amp} {x1} {y-amp}",h,'butt')
def lens(amp,w,x0=30,x1=210,y=120): # onde effilee aux bouts, comme un petale
    return D(f"M{x0} {y} C{x0+55} {y+amp+w} {x1-70} {y-amp+w} {x1} {y} C{x1-55} {y-amp-w} {x0+70} {y+amp-w} {x0} {y} Z")
def fuse(a,b,amp,bw,gap,k,ax,ay,ar,kind='w'):
    p=four(a,b);o=outer(a,b)
    if kind=='w':
        bar=I(wave(120,bw,amp),o);cut=I(S(tr(wave(120,bw,amp),1,0,gap),wave(120,bw,amp)),D('M140 0H260V260H140Z'))
    else:
        bar=I(lens(amp,bw,*kind),o);cut=I(S(tr(lens(amp,bw,*kind),1,0,gap),lens(amp,bw,*kind)),D('M150 0H260V260H150Z'))
    body=S(U(p,bar),cut)
    pet=I(p,Q['tr']);c=pet.bounds;cx,cy=(c[0]+c[2])/2,(c[1]+c[3])/2
    acc=rot(pet,ar,cx,cy,ax-cx,ay-cy,k)
    return U(tr(body,.84,19,36),acc)
M={}
M['1 onde + petale accent']=fuse(116,70,11,24,13,.46,163,22,0)
M['2 accent tourne']=fuse(116,70,11,24,13,.46,160,24,90)
M['3 ventre plus fin']=fuse(116,75,12,22,13,.46,160,24,-90)
M['4 onde effilee']=fuse(116,72,16,18,14,.46,160,24,90,(24,222))
# petale souleve
def lift(a,b,d,bar=None,k=1):
    p=four(a,b);t=I(p,Q['tr']);r=S(p,Q['tr'])
    if bar: r=U(r,bar)
    return U(tr(r,.88,8,26),tr(rot(t,0,120,120,d,-d),.88,8,26))
M['5 petale souleve']=lift(116,72,22)
M['6 souleve + onde']=lift(116,72,20,I(lens(14,15,26,216),outer(116,72)))
# e en negatif dans le coeur
def neg(): 
    o=outer(116,78);core=I(ell(120,120,116,78,45),ell(120,120,116,78,135))
    e=tr(eo(120,146,84,45,13,27,14),.74,31,12)
    return U(X(S(o,Path()),core),e)
M['7 e au coeur']=neg()
# 4 petales tournes de 45 : haut/bas/gauche/droite
p=rot(four(116,72),45);M['8 croix + onde']=U(tr(U(p,I(lens(14,15,20,220),outer(116,72))),.84,19,38),petal(140,36,168,2,9))
# e fait de petales : o sans ouverture mais onde qui relie les pointes
M['9 onde seule']=U(tr(U(four(116,72),lens(20,17,25,215)),.84,19,36),rot(tr(I(four(116,72),Q['tr']),.46),90,75,30,85,-6))
M['10 petal accent plein']=U(tr(S(U(four(116,68),I(wave(120,26,12),outer(116,68))),I(S(tr(wave(120,26,12),1,0,14),wave(120,26,12)),D('M140 0H260V260H140Z'))),.84,19,38),petal(142,40,172,0,11,.62))
if __name__=='__main__':
    c='';n=5
    for i,(k,p) in enumerate(M.items()):
        x,y=(i%n)*290,(i//n)*310
        c+=f'<g transform="translate({x+15},{y+10})"><path d="{svgd(p)}"/></g><g transform="translate({x+245},{y+215}) scale(.13)"><path d="{svgd(p)}"/></g><text x="{x+20}" y="{y+280}" font-size="17">{k}</text>'
    H=((len(M)-1)//n+1)*310
    cairosvg.svg2png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 {H}"><rect width="1450" height="{H}" fill="#fff"/>{c}</svg>'.encode(),write_to='m.png',output_width=1450)
