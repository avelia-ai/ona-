"""Maquette « accueil simple » (02/01/2027) : 6 blocs, une seule offre (le coffret découverte).
Part de l'index.html de la branche nouveau-site. A lancer UNE fois : python3 scratchpad/accueil-simple/construire.py
Les fiches produits ne sont pas touchées (demande de Guillaume)."""
import re,subprocess
s=subprocess.check_output(['git','show','nouveau-site:index.html'] if subprocess.run(['git','rev-parse','-q','--verify','nouveau-site'],capture_output=True).returncode==0 else ['git','show','origin/nouveau-site:index.html'],text=True)
def coupe(a,b,neuf=''):
    """remplace de a (inclus) à b (exclu)"""
    global s
    assert s.count(a)==1,(a,s.count(a)); i=s.index(a); j=s.index(b,i+len(a)); s=s[:i]+neuf+s[j:]
H=open('scratchpad/accueil-simple/blocs.html').read()
B=dict(re.findall(r'<!--@(\w+)-->\n(.*?)<!--/@-->',H,re.S))
# 1. bannière écrite dans la page (plus de carrousel ni d'iframe)
i=s.index('<!-- HERO BANNER -->'); j=s.index('<!-- RÉASSURANCE (sous la bannière) -->')
svg=re.search(r'<svg width="0" height="0" style="position:absolute".*?</defs></svg>\n',s,re.S).group(0)
s=s[:i]+svg+B['bienfait']+s[j:]
k=s.index(svg,s.index(B['bienfait'])); s=s[:k]+s[k+len(svg):]
# 2. les soins, rangés par besoin
coupe('<!-- PRODUCTS / BESTSELLERS -->','<!-- LA PREUVE (31/12) -->',B['soins']+B['conviction'])
# 4. une seule offre
coupe('<section class="kh" id="coffret-decouverte"','<!-- MANIFESTE BURN-OUT',B['offre'])
# retirés de l'accueil : conviction + rituel, Nos soins, routines par gamme (leurs pages restent)
i=s.index('<!-- MANIFESTE BURN-OUT'); j=s.index('<!-- NOTRE HISTOIRE (03/12) -->'); s=s[:i]+s[j:]
i=s.index('<!-- GAMMES -->'); j=s.index('<!-- NEWSLETTER -->'); s=s[:i]+s[j:]
# 5. histoire : un seul paragraphe
s,n=re.subn(r"    <p class=\"hs-p\">Face à la multitude.*?</p>\n",'',s,flags=re.S); assert n==1
s,n=re.subn(r'    <p class="hs-q">.*?</p>\n','',s); assert n==1
s,n=re.subn(r'    <div class="hs-stats">.*?\n    </div>\n','',s,flags=re.S); assert n==1
# 6. e-mail : le code, rien d'autre
s,n=re.subn(r'      <ul class="cc-list">.*?</ul>\n','',s,flags=re.S); assert n==1
s,n=re.subn(r'      <a class="cc-prv".*?</a>\n','',s,flags=re.S); assert n==1
s,n=re.subn(r'<h2 class="cc-h" id="ccTitle">.*?</h2>','<h2 class="cc-h" id="ccTitle">−10&nbsp;% sur votre <em>première commande.</em></h2>',s); assert n==1
s,n=re.subn(r'<p class="cc-p">.*?</p>','<p class="cc-p">Votre code arrive par e-mail. Ensuite, deux lettres par mois, jamais plus.</p>',s); assert n==1
# script des cartes
i=s.index('<script>\n/* ─'); j=s.index('<script src="cart.js'); s=s[:i]+B['script']+s[j:]
assert s.count('<!-- ANNOUNCE -->')==1
s=s.replace('<!-- ANNOUNCE -->',B['style'],1)
open('index.html','w').write(s); print(len(s),s.count('<section'))
