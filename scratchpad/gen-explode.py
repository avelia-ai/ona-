#!/usr/bin/env python3
"""« Vos bénéfices » en motion design : découpe des visuels produits (09/12/2026).

Pour chaque soin qui a des bienfaits, part de bar-<id>-hd.jpg (le visuel de la section),
détoure (rembg isnet-general-use), sépare :
  - le produit principal (plus grand amas) en N tranches horizontales (N = nb de bienfaits, 3 à 4),
    coupées là où la silhouette change (pompe / épaule / corps / base) ;
  - les éléments de décor (fruits, textures, bulles, étui séparé) en calques indépendants.
Écrit bnf/<id>-s<i>.webp (tranches), bnf/<id>-d<j>.webp (décors) et le champ `explode`
de products.json : {v, ar, s:[[x,y,w,h]…], d:[[x,y,w,h]…]} (coordonnées 0-1 du cadre détouré).

Usage (depuis la racine du dépôt) : python3 -I scratchpad/gen-explode.py [id…]
Relancer après une nouvelle photo principale / gen-card.py --barhd, puis incrémenter EXPLODE_V
ici ET products.json?v= partout.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
import cv2
from rembg import remove, new_session

ROOT = os.getcwd()
OUT = os.path.join(ROOT, 'bnf')
EXPLODE_V = 1
MAXH = 1100           # hauteur max du cadre détouré exporté
# forme du volume 3D (bnf3d.js) : défaut = sections rondes (flacons, pots) ;
# 'flat' = sachet fin, 'box' = étui à faces planes, 'mix' = étui + flacon dans la même silhouette
FORMS = {'patchs-yeux-hydrogel-anti-fatigue': 'flat', 'patchs-yeux-cafeine-vitamine-c': 'flat',
         'patchs-yeux-niacinamide-acide-hyaluronique': 'flat', 'creme-contour-yeux-peptides': 'box',
         'serum-cuir-chevelu-revitalisant': 'mix', 'creme-anti-age-peptides': 'mix', 'serum-niacinamide': 'mix',
         'creme-onctueuse-nourrissante': 'mix', 'creme-alternative-retinol': 'mix'}
os.makedirs(OUT, exist_ok=True)

P = json.load(open('products.json'))
prods = P['products'] if isinstance(P, dict) else P
only = set(sys.argv[1:])
sess = new_session('isnet-general-use')


def cuts_for(alpha, lum, n):
    """n-1 coupes (px, dans le bloc) : changements de silhouette, sinon lignes « calmes »
    (peu de contours horizontaux = entre deux lignes de texte), jamais en plein texte."""
    h = alpha.shape[0]
    msk = alpha > 128
    w = msk.sum(1).astype(float)
    if w.max() == 0:
        return [round(h * k / n) for k in range(1, n)]
    w /= w.max()
    k = max(3, int(h * .015))
    ws = np.convolve(w, np.ones(k) / k, mode='same')
    g = np.zeros(h)
    g[k:h - k] = np.abs(ws[2 * k:] - ws[:h - 2 * k])
    # énergie de détail par ligne (texte, logos) dans le produit
    gy = np.abs(np.diff(lum.astype(float), axis=0, prepend=lum[:1].astype(float)))
    gx = np.abs(np.diff(lum.astype(float), axis=1, prepend=lum[:, :1].astype(float)))
    e = ((gx + gy) * msk).sum(1) / np.maximum(msk.sum(1), 1)
    k2 = max(3, int(h * .012))
    e = np.convolve(e, np.ones(k2) / k2, mode='same')
    e = e / (np.percentile(e, 90) + 1e-6)
    lo, hi, gap = int(h * .12), int(h * .88), int(h * .16)

    def calm(y, r):
        a, b = max(lo, y - r), min(hi, y + r)
        if b <= a:
            return y
        return int(a + np.argmin(e[a:b]))

    order = [y for y in np.argsort(-g) if lo <= y <= hi and g[y] > .06]
    chosen = []
    for y in order:
        y = calm(int(y), int(h * .02))
        if all(abs(y - c) >= gap for c in chosen):
            chosen.append(y)
        if len(chosen) == n - 1:
            break
    while len(chosen) < n - 1:
        b = sorted([0] + chosen + [h])
        seg = max(range(len(b) - 1), key=lambda i: b[i + 1] - b[i])
        L = b[seg + 1] - b[seg]
        a0, a1 = b[seg] + int(L * .28), b[seg] + int(L * .72)
        chosen.append(int(a0 + np.argmin(e[a0:a1])))
    return sorted(chosen)


def save_layer(rgba, box, name):
    x0, y0, x1, y1 = box
    rgba.crop((x0, y0, x1, y1)).save(os.path.join(OUT, name), 'WEBP', quality=86, method=6)


done = 0
for p in prods:
    pid = p['id']
    if only and pid not in only:
        continue
    ben = [b for b in (p.get('benefits') or []) if b]
    src = f'bar-{pid}-hd.jpg'
    if len(ben) < 2 or not os.path.exists(src):
        continue
    im = Image.open(src).convert('RGB')
    cut = remove(im, session=sess, post_process_mask=True)
    a = np.array(cut.split()[-1])
    a[a < 14] = 0
    ys, xs = np.nonzero(a)
    if not len(ys):
        continue
    # cadre serré + marge 2 %
    m = int(.02 * im.width)
    X0, Y0 = max(0, xs.min() - m), max(0, ys.min() - m)
    X1, Y1 = min(im.width, xs.max() + m + 1), min(im.height, ys.max() + m + 1)
    cut = cut.crop((X0, Y0, X1, Y1))
    if cut.height > MAXH:
        cut = cut.resize((round(cut.width * MAXH / cut.height), MAXH), Image.LANCZOS)
    W, H = cut.size
    arr = np.array(cut)
    al = arr[..., 3]

    # amas : on fusionne les fragments proches (bulles, myrtilles groupées)
    bin_ = (al > 40).astype(np.uint8)
    r = max(3, int(W * .018))
    dil = cv2.dilate(bin_, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    nlab, lab = cv2.connectedComponents(dil)
    areas = [(bin_[lab == i].sum(), i) for i in range(1, nlab)]
    areas.sort(reverse=True)
    tot = sum(s for s, _ in areas)
    main = areas[0][1]
    decos = [i for s, i in areas[1:] if s > tot * .006][:6]

    def layer(mask):
        out = arr.copy()
        out[..., 3] = (out[..., 3] * mask).astype(np.uint8)
        return Image.fromarray(out)

    mmask = (lab == main)
    main_img = layer(mmask)
    yy, xx = np.nonzero(mmask & (al > 0))
    mx0, my0, mx1, my1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
    n = max(3, min(4, len(ben)))
    lum = np.array(cut.convert('L'))
    cs = cuts_for(al[my0:my1, mx0:mx1] * mmask[my0:my1, mx0:mx1], lum[my0:my1, mx0:mx1], n)
    bounds = [my0] + [my0 + c for c in cs] + [my1]
    S, D = [], []
    for i in range(n):
        y0, y1 = bounds[i], bounds[i + 1]
        save_layer(main_img, (mx0, y0, mx1, y1), f'{pid}-s{i}.webp')
        S.append([round(mx0 / W, 4), round(y0 / H, 4), round((mx1 - mx0) / W, 4), round((y1 - y0) / H, 4)])
    for j, lid in enumerate(decos):
        dm = (lab == lid)
        dyy, dxx = np.nonzero(dm & (al > 0))
        if not len(dyy):
            continue
        b = (dxx.min(), dyy.min(), dxx.max() + 1, dyy.max() + 1)
        save_layer(layer(dm), b, f'{pid}-d{len(D)}.webp')
        D.append([round(b[0] / W, 4), round(b[1] / H, 4), round((b[2] - b[0]) / W, 4), round((b[3] - b[1]) / H, 4)])
    # anciens décors en trop
    for j in range(len(D), 8):
        f = os.path.join(OUT, f'{pid}-d{j}.webp')
        if os.path.exists(f):
            os.remove(f)
    p['explode'] = {'v': EXPLODE_V, 'ar': round(W / H, 4), 's': S, 'd': D}
    if pid in FORMS:
        p['explode']['f'] = FORMS[pid]
    done += 1
    print(pid, 'tranches', n, 'décors', len(D), flush=True)

with open('products.json', 'w') as f:
    json.dump(P, f, ensure_ascii=False, indent=2)
    f.write('\n')
print('OK', done)
