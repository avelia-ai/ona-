"""Visuel « La texture » du Sérum Visage Anti-âge aux Peptides, sur la photo de la goutte sur le doigt
fournie par Guillaume (12/12/2026). Photo pleine page, annotations dorées de texture, bénéfices physiques
et émotionnels, preuve du test d'usage.
Usage : python3 -I scratchpad/gen-peptides-texture.py <photo> <sortie.jpg>
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

SRC, OUT = sys.argv[1], sys.argv[2]
SERIF = '/tmp/fnt/package/files/dm-serif-display-latin-400-normal.woff'
SERIF_I = '/tmp/fnt/package/files/dm-serif-display-latin-400-italic.woff'
SANS = '/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf'
W, H = 2100, 2800
BORDEAUX = (122, 36, 67)
INK = (43, 22, 30)
MID = (96, 72, 80)
GOLD = (176, 128, 52)
CREAM = (250, 244, 240)


def serif(sz, it=False):
    return ImageFont.truetype(SERIF_I if it else SERIF, sz)


def sans(sz, wght=400):
    f = ImageFont.truetype(SANS, sz)
    try:
        f.set_variation_by_axes([min(max(sz, 9), 40), wght])
    except Exception:
        pass
    return f


def tracked(d, xy, text, font, fill, track, anchor='mm'):
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x = xy[0] - total / 2 if anchor == 'mm' else (xy[0] - total if anchor == 'rm' else xy[0])
    for c, w in zip(text, widths):
        d.text((x, xy[1]), c, font=font, fill=fill, anchor='lm')
        x += w + track
    return total


def overlay(canvas, mask, color):
    canvas.paste(Image.new('RGB', canvas.size, color), (0, 0), mask)


# 1. Photo pleine page, légèrement réchauffée et affinée
ph = Image.open(SRC).convert('RGB').resize((W, H), Image.LANCZOS)
ph = ph.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
ph = ImageEnhance.Color(ph).enhance(1.06)
canvas = ph

# 2. Voiles crème : haut (titre) et bas (bénéfices)
m = Image.new('L', (W, H), 0)
md = ImageDraw.Draw(m)
for y in range(H):
    a = 0
    if y < 980:
        a = 235 * (1 - y / 980) ** 1.35
    if y > 1640:
        t = min(1, (y - 1640) / 420)
        a = max(a, 246 * t ** 1.2)
    md.line([(0, y), (W, y)], fill=int(a))
overlay(canvas, m, CREAM)
d = ImageDraw.Draw(canvas)

# 3. En-tête
logo = Image.open('logo_onae_homepage.png').convert('RGBA')
logo = logo.crop(logo.getbbox())
lw = 290
logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
canvas.paste(logo, ((W - lw) // 2, 140 - logo.height // 2), logo)
d = ImageDraw.Draw(canvas)
tracked(d, (W / 2, 250), 'SÉRUM VISAGE ANTI-ÂGE AUX PEPTIDES', sans(33, 600), BORDEAUX, 7)
d.text((W / 2, 400), 'Une goutte rose,', font=serif(168), fill=INK, anchor='mm')
d.text((W / 2, 570), 'qui fond sur la peau.', font=serif(168, True), fill=BORDEAUX, anchor='mm')
d.line([(W / 2 - 80, 690), (W / 2 + 80, 690)], fill=GOLD, width=3)


# 4. Annotations dorées de texture (point sur la goutte -> filet -> légende)
def halo_text(lines, x, y, align):
    """Légende sur halo crème flouté pour rester lisible sur la photo."""
    tmp = ImageDraw.Draw(Image.new('L', (1, 1)))
    ws = [tmp.textlength(t, font=f) for t, f, _ in lines]
    bw, bh = max(ws) + 90, sum(f.size * 1.32 for _, f, _ in lines) + 60
    x0 = x - 45 if align == 'l' else x - bw + 45
    hm = Image.new('L', (W, H), 0)
    ImageDraw.Draw(hm).rounded_rectangle([x0 + 20, y - 10, x0 + bw - 20, y - 50 + bh], 60, fill=150)
    hm = hm.filter(ImageFilter.GaussianBlur(48))
    overlay(canvas, hm, CREAM)
    dd = ImageDraw.Draw(canvas)
    yy = y
    for t, f, c in lines:
        if f.size < 40 and t.isupper():
            tracked(dd, (x, yy + f.size * .6), t, f, c, 5, 'lm' if align == 'l' else 'rm')
        else:
            dd.text((x, yy), t, font=f, fill=c, anchor='la' if align == 'l' else 'ra')
        yy += f.size * 1.32


def pin(dot, elbow, end):
    dd = ImageDraw.Draw(canvas)
    dd.line([dot, elbow, end], fill=GOLD, width=3, joint='curve')
    gm = Image.new('L', (W, H), 0)
    ImageDraw.Draw(gm).ellipse([dot[0] - 34, dot[1] - 34, dot[0] + 34, dot[1] + 34], fill=150)
    gm = gm.filter(ImageFilter.GaussianBlur(14))
    overlay(canvas, gm, (255, 236, 200))
    dd = ImageDraw.Draw(canvas)
    dd.ellipse([dot[0] - 13, dot[1] - 13, dot[0] + 13, dot[1] + 13], fill=(255, 250, 240), outline=GOLD, width=4)
    dd.ellipse([end[0] - 6, end[1] - 6, end[0] + 6, end[1] + 6], fill=GOLD)


# goutte (repère : x 745-1528, y 938-1450)
def right_label(dot, y, lines):
    tmp = ImageDraw.Draw(Image.new('L', (1, 1)))
    wmax = max(tmp.textlength(t, font=f) for t, f, _ in lines)
    xr = W - 120
    end = (xr - wmax - 34, y + 52)
    pin(dot, (end[0] - 50, end[1]) if dot[1] > end[1] else (dot[0] + 30, end[1]), end)
    halo_text(lines, xr, y, 'r')


right_label((1440, 1000), 790, [('Fluide & translucide', serif(76, True), BORDEAUX)])
right_label((1500, 1335), 1540, [('Matin et/ou soir', serif(76, True), BORDEAUX)])
pin((930, 1040), (780, 930), (660, 930))
halo_text([('2 à 3 pressions', serif(76, True), BORDEAUX)], 630, 880, 'r')

# 5. Une promesse émotionnelle + 3 bénéfices physiques courts
d = ImageDraw.Draw(canvas)
d.text((W / 2, 2080), 'Un reflet qui vous sourit.', font=serif(132, True), fill=INK, anchor='mm')
pills = ['Rides lissées', 'Peau repulpée', 'Teint ravivé']
f = sans(40, 600)
ws = [d.textlength(t, font=f) + 150 for t in pills]
x = (W - sum(ws) - 36 * 2) / 2
for t, w in zip(pills, ws):
    d.rounded_rectangle([x, 2215, x + w, 2335], 60, fill=(255, 255, 255), outline=(226, 196, 160), width=3)
    cx0 = x + 62
    d.ellipse([cx0 - 20, 2255, cx0 + 20, 2295], fill=(201, 85, 110))
    d.line([(cx0 - 9, 2276), (cx0 - 2, 2284), (cx0 + 10, 2266)], fill=(255, 255, 255), width=5)
    d.text((x + 100, 2275), t, font=f, fill=INK, anchor='lm')
    x += w + 36

# 6. Preuve, en grand
d.text((W / 2 - 40, 2490), '89 %', font=serif(190), fill=GOLD, anchor='rm')
d.text((W / 2 + 10, 2450), 'constatent un résultat', font=sans(46, 600), fill=INK, anchor='lm')
d.text((W / 2 + 10, 2520), 'après 3 semaines*', font=sans(46, 400), fill=MID, anchor='lm')
d.text((W / 2, 2672), "*Test d'usage sur 50 volontaires, auto-évaluation. Résultats individuels, pouvant varier.",
       font=sans(30, 400), fill=MID, anchor='mm')

canvas.save(OUT, quality=88, optimize=True, progressive=True, subsampling=0)
print('ok', OUT)
