"""Insère / remplace la section « Projetez-vous » dans product.html (rejouable). Lancer depuis la racine du repo."""
import re
src=open('scratchpad/projection/projection.html',encoding='utf-8').read().strip()
p='product.html'; h=open(p,encoding='utf-8').read()
h=re.sub(r"\n?<!-- ═══ PROJETEZ-VOUS.*?<!-- /PROJECTION -->\n?","\n",h,flags=re.S)
h=h.replace('</body>',src+'\n</body>',1)
if 'id="pdProj"' not in h.split('<!-- ═══ PROJETEZ')[0]:
    a="return p._eff; })() ? `<section class=\"eff"; assert h.count(a)==1
    h=h.replace(a,"return p.projection ? null : p._eff; })() ? `<section class=\"eff")
    b="    </section>` : ''}\n\n    <div class=\"faq-section\">"; assert h.count(b)==1
    h=h.replace(b,"    </section>` : '<div id=\"pdProj\"></div>'}\n\n    <div class=\"faq-section\">")
    c="      try { window.renderAccord"; assert h.count(c)==1
    h=h.replace(c,"      try { window.renderProjection && renderProjection(product); } catch (e) { console.error('projection', e); }\n"+c)
open(p,'w',encoding='utf-8').write(h); print('ok')
