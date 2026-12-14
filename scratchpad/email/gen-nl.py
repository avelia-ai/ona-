import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = sys.argv[1]
def save(im, name, q=84): im.convert('RGB').save(f'{R}/{name}', quality=q, optimize=False, progressive=True)
# 1) hero : 3 soins peptides, édition de Noël (1200x1000)
h = Image.open(f'{R}/hero-noel-peptides.jpg'); W, H = h.size  # 1500x1990
top = int(H*0.08); crop = h.crop((0, top, W, top + int(W/1.2)))
save(crop.resize((1200, 1000), Image.LANCZOS), 'email-nl-hero.jpg')
# 2) avant / après côte à côte (1200x760) avec pastilles
a = Image.open(f'{R}/ba-peptides-1-avant.jpg').convert('RGB'); b = Image.open(f'{R}/ba-peptides-1-apres.jpg').convert('RGB')
cw, ch = 594, 760
def fit(im):
    w, hh = im.size; s = max(cw/w, ch/hh); im = im.resize((int(w*s)+1, int(hh*s)+1), Image.LANCZOS)
    x = (im.width-cw)//2; y = int((im.height-ch)*0.30); return im.crop((x, y, x+cw, y+ch))
canvas = Image.new('RGB', (1200, 760), (255, 250, 248))
canvas.paste(fit(a), (0, 0)); canvas.paste(fit(b), (606, 0))
d = ImageDraw.Draw(canvas)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
for x, label, bg, fg in [(24, 'AVANT', (255, 250, 248), (42, 15, 24)), (630, 'APRÈS', (42, 15, 24), (232, 203, 160))]:
    tw = d.textlength(label, font=f); d.rounded_rectangle((x, 690, x+tw+44, 738), radius=24, fill=bg); d.text((x+22, 698), label, font=f, fill=fg)
save(canvas, 'email-nl-ba.jpg')
# 3) gestes (3 visuels 400x500) + texture (600x600) + couverture article (1200x560) + Geeyom (1200x800)
for i, src in enumerate(['geste-cibler.jpg', 'geste-nourrir.jpg', 'geste-reveler.jpg'], 1):
    im = Image.open(f'{R}/{src}').convert('RGB'); w, hh = im.size; nh = int(w*1.25); y = max(0, (hh-nh)//2)
    save(im.crop((0, y, w, y+min(nh, hh))).resize((400, 500), Image.LANCZOS), f'email-nl-g{i}.jpg')
save(Image.open(f'{R}/texture-serum-anti-age-peptides.jpg').resize((600, 600), Image.LANCZOS), 'email-nl-texture.jpg')
j = Image.open(f'{R}/journal-burn-out-de-la-peau.jpg'); w, hh = j.size; nh = int(w*0.4667); y = (hh-nh)//2
save(j.crop((0, y, w, y+nh)).resize((1200, 560), Image.LANCZOS), 'email-nl-journal.jpg')
save(Image.open(f'{R}/histoire-geeyom.jpg').resize((1200, 800), Image.LANCZOS), 'email-nl-geeyom.jpg')
print('ok')
