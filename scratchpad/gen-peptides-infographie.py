"""Infographie « Les peptides du Sérum Visage Anti-âge » sur la photo de texture fournie par Guillaume (10/12/2026).
Usage : python3 -I scratchpad/gen-peptides-infographie.py <photo-texture> <sortie.jpg>
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
SERIF = '/tmp/fnt/package/files/dm-serif-display-latin-400-normal.woff'
SERIF_I = '/tmp/fnt/package/files/dm-serif-display-latin-400-italic.woff'
SANS = '/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf'
W, H = 2100, 2800
BORDEAUX = (122, 36, 67)
INK = (43, 22, 30)
MID = (110, 84, 92)
GOLD = (168, 121, 47)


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
    """Texte espacé (lettres capitales), centré sur xy."""
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x = xy[0] - total / 2 if anchor == 'mm' else xy[0]
    for c, w in zip(text, widths):
        d.text((x, xy[1]), c, font=font, fill=fill, anchor='lm')
        x += w + track
    return total


def wrap(d, text, font, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


src = Image.open(SRC).convert('RGB')
sw, sh = src.size

# Fond : crème uni de la photo (#f2e7e0) avec un grain léger, sans agrandir la goutte
import random
random.seed(7)
canvas = Image.new('RGB', (W, H), (243, 233, 226))
noise = Image.effect_noise((W, H), 9).convert('L')
canvas = Image.composite(Image.new('RGB', (W, H), (236, 224, 216)), canvas, noise.point(lambda v: max(0, v - 118)))
grad = Image.new('L', (W, H), 0)
gd = ImageDraw.Draw(grad)
for y in range(H):
    gd.line([(0, y), (W, y)], fill=int(90 * (1 - abs(y - 1250) / 1550)))
canvas = Image.composite(Image.new('RGB', (W, H), (238, 222, 214)), canvas, grad)

# La goutte de sérum, nette, au centre, fondue dans le fond
s = 1.45
ph = src.resize((round(sw * s), round(sh * s)), Image.LANCZOS)
px, py = (W - ph.width) // 2 + 40, 520
fm = Image.new('L', ph.size, 0)
ImageDraw.Draw(fm).ellipse([170, 150, ph.width - 120, ph.height - 150], fill=255)
fm = fm.filter(ImageFilter.GaussianBlur(170))
canvas.paste(ph, (px, py), fm)

d = ImageDraw.Draw(canvas)

# En-tête
logo = Image.open('logo_onae_homepage.png').convert('RGBA')
bb = logo.getbbox(); logo = logo.crop(bb)
lw = 300; logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
canvas.paste(logo, ((W - lw) // 2, 150 - logo.height // 2), logo)
d = ImageDraw.Draw(canvas)
tracked(d, (W / 2, 262), 'SÉRUM VISAGE ANTI-ÂGE AUX PEPTIDES', sans(34, 600), BORDEAUX, 7)
d.text((W / 2, 400), 'Le pouvoir', font=serif(150), fill=INK, anchor='mm')
d.text((W / 2, 545), 'des peptides', font=serif(150, True), fill=BORDEAUX, anchor='mm')
d.line([(W / 2 - 90, 650), (W / 2 + 90, 650)], fill=GOLD, width=3)

# Sur la goutte : les actifs (vrais noms INCI)
cx, cy = px + round(560 * s), py + round(565 * s)
glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse([cx - 560, cy - 300, cx + 560, cy + 260], fill=110)
glow = glow.filter(ImageFilter.GaussianBlur(90))
canvas.paste(Image.new('RGB', (W, H), (190, 80, 90)), (0, 0), glow)
d = ImageDraw.Draw(canvas)
tracked(d, (cx, cy - 250), 'LES ACTIFS DE LA FORMULE', sans(30, 600), (255, 255, 255), 6)
d.text((cx, cy - 135), 'Hexapeptide-11', font=serif(112), fill=(255, 255, 255), anchor='mm')
d.text((cx, cy - 45), 'le peptide signature', font=serif(52, True), fill=(255, 244, 240), anchor='mm')
d.line([(cx - 60, cy + 30), (cx + 60, cy + 30)], fill=(255, 255, 255), width=3)
d.text((cx, cy + 115), 'Dipalmitoyl Hydroxyproline', font=serif(70), fill=(255, 255, 255), anchor='mm')
d.text((cx, cy + 190), "acide aminé lipophile, l'allié des peptides", font=sans(36, 500), fill=(255, 244, 240), anchor='mm')

# Les 4 bienfaits, cartes en verre dépoli 2 × 2
BEN = [
    ('01', 'Une peau plus ferme', 'Le peptide aide la peau à retrouver son ressort.'),
    ('02', 'Des traits lissés', 'Rides et ridules paraissent visiblement atténuées.'),
    ('03', 'Un rebond retrouvé', 'Associé à deux acides hyaluroniques : peau repulpée, souple.'),
    ('04', 'Un effet visible', '89 % constatent une amélioration après 3 semaines*.'),
]
gx, gy, cw, ch, gap = 120, 1985, 915, 300, 30
for i, (n, t, txt) in enumerate(BEN):
    x = gx + (i % 2) * (cw + gap)
    y = gy + (i // 2) * (ch + gap)
    # ombre douce
    sh_ = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh_).rounded_rectangle([x + 4, y + 18, x + cw - 4, y + ch + 18], 34, fill=70)
    sh_ = sh_.filter(ImageFilter.GaussianBlur(22))
    canvas.paste(Image.new('RGB', (W, H), (150, 95, 95)), (0, 0), sh_)
    card = Image.new('L', (W, H), 0)
    ImageDraw.Draw(card).rounded_rectangle([x, y, x + cw, y + ch], 34, fill=232)
    canvas.paste(Image.new('RGB', (W, H), (255, 251, 248)), (0, 0), card)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([x, y, x + cw, y + ch], 34, outline=(226, 196, 160), width=2)
    d.text((x + 52, y + 66), n, font=serif(76, True), fill=GOLD, anchor='lm')
    d.text((x + 170, y + 70), t, font=serif(58), fill=INK, anchor='lm')
    ty = y + 150
    for line in wrap(d, txt, sans(36, 400), cw - 220):
        d.text((x + 170, ty), line, font=sans(36, 400), fill=MID, anchor='lm')
        ty += 50

d.text((W / 2, 2700), "*Test d'usage sur 50 volontaires, auto-évaluation. Résultats individuels, pouvant varier.",
       font=sans(28, 400), fill=MID, anchor='mm')

canvas.save(OUT, quality=88, optimize=True, progressive=True, subsampling=0)
print('ok', OUT)
