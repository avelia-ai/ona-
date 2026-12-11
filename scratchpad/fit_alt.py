# Bloc « Pensés aussi pour vous » des fiches produits (champ fit.alt de products.json).
# Relancer : python3 -I scratchpad/fit_alt.py (depuis la racine du dépôt).
# Règles : soins du même univers (visage / regard / cheveux), question courte sur un signe visible,
# pas d'allégation « sans X », pas de promesse médicale.
import json

SN = {
 'serum-anti-age-peptides': 'Sérum Peptides',
 'huile-fortifiante-romarin': 'Huile Romarin',
 'masque-cheveux-keratine': 'Masque Kératine',
 'shampoing-keratine': 'Shampoing Kératine',
 'shampoing-boucles': 'Shampoing Boucles',
 'apres-shampoing-hydratant': 'Après-shampoing Hydratant',
 'shampoing-sec-quick-refresh': 'Shampoing Sec',
 'apres-shampoing-agrumes': 'Après-shampoing Agrumes',
 'shampoing-doux-hydratant': 'Shampoing Doux',
 'gommage-cuir-chevelu-romarin-menthe': 'Gommage Cuir chevelu',
 'brume-capillaire-keratine': 'Brume Kératine',
 'serum-cuir-chevelu-revitalisant': 'Sérum Cuir chevelu',
 'creme-anti-age-peptides': 'Crème Peptides',
 'serum-gelee-prebiotiques': 'Sérum Prébiotiques',
 'serum-booster-cafeine': 'Sérum Caféine',
 'serum-vitamine-c-boost': 'Sérum Vitamine C',
 'serum-correcteur-pigmentation': 'Sérum Pigmentation',
 'serum-alternatif-retinol': 'Sérum alternatif Rétinol',
 'creme-contour-yeux-lissante': 'Contour Lissant',
 'gel-contour-yeux-hydratation-booster': 'Contour Hydratation',
 'creme-contour-yeux-peptides': 'Contour Peptides',
 'serum-contour-yeux-retinol': 'Contour alternatif Rétinol',
 'creme-contour-cannabidiol': 'Contour Cannabidiol',
 'patchs-yeux-hydrogel-anti-fatigue': 'Patchs Anti-fatigue',
 'patchs-yeux-cafeine-vitamine-c': 'Patchs Caféine',
 'patchs-yeux-niacinamide-acide-hyaluronique': 'Patchs Niacinamide',
 'peeling-visage-aha': 'Peeling AHA',
 'serum-niacinamide': 'Sérum Niacinamide',
 'serum-hydratant-reparateur': 'Sérum Hydratant',
 'creme-onctueuse-nourrissante': 'Crème Onctueuse',
 'creme-alternative-retinol': 'Crème alternative Rétinol',
 'soin-hydratant-cheveux-boucles': 'Soin Boucles 3 en 1',
 'brume-capillaire-anti-frisottis': 'Brume Anti-frisottis',
 'creme-anti-rides-acide-hyaluronique': 'Crème Acide hyaluronique',
 'brume-visage-prebiotiques-acide-hyaluronique': 'Brume Prébiotiques',
 'creme-jour-hydratante-anti-age': 'Crème de Jour',
}

