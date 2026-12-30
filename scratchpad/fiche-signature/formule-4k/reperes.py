"""« La formule », tous les soins — étape 3 : repères, chiffres clés et lumière de scène -> formule.json (lu par seo.js)
Chiffres : uniquement des faits vérifiés (liste d'ingrédients du soin, étude citée ou chimie de la molécule). Un actif sans chiffre honnête porte l'étoile d'or.
A : un repère par actif, dans l'ordre des actifs de la fiche. r = anneaux (x,y,rayon) posés sur de vraies bulles ou de vrais plis ; l = loupe (x,y,grossissement) ; m = numéro ; p = 1 : l'actif est porté par le contour doré."""
import json,sys,os,cv2,numpy as np
R='/home/claude/ona-/';D=os.path.dirname(os.path.abspath(__file__))
HA2=('2','tailles de molécule',"La grande retient l'eau en surface ; la petite pénètre mieux les couches superficielles.")
HA1=('76',"femmes dans l'étude","Une crème à l'acide hyaluronique, comparée à la même sans lui, pendant 60 jours.")
F={
 'Hexapeptide-11':('6','acides aminés',"Une chaîne courte, isolée à l'origine dans la levure."),
 'Acide hyaluronique':HA2,
 'Aloe vera':('1er','ingrédient de la formule',"La base du soin : du jus d'aloès, avant même l'eau."),
 'Vitamines C & E':('C + E','le duo antioxydant','La vitamine C aide la vitamine E à se régénérer.'),
 'Glycérine':('3',"points d'accroche pour l'eau","Chaque molécule porte trois groupes qui captent l'eau et la retiennent."),
 'Lysat de Lactobacillus':('30',"jours d'étude","Le temps qu'il a fallu pour mesurer moins de perte d'eau et moins de rougeurs."),
 'Caféine':('1 %','de caféine',"Une dose précise, inscrite noir sur blanc dans la formule."),
 'Vitamine C':('2','formes de vitamine C',"L'une se fond dans l'eau, l'autre dans les huiles : elles se complètent."),
 'Acide férulique':('3','antioxydants réunis','Il aide les vitamines C et E, fragiles par nature, à rester stables.'),
 'Alpha-arbutine':('40 %','de mélanine produite, contre 100 % sans elle','Mesuré en laboratoire, sur un modèle de peau humaine.'),
 'Bidens Pilosa':('2','fibres de soutien étudiées',"Le collagène et l'élastine, qui donnent à la peau sa tenue."),
 'Acide lactique':('2e','ingrédient de la formule',"Juste après l'eau : l'AHA doux est le cœur du soin."),
 'Niacinamide':('5 %','de vitamine B3',"La même concentration que dans l'étude."),
 'Bisabolol':('Bio','la molécule apaisante','Celle qui fait la réputation de la camomille.'),
 'Huile de tournesol':('2e','ingrédient de la formule',"Juste après l'eau : une huile bio, proche des lipides de la peau."),
 'Karité & argan':('2','corps gras végétaux bio',"Le beurre enveloppe, l'huile assouplit."),
 'Karité & jojoba':('2','corps gras végétaux bio',"Le beurre enveloppe, l'huile se fond dans la peau."),
 'Sucres prébiotiques':('2','sucres nourriciers','Rhamnose et glucose, choisis pour la flore de la peau.'),
 "Marron d'Inde":('Bio',"l'extrait de graine","La graine du marronnier, choisie pour le contour de l'œil."),
 'Thé blanc & sauge':('2','plantes bio','Deux extraits de feuilles, pour une sensation fraîche.'),
 'Chanvre & cannabidiol':('3e','ingrédient de la formule',"L'huile de graines de chanvre bio, complétée par le cannabidiol."),
 'Annona Cherimola':('3e','ingrédient du patch',"Juste après l'eau et la glycérine : un fruit cultivé dans les Andes."),
 'Rooibos':('✦','la feuille rouge',"Une plante d'Afrique du Sud, infusée comme un thé."),
 'Panthénol':('B5','la provitamine','Dans la peau, elle se transforme en vitamine B5.'),
 'Rose & fleur de grenade':('2','fleurs en extrait','La rose de France et la fleur de grenadier.'),
 'Huile essentielle de romarin':('✦','la plante des racines','Son parfum herbacé signe tout le rituel.'),
 'Menthe poivrée':('✦','le frisson du menthol','Il réveille les capteurs du froid : la peau se sent fraîche, sans refroidir.'),
 "Huile d'argan":('80 %',"d'acides gras insaturés, environ","C'est ce qui la rend si souple et si nourrissante."),
 'Kératine hydrolysée':('1re','protéine du cheveu',"C'est elle qui compose l'essentiel de la fibre."),
 'Protéines de blé':('✦','des fragments très fins',"Assez petits pour entrer dans la fibre et y retenir l'eau."),
 'Protéine de riz hydrolysée':('✦','des fragments très fins',"Assez légers pour gainer la boucle sans l'alourdir."),
 'Huile de coco':('50 %',"d'acide laurique, environ",'Un acide gras court, qui se glisse au cœur du cheveu.'),
 'Graines de lin & raisin':('2','extraits végétaux','La graine et le fruit, pour gainer la boucle.'),
 'Amidon':('3e','ingrédient de la formule',"La poudre qui boit l'excès de sébum, puis s'en va au brossage."),
 'Rhodiola & échinacée':('2','plantes toniques','Une racine des montagnes et une fleur des prairies.'),
 'Citron & orange douce':('2','huiles essentielles',"Tirées de l'écorce des fruits : c'est là que vit leur parfum."),
 'Ginkgo & bardane':('2','plantes bio','Une feuille et une racine, pour un lavage en douceur.'),
 'Noyau de cerise':('100 %',"d'origine végétale",'Une poudre fine de coque de cerise, à la place des microbilles.'),
 'Algue Furcellaria':('✦','une algue rouge',"Son extrait se dépose en voile sur la fibre."),
 'Ortie bio':('Bio',"l'extrait de feuille",'Une plante des rituels capillaires depuis toujours.'),
}
COURT={'Acide hyaluronique':'Hyaluronique','Huile essentielle de romarin':'Romarin',"Huile d'argan":'Argan','Kératine hydrolysée':'Kératine','Protéine de riz hydrolysée':'Riz','Protéines de blé':'Blé','Huile de coco':'Coco','Vitamines C & E':'Vit. C & E','Rose & fleur de grenade':'Rose & grenade','Chanvre & cannabidiol':'Chanvre','Lysat de Lactobacillus':'Ferment','Menthe poivrée':'Menthe','Graines de lin & raisin':'Lin & raisin','Rhodiola & échinacée':'Rhodiola','Citron & orange douce':'Agrumes','Noyau de cerise':'Cerise','Algue Furcellaria':'Algue','Annona Cherimola':'Annona','Sucres prébiotiques':'Prébiotiques'}
W=lambda n,t:(n,'ingrédient de la formule',t)
X={ # exceptions, vérifiées dans la liste d'ingrédients de chaque soin
 ('serum-anti-age-peptides','Aloe vera'):('1er','ingrédient de la formule',"La base du sérum : du jus d'aloès, avant même l'eau."),
 ('peeling-visage-aha','Acide hyaluronique'):HA1,('patchs-yeux-hydrogel-anti-fatigue','Acide hyaluronique'):HA1,('patchs-yeux-niacinamide-acide-hyaluronique','Acide hyaluronique'):HA1,('serum-cuir-chevelu-revitalisant','Acide hyaluronique'):HA1,
 ('patchs-yeux-niacinamide-acide-hyaluronique','Niacinamide'):('B3','la vitamine du teint',"Celle que l'on associe à un teint plus net."),
 ('patchs-yeux-cafeine-vitamine-c','Caféine'):('11',"femmes dans l'étude",'Un patch à la caféine, porté pendant 4 semaines.'),
 ('patchs-yeux-cafeine-vitamine-c','Vitamine C'):('✦',"l'éclat, en version stable","Une forme de vitamine C qui supporte bien l'eau de l'hydrogel."),
 ('shampoing-boucles','Aloe vera'):W('4e',"Du jus d'aloès, au cœur de la base lavante."),
 ('brume-capillaire-anti-frisottis','Aloe vera'):W('3e',"Du jus d'aloès bio, juste après l'eau et la glycérine."),
 ('serum-cuir-chevelu-revitalisant','Acide lactique'):('2e','ingrédient de la formule',"Juste après l'eau : l'AHA doux est le cœur du soin."),
 ('brume-capillaire-keratine','Acide lactique'):('✦','une acidité douce','Les écailles du cheveu aiment les soins légèrement acides.'),
 ('shampoing-doux-hydratant','Aloe vera'):W('1er',"La base du shampoing : du jus d'aloès, avant même l'eau."),
}
TH={ # lumière de la scène : centre, milieu, bords · ombre · bords du verre
 'serum-anti-age-peptides':['#fffaf7','#fdf0ea','#f7dfd6','#60162a'],'creme-anti-age-peptides':['#fffaf7','#fdefe9','#f6dcd3','#6b2a36'],'creme-contour-yeux-peptides':['#fffaf7','#fdefe9','#f6dcd3','#6b2a36'],
 'serum-gelee-prebiotiques':['#fbf8ff','#ece4fa','#d8c9f0','#3b2d63'],'serum-booster-cafeine':['#f6fbff','#e1edfa','#c2daf2','#1f3f63'],
 'gel-contour-yeux-hydratation-booster':['#f6fbff','#e1edfa','#c2daf2','#1f3f63'],
 'serum-vitamine-c-boost':['#fffaf0','#fbebcc','#f1d6a2','#6b4a14'],'serum-correcteur-pigmentation':['#fdf3ea','#f6e2d2','#eccbb4','#6b4029'],
 'serum-contour-yeux-retinol':['#fdf8ef','#f8ecd8','#eed9b6','#5d4423'],
 'serum-alternatif-retinol':['#fdf8ef','#f8ecd8','#eed9b6','#5d4423'],'peeling-visage-aha':['#fff7f7','#fbe3e6','#f1c6ce','#6b2a3a'],
 'serum-niacinamide':['#fdf5fa','#f5dfeb','#e6bfd4','#5a2a4c'],'serum-hydratant-reparateur':['#fffaf8','#fdeee9','#f7dad2','#6b2a36'],
 'creme-contour-cannabidiol':['#fbeeed','#f4dcdb','#e8c0c2','#6a2c3a'],
 'serum-cuir-chevelu-revitalisant':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],
 'shampoing-doux-hydratant':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],
 'apres-shampoing-agrumes':['#f8f4fe','#e9e0f8','#d3c3ed','#3b2d63'],
 'apres-shampoing-hydratant':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],
 'shampoing-boucles':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],
 'huile-fortifiante-romarin':['#fffaf0','#fbebcc','#f1d6a2','#6b4a14'],
 'soin-hydratant-cheveux-boucles':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],
 'creme-onctueuse-nourrissante':['#fbeeed','#f4dcdb','#e8c0c2','#6a2c3a'],'creme-contour-yeux-lissante':['#fff7f8','#fae6ea','#efccd4','#6b2a3a'],'creme-jour-hydratante-anti-age':['#fffbef','#fbf0cd','#f2dda3','#6b4a14'],'creme-anti-rides-acide-hyaluronique':['#f8f4fe','#e9e0f8','#d3c3ed','#3b2d63'],'creme-alternative-retinol':['#fcf2e2','#f5e3c8','#e9cda4','#63431c']}
