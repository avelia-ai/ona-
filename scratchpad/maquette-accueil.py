"""Page autonome de la maquette (artefact « Maquette accueil Onaé »). D'abord snap.js (serveur sur 4336) → /tmp/f/snap.html + urls.json, puis ce script."""
import json,re,os,shutil,urllib.parse as up
O='/home/claude/maquette-accueil';shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
U=json.load(open('/tmp/f/urls.json'));files=[]
for u in U:
    f=up.urlparse(u).path.lstrip('/');shutil.copy(f,O+'/'+f);files.append(f)
s=open('/tmp/f/snap.html').read()
s=re.sub(r'<script[^>]*src=[^>]*></script>(<!-- \w+ -->)?','',s);s=re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)
s=re.sub(r'<link rel="(canonical|icon|apple-touch-icon|manifest|alternate|preload|shortcut icon)"[^>]*>','',s);s=re.sub(r'<meta (property|name)="(og|twitter|google)[^>]*>','',s)
s=re.sub(r'<title>.*?</title>','<title>Maquette accueil Onaé</title><meta name="claude:search" content="Maquette de la page d\'accueil de la boutique de cosmétiques Onaé : bannière du sérum aux peptides, best-sellers, avant/après, coffret découverte, conviction, rituel, routines. On peut toucher les onglets et les boutons ; rien n\'est relié au vrai site.">',s,flags=re.S)
for f in files: s=re.sub(r'(?<![\w.-])/?'+re.escape(f)+r'(\?v=\d+)?',f,s)
s=s.replace("'/products.json?v=316'","'produits.json'").replace('.jpg?v=9"','.jpg"')
P=json.load(open('products.json'))['products'];ids={p['id'] for p in P if p['id'] in s}
json.dump({'products':[{'id':p['id'],'name':p['name'],'name_line2':p.get('name_line2'),'price_before':p.get('price_before'),'bundles':[{'price_raw':p['bundles'][0]['price_raw']}]} for p in P if p['id'] in ids]},open(O+'/produits.json','w'),ensure_ascii=False,indent=0)
s=re.sub(r'<script>\s*/\* ─+.*?</script>','',s,count=1,flags=re.S);assert 'buildCard' not in s
s=s.replace('14 soins','15 soins')
s=s.replace('</body>','''<style>.kh-fan img{opacity:1!important;animation:none!important;transform:translateY(var(--y)) rotate(var(--r))!important}#mq{position:fixed;left:50%;bottom:22px;transform:translate(-50%,30px);z-index:9999;max-width:calc(100vw - 32px);width:max-content;padding:15px 24px;border-radius:30px;background:#fff8f2;color:#2b1424;font:500 15px/1.35 "DM Sans",sans-serif;box-shadow:0 18px 44px rgba(43,20,36,.3);opacity:0;pointer-events:none;transition:.35s}#mq.on{opacity:1;transform:translate(-50%,0)}</style><div id="mq" role="status"></div>
<script>{let n=0,t;const q=document.getElementById('mq'),dit=m=>{q.textContent=m;q.classList.add('on');clearTimeout(t);t=setTimeout(()=>q.classList.remove('on'),2200)};
document.addEventListener('click',e=>{const a=e.target.closest('[data-add-to-cart]');if(a){e.preventDefault();n++;document.querySelectorAll('.cart-n').forEach(x=>x.textContent=n);return dit('Ajouté au panier (maquette)')}
const l=e.target.closest('a[href],header button,.mbtn');if(l&&!l.closest('#abTabs')){e.preventDefault();dit('Maquette : seule la page d\\'accueil est montrée')}},true);
document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();dit('Maquette : aucun e-mail envoyé')},true)}</script></body>''')
open(O+'/index.html','w').write('<!DOCTYPE html>\n'+re.sub(r'^<!DOCTYPE html>','',s)); print(sorted(os.listdir(O)).__len__())
