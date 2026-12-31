# Nouveaux flacons : photos retravaillées (31/12/2026)
src.png = photo envoyée par Guillaume (Sérum Peptides, étiquette goutte). b.png (cadrage 572,252 → 964,1268) → sr.py (Real-ESRGAN x4, v9-sources) → b4.png → prep.py (contour repris de serum-peptides-detoure.webp, textes rebâtis depuis l'original car l'agrandissement les déforme) → scene.py (lumière, ombres, décors pêche et ivoire, PNG détouré). Montré, attend son avis.

31/12, 12 h 12, règle de Guillaume : photo de flacon = fond à la COULEUR DE LA GAMME (o·boost bleu), pas pêche. scene_gammes.py : une ligne par gamme dans GAMMES (jaune o·hydraline, lilas o·care, rose pâle o·répare à ajouter à la réception des photos).

## duo/ : étui + flacon Sérum Peptides (31/12/2026)
Trois scènes (socle bleu 4:5, bleu avec lumière de fenêtre 1:1, ivoire 1:1) et un détouré transparent, envoyés à Guillaume, pas encore validés, rien sur le site.
Ordre : agrandir ×4 le recadrage (480,720)-(1500,2000) de src.jpg en b4.png (sr.py), masque.py, prep.py (nettoyage, contours → duo.npz), scene.py. Les ombres au sol sont celles de sa photo. Source ici 1942×2576 ; son original fait 3000×3980.

## bienfaits/ : Sérum Peptides seul + 3 bienfaits (31/12/2026)
Visuel 4:5 envoyé à Guillaume, pas encore validé, rien sur le site. scene.py (fond.png) puis r.js (v.html → v.png) ; tex.png = texture-serum-anti-age-peptides.jpg du dépôt (sa vraie texture, dans les gouttes). Aucun pourcentage : chiffres du test à vérifier avec le labo.

## pouvoirs/ : texture du Sérum Peptides, « Le pouvoir des peptides » (31/12/2026)
Visuel 4:5 envoyé à Guillaume, pas encore validé, rien sur le site. src.png = sa photo (1254 px), agrandie x4 par sr.py en s4.png, puis scene.py (fond.png) et r.js (v.png). Couleur de la matière inchangée ; seuls les reflets blancs prennent un peu le bleu.

## pouvoirs/anim et pouvoirs/enrichie (31/12/2026)
Guillaume : « la photo de la texture mérite encore plus d'explication et de bénéfices, on peut même faire en animation ». Envoyés, pas encore validés, rien sur le site.
- anim : 23 s, muet, 3:4 (fiche, champ gallery_videos) et 9:16 (TikTok, Reels). txt.js (textes) → flacon.py (plan final) → `film.py fiche|story 0 690 sortie.mp4`, puis réencodage léger. `film.py fiche test 2.4,8` = images d'essai. Mouvement = caméra + ondulation très légère de sa photo.
- enrichie : image 4:5 avec Hexapeptide-11 et 5 bénéfices (3 pour les peptides, 2 pour les autres actifs).

## visage/ : visage + sérum sur la joue + 92 % (31/12/2026)
Demandé par Guillaume d'après un visuel d'une autre marque (carré blanc + chiffre) ; ici une goutte à la place du carré. Envoyé, pas encore validé, rien sur le site.
Visage = ba-sig-creme-jour-hydratante-anti-age-2-apres.jpg (900x1200, « après » de la Crème de Jour : ne pas laisser les deux en ligne en même temps, ou demander une autre photo), simple agrandissement sans IA. Texture = sa photo du Sérum Peptides (mat.npz écrit par pouvoirs/anim/film.py).
92 % = « Après 1 mois » du champ efficacy ; seul des trois chiffres possible avec 50 volontaires (46/50), 89 et 97 sont impairs.

## Série pour TOUS les soins (31/12/2026, 18 h, Guillaume : « il faut faire les photos comme tout à l'heure pour tous les autres produits, dans l'ordre »)
Quatre visuels par soin : étui + flacon, flacon + bienfaits, texture + pouvoirs, visage + satisfaction. Il faut SA photo du nouvel étui + flacon pour les deux premiers ; la texture est déjà dans le dépôt pour 26 soins.
Ordre proposé : o·boost visage (crème peptides, contour peptides, vitamine C, correcteur, caféine, gel contour), puis o·care, o·hydraline, o·répare, cheveux ensuite. Fond = couleur de la gamme.
- creme-peptides/ : texture faite (scene.py part de formule4k-<id>-4096.webp, ombre refaite) ; envoyée, attend son avis. Reste : photos étui + flacon.
Les chiffres : 50 volontaires = pourcentage pair (crème peptides : 92 % à 3 semaines ; 95 et 99 impossibles).
- **Ordre corrigé par Guillaume (18 h 15) : « dans l'ordre des produits visage, le sérum aux prébiotiques », donc l'ordre des SÉRUMS/soins de la page Soins visage, pas gamme par gamme.** Pour chaque soin, les 5 photos de référence = étui + flacon (ivoire, lumière de fenêtre, socle) et flacon seul (socle, ivoire), fond à la couleur de la gamme.
- serum-prebiotiques/ : texture lilas faite (gelée transparente), envoyée, attend son avis. Flacon à PIPETTE transparent : impossible de partir des photos des peptides ; photos étui + flacon et flacon seul demandées le 31/12.
- **serum-prebiotiques/ COMPLET (31/12, 18 h 40), envoyé, attend son avis, rien sur le site** : 5 photos + animation 23 s (fiche 3:4, story 9:16). Modèle pour les flacons à PIPETTE transparents : solo/ et duo/ = src.jpg, recadrages (700,1130)-(1240,2290) et (480,720)-(1500,2020) agrandis x4 (sr.py → b4.png), prep.py (contours géométriques, petits textes repris de l'original, culot du duo nettoyé car la photo d'origine y est cassée, masque de verre V), scene.py (le verre laisse voir le décor : photo ÷ son fond × décor). anim/ : txt.js → flacon.py → film.py → go.sh, puis hqdn3d + crf 24. Même étui que les Peptides : même gabarit de contour.
- **serum-cafeine/ COMPLET (31/12, 19 h 25), envoyé, attend son avis, rien sur le site** : 5 photos bleues/ivoire + animation 23 s. Modèle pour les flacons à POMPE transparents (bec de pompe = courbe tracée à la main dans prep.py, le blanc se confond avec le fond). Petite feuille du logo [o.boost] de l'étui à protéger du lissage (cercle 438,2020 r 92). Suite : Vitamine C, Correcteur, alternative au Rétinol.
- **serum-correcteur/ COMPLET (31/12, 19 h 55), envoyé, attend son avis, rien sur le site** : 5 photos + animation 23 s. Modèle pour les flacons OPAQUES à pompe : seul le culot est en verre (V sous la courbe yc), petits textes repris uniquement autour de l'encre (sinon bord de goutte crénelé), animation = matière opaque (ombre plus forte, pas de caustique). Il a sauté la Vitamine C : à faire, avec l'alternative au Rétinol.
