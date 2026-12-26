"""« La formule » : uniquement les photos fournies par Guillaume. Une entrée par soin.
P(photo, x, y, z, vie=[…], v=1)  v=1 : photo avec un visage -> jamais d'agrandissement par IA. x,y,z = cadrage large (z relatif au cadre rempli).
vie : f flamme (x,y,rayon) · l feuillage (x,y,rx,ry) · m brume (x,y,rx,ry,dx,dy)
T(photo de texture, lumière, ombre de la lumière)   o : plan d'ouverture · m : un plan par actif (photo,x,y,z) · e : plan de fin"""
def P(src,x=.5,y=.5,z=1.,vie=(),v=0,crop=None,plat=0):return dict(src=src,w=[x,y,z],vie=list(vie),v=v,crop=crop,plat=plat)
f=lambda x,y,r=.05:['f',x,y,r];l=lambda x,y,rx=.2,ry=.15:['l',x,y,rx,ry];b=lambda x,y,rx,ry,dx,dy:['m',x,y,rx,ry,dx,dy]
def T(a,c,**k):return dict(tex=1,a=a,c=c,**k)
S={
'serum-anti-age-peptides':dict(p=[T('#ffffff','#fdece5'),P('soins-visage-accueil',.36,.36,1.25),P('serum-anti-age-peptides-4',.5,.37,1.02,v=1)],o=1,e=2,chute=[.258,.215,2.35]),
'creme-anti-age-peptides':dict(p=[T('#ffffff','#fbebe8'),P('creme-anti-age-peptides-4',.5,.41,1.02,[l(.18,.2,.26,.2),l(.92,.36,.12,.14),l(.26,.72,.2,.12)])],e=1),
'serum-gelee-prebiotiques':dict(p=[T('#ffffff','#f1ebfb'),P('serum-gelee-prebiotiques-5',.46,.44,1.02,v=1)],e=1),
'serum-booster-cafeine':dict(p=[T('#ffffff','#e8f1fb'),P('serum-booster-cafeine-9',.5,.40,1.02,v=1)],e=1),
'serum-vitamine-c-boost':dict(p=[T('#fffdf8','#fcf0da',expo=.8,nb=.05),P('serum-vitamine-c-boost-12',.48,.42,1.02,v=1)],e=1),
'serum-correcteur-pigmentation':dict(p=[T('#ffffff','#faf0e8',expo=.85,wb=[.99,.982,1.])]),
'serum-alternatif-retinol':dict(p=[T('#ffffff','#faf3e6')]),
'creme-alternative-retinol':dict(p=[T('#fffefc','#f9f0e4',expo=.49,nb=.16),P('creme-retinol-8',.5,.47,1.02,[l(.22,.22,.28,.2)])],e=1),
'peeling-visage-aha':dict(p=[T('#ffffff','#fbecee',expo=.72,nb=.05),P('peeling-visage-aha-3-v2',.5,.38,1.02,v=1)],e=1),
'serum-niacinamide':dict(p=[T('#ffffff','#fbecee',expo=.5,nb=.05),P('serum-niacinamide-4',.5,.57,1.02)],e=1),
'serum-hydratant-reparateur':dict(p=[T('#ffffff','#fcedea'),P('serum-hydratant-reparateur-7',.5,.55,1.02,[f(.77,.42,.07),l(.22,.2,.26,.22)])],e=1),
'creme-onctueuse-nourrissante':dict(p=[T('#fffefc','#f8ece5',expo=.43,nb=.20)]),
'creme-anti-rides-acide-hyaluronique':dict(p=[P('creme-anti-rides-acide-hyaluronique-9',.5,.38,1.03,v=1),P('creme-anti-rides-acide-hyaluronique-3',.48,.52,1.02,[l(.78,.14,.3,.16)])],m=[(1,.44,.40,1.62),(1,.32,.68,1.7),(1,.66,.62,1.55)],e=0),
'creme-jour-hydratante-anti-age':dict(p=[P('creme-jour-hydratante-anti-age-9',.56,.37,1.03,v=1),P('creme-jour-hydratante-anti-age-8',.5,.5,1.02,[f(.95,.49,.07),l(.25,.18,.28,.17),l(.05,.78,.14,.14)])],m=[(1,.5,.34,1.6),(1,.5,.47,1.42),(1,.5,.72,1.5)],e=0),
'creme-contour-yeux-lissante':dict(p=[P('creme-contour-yeux-lissante-4',.5,.45,1.04),P('creme-contour-yeux-lissante-7',.5,.60,1.02,[l(.8,.12,.28,.16)])],m=[(0,.54,.38,1.75),(0,.38,.52,1.75),(1,.42,.63,1.8),(1,.54,.66,1.45)],e=0),
'creme-contour-yeux-peptides':dict(p=[P('soins-yeux-accueil',.47,.5,1.02)],m=[(0,.24,.34,1.9),(0,.31,.62,2.15),(0,.58,.52,1.6)]),
'creme-contour-cannabidiol':dict(p=[P('creme-contour-cannabidiol-3',.48,.40,1.04,v=1),P('creme-contour-cannabidiol-8',.48,.52,1.02,[f(.075,.60,.07),l(.2,.16,.26,.18)])],m=[(1,.5,.42,1.65),(1,.49,.62,1.75),(1,.28,.52,1.45,.49,.55),(1,.5,.52,1.35)],e=0),
'masque-cheveux-keratine':dict(p=[P('masque-keratine-3',.47,.40,1.03,v=1),P('masque-keratine-4',.5,.54,1.02,[f(.97,.55,.07),l(.2,.2,.25,.2)])],m=[(1,.5,.52,1.6),(1,.44,.46,1.5),(1,.5,.64,1.72)],e=0),
'apres-shampoing-hydratant':dict(p=[P('apres-shampoing-hydratant-9',.5,.43,1.02,[f(.675,.255,.055),l(.2,.18,.2,.24)]),P('apres-shampoing-hydratant-5',.52,.60,1.02,[l(.85,.14,.24,.15)])],m=[(0,.5,.27,1.6),(0,.54,.55,1.6),(1,.34,.66,1.6),(1,.62,.60,1.7)],e=0),
'apres-shampoing-agrumes':dict(p=[P('apres-shampoing-agrumes-9',.5,.49,1.02,[l(.12,.1,.2,.12)]),P('apres-shampoing-agrumes-5',.5,.47,1.02,[l(.15,.12,.22,.15)])],m=[(0,.5,.32,1.62),(1,.5,.46,1.42),(0,.52,.62,1.62)],e=1),
'gommage-cuir-chevelu-romarin-menthe':dict(p=[P('gommage-cuir-chevelu-romarin-menthe-4',.5,.58,1.02)],m=[(0,.5,.56,1.5),(0,.42,.70,1.7),(0,.62,.32,1.5),(0,.6,.72,1.7)]),
'soin-hydratant-cheveux-boucles':dict(p=[P('soin-hydratant-cheveux-boucles-6',.48,.40,1.03,v=1),P('soin-hydratant-cheveux-boucles-4',.48,.52,1.02,[l(.2,.22,.26,.24)])],m=[(1,.44,.52,1.5),(1,.47,.55,1.62),(1,.54,.47,1.4)],e=0),
'serum-contour-yeux-retinol':dict(p=[P('serum-contour-yeux-retinol-v2-9',.5,.38,1.03,v=1),P('serum-contour-yeux-retinol-v2-8',.5,.53,1.02,[f(.685,.385,.07),l(.22,.16,.3,.18)])],m=[(1,.5,.42,1.7),(1,.5,.62,1.78),(1,.64,.44,1.5),(1,.3,.72,1.5)],e=0),
'shampoing-keratine':dict(p=[P('shampoing-keratine-1',.5,.46,1.02,crop='fond')],m=[(0,.47,.30,1.55),(0,.5,.53,1.45),(0,.58,.64,1.75)]),
'shampoing-boucles':dict(p=[P('shampoing-boucles-6',.5,.36,1.02,[f(.79,.28,.05),l(.22,.25,.24,.26)]),P('shampoing-boucles-4',.5,.47,1.02,[f(.09,.225,.06),l(.42,.1,.26,.1)])],m=[(0,.5,.26,1.55),(0,.52,.54,1.55),(1,.52,.45,1.42)],e=1),
'gel-contour-yeux-hydratation-booster':dict(p=[P('gel-contour-yeux-hydratation-booster-4',.55,.47,1.02,[l(.62,.1,.28,.1),l(.92,.27,.12,.14)]),P('gel-contour-yeux-hydratation-booster-5',.5,.55,1.02)],m=[(0,.64,.68,1.72),(0,.62,.48,1.6),(1,.5,.60,1.85),(1,.52,.74,1.7)],e=0),
'huile-fortifiante-romarin':dict(p=[P('huile-fortifiante-romarin-6',.5,.64,1.15),P('huile-fortifiante-romarin',.5,.47,1.02)],m=[(1,.5,.40,1.6),(1,.5,.70,1.6),(1,.5,.30,1.35)],e=0),
'shampoing-doux-hydratant':dict(p=[P('shampoing-doux-hydratant-5',.5,.46,1.02)],m=[(0,.47,.29,1.55),(0,.5,.50,1.42),(0,.58,.62,1.7)]),
'serum-cuir-chevelu-revitalisant':dict(p=[P('serum-cuir-chevelu-revitalisant-6',.5,.32,1.03,v=1),P('soins-cheveux-accueil',.45,.47,1.02)],m=[(1,.24,.31,1.9),(1,.32,.60,2.1),(1,.56,.46,1.6),(1,.62,.76,1.7)],e=0),
'brume-visage-prebiotiques-acide-hyaluronique':dict(p=[P('brume-visage-prebiotiques-acide-hyaluronique-5',.55,.36,1.03,[b(.755,.325,.13,.05,-1,-.06)],v=1),P('brume-visage-prebiotiques-acide-hyaluronique-4',.5,.53,1.02,[f(.935,.53,.07),l(.72,.18,.3,.2)])],m=[(1,.5,.33,1.6),(1,.52,.48,1.42),(1,.46,.70,1.55)],e=0),
'brume-capillaire-keratine':dict(p=[P('brume-capillaire-keratine-2',.5,.42,1.02)],m=[(0,.5,.29,1.6),(0,.5,.47,1.5),(0,.53,.64,1.75)]),
'brume-capillaire-anti-frisottis':dict(p=[P('brume-capillaire-anti-frisottis-4',.5,.38,1.03,[b(.37,.222,.12,.05,1,.10)],v=1),P('brume-capillaire-anti-frisottis-3',.47,.52,1.02,[f(.045,.60,.05),l(.11,.25,.16,.3)])],m=[(1,.44,.42,1.35),(1,.44,.62,1.5),(1,.36,.7,1.35)],e=0),
'shampoing-sec-quick-refresh':dict(p=[P('shampoing-sec-quick-refresh-4',.5,.38,1.03,[b(.315,.272,.10,.045,1,.05)],v=1),P('shampoing-sec-quick-refresh-5',.52,.52,1.02,[f(.755,.45,.065),l(.2,.16,.28,.18)])],m=[(1,.52,.32,1.62),(1,.52,.52,1.62),(1,.5,.70,1.6)],e=0),
'patchs-yeux-hydrogel-anti-fatigue':dict(p=[P('patchs-yeux-hydrogel-2',.52,.42,1.03,v=1),P('patchs-yeux-hydrogel-9',.5,.5,1.,plat=1)],m=[(1, 0.34, 0.56, 1.7), (1, 0.66, 0.36, 1.7), (1, 0.42, 0.72, 1.6), (1, 0.56, 0.24, 1.6)],e=0),
'patchs-yeux-cafeine-vitamine-c':dict(p=[P('patchs-yeux-cafeine-3',.5,.45,1.03,v=1),P('patchs-yeux-cafeine-4',.5,.52,1.02)],m=[(1, 0.48, 0.8, 1.62), (1, 0.6, 0.5, 1.4), (1, 0.55, 0.8, 1.5), (1, 0.7, 0.62, 1.5)],e=0),
'patchs-yeux-niacinamide-acide-hyaluronique':dict(p=[P('patchs-yeux-niacinamide-3',.52,.48,1.02,v=1),P('patchs-yeux-niacinamide-7',.5,.5,1.,plat=1)],m=[(1, 0.36, 0.52, 1.7), (1, 0.64, 0.36, 1.7), (1, 0.42, 0.7, 1.6)],e=0),
}
