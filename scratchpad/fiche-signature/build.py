import re
R='/home/claude/ona-/';rd=lambda f:open(R+f,encoding='utf8').read()
m=rd('produit-signature.html');fi=rd('fidelite.html');pr=rd('product.html')
def cut(s,a,b,inc=False):
    i=s.index(a);j=s.index(b,i+len(a));return s[i:j+(len(b) if inc else 0)]
# --- CSS de la fiche, préfixé .sig ---
css=cut(m,'<style>','</style>')[7:]
css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
def prefix(c):
    out='';i=0
    while i<len(c):
        j=c.find('{',i)
        if j<0: break
        sel=c[i:j].strip();d=1;k=j+1
        while d: d+={'{':1,'}':-1}.get(c[k],0);k+=1
        body=c[j+1:k-1];i=k
        if sel.startswith('@media'): out+=sel+'{'+prefix(body)+'}\n'
        elif sel.startswith('@'): out+=sel+'{'+body+'}\n'
        else:
            n=[]
            for x in sel.split(','):
                x=x.strip()
                if x==':root': n.append('.sig')
                elif x=='html': continue
                elif x=='body': n.append('.sig')
                elif x.startswith('.js '): n.append('.sig.js '+x[4:])
                elif x=='[hidden]': n.append('.sig [hidden]')
                else: n.append('.sig '+x)
            if n: out+=','.join(n)+'{'+body+'}\n'
    return out
css=prefix(css)
css=css.replace('overflow-x:clip','')
# --- en-tête réel ---
hcss=fi[fi.index(':root {'):fi.index('/* ═══════════ ONAÉ PRIVILÈGE')]
hdr=fi[fi.index('<!-- HEADER -->'):fi.index('</script>',fi.index('<style id="onae-menu">'))+9]
resp='@media(max-width:1024px){.header{padding:0 16px;height:56px}.hnav{display:none}.mbtn{display:flex}}'
# --- corps ---
b=m[m.index('<div class="mh">'):m.index('<footer class="ft">')]
sk=m[m.index('<div class="sk" id="sk">'):m.index('<script src="/cart.js')]
js=m[m.index("<script>\nconst ID=") if "<script>\nconst ID=" in m else m.index('<script>const ID='):] if False else m[m.index("const ID='serum"):m.rindex('</script>')]
def r(a,c,t=None):
    global b,js
    ok=False
    if a in b: b=b.replace(a,c);ok=True
    elif a in js: js=js.replace(a,c);ok=True
    assert ok,a[:80]