M={
 'serum-gelee-prebiotiques':dict(macro=[.735,.37,.44],alt="une gelée transparente, piquée de bulles",A=[
   dict(r=[[.697,.290,.047]],l=[.697,.290,2.0],m=[.585,.205]),dict(r=[[.781,.461,.044],[.740,.581,.024]],l=[.775,.478,2.0],m=[.885,.575]),dict(p=1,l=[.275,.772,2.1],m=[.13,.70])]),
 'serum-booster-cafeine':dict(macro=[.72,.45,.44],alt="un gel limpide, piqué de bulles d'air",A=[
   dict(r=[[.763,.430,.051],[.699,.508,.026]],l=[.755,.435,1.95],m=[.625,.335]),dict(p=1,l=[.240,.652,1.9],m=[.13,.43])]),
 'gel-contour-yeux-hydratation-booster':dict(macro=[.44,.40,.42],alt="un gel cristallin, piqué de fines bulles",A=[
   dict(r=[[.438,.357,.056],[.328,.345,.028]],l=[.425,.357,1.9],m=[.525,.255]),dict(r=[[.430,.648,.031]],l=[.430,.648,2.3],m=[.335,.72]),dict(r=[[.594,.414,.024],[.609,.388,.017]],l=[.598,.405,2.5],m=[.70,.355]),dict(p=1,l=[.785,.690,2.0],m=[.86,.72])]),
 'serum-vitamine-c-boost':dict(macro=[.36,.41,.36],alt="un fluide transparent aux reflets satinés",A=[
   dict(r=[[.416,.359,.027],[.331,.437,.024]],l=[.378,.395,2.6],m=[.505,.425]),dict(r=[[.551,.516,.025]],l=[.551,.516,2.7],m=[.655,.60]),dict(r=[[.404,.669,.025],[.338,.718,.019]],l=[.375,.690,2.6],m=[.495,.735])]),
 'serum-correcteur-pigmentation':dict(macro=[.50,.66,.44],alt="un sérum nacré, ivoire et satiné",A=[
   dict(r=[[.526,.765,.029],[.572,.717,.023]],l=[.547,.742,2.3],m=[.675,.80]),dict(r=[[.405,.574,.026],[.426,.495,.023]],l=[.415,.535,2.3],m=[.295,.455]),dict(p=1,l=[.800,.560,1.9],m=[.90,.33])]),
 'peeling-visage-aha':dict(macro=[.42,.36,.40],alt="un gel limpide, constellé de microbulles",A=[
   dict(r=[[.392,.326,.043]],l=[.392,.326,2.1],m=[.515,.235]),dict(r=[[.701,.446,.026]],l=[.695,.446,2.5],m=[.80,.36]),dict(p=1,l=[.582,.549,2.5],m=[.17,.70])]),
 'serum-niacinamide':dict(macro=[.55,.60,.46],alt="un gel translucide, traversé de bulles",A=[
   dict(r=[[.590,.600,.078]],l=[.600,.600,1.75],m=[.755,.50]),dict(p=1,l=[.553,.270,2.0],m=[.18,.24])]),
 'creme-anti-age-peptides':dict(macro=[.33,.62,.46],alt="une crème rose, onctueuse et brillante",A=[
   dict(r=[[.895,.247,.032]],l=[.845,.262,2.1],m=[.93,.36]),dict(r=[[.268,.733,.042],[.388,.722,.030]],l=[.325,.722,2.0],m=[.445,.665]),dict(r=[[.455,.200,.040],[.300,.262,.032]],l=[.385,.232,2.0],m=[.445,.33]),dict(p=1,l=[.430,.570,1.9],m=[.62,.60])]),
 'creme-contour-yeux-peptides':dict(macro=[.36,.46,.44],alt="une crème rose tendre, lisse et soyeuse",A=[
   dict(r=[[.262,.362,.040],[.372,.335,.028]],l=[.305,.360,2.0],m=[.375,.435]),dict(r=[[.470,.500,.036],[.572,.485,.026]],l=[.515,.490,2.1],m=[.625,.565]),dict(p=1,l=[.270,.670,1.9],m=[.19,.70])]),
 'serum-contour-yeux-retinol':dict(macro=[.42,.56,.46],alt="une émulsion blanche, fluide et satinée",A=[
   dict(r=[[.165,.565,.040],[.262,.528,.028]],l=[.205,.555,2.0],m=[.300,.630]),dict(r=[[.615,.355,.034],[.525,.430,.026]],l=[.575,.385,2.0],m=[.690,.420]),dict(r=[[.600,.695,.030],[.512,.752,.024]],l=[.560,.720,2.0],m=[.480,.655]),dict(p=1,l=[.850,.400,1.9],m=[.800,.240])]),
 'creme-contour-cannabidiol':dict(macro=[.42,.48,.46],alt="une crème blanche, ronde et veloutée",A=[
   dict(r=[[.225,.430,.040],[.322,.362,.028]],l=[.270,.400,2.0],m=[.365,.470]),dict(r=[[.335,.610,.036],[.425,.637,.024]],l=[.375,.615,2.1],m=[.475,.555]),dict(p=1,l=[.560,.290,1.9],m=[.520,.180]),dict(r=[[.610,.425,.034],[.700,.365,.024]],l=[.655,.395,2.1],m=[.600,.525])]),
 'soin-hydratant-cheveux-boucles':dict(macro=[.44,.55,.46],alt="un soin crème blanc, dense et brillant",A=[
   dict(r=[[.195,.505,.040],[.275,.435,.026]],l=[.230,.475,2.0],m=[.345,.525]),dict(p=1,l=[.640,.325,1.9],m=[.550,.270]),dict(r=[[.560,.665,.036],[.690,.607,.026]],l=[.620,.640,2.1],m=[.600,.540])]),
 'serum-cuir-chevelu-revitalisant':dict(macro=[.47,.44,.42],alt="un gel limpide, animé de bulles rondes",A=[
   dict(r=[[.540,.455,.078]],l=[.535,.450,1.75],m=[.700,.385]),dict(r=[[.217,.541,.038]],l=[.225,.548,2.1],m=[.175,.665]),dict(r=[[.506,.330,.038],[.555,.362,.021]],l=[.518,.338,2.1],m=[.640,.175]),dict(p=1,l=[.800,.740,1.9],m=[.860,.760])]),
 'shampoing-doux-hydratant':dict(macro=[.45,.56,.44],alt="un gel limpide, coiffé d'une mousse blanche",A=[
   dict(r=[[.605,.635,.024],[.572,.575,.018]],l=[.590,.610,2.0],m=[.720,.690]),dict(r=[[.740,.452,.018],[.686,.432,.012]],l=[.718,.445,2.2],m=[.800,.330]),dict(p=1,l=[.205,.300,1.9],m=[.130,.280])]),
 'apres-shampoing-agrumes':dict(macro=[.42,.50,.46],alt="une crème blanche, fondante et ondulée",A=[
   dict(r=[[.330,.470,.040],[.430,.520,.028]],l=[.380,.500,2.0],m=[.265,.395]),dict(r=[[.500,.220,.036],[.620,.250,.026]],l=[.560,.235,2.1],m=[.665,.160]),dict(p=1,l=[.860,.660,1.9],m=[.900,.700])]),
 'apres-shampoing-hydratant':dict(macro=[.48,.48,.46],alt="une crème blanche, généreuse et soyeuse",A=[
   dict(r=[[.500,.380,.040],[.600,.330,.028]],l=[.550,.355,2.0],m=[.445,.270]),dict(r=[[.420,.680,.036],[.520,.630,.026]],l=[.470,.655,2.1],m=[.330,.770]),dict(p=1,l=[.850,.150,1.9],m=[.890,.120]),dict(r=[[.200,.560,.036],[.280,.500,.026]],l=[.240,.530,2.1],m=[.165,.450])]),
 'shampoing-boucles':dict(macro=[.45,.50,.44],alt="un gel limpide et sa mousse aux bulles fines",A=[
   dict(r=[[.412,.375,.030],[.432,.315,.018]],l=[.420,.355,2.0],m=[.300,.300]),dict(r=[[.352,.597,.026],[.348,.645,.022]],l=[.350,.620,2.1],m=[.230,.560]),dict(p=1,l=[.800,.800,1.9],m=[.860,.800])]),
 'huile-fortifiante-romarin':dict(macro=[.50,.52,.44],alt="une huile blonde, limpide et lumineuse",A=[
   dict(r=[[.492,.565,.030],[.441,.582,.022]],l=[.470,.572,2.0],m=[.355,.660]),dict(r=[[.577,.497,.026],[.591,.482,.016]],l=[.583,.490,2.1],m=[.700,.440]),dict(p=1,l=[.215,.740,1.9],m=[.150,.760])]),
 'creme-contour-yeux-lissante':dict(macro=[.38,.50,.46],alt="une crème blanche, soyeuse et satinée",A=[
   dict(p=1,l=[.235,.410,2.0],m=[.115,.45]),dict(r=[[.440,.350,.036],[.550,.300,.026]],l=[.480,.330,2.1],m=[.42,.455]),dict(r=[[.505,.535,.036],[.580,.520,.024]],l=[.530,.530,2.1],m=[.63,.44]),dict(r=[[.300,.720,.042],[.405,.690,.028]],l=[.345,.700,2.0],m=[.40,.595])]),
 'creme-jour-hydratante-anti-age':dict(macro=[.42,.50,.46],alt="une crème blanche, dense et finement striée",A=[
   dict(p=1,l=[.215,.455,2.0],m=[.13,.40]),dict(r=[[.385,.490,.040],[.300,.525,.028]],l=[.365,.495,2.1],m=[.44,.375]),dict(r=[[.355,.685,.040],[.460,.650,.030]],l=[.400,.665,2.0],m=[.56,.70])]),
 'creme-anti-rides-acide-hyaluronique':dict(macro=[.34,.52,.46],alt="une crème blanche, souple et lumineuse",A=[
   dict(p=1,l=[.250,.440,2.0],m=[.16,.40]),dict(r=[[.400,.350,.036],[.500,.292,.028]],l=[.450,.320,2.1],m=[.40,.455]),dict(r=[[.425,.655,.036],[.350,.705,.028]],l=[.390,.670,2.0],m=[.50,.55])]),
 'creme-alternative-retinol':dict(macro=[.33,.62,.46],alt="une crème blanche, onctueuse et brillante",A=[
   dict(r=[[.695,.335,.055]],l=[.695,.330,2.0],m=[.80,.43]),dict(p=1,l=[.205,.455,1.9],m=[.10,.62]),dict(r=[[.268,.733,.042],[.388,.722,.030]],l=[.325,.722,2.0],m=[.445,.665]),dict(r=[[.455,.200,.040],[.300,.262,.032]],l=[.385,.232,2.0],m=[.445,.33])]),
 'serum-alternatif-retinol':dict(macro=[.42,.52,.46],alt="un sérum crème lilas, fondant et lisse",A=[
   dict(r=[[.876,.318,.048]],l=[.840,.315,2.1],m=[.79,.45]),dict(p=1,l=[.345,.500,1.95],m=[.15,.70]),dict(r=[[.520,.540,.040],[.420,.592,.032]],l=[.475,.562,2.1],m=[.62,.455])]),
 'serum-hydratant-reparateur':dict(macro=[.36,.62,.46],alt="un sérum rose poudré, crémeux et satiné",A=[
   dict(r=[[.417,.638,.047]],l=[.417,.632,2.1],m=[.37,.50]),dict(r=[[.107,.592,.026],[.110,.664,.034]],l=[.150,.625,2.1],m=[.215,.545]),dict(p=1,l=[.610,.460,1.9],m=[.58,.255]),dict(r=[[.812,.318,.040]],l=[.800,.330,2.1],m=[.70,.42])]),
 'creme-onctueuse-nourrissante':dict(macro=[.40,.56,.46],alt="une crème blanche, riche et brillante",A=[
   dict(p=1,l=[.215,.345,2.0],m=[.155,.335]),dict(r=[[.365,.622,.043],[.468,.588,.032]],l=[.410,.608,2.0],m=[.335,.50]),dict(r=[[.560,.518,.032],[.645,.475,.024]],l=[.595,.500,2.1],m=[.52,.40]),dict(r=[[.888,.420,.032]],l=[.835,.405,2.1],m=[.80,.52])]),
}
NOM=lambda p:' '.join(x for x in(p['name'],p.get('name_line2')) if x)
def cale(P,pt):
    q=np.array(P);d=np.hypot(*(q-pt).T);return[round(float(v),4) for v in q[d.argmin()]]
