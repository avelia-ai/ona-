#!/usr/bin/env python3
"""Refonte du 31/12/2026. Lancer APRÈS palette.py, une seule fois. Sections neuves : bannière, La preuve, gammes en gouttes ; couche commune onae-desir.css."""
import re,glob
R='scratchpad/refonte/';G=open(R+'goutte.svg.txt').read()
open('onae-desir.css','w').write(open(R+'commun.css').read()+open(R+'gammes.css').read())
s=open('banniere-peche.html').read()
if '@@GOUTTE@@' in s: open('banniere-peche.html','w').write(s.replace('@@GOUTTE@@',G.strip()))
def une(s,a,b,n=1):
    assert a in s,a[:80];return s.replace(a,b,n)
s=open('index.html').read()
s=une(s,'banniere-janvier-peptides.html?v=1','banniere-peche.html?v=1')
i=s.index('<!-- TESTIMONIALS -->');j=s.index('<!-- COFFRET DÉCOUVERTE');s=s[:i]+'<!-- LA PREUVE (31/12) -->\n'+G+open(R+'preuve.html').read()+'\n'+s[j:]
s=une(s,"""      <h2>Nos routines<br><span class="l2"><em>éclat & équilibre</em> phares</span></h2>
      <p>Choisissez l'objectif de votre peau : nous avons composé pour vous le trio de soins qui l'atteint.</p>""","""      <h2>Quatre gammes, <em>quatre gouttes</em></h2>
      <p>Choisissez celle de votre peau : nous avons composé pour vous le trio de soins qui l'accompagne.</p>""")
s=une(s,'<p class="rtc-eyebrow">Composées pour vous</p>','')
D={'boost':('#bcdcfa','#5d9bd6','serum-peptides-detoure.webp','o·boost','Énergie &amp; éclat'),
'hydratation':('#fbe08a','#dda91c','flacon-serum-alternatif-retinol.webp','o·hydraline','Hydratation &amp; douceur'),
'protection':('#dcc6f7','#9b72d0','flacon-serum-gelee-prebiotiques.webp','o·care','Équilibre &amp; protection'),
'repare':('#fbcad6','#e0819b','flacon-serum-hydratant-reparateur.webp','o·répare','Réparation &amp; fermeté')}
def goutte(g,d,img): return f'<span class="gt" aria-hidden="true"><svg viewBox="0 0 200 268"><use href="#gt"/></svg><img src="/{img}" alt="" loading="lazy" decoding="async"></span>'
for k,(g,d,img,nom,tag) in D.items():
    i=s.index(f'id="routine-{k}"');j=s.index('</article>',i);c=s[i:j]
    c=c.replace('style="',f'style="--g:{g};--gd:{d};',1).replace('<div class="rtc-media"',goutte(g,d,img)+'\n      <div class="rtc-media"',1)
    c=re.sub(r'<h3>.*?</h3>',f'<h3>{nom}</h3>',c,1);c=re.sub(r'<p class="rtc-tag">.*?</p>',f'<p class="rtc-tag">{tag}</p>',c,1)
    c=c.replace('<span>Découvrir</span>','<span>Découvrir</span>');s=s[:i]+c+s[j:]
s=une(s,"const fine = matchMedia('(hover:hover) and (min-width:1100px)');","const fine = {matches:false};   /* gouttes : la routine s'ouvre toujours dans la fiche */")
s=une(s,"c.querySelector('.rtc-panel').addEventListener('click'","c.addEventListener('click'")
s=une(s,"    railify(document.querySelector('#routines .rtc-grid'));\n",'')
open('index.html','w').write(s)
s=open('nos-gammes.html').read()
i=s.index('  <div class="ng-acc" id="ngAcc">');j=s.index('</section>',i)
P={'boost':'Raviver l’éclat des peaux marquées par le quotidien et des cheveux ternes.','care':'Apaiser les peaux réactives et les cuirs chevelus sensibles.','hydraline':'Confort, souplesse et douceur, du visage jusqu’aux pointes.','repare':'Nourrir et renforcer les peaux et les cheveux fragilisés.'}
o='  <div class="gms">\n'
for n,(k,q) in enumerate((('boost','boost'),('care','protection'),('hydraline','hydratation'),('repare','repare'))):
    g,d,img,nom,tag=D[q];o+=f'    <a class="gm" href="#gamme-{k}" style="--g:{g};--gd:{d};--i:{n}">{goutte(g,d,img)}<h2>{nom}</h2><p>{P[k]}</p><b>Explorer la gamme</b></a>\n'
s=s[:i]+G+o+'  </div>\n'+s[j:]
open('nos-gammes.html','w').write(s)
s=open('seo.js').read()   # feuille commune : ajoutée par seo.js sur toutes les pages, après onae-round.css
a="/* arrondis de tout le site (scratchpad/round) */";s=une(s,a,a+"\n    if (!html.includes('onae-desir.css')) tags += '\\n<link rel="+'"stylesheet" href="/onae-desir.css?v=1">'+"';   /* couche premium (scratchpad/refonte) */")
open('seo.js','w').write(s)
for f in('en.js','seo.js'):
    s=open(f).read();open(f,'w').write(s.replace("'/banniere-janvier-peptides.html'","'/banniere-janvier-peptides.html', '/banniere-peche.html'",1))

for f,img in(('soins-visage','serum-peptides-detoure.webp'),('soins-yeux','flacon-creme-contour-yeux-peptides.webp'),('soins-cheveux','flacon-shampoing-doux-hydratant.webp')):   # ouverture pêche des pages Soins
    s=open(f+'.html').read();a='<div class="page-hero">'
    s=une(s,a,G+a+'<div class="ph-g"><span class="gt" aria-hidden="true"><svg viewBox="0 0 200 268"><use href="#gt"/></svg><img src="/'+img+'" alt="" decoding="async"></span></div>') if f!='x' else s
    open(f+'.html','w').write(s)