# un seul h1 : le bloc mobile disparaît, l'ordre se règle en CSS
mh=cut(b,'<div class="mh">','<main');b=b.replace(mh,'')
r('<div class="kr"><p class="k">Le sérum signature</p><a class="rl" href="#avis"><b>4,9</b> ★ <u>13 avis</u></a></div>','<div class="kr"><p class="k">Le sérum signature</p><a class="rl" href="#reviews" hidden><b data-avg></b> ★ <u data-cnt></u></a></div>')
r('<main class="w top" style="--x:0">\n<div><div class="gal"','<main class="w top" id="buy-box">\n<div class="gw"><div class="gal"')
r('<section class="av" id="avis">','<section class="av" id="reviews">')
r('<div class="nt"><b>4,9</b><span>sur 5 · 13 avis</span></div>','<div class="nt" hidden><b data-avg></b><span data-cnt5></span></div>')
r('<div class="rv" id="rv"></div></div></section>','<div class="rv" id="rv"></div><div class="ra"><button type="button" class="b2" id="rvAll" hidden></button><button type="button" class="b2" id="rvNew">Écrire un avis</button></div><p class="sm rn">Les avis sont relus par notre équipe avant publication et publiés qu\'ils soient positifs ou négatifs. « Achat vérifié » : avis déposé avec l\'e-mail d\'une commande de ce soin.</p></div></section>')
r('<button class="btn" id="buy">J\'ajoute au panier · <b>34,99 €</b></button>','<button type="button" class="btn" id="buy"><span>J\'ajoute au panier</span> <b data-solo></b></button>\n <div id="pd4x" class="pp"></div>')
r('<span id="pj"><b>0,59 €</b> par jour</span><span>Chez vous vers <b id="dl"></b></span>','<span id="pj"><b id="pjv"></b> par jour</span><span id="dlw">Livré en France vers <b id="dl"></b></span>')
r('<button class="btn or" id="fb">J\'ajoute au panier · <b>34,99 €</b></button>','<button type="button" class="btn or" id="fb"><span>J\'ajoute au panier</span> <b data-solo></b></button>')
r('<ul class="bf" id="bf"></ul>','<ul class="bf" id="bf"><!--SSR:bf--></ul>')
r('<div class="ops" id="ops"></div>','<div class="ops" id="ops" role="radiogroup" aria-label="Choisissez votre formule"><!--SSR:ops--></div>')
r('<div class="ac"><details><summary>Comment l\'utiliser</summary><div><ol id="how"></ol></div></details><details><summary>Ingrédients</summary><div id="inci" style="font-size:12.5px"></div></details>','<div class="ac"><details><summary>Le soin en détail</summary><div><!--SSR:desc--></div></details><details><summary>Comment l\'utiliser</summary><div><ol id="how"><!--SSR:how--></ol></div></details><details><summary>Ingrédients</summary><div id="inci" style="font-size:12.5px"><!--SSR:inci--></div></details>')
r('jusqu\'à 6 €.</div></details></div>','jusqu\'à 6 €.</div></details><!--SSR:journal--></div>')
r('<ul id="fa"></ul>','<ul id="fa"><!--SSR:fa--></ul>')
r('<div class="ac" id="fq"></div>','<div class="ac" id="fq"><!--SSR:fq--></div>')
r('<b>89 %</b><span>constatent une amélioration de leur peau après 3 semaines*</span>','<b data-e0>89 %</b><span>constatent une amélioration de leur peau après 3 semaines*</span>')
# galerie : images hors écran différées
b=re.sub(r'(<img(?![^>]*loading=)[^>]*src="/(?:serum-anti-age-peptides-4|serum-peptides-coule|texture-serum|ba-peptides|bombe|cadeau)[^>]*?)>',r'\1 loading="lazy" decoding="async">',b)
b=b.replace('<img class="bt" ','<img class="bt" fetchpriority="high" ')
# --- script ---
js=js[:js.index('const REV=')]+js[js.index("(()=>{const a=n=>"):]
r("document.documentElement.classList.add('js')","$('.sig').classList.add('js')")
r("const ID='serum-anti-age-peptides',$=s=>document.querySelector(s)","let product=null,currentBundle='solo';const EN=document.documentElement.lang==='en',ID='serum-anti-age-peptides',$=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]))")
js=js.replace("const p=by(ID)","p=by(ID)")
r("p=by(ID);let cur='solo';","p=by(ID);product=p;let cur='solo';")
r("return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'})};$('#dl').textContent='le '+a(4)})();","return d.toLocaleDateString(EN?'en-US':'fr-FR',EN?{weekday:'long',month:'long',day:'numeric'}:{weekday:'long',day:'numeric',month:'long'})};if(window.ONAE_CUR==='usd')$('#dlw').remove();else $('#dl').textContent=(EN?'':'le ')+a(4)})();")
r("const sel=i=>{cur=i;","const sel=i=>{cur=currentBundle=i;")
r("o.classList.toggle('on',o.dataset.b===i))","{o.classList.toggle('on',o.dataset.b===i);o.setAttribute('aria-checked',o.dataset.b===i)})")
r("$('#pj').hidden=i!=='solo'}","$('#pj').hidden=i!=='solo';window.__pp4x&&window.__pp4x()}")
r('data-b="${b.id}"><span class="o1">','type="button" role="radio" aria-checked="${b.id===\'solo\'}" data-b="${b.id}"><span class="o1">')
a=js.index(" const add=(k,b)=>");z=js.index('\n',js.index("$('#fb').onclick",a))
js=js[:a]+""" const solo=p.bundles[0];document.querySelectorAll('[data-solo]').forEach(e=>e.textContent=solo.price);$('#pjv').textContent=eur(Math.ceil(solo.price_raw/(p.days||60)*100-1e-6)/100);
 const add=(id,btn)=>{const b=p.bundles.find(x=>x.id===id);if(!b||!window.OnaeCart||btn.dataset.w)return;const base=OnaeCart.CATALOG[ID]||{};
  const ok=b.id==='solo'?OnaeCart.addWithFeedback(ID):OnaeCart.addWithFeedback(ID+'--'+b.id,{name:b.name,sub:p.name+' '+(p.name_line2||''),gamme:base.gamme||p.gamme_label||'',color:base.color||'#f0ece8',deep:base.deep||'#9b6fb5',price:b.price_raw,vol:b.description||p.volume||'',img:base.img||p.image});
  if(ok===false)return;const h=btn.innerHTML;btn.dataset.w=1;btn.classList.add('ok');btn.innerHTML='<span>✓ Ajouté au panier</span>';setTimeout(()=>{btn.innerHTML=h;btn.classList.remove('ok');delete btn.dataset.w;const c=p.bundles.find(x=>x.id===cur);$('#buy b').textContent=c.price},2000)};
 $('#buy').onclick=e=>add(cur,e.currentTarget);$('#sb').onclick=e=>add(cur,e.currentTarget);$('#fb').onclick=e=>add('solo',e.currentTarget);
 const f0=new URLSearchParams(location.search).get('formule');sel(f0&&p.bundles.some(x=>x.id===f0)?f0:'solo');
 const tv=()=>{try{OnaeStats.viewItem(p,cur)}catch(_){}};if(window.OnaeStats&&OnaeStats.viewItem)tv();else addEventListener('onae:stats-ready',tv,{once:true});"""+js[z:]