if __name__=='__main__':
    S=json.load(open(R+'signature.json'))['p'];C={p['id']:p for p in json.load(open(R+'products.json'))['products']};V=json.load(open(D+'/peptides.json'));O={}
    for i,s in S.items():
        a=s.get('a') or C[i].get('science') or [];o=dict(f=[list(X.get((i,x['name'])) or F[x['name']])+([COURT[x['name']]] if x['name'] in COURT and not x.get('bar') else []) for x in a])
        if i=='serum-anti-age-peptides':o['c']={**V,'th':TH[i]}
        elif i in M:
            m=M[i];pt=json.load(open(f'/tmp/wk/p-{i}.json')) if os.path.exists(f'/tmp/wk/p-{i}.json') else json.load(open(R+'formule.json'))[i]['c']['path'];q=np.array(pt)
            assert len(a)==len(m['A']),(i,len(a),len(m['A']))
            A=[dict(lens=t['l'],**({'path':1,'mk':cale(pt,t['m'])} if t.get('p') else {'rings':t['r'],'mk':t['m']})) for t in m['A']]
            b=[q[:,0].min()-.012,q[:,1].min()-.012,q[:,0].max()+.012,q[:,1].max()+.012];o['c']=dict(tex='formule4k-'+i,box=[round(float(v),3) for v in b],macro=m['macro'],alt=f"Sa texture : {m['alt']}",th=TH[i],A=A,path=pt)
        O[i]=o
    json.dump(O,open(R+'formule.json','w'),ensure_ascii=False,separators=(',',':'));print(len(O),'soins,',sum('c' in o for o in O.values()),'avec texture,',os.path.getsize(R+'formule.json')//1024,'Ko')
