import sys,json,cv2,numpy as np
TH=dict(l.split() for l in """creme-anti-age-peptides fffaf7,fdf0ea,f7dfd6
creme-contour-yeux-peptides fffaf7,fdefe9,f6dcd3
serum-gelee-prebiotiques fbf8ff,ece4fa,d8c9f0
serum-booster-cafeine f6fbff,e1edfa,c2daf2
gel-contour-yeux-hydratation-booster f6fbff,e1edfa,c2daf2
serum-vitamine-c-boost fffaf0,fbebcc,f1d6a2
serum-correcteur-pigmentation fdf3ea,f6e2d2,eccbb4
serum-alternatif-retinol fdf8ef,f8ecd8,eed9b6
serum-contour-yeux-retinol fdf8ef,f8ecd8,eed9b6
peeling-visage-aha fff7f7,fbe3e6,f1c6ce
serum-niacinamide fdf5fa,f5dfeb,e6bfd4
serum-hydratant-reparateur fffaf8,fdeee9,f7dad2
creme-onctueuse-nourrissante fbeeed,f4dcdb,e8c0c2
creme-contour-cannabidiol fbeeed,f4dcdb,e8c0c2
creme-contour-yeux-lissante fff7f8,fae6ea,efccd4
creme-jour-hydratante-anti-age fffbef,fbf0cd,f2dda3
soin-hydratant-cheveux-boucles fffbef,fbf0cd,f2dda3
serum-cuir-chevelu-revitalisant fffbef,fbf0cd,f2dda3
huile-fortifiante-romarin fffaf0,fbebcc,f1d6a2
shampoing-boucles fffbef,fbf0cd,f2dda3
apres-shampoing-hydratant fffbef,fbf0cd,f2dda3
apres-shampoing-agrumes f8f4fe,e9e0f8,d3c3ed
shampoing-doux-hydratant fffbef,fbf0cd,f2dda3
creme-anti-rides-acide-hyaluronique f8f4fe,e9e0f8,d3c3ed
creme-alternative-retinol fcf2e2,f5e3c8,e9cda4""".splitlines())
hx=lambda s:np.float32([int(s[j:j+2],16) for j in(4,2,0)])
