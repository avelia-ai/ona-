from final import *
import json
P='../project/'
def em(k,size,c='#111',lab=None):
    a=f'role="img" aria-label="{lab}"' if lab else 'aria-hidden="true"'
    return f'<svg viewBox="0 0 240 240" width="{size}" height="{size}" style="flex-shrink: 0" {a}><path fill-rule="evenodd" fill="{c}" d="{svgd(E[k])}"/></svg>'
def wd(k,w,c='#111',lab=False):
    vb,ar=box(Wd[k]);a='role="img" aria-label="Onaé"' if lab else 'aria-hidden="true"'
    return f'<svg viewBox="{vb}" width="{w}" height="{w/ar:.0f}" style="flex-shrink: 0" {a}><path fill-rule="evenodd" fill="{c}" d="{svgd(Wd[k])}"/></svg>'
def nest(k,x,y,s,what='e',c='#111'):
    if what=='e': return f'<svg x="{x-s/2}" y="{y}" width="{s}" height="{s}" viewBox="0 0 240 240"><path fill-rule="evenodd" fill="{c}" d="{svgd(E[k])}"/></svg>'
    vb,ar=box(Wd[k]);return f'<svg x="{x-s/2}" y="{y}" width="{s}" height="{s/ar:.1f}" viewBox="{vb}"><path fill-rule="evenodd" fill="{c}" d="{svgd(Wd[k])}"/></svg>'
def bottle(k,h=640,line=('o·répare','Contour des yeux','Crème apaisante au Cannabidiol','15 mL')):
    t=lambda y,s,w,x:f'<text x="200" y="{y}" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-size="{s}" font-weight="{w}" fill="#111">{x}</text>'
    return f'''<svg viewBox="0 0 400 760" height="{h}" width="{h*400/760:.0f}" role="img" aria-label="Flacon Onaé avec le logo">
<defs>
<linearGradient id="g1" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#c9ccd0"/><stop offset=".07" stop-color="#f4f5f6"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".72" stop-color="#fbfbfb"/><stop offset=".93" stop-color="#e4e6e9"/><stop offset="1" stop-color="#bfc3c8"/></linearGradient>
<linearGradient id="g2" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".16" stop-color="#4a4a4c"/><stop offset=".3" stop-color="#151516"/><stop offset=".75" stop-color="#0c0c0d"/><stop offset=".9" stop-color="#3a3a3c"/><stop offset="1" stop-color="#050505"/></linearGradient>
<linearGradient id="g3" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".08" stop-color="#fff" stop-opacity=".2"/><stop offset=".9" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
<radialGradient id="g4"><stop offset="0" stop-color="#1b2430" stop-opacity=".34"/><stop offset="1" stop-color="#1b2430" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="200" cy="734" rx="190" ry="22" fill="url(#g4)"/>
<rect x="142" y="40" width="116" height="132" rx="12" fill="url(#g2)"/>
<rect x="84" y="164" width="232" height="52" rx="6" fill="url(#g2)"/>
<path d="M66 28 Q66 14 80 14 H320 Q334 14 334 28 V222 H66 Z" fill="url(#g3)" stroke="#8f979f" stroke-opacity=".45"/>
<rect x="60" y="226" width="280" height="504" rx="20" fill="#fff" fill-opacity=".55" stroke="#8f979f" stroke-opacity=".5"/>
<rect x="76" y="232" width="248" height="478" rx="12" fill="url(#g1)"/>
<path d="M68 244 V706" stroke="#fff" stroke-width="5" stroke-opacity=".9"/>
{nest(k,200,282,118)}{nest(k,200,424,132,'w')}
{t(560,17,500,line[0])}{t(590,21,600,line[1])}{t(616,13.5,400,line[2])}{t(668,14,400,line[3])}
</svg>'''
HEAD='''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>%s</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&amp;display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:#444}a:hover{color:#111}
</style>
</helmet>
'''
def tail(w,h): return '''</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":%d,"height":%d}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
'''%(w,h)
C=[('oe','NouveauOe.dc.html',"Le O devient é","Un O plein, traversé par une onde : il se lit é. La même lettre signe le nom.",'#D6E8F7'),
('quatre','NouveauPetales.dc.html',"Quatre pétales","Quatre gammes se rejoignent, et le vide au centre dessine le O.",'#E3E5E8'),
('lune','NouveauNuit.dc.html',"La nuit","Des O emboîtés en croissants de lune : le repos rendu aux peaux fatiguées.",'#E2DCF4'),
('lissage','NouveauLissage.dc.html',"L'apaisement","Un O agité en haut, lisse en bas : la peau qui s'apaise.",'#D5EBE6')]
