#!/usr/bin/env python3
"""Vraies dates de modification des pages pour sitemap.xml (à relancer avant chaque mise en ligne).
Sur Railway, la date des fichiers est celle du déploiement : toutes les pages semblaient modifiées le même jour,
ce que Google finit par ignorer. Ici : date du dernier commit qui a changé la page hors simples ?v= de cache."""
import subprocess,glob,json,re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
g=lambda *a:subprocess.run(['git',*a],capture_output=True,text=True,errors='replace').stdout
net=lambda s:re.sub(r'\?v=\d+','',s)
out={}
for f in sorted(glob.glob('*.html'))+['products.json','i18n/en.json']:
    H=[l.split() for l in g('log','--no-merges','--format=%H %cs','-n','40','--',f).splitlines()]
    if not H: continue
    d=H[-1][1];cur=net(g('show',f'{H[0][0]}:{f}'))
    for (h,day),nxt in zip(H,H[1:]+[None]):
        if nxt is None: d=day;break
        prev=net(g('show',f'{nxt[0]}:{f}'))
        if prev!=cur: d=day;break
    out[f]=d
json.dump(out,open('lastmod.json','w'),indent=0,ensure_ascii=False);print(len(out),sorted(set(out.values()))[-6:])
