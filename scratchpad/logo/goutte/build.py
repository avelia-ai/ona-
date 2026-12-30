import json, cairosvg
from pathops import Path, op, PathOp
from fontTools.svgLib.path import parse_path
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f=json.load(open('/home/claude/gt/fit.json')); lf=json.load(open('/home/claude/gt/leaf.json'))
CX,CY,R=311.5,f['cy'],f['r']
def P(d):
    p=Path(); parse_path(d,p.getPen()); return p
circ=P(f"M{CX-R} {CY}A{R} {R} 0 1 1 {CX+R} {CY}A{R} {R} 0 1 1 {CX-R} {CY}Z")
drop=P(f['d']); leaf=P(lf['d'])
dropt=P(json.load(open('/home/claude/gt/drop_tip.json'))['d'])
ring=op(circ,dropt,PathOp.DIFFERENCE)
dropc=dropt
def svgd(p,t):
    pen=SVGPathPen(None,ntos=lambda v:f"{v:.2f}".rstrip('0').rstrip('.'))
    p.draw(TransformPen(pen,t)); return pen.getCommands()
def bbox(p): return p.bounds
# Emblème : carré, marge 4 %
S=1000; pad=40
k=(S-2*pad)/(2*R); T=(k,0,0,k,pad-(CX-R)*k,pad-(CY-R)*k)
INK,WHITE,LEAF='#121212','#FFFFFF','#D4E6FF'
emb=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{S}" height="{S}">
<path fill="{INK}" d="{svgd(ring,T)}"/>
<path fill="{WHITE}" d="{svgd(dropc,T)}"/>
<path fill="{LEAF}" d="{svgd(leaf,T)}"/>
</svg>
'''
# Goutte seule : cadrée sur la goutte
x0,y0,x1,y1=dropt.bounds
H=1000; pad2=40; k2=(H-2*pad2)/(y1-y0); W=round((x1-x0)*k2+2*pad2)
T2=(k2,0,0,k2,pad2-x0*k2,pad2-y0*k2)
gs=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<path fill="{INK}" d="{svgd(dropt,T2)}"/>
<path fill="{LEAF}" d="{svgd(leaf,T2)}"/>
</svg>
'''
import os; os.makedirs('/home/claude/gt/out',exist_ok=True)
open('/home/claude/gt/out/Onae embleme goutte.svg','w').write(emb)
open('/home/claude/gt/out/Onae goutte seule.svg','w').write(gs)
cairosvg.svg2png(bytestring=emb.encode(),write_to='/home/claude/gt/out/Onae embleme goutte.png',output_width=3000,output_height=3000)
cairosvg.svg2png(bytestring=gs.encode(),write_to='/home/claude/gt/out/Onae goutte seule.png',output_height=3000)
print(W,H, len(emb), len(gs))
