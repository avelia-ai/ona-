#!/usr/bin/env python3
"""Images de partage 1200×630 des fiches produits : og/<id>.jpg (WhatsApp, Messenger, Facebook…).

Lancer depuis la racine du dépôt :  python3 -I scratchpad/gen-og.py [id …]   (sans id : tous les soins)
Prix (solo, prix de base barré, % arrondi à l'inférieur) relus dans products.json → À RELANCER
à chaque changement de prix ou de conditions de livraison (mention LIVRAISON ci-dessous).
Visuel produit = bar-<id>-hd.jpg (card-<id>.jpg pour la Box). Polices : DM Serif Display
(@fontsource, woff latin, téléchargée dans /tmp/fnt si absente) + DM Sans (système).
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

LIVRAISON = 'Livraison offerte en France et en Europe'
W, H = 1200, 630
SERIF = '/tmp/fnt/package/files/dm-serif-display-latin-400-normal.woff'
SANS = '/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf'
INK, TEXT, GOLD, ROSE = (24, 17, 20), (78, 66, 72), (160, 122, 78), (201, 85, 110)
CREAM = (251, 246, 243)

if not os.path.exists(SERIF):
    os.makedirs('/tmp/fnt', exist_ok=True)
    subprocess.run('cd /tmp/fnt && npm pack @fontsource/dm-serif-display >/dev/null 2>&1 && tar xzf fontsource-dm-serif-display-*.tgz', shell=True, check=True)

def serif(sz): return ImageFont.truetype(SERIF, sz)
def sans(sz, wght=400):
    f = ImageFont.truetype(SANS, sz)
    try: f.set_variation_by_axes([min(max(sz, 9), 40), wght])
    except Exception: pass
    return f

def wrap(draw, text, font, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def euro(v): return f'{v:.2f}'.replace('.', ',') + ' €'

def visual(pid):
    for f in (f'bar-{pid}-hd.jpg', f'card-{pid}.jpg'):
        if os.path.exists(f): return Image.open(f).convert('RGB')
    return None

def build(p):
    b = p['bundles'][0]
    price, ref = b.get('price_raw'), b.get('original_price_raw')
    src = visual(p['id'])
    bg = src.getpixel((6, 6)) if src else (240, 230, 235)
    im = Image.new('RGB', (W, H), CREAM)
    # fond : crème à gauche → couleur de gamme à droite
    grad = Image.new('RGB', (W, 1))
    for x in range(W):
        t = min(1, max(0, (x - 380) / 360)); t = t * t * (3 - 2 * t)
        grad.putpixel((x, 0), tuple(round(CREAM[i] + (bg[i] - CREAM[i]) * t) for i in range(3)))
    im.paste(grad.resize((W, H)))
    # produit à droite (le fond du visuel est uni et égal à bg → raccord invisible)
    if src:
        if src.width > src.height * 0.9:   # visuel paysage (Box) : produit plein cadre
            s = 600 / src.height
        else:
            s = 780 / src.height
        r = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
        cx, cy = 905, H // 2
        x0, y0 = cx - r.width // 2, cy - r.height // 2
        mask = Image.new('L', r.size, 255)
        md = ImageDraw.Draw(mask)
        fe = 70   # fondu sur les bords du visuel
        for i in range(fe):
            a = round(255 * i / fe)
            md.rectangle([i, i, r.width - 1 - i, r.height - 1 - i], outline=a)
        im.paste(r, (x0, y0), mask)
    d = ImageDraw.Draw(im)
    # cadre doré fin
    d.rectangle([18, 18, W - 19, H - 19], outline=(205, 178, 140), width=1)
    # logo
    logo = Image.open('logo_onae_homepage.png').convert('RGBA')
    logo = logo.crop(logo.getbbox())
    lw = 98; logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    im.paste(logo, (64, 60), logo)
    X, MAXW = 64, 590
    # gamme · contenance
    kick = f"{p.get('gamme_label', '').upper()}  ·  {p.get('volume', '')}".strip(' ·')
    d.text((X, 128), kick, font=sans(17, 500), fill=GOLD)
    # titre (taille adaptée pour tenir en 2 lignes, 3 au pire)
    title = (p['name'] + ' ' + p.get('name_line2', '')).strip()
    for sz in (58, 54, 50, 46, 42):
        f = serif(sz); lines = wrap(d, title, f, MAXW)
        if len(lines) <= 2: break
    y = 168
    for ln in lines[:3]:
        d.text((X, y), ln, font=f, fill=INK); y += round(sz * 1.08)
    # sous-titre (2 lignes max)
    fs = sans(21, 400); sub = wrap(d, p.get('subtitle', ''), fs, MAXW)
    if len(sub) > 2:
        sub = sub[:2]; sub[1] = sub[1].rstrip(',;:. ') + '…'
    y += 14
    for ln in sub:
        d.text((X, y), ln, font=fs, fill=TEXT); y += 31
    # prix
    yb = 494
    fp = serif(48); d.text((X, yb - 6), euro(price), font=fp, fill=INK)
    x = X + d.textlength(euro(price), font=fp) + 20
    if ref and ref > price:
        fr = sans(20, 400); old = euro(ref)
        d.text((x, yb + 14), old, font=fr, fill=(150, 135, 140))
        ow = d.textlength(old, font=fr)
        d.line([(x - 1, yb + 27), (x + ow + 1, yb + 27)], fill=(150, 135, 140), width=2)
        x += ow + 14
        pct = math.floor((1 - price / ref) * 100)
        fb = sans(17, 600); tag = f'−{pct} %'; tw = d.textlength(tag, font=fb)
        d.rounded_rectangle([x, yb + 10, x + tw + 22, yb + 40], radius=15, fill=(248, 226, 231))
        d.text((x + 11, yb + 14), tag, font=fb, fill=ROSE)
    # livraison + signature
    d.text((X, 556), LIVRAISON, font=sans(18, 500), fill=TEXT)
    d.text((X, 583), 'Marque élaborée en France  ·  onaecosmetics.fr', font=sans(16, 400), fill=GOLD)
    return im

def main():
    P = json.load(open('products.json', encoding='utf-8'))['products']
    want = set(sys.argv[1:])
    n = 0
    for p in P:
        if p['id'].startswith('carte-cadeau') or (want and p['id'] not in want): continue
        build(p).save(f"og/{p['id']}.jpg", quality=88, optimize=True, progressive=True)
        n += 1
    print(n, 'images og/ générées')

if __name__ == '__main__':
    main()
