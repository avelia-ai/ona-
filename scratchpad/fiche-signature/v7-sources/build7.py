import re
R='/home/claude/ona-/';V='/home/claude/v7/'
o=open(R+'scratchpad/fiche-signature/maquettes/produit-signature-v5.html').read()
frag=open(V+'web/skin.frag').read();frag=re.sub(r'/\*.*?\*/','',frag,flags=re.S);frag='\n'.join(l.strip() for l in frag.split('\n') if l.strip())
def sub(a,b,n=1):
    global o
    assert o.count(a)>=1,a[:80];o=o.replace(a,b) if n==0 else o.replace(a,b,n)
def cut(a,b,new,inc=False):
    global o
    i=o.index(a);j=o.index(b,i)+(len(b) if inc else 0);o=o[:i]+new+o[j:]
# ── décor 3D
cut('<div class="t sc">','<div class="seal">','<div class="t sc"><img class="pl on" data-set="solo" fetchpriority="high" src="/scene-peptides-solo.jpg" alt="Sérum Visage Anti-âge aux Peptides Onaé sur son podium rose et or"><img class="pl" data-set="duo" src="/scene-peptides-duo.jpg" alt="" loading="lazy" decoding="async"><img class="pl" data-set="routine" src="/scene-peptides-rituel.jpg" alt="" loading="lazy" decoding="async"><i class="ry"></i>\n  ')
# ── burn-out : fond vivant
sub('<div class="lit"></div><div class="po" id="po"></div>','<canvas class="skn" id="sk0"></canvas><div class="po" id="po"></div>')
sub('<div class="halo"></div><canvas id="cv2"','<canvas id="cv2"')
# ── la formule : film de la goutte
cut('<div class="hal"></div><div class="w"><div class="go" id="go">','<div class="lt">','<div class="hal"></div><div class="w"><div class="go" id="go"><video id="vd" muted playsinline preload="none" poster="/goutte-film.jpg" aria-label="Une goutte de sérum tombe et anime la texture"><source src="/goutte-film.mp4" type="video/mp4"><source src="/goutte-film.webm" type="video/webm"></video><i class="tn" id="tn"></i><div id="pin"></div></div>\n')
# ── textes
sub('<h2 class="h">Demain matin, <em>regardez-vous.</em></h2><p class="p">Deux pressions ce soir. Le reste, votre miroir vous le dira.</p>','<h2 class="h">Ce soir, <em>tout commence.</em></h2><p class="p">Deux pressions sur peau propre. La suite, votre miroir vous la racontera.</p>')
sub('id="fb"><span>J\'ajoute au panier</span> <b data-solo></b>','id="fb"><span>J\'ajoute au panier</span> <b data-solo></b>')
sub('<a class="rl" href="#reviews" hidden><b data-avg></b> ★ <u data-cnt></u></a>','<a class="rl" id="rl" href="#res"><u>Voir les résultats</u></a>')
sub('<section class="rs">','<section class="rs" id="res">')
sub("Les avis sont relus par notre équipe avant publication et publiés qu'ils soient positifs ou négatifs. « Achat vérifié » : avis déposé avec l'e-mail d'une commande de ce soin.","Les avis sont relus par notre équipe avant publication et publiés qu'ils soient positifs ou négatifs. « Achat vérifié » : avis déposé avec l'e-mail d'une commande de ce soin. « Produit offert » : soin envoyé gratuitement par Onaé.")
# ── script
sub("duo:['Le duo','Sérum + crème raffermissante','Notre conseil']","duo:['Le duo',`Sérum + crème, pour ${eur(p.bundles[1].price_raw-p.bundles[0].price_raw).replace(',00','')} de plus`,'Notre conseil']")
sub("document.querySelectorAll('.op').forEach(o=>{o.classList.toggle('on',o.dataset.b===i)","document.querySelectorAll('.pl').forEach(s=>s.classList.toggle('on',s.dataset.set===i));document.querySelectorAll('[data-solo]').forEach(e=>e.textContent=b.price);document.querySelectorAll('.op').forEach(o=>{o.classList.toggle('on',o.dataset.b===i)")
sub("document.querySelectorAll('[data-solo]').forEach(e=>e.textContent=solo.price);$('#pjv')","document.querySelectorAll('[data-e0]').forEach(e=>e.textContent=p.efficacy.stats[0].pct+' %');$('#pjv')")
sub("$('#fb').onclick=e=>add('solo',e.currentTarget)","$('#fb').onclick=e=>add(cur,e.currentTarget)")
sub("const c=p.bundles.find(x=>x.id===cur);$('#buy b').textContent=c.price}","const c=p.bundles.find(x=>x.id===cur);document.querySelectorAll('[data-solo]').forEach(e=>e.textContent=c.price)}")
sub("$('#bf').innerHTML=p.benefits.map(b=>`<li><b>${b.title}</b>","$('#bf').innerHTML=p.benefits.map((b,i)=>`<li><b>${i?b.title:'Des rides qui se font discrètes'}</b>")
sub("LQ(p.science);VL();AP();","LQ(p.science);VL();AP();")
# avis : note affichée seulement si elle repose sur des avis vérifiés ou signalés
cut("const av=String(d.avg)","$('#rv').innerHTML=d.reviews","const st=n=>'★'.repeat(n)+'☆'.repeat(5-n),ok=d.reviews.filter(r=>r.verified||r.gifted);\nif(ok.length>=5){const av=(ok.reduce((a,r)=>a+r.rating,0)/ok.length).toFixed(1).replace('.',EN?'.':',');document.querySelectorAll('[data-avg]').forEach(e=>e.textContent=av);$('[data-cnt5]').textContent='sur 5 · '+ok.length+' avis';$('.nt').hidden=false;$('#rl').innerHTML='<b>'+av+'</b> ★ <u>'+ok.length+' avis</u>';$('#rl').href='#reviews'}\n")
sub("const o=r.bottom<0||r.top>innerHeight-10;","const o=r.bottom<0;")
sub('.sig .b2 .bo .gl{','.sig .bz .bo .gl{')
vl=open(V+'vl.js').read().replace('/*FRAG*/',frag);lq=open(V+'lq.js').read()
cut("/* burn-out : la section s'éteint","/* la goutte liquide (WebGL",vl+'\n')
cut("/* la goutte liquide (WebGL","const G=$('#gal');",lq+'\n')
# styles
i=o.index("html body::before{content:none!important}");o=o[:i]+open(V+'v7.css').read()+'\n'+o[i:]
o=o.replace('Fiche « signature » (24/12/2026)','Fiche « signature » v7 (24/12/2026)')
open(R+'product-signature.html','w').write(o);print(len(o))