js=js.replace("$('#buy b').textContent=$('#sp').textContent=b.price","{const q=$('#buy b');if(q)q.textContent=b.price}$('#sp').textContent=b.price")
r("$('#sk').classList.toggle('on',r.bottom<0||r.top>innerHeight-10)","{const o=r.bottom<0||r.top>innerHeight-10;$('#sk').classList.toggle('on',o);$('#sk').classList.toggle('visible',o)}")
js=js.replace('src="/ba-peptides-${n}-apres.jpg" alt=""','src="/ba-peptides-${n}-mini.jpg" alt=""')
js=js.replace(".av .k,.av .h,.av .nt,.rv article,",".av .k,.av .h,.av .nt,")
REVJS=r"""
/* avis publiés */
fetch('/api/reviews?product='+ID).then(r=>r.json()).then(d=>{if(!d||!d.count){$('#rv').innerHTML='<p class="p">Partagez le premier avis après avoir essayé ce soin.</p>';return}
const av=String(d.avg).replace('.',EN?'.':','),st=n=>'★'.repeat(n)+'☆'.repeat(5-n);document.querySelectorAll('[data-avg]').forEach(e=>e.textContent=av);$('[data-cnt]').textContent=d.count+' avis';$('[data-cnt5]').textContent='sur 5 · '+d.count+' avis';$('.rl').hidden=false;$('.nt').hidden=false;
$('#rv').innerHTML=d.reviews.map((r,i)=>`<article${i>2?' class="mo"':''}><span class="st" aria-label="${r.rating} / 5">${st(r.rating)}</span>${r.title?`<h3>${esc(r.title)}</h3>`:''}<p>${esc(r.text)}</p>${(r.photos||[]).length?`<div class="rp">${r.photos.map(u=>`<button type="button" data-zoom="${esc(u)}" aria-label="Agrandir la photo"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}<footer><b>${esc(r.name)}</b>${r.skin?` · <span>peau ${esc(String(r.skin).toLowerCase())}</span>`:''}<br><span>${new Date(r.date).toLocaleDateString(EN?'en-US':'fr-FR',{day:'numeric',month:'long',year:'numeric'})}</span>${r.verified?' · <span class="vr">✓ Achat vérifié</span>':''}${r.gifted?' · <span class="vr">Produit offert</span>':''}</footer></article>`).join('');
if(d.count>3){const b=$('#rvAll');b.hidden=false;b.textContent='Voir les '+d.count+' avis';b.onclick=()=>{$('#rv').classList.add('all');b.hidden=true}}}).catch(()=>{});
$('#rvNew').onclick=()=>window.openReview&&openReview();if(location.hash==='#avis')(function w(n){product&&window.openReview?(document.getElementById('reviews').scrollIntoView(),openReview()):n&&setTimeout(()=>w(n-1),150)})(40);
"""
a=js.index("$('#sm').textContent=");z=js.index('\n',a);js=js[:a]+"$('#sm').innerHTML='<span>* Part des volontaires qui ont constaté une amélioration de leur peau.</span> <span>'+esc(p.efficacy.source.replace(/ Premiers.*?utilisation\\./,''))+'</span> <span>Photos : mises en situation.</span>';"+js[z:]
js+=REVJS
# fenêtre d'avis : reprise de product.html
rv=pr[pr.index('/* ═══ Avis clients : affichage'):];rv=rv[:rv.index('  /* avis publiés */')]+'})();'
rcss=cut(pr,'.rvm{position:fixed','</style>');rcss='\n'.join(l for l in rcss.split('\n') if not l.startswith('.rc-'))
pp=pr[pr.index('(function(){\n  var P = null, last = 0;'):];pp=pp[:pp.index('})();')+5]
pp=re.sub(r"var el = document\.getElementById\('pd4x'\), W = document\.getElementById\('pd4xW'\); if \(!el \|\| !W \|\|","var el = document.getElementById('pd4x'); if (!el ||",pp)
pp=re.sub(r"onRender: function\(\)\{.*\n","",pp).replace("text: { color: 'white', size: 12 }","text: { color: 'black', size: 12, align: 'center' }")
pp=re.sub(r"\}\)\.render\('#pd4x'\).*","}).render('#pd4x');",pp)
foot=pr[pr.index('<!-- FOOTER-SEO -->'):];foot=foot[:foot.index('</footer>')+9]
more='''
html body::before{content:none!important}
.header{height:66px}html{scroll-padding-top:80px}
.sig .btn b{letter-spacing:.04em}.sig .btn b::before{content:"·";margin-right:9px}.sig .btn.ok{background:linear-gradient(135deg,#2f7d52,#1d5a39)!important;color:#fff}
.sig .pp:empty{display:none}.sig .pp{margin-top:12px;text-align:center}
.sig .ra{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:34px}.sig .b2{border-radius:14px;box-shadow:inset 0 0 0 1px var(--bx);color:var(--bx);font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:15px 26px;transition:.3s}.sig .b2:hover{background:var(--bx);color:#fff}
.sig .rn{margin-top:22px}.sig .rv .mo{display:none}.sig .rv.all .mo{display:flex}.sig .vr{color:#2a7a4b}.sig .rv footer b{color:var(--ink);font-weight:600}.sig .rp{display:flex;gap:8px;margin-top:14px}.sig .rp button{width:74px;height:74px;border-radius:12px;overflow:hidden}.sig .rp img{width:100%;height:100%;object-fit:cover}
.sig .gw{min-width:0}.sig .rl{white-space:nowrap}
.sig button:focus-visible,.sig a:focus-visible,.sig summary:focus-visible{outline:2px solid #b4845a;outline-offset:3px}
@media(max-width:980px){html{scroll-padding-top:66px}.sig .top{display:flex!important;flex-direction:column;align-items:stretch!important;gap:0!important}.sig .by{display:contents!important}.sig .by>*{order:3;margin-left:20px;margin-right:20px}.sig .by>.kr{display:flex!important;order:1;margin-top:14px}.sig .by>h1{display:block!important;order:1;margin:8px 20px 14px;font-size:clamp(30px,9vw,37px)}.sig .by>.btn{width:auto}.sig .by>.pr{display:none}.sig .gw{order:2;width:100%}.sig .by>.bf{margin-top:12px}.sig .by>.ops{margin-top:0}
.sig .rv.all{flex-wrap:nowrap}.sig .rv .mo{display:flex}.sig #rvAll{display:none}body{padding-bottom:76px}}
'''
v='<link rel="stylesheet" href="/onae-desk.css?v=6">\n<link rel="stylesheet" href="/onae-cards.css?v=5">\n<script src="/onae-cookies.js?v=6" defer></script><!-- cookies -->'
sk=sk.replace('class="sk"','class="sk sticky-cta"').replace('<b id="sp">34,99 €</b>','<b id="sp"></b>').replace('<button class="btn" id="sb">J\'ajoute</button>','<button type="button" class="btn" id="sb"><span>J\'ajoute</span></button>')
out=f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{v}
<title>Produit — Onaé Paris</title>
<!-- Fiche « signature » (24/12/2026) : gabarit des soins mis en scène. Servie par seo.js (SIGNATURE) sur /produits/<id> et /en/produits/<id>.
     Les blocs SSR:xxx sont remplis côté serveur (Google, IA, version anglaise) puis repeints par le script. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
{hcss}
{resp}
</style>
<style>
/* ═══ FICHE SIGNATURE : tout est sous .sig ═══ */
{css}{more}</style>
<style>
{rcss}</style>
</head>
<body>
<div class="sig"><div class="an">Livraison offerte en France et en Europe</div></div>
{hdr}
<div class="sig" id="sig">
{b.strip()}
{sk.strip()}
</div>
{foot}
<script src="/cart.js?v=16"></script>
<script>
{js.strip()}
</script>
<script>
{rv}
</script>
<script>
/* 4X PayPal : message officiel, recalculé selon la formule ; rien ne s'affiche si PayPal ne répond pas */
{pp}
</script>
<script src="/perf.js?v=1" defer></script>
<script src="/onae-menu.js?v=62" defer></script>
</body>
</html>
'''
out=out.replace("$('.sig')","$('#sig')")
open(R+'product-signature.html','w',encoding='utf8').write(out)
print(len(out), out.count('<h1'), [x for x in re.findall(r'SSR:\w+',out)])
