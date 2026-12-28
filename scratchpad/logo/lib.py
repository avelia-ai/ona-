import math, pathops
from pathops import Path, PathOp, op, LineCap, LineJoin
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path
def D(d):
    p=Path(); parse_path(d,p.getPen(glyphSet=None)); return p
def ell(cx,cy,rx,ry=None,rot=0):
    ry=ry or rx; k=.5522847; a=math.radians(rot); c,s=math.cos(a),math.sin(a)
    t=lambda x,y:(cx+x*c-y*s,cy+x*s+y*c)
    p=Path(); q=p.getPen(glyphSet=None)
    q.moveTo(t(rx,0));q.curveTo(t(rx,k*ry),t(k*rx,ry),t(0,ry));q.curveTo(t(-k*rx,ry),t(-rx,k*ry),t(-rx,0))
    q.curveTo(t(-rx,-k*ry),t(-k*rx,-ry),t(0,-ry));q.curveTo(t(k*rx,-ry),t(rx,-k*ry),t(rx,0));q.closePath();return p
def squ(cx,cy,rx,ry,k=.78):
    p=Path();q=p.getPen(glyphSet=None)
    t=lambda x,y:(cx+x,cy+y)
    q.moveTo(t(rx,0));q.curveTo(t(rx,k*ry),t(k*rx,ry),t(0,ry));q.curveTo(t(-k*rx,ry),t(-rx,k*ry),t(-rx,0))
    q.curveTo(t(-rx,-k*ry),t(-k*rx,-ry),t(0,-ry));q.curveTo(t(k*rx,-ry),t(rx,-k*ry),t(rx,0));q.closePath();return p
def U(*a):
    r=a[0]
    for b in a[1:]: r=op(r,b,PathOp.UNION)
    return r
def S(a,*bs):
    for b in bs: a=op(a,b,PathOp.DIFFERENCE)
    return a
def I(a,b): return op(a,b,PathOp.INTERSECTION)
def X(a,b): return op(a,b,PathOp.XOR)
def stroke(d,w,cap='round'):
    p=D(d) if isinstance(d,str) else d
    p.stroke(w,{'round':LineCap.ROUND_CAP,'butt':LineCap.BUTT_CAP}[cap],LineJoin.ROUND_JOIN,4); p.convertConicsToQuads(.05); p.simplify(fix_winding=True); return p
def petal(x0,y0,x1,y1,w,bias=.5):
    # pointed leaf between 2 points, max half-width w
    dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;nx,ny=-uy,ux
    t=lambda a,b:(x0+ux*a*L+nx*b,y0+uy*a*L+ny*b); k=w*1.333
    f=lambda p:f"{p[0]} {p[1]}"
    return D(f"M{f(t(0,0))} C{f(t(bias*.6,k))} {f(t(bias*1.3,k))} {f(t(1,0))} C{f(t(bias*1.3,-k))} {f(t(bias*.6,-k))} {f(t(0,0))} Z")
def tear(x0,y0,x1,y1,r):
    # round at p0, point at p1
    dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy);a=math.atan2(dy,dx);g=math.acos(r/L)
    A=(x0+r*math.cos(a+g),y0+r*math.sin(a+g));B=(x0+r*math.cos(a-g),y0+r*math.sin(a-g))
    return U(ell(x0,y0,r),D(f"M{x1} {y1} L{A[0]} {A[1]} L{x0} {y0} L{B[0]} {B[1]} Z"))
def svgd(p):
    q=SVGPathPen(None,ntos=lambda v:f"{v:.1f}".rstrip('0').rstrip('.'));p.draw(q);return q.getCommands()
