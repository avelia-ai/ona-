import re,json,os,shutil,base64
R='/home/claude/ona-/';O='/home/claude/apercu-v7/';os.makedirs(O,exist_ok=True)
tpl=open(R+'product-signature.html').read()
st=[m.group() for m in re.finditer(r'<style[^>]*>.*?</style>',tpl,re.S)];css=[x for x in st if 'FICHE SIGNATURE' in x][0]
a=tpl.index('<div class="sig" id="sig">');body=tpl[a:tpl.index('<!-- FOOTER-SEO -->')]
a=tpl.index("let product=null");js=tpl[a:tpl.index('</script>',a)]
P=json.load(open(R+'products.json'));P=P['products'] if isinstance(P,dict) else P
ids=['serum-anti-age-peptides','creme-anti-age-peptides','creme-contour-yeux-peptides']
keep=['id','name','name_line2','volume','bundles','how_to_use','ingredients_full','efficacy','fatigue_active','science','days','description','gamme_label','benefits','projection','faq']
D=[{k:p[k] for k in keep if k in p} for p in P if p['id'] in ids];p=[x for x in D if x['id']==ids[0]][0]
body=body.replace('<!--SSR:desc-->','<p>'+p['description']+'</p>').replace('id="rvNew">','id="rvNew" hidden>')
body=re.sub(r'<!--SSR:\w+-->','',body)
rev=open('/home/claude/fiche-v6-sources/reviews.json').read()
imgs=set(re.findall(r'/([\w.-]+\.(?:jpg|webp|png|svg|mp4|webm))',css+body+js))|{f'ba-peptides-{n}-{k}.jpg' for n in(1,2,3,4) for k in('avant','apres','mini')}|{'logo-onae.svg'}|{x['img'] for x in p['projection']['steps']}|{f'rituel-{k}-peptides-m.webp' for k in('serum','creme','contour')}
for f in sorted(imgs):
    if os.path.exists(R+f):shutil.copy(R+f,O+f)
    else:print('absent',f)
d=lambda f:'data:image/webp;base64,'+base64.b64encode(open(R+f,'rb').read()).decode()
js=js.replace("GEL(cv,'/serum-verse-flaque.webp'","GEL(cv,FLAQUE")
rel=lambda s:re.sub(r'(src=["`\']|=`|poster=["\']|url\()/(?=[\w$])',r'\1',s)
body=rel(body);css=rel(css);js=js.replace('src="/','src="').replace("=`/ba-","=`ba-")
root=re.search(r':root \{.*?\n\}',tpl,re.S).group()
stub='''/* aperçu : données et panier simulés */
const DATA=%s,AVIS=%s;
const FLAQUE="%s";
const f0_=window.fetch;window.fetch=(u,o)=>{u=String(u);const J=x=>Promise.resolve(new Response(JSON.stringify(x)));return u.includes('products.json')?J({products:DATA}):u.includes('/api/reviews')?J(AVIS):f0_(u,o)};
window.OnaeCart={CATALOG:{},n:0,addWithFeedback(){this.n++;document.getElementById('pn').textContent=this.n;return true}};
'''%(json.dumps(D,ensure_ascii=False),rev,d('serum-verse-flaque.webp'))
FN='/tmp/fnt/node_modules/@fontsource/';FF=''
for fam,d_,vs in(('DM Serif Display','dm-serif-display',[('400','normal'),('400','italic')]),('DM Sans','dm-sans',[('400','normal'),('500','normal'),('600','normal'),('700','normal')])):
    for w_,st_ in vs:
        f=f'{d_}-latin-{w_}-{st_}.woff2';shutil.copy(FN+d_+'/files/'+f,O+f);FF+=f"@font-face{{font-family:'{fam}';font-weight:{w_};font-style:{st_};font-display:swap;src:url({f}) format('woff2')}}"
html=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fiche Sérum Peptides Onaé</title>
<meta name="claude:search" content="Aperçu interactif d'une fiche produit cosmétique : le Sérum Visage Anti-âge aux Peptides Onaé. Podium rose et or, choix d'une formule (sérum, duo, rituel), avis, scène animée où une porcelaine craquelée redevient soie, avant et après à glisser, film d'une goutte qui tombe dans le sérum, questions. Le panier est simulé.">
<style>{FF}</style>
<style>
{root}
html{{color-scheme:light only}}*,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'DM Sans',system-ui,sans-serif;background:#fff;color:#2a0f18;overflow-x:clip}}
.ph0{{position:sticky;top:0;z-index:80;background:rgba(255,255,255,.96);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:66px;padding:0 22px}}
.ph0 img{{height:112px;margin:-23px 0;grid-column:2}}.ph0 span{{justify-self:end;font-size:14px}}
</style>
{css}
</head><body>
<div class="sig"><div class="an">Aperçu privé : rien n'est en ligne, le panier est simulé</div></div>
<header class="ph0"><img src="logo-onae.svg" alt="Onaé"><span>Panier (<b id="pn">0</b>)</span></header>
{body}
<script>
{stub}</script>
<script>
{js}</script>
</body></html>'''
open(O+'index.html','w').write(html);print(len(html),len(os.listdir(O)));print(re.findall(r'(?:src="|=`|url\(|poster=")/[^"`)]*',html)[:8])
