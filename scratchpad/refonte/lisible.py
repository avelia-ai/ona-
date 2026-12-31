#!/usr/bin/env python3
"""Lisibilité (après palette.py) : la pêche claire reste un FOND ; en texte, pêche soutenue ; gris clairs foncés ; jamais de blanc sur pêche."""
import re,glob
V=r'var\(--(?:accent|rose|rosev)(?:,[^)]*)?\)'
def regle(m):
    b=m[1];fs=re.search(r'font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px',b);petit=fs and float(fs[1])<=20 and 'clamp' not in fs[0]
    c='#b8623e' if petit else '#de784e'
    b=re.sub(r'(?<![\w-])color:\s*(?:'+V+r'|#f4ab86|#f3a681)',"color:"+c,b)
    if re.search(r'background(?:-color)?:\s*(?:'+V+r'|#f[34]a[0-9a-f]8[0-9a-f])(?![^;]*gradient)',b) or re.search(r'background:linear-gradient\([^;]*#f[34]a[0-9a-f]{4}[^;]*\)',b) and not re.search(r'#[0-5][0-9a-f]{5}',b): b=re.sub(r'(?<![\w-])color:\s*(?:#fff(?:fff)?|white|var\(--white\))(?![\w])','color:#2b1424',b)
    return '{'+b+'}'
for f in glob.glob('*.html')+glob.glob('*.css'):
    if f.startswith(('homme','onae-noel','banniere')): continue
    s=open(f).read();t=re.sub(r'\{([^{}]*)\}',regle,s)
    t=re.sub(r'(style=")([^"]*)(")',lambda m:m[1]+regle({1:m[2]})[1:-1]+m[3],t)
    for a,b in(('a0a0b0','766a78'),('9a9a9a','776c76'),('a49ea6','7d7380'),('d9cfc4','b9a392')): t=re.sub('#'+a,'#'+b,t,flags=re.I)
    t=re.sub(r'rgb\(160, ?160, ?176\)','#766a78',t)
    if t!=s: open(f,'w').write(t)