A = {
 # ── Visage : sérums
 'serum-anti-age-peptides': [('serum-vitamine-c-boost', 'Teint terne ?'), ('serum-niacinamide', 'Taches, teint irrégulier ?'), ('serum-gelee-prebiotiques', 'Peau réactive ?')],
 'serum-gelee-prebiotiques': [('serum-hydratant-reparateur', 'Peau sèche, tiraillements ?'), ('serum-vitamine-c-boost', 'Teint terne ?'), ('serum-anti-age-peptides', 'Premières rides ?')],
 'serum-booster-cafeine': [('serum-vitamine-c-boost', "Envie d'éclat ?"), ('serum-anti-age-peptides', 'Rides, fermeté ?'), ('serum-hydratant-reparateur', 'Peau déshydratée ?')],
 'serum-vitamine-c-boost': [('serum-booster-cafeine', 'Traits tirés, mine fatiguée ?'), ('serum-correcteur-pigmentation', 'Taches brunes ?'), ('serum-anti-age-peptides', 'Rides, fermeté ?')],
 'serum-correcteur-pigmentation': [('serum-niacinamide', 'Pores, teint irrégulier ?'), ('serum-vitamine-c-boost', 'Teint terne ?'), ('peeling-visage-aha', 'Grain de peau irrégulier ?')],
 'serum-alternatif-retinol': [('serum-anti-age-peptides', 'Fermeté avant tout ?'), ('serum-gelee-prebiotiques', 'Peau réactive ?'), ('serum-vitamine-c-boost', 'Teint terne ?')],
 'serum-niacinamide': [('serum-correcteur-pigmentation', 'Taches marquées ?'), ('serum-gelee-prebiotiques', 'Peau réactive ?'), ('serum-vitamine-c-boost', 'Teint terne ?')],
 'serum-hydratant-reparateur': [('serum-gelee-prebiotiques', 'Imperfections ?'), ('serum-anti-age-peptides', 'Rides, fermeté ?'), ('serum-booster-cafeine', 'Mine fatiguée ?')],
 'peeling-visage-aha': [('serum-niacinamide', 'Pores visibles ?'), ('serum-correcteur-pigmentation', 'Taches brunes ?'), ('serum-vitamine-c-boost', 'Teint terne ?')],
 'brume-visage-prebiotiques-acide-hyaluronique': [('serum-hydratant-reparateur', 'Besoin d\'un sérum hydratant ?'), ('creme-jour-hydratante-anti-age', 'Une crème légère le jour ?'), ('serum-gelee-prebiotiques', 'Peau réactive ?')],
 # ── Visage : crèmes
 'creme-anti-age-peptides': [('creme-alternative-retinol', 'Rides marquées ?'), ('creme-onctueuse-nourrissante', 'Peau très sèche ?'), ('creme-jour-hydratante-anti-age', 'Texture plus légère ?')],
 'creme-alternative-retinol': [('creme-anti-age-peptides', 'Fermeté avant tout ?'), ('creme-anti-rides-acide-hyaluronique', 'Ridules de déshydratation ?'), ('creme-onctueuse-nourrissante', 'Peau très sèche ?')],
 'creme-onctueuse-nourrissante': [('creme-jour-hydratante-anti-age', 'Texture plus légère ?'), ('creme-anti-age-peptides', 'Perte de fermeté ?'), ('creme-anti-rides-acide-hyaluronique', 'Rides et sécheresse ?')],
 'creme-anti-rides-acide-hyaluronique': [('creme-anti-age-peptides', 'Perte de fermeté ?'), ('creme-alternative-retinol', 'Rides marquées ?'), ('creme-onctueuse-nourrissante', 'Peau très sèche ?')],
 'creme-jour-hydratante-anti-age': [('creme-onctueuse-nourrissante', 'Peau très sèche ?'), ('creme-anti-rides-acide-hyaluronique', 'Rides installées ?'), ('creme-anti-age-peptides', 'Perte de fermeté ?')],
 # ── Regard
 'creme-contour-yeux-lissante': [('creme-contour-yeux-peptides', 'Rides et fermeté ?'), ('patchs-yeux-hydrogel-anti-fatigue', 'Coup de fatigue express ?'), ('gel-contour-yeux-hydratation-booster', 'Contour déshydraté ?')],
 'gel-contour-yeux-hydratation-booster': [('creme-contour-yeux-lissante', 'Ridules ?'), ('patchs-yeux-cafeine-vitamine-c', 'Cernes du matin ?'), ('creme-contour-cannabidiol', 'Contour sensible ?')],
 'creme-contour-yeux-peptides': [('serum-contour-yeux-retinol', 'Ridules marquées ?'), ('gel-contour-yeux-hydratation-booster', 'Contour déshydraté ?'), ('patchs-yeux-niacinamide-acide-hyaluronique', "Coup d'éclat express ?")],
 'serum-contour-yeux-retinol': [('creme-contour-yeux-peptides', 'Perte de fermeté ?'), ('creme-contour-cannabidiol', 'Contour sensible ?'), ('creme-contour-yeux-lissante', 'Poches ?')],
 'creme-contour-cannabidiol': [('gel-contour-yeux-hydratation-booster', 'Contour déshydraté ?'), ('creme-contour-yeux-peptides', 'Rides et fermeté ?'), ('patchs-yeux-hydrogel-anti-fatigue', 'Regard fatigué ?')],
 'patchs-yeux-hydrogel-anti-fatigue': [('patchs-yeux-cafeine-vitamine-c', 'Cernes du matin ?'), ('patchs-yeux-niacinamide-acide-hyaluronique', 'Ridules ?'), ('creme-contour-yeux-lissante', 'Un soin chaque jour ?')],
 'patchs-yeux-cafeine-vitamine-c': [('patchs-yeux-hydrogel-anti-fatigue', 'Poches, regard fatigué ?'), ('patchs-yeux-niacinamide-acide-hyaluronique', 'Ridules ?'), ('gel-contour-yeux-hydratation-booster', 'Un soin chaque jour ?')],
 'patchs-yeux-niacinamide-acide-hyaluronique': [('patchs-yeux-cafeine-vitamine-c', 'Cernes du matin ?'), ('patchs-yeux-hydrogel-anti-fatigue', 'Regard fatigué ?'), ('creme-contour-yeux-peptides', 'Un soin chaque jour ?')],
 # ── Cheveux
 'huile-fortifiante-romarin': [('serum-cuir-chevelu-revitalisant', 'Texture non grasse ?'), ('masque-cheveux-keratine', 'Longueurs abîmées ?'), ('gommage-cuir-chevelu-romarin-menthe', 'Cuir chevelu chargé ?')],
 'masque-cheveux-keratine': [('brume-capillaire-keratine', 'Un soin express ?'), ('huile-fortifiante-romarin', 'Cuir chevelu à fortifier ?'), ('soin-hydratant-cheveux-boucles', 'Cheveux bouclés ?')],
 'shampoing-keratine': [('shampoing-doux-hydratant', 'Lavage tout doux ?'), ('shampoing-boucles', 'Cheveux bouclés ?'), ('gommage-cuir-chevelu-romarin-menthe', 'Cuir chevelu chargé ?')],
 'shampoing-boucles': [('shampoing-doux-hydratant', 'Cheveux lisses et secs ?'), ('shampoing-keratine', 'Manque de volume ?'), ('soin-hydratant-cheveux-boucles', 'Définir vos boucles ?')],
 'apres-shampoing-hydratant': [('apres-shampoing-agrumes', 'Envie de fraîcheur ?'), ('masque-cheveux-keratine', 'Cheveux très abîmés ?'), ('soin-hydratant-cheveux-boucles', 'Cheveux bouclés ?')],
 'shampoing-sec-quick-refresh': [('gommage-cuir-chevelu-romarin-menthe', 'Cuir chevelu chargé ?'), ('shampoing-doux-hydratant', 'Un lavage doux ?'), ('serum-cuir-chevelu-revitalisant', 'Racines fatiguées ?')],
 'apres-shampoing-agrumes': [('apres-shampoing-hydratant', 'Cheveux secs ?'), ('masque-cheveux-keratine', 'Cheveux abîmés ?'), ('brume-capillaire-keratine', 'Un soin express ?')],
 'shampoing-doux-hydratant': [('shampoing-keratine', 'Manque de volume ?'), ('shampoing-boucles', 'Cheveux bouclés ?'), ('gommage-cuir-chevelu-romarin-menthe', 'Cuir chevelu chargé ?')],
 'gommage-cuir-chevelu-romarin-menthe': [('serum-cuir-chevelu-revitalisant', 'Racines fatiguées ?'), ('huile-fortifiante-romarin', 'Rituel à l\'huile ?'), ('shampoing-sec-quick-refresh', 'Entre deux lavages ?')],
 'brume-capillaire-keratine': [('brume-capillaire-anti-frisottis', 'Frisottis ?'), ('masque-cheveux-keratine', 'Soin intense ?'), ('huile-fortifiante-romarin', 'Cuir chevelu à fortifier ?')],
 'serum-cuir-chevelu-revitalisant': [('huile-fortifiante-romarin', 'Rituel à l\'huile ?'), ('gommage-cuir-chevelu-romarin-menthe', 'Cuir chevelu chargé ?'), ('shampoing-keratine', 'Manque de volume ?')],
 'soin-hydratant-cheveux-boucles': [('brume-capillaire-anti-frisottis', 'Frisottis en journée ?'), ('shampoing-boucles', 'Un lavage dédié ?'), ('masque-cheveux-keratine', 'Cheveux abîmés ?')],
 'brume-capillaire-anti-frisottis': [('soin-hydratant-cheveux-boucles', 'Définir vos boucles ?'), ('brume-capillaire-keratine', 'Cheveux lisses ?'), ('apres-shampoing-hydratant', 'Cheveux secs ?')],
}

BAN = ['sans ', 'cliniquement', 'guérit', 'traite']
p = 'products.json'
d = json.load(open(p))
byid = {x['id']: x for x in d['products']}
cat = lambda q: q.get('category', 'visage') if q.get('category', 'visage') != 'yeux' else 'yeux'
done = 0
for pid, alts in A.items():
    x = byid[pid]
    out = []
    for aid, q in alts:
        assert aid in byid and aid != pid, (pid, aid)
        y = byid[aid]
        if x.get('category', 'visage') == 'cheveux':
            assert y.get('category') == 'cheveux', (pid, aid)
        else:
            assert y.get('category', 'visage') in ('visage', 'yeux'), (pid, aid)
        for w in BAN:
            assert w not in q.lower(), (pid, q)
        out.append({'id': aid, 'if': q, 'name': SN[aid]})
    f = x.get('fit') or {}
    f['alt'] = out
    x['fit'] = f
    done += 1
missing = [q['id'] for q in d['products'] if not q['id'].startswith('carte-cadeau') and q['id'] not in A]
assert not missing, missing
open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print('fit.alt écrit pour', done, 'soins')
