# Onaé — boutique en ligne (contexte de reprise)

Fondateur : Guillaume (« Geeyom », Avelia AI). Site : **https://www.onaeparis.fr**
**Ce fichier = l'état actuel, à lire en entier. `HISTORIQUE.md` = tout le détail daté** (chaque chantier, ses raisons, ses mots exacts) : avant de toucher à une section, `grep -n "nom de la section" HISTORIQUE.md`. En cas de contradiction, ce fichier fait foi. Tenir les deux à jour : l'état ici (court), le récit daté en haut de HISTORIQUE.md.

# ⚑ REPRENDRE ICI — 01/01/2027
**01/01/2027 : reprise dans une nouvelle conversation, branche `reprise-01-01`** (= `main` en ligne + notes + `scratchpad/flacons-2027/`). Travailler dessus ; la branche `nouvelle-palette` n'est plus utile.
**EN COURS : les photos des nouveaux flacons, un soin à la fois** (tout est dans `scratchpad/flacons-2027/LISEZMOI.md`, à lire en entier avant la première photo). Guillaume envoie 2 images (flacon seul, étui + flacon, 3000x3980, fond gris clair) et dit « pareil pour le… » → lui rendre **5 photos** (étui + flacon : socle 2400x3000, lumière de fenêtre et ivoire 2400x2400 ; flacon seul : socle et ivoire) au fond de la COULEUR DE LA GAMME (bleu o·boost, lilas o·care, jaune o·hydraline, rose pâle o·répare) + **l'animation de la texture** (23 s, sans son, « fiche » 1080x1440 et « story » 1080x1920), sans poser de question.
- Faits et envoyés : Sérum Peptides, Sérum Prébiotiques, Sérum Caféine, Correcteur de Pigmentation. Crème Peptides : visuel de texture seulement.
- **Prochains : Sérum Vitamine C, puis l'alternative au Rétinol** (photos demandées, pas encore reçues), puis la suite des soins visage.
- Rien de tout cela n'est sur le site. Avant de les y mettre : son « ok » et la date où il expédie les nouveaux flacons (on ne montre pas un flacon que la cliente ne recevra pas).
- Signalé pour ses étuis, sans réponse : « Restaure le microbiome cutané » (Prébiotiques) trop fort ; l'alpha-arbutine absente de la face avant du Correcteur.
**EN ATTENTE DE SA DATE : mettre en ligne le nouveau site** (validé le 31/12, « après le 1er janvier » ; lundi 4 janvier au matin conseillé, il a répondu « on verra après »). Le site en ligne a encore Noël : le nouveau site l'enlève. Mode d'emploi juste dessous. Proposés ensuite : e-mails et images de partage aux nouvelles couleurs, réécriture de coffrets-duos, gamme-care, carte-cadeau, fidelite.
**NOUVEAU SITE PRÊT, PAS EN LIGNE (31/12, 17 h 25)** : mis en ligne à 16 h 40 puis retiré à sa demande : « on revient à la version précédente, ça me convient mais on mettra en ligne après le 1er janvier ». Le design est donc VALIDÉ ; jour exact à confirmer avec lui. `main` = de nouveau l'état de 929286cb (avec Noël). Le nouveau site est sur la branche `nouveau-site` (305f9ba7). **Pour le mettre en ligne** : sur `main`, `git revert` du commit « Retour à la version précédente » (NE PAS fusionner `nouveau-site` : git croirait qu'elle y est déjà et ne ferait rien), garder CLAUDE.md/HISTORIQUE.md à jour, `python3 scratchpad/gen-lastmod.py`, test-36, pousser. Construite par la recette `scratchpad/palette.py` → `refonte/construire.py` → `refonte/lisible.py` (NE PLUS les relancer sur cette branche), puis `?v=` montés, Noël ôté du Bar à routines, du menu et de onae-en.css, « Hydracare » → « Hydraline », Journal à la une = burn-out. Corrige aussi en.js : la bannière intégrée de /en/ reposait le cookie anglais. Tests 36/36 fr et en. Pas encore refaits aux couleurs pêche : e-mails, images de partage. Remplace `nouvelle-palette`, `da-janvier`. Avant chaque mise en ligne : `python3 scratchpad/gen-lastmod.py`.
**Google (31/12)** : 148 pages indexées, mais 7 pages françaises (soins-visage, coffrets-duos, carte-cadeau, gamme-care, fidelite, 2 articles) écartées : Google garde pour canonique leur copie sur onaecosmetics.fr (vérifié sur soins-visage). **Guillaume : « je ne récupérerai jamais l'ancien site » : ne plus proposer IONOS ni le rachat.** Leviers : outil « Refresh Outdated Content » de Google (7 adresses envoyées par lui le 31/12), demande d'indexation, pages réécrites pour ne plus ressembler à la copie. Branche `langue-google` **en ligne le 31/12 à 15 h 45 (Guillaume : « ok »)** : arriver sur /en/ ne bascule plus le site en anglais + Soins visage réécrite (guide « Quel soin visage choisir ? », questions, « rétinol encapsulé » et « céramides » retirés : aucun soin n'en contient). À réécrire ensuite : coffrets-duos, gamme-care, carte-cadeau, fidelite. Avant chaque mise en ligne : `python3 scratchpad/gen-lastmod.py`. `seo-janvier` et `vitesse` sont en ligne depuis le 31/12, 14 h 15.
**Shampoing Sec** : sa photo à mousse a été écartée le 30/12 (vaporisé, sans rinçage : il ne mousse pas) ; attendre une photo du produit lui-même.
**En ligne sur `main` (28/12, Guillaume : « ok + corrections »)** : « La formule » sur les 36 fiches, **26 soins avec leur photo de texture** (dernier : Shampoing Boucles, 30/12, 14 h 19, gel + mousse comme le Shampoing Doux avec sat 2 et mousse (.55, 1.0, .95) ; avant : Après-shampoing Hydratant, crème d'un gris neutre comme son ombre = serre() (60, 1.) car neutre() échoue ; avant : Après-shampoing Agrumes, crème blanche = neutre() lissée ; avant : Shampoing Doux Hydratant, gel + mousse = silhouette par la couleur et option `mousse` de fin2.py ; avant : Huile Romarin, liseré blanc = silhouette par la couleur, 10 avec le film de leurs photos ; lettres « y »/« q » du nom de l'actif entières ; phrase de la Crème Anti-rides corrigée. Branche `en-attente-28-12` fusionnée, plus rien n'y attend.
1. **Liste d'ingrédients à vérifier par Guillaume** : Crème de Jour et Crème Anti-rides à l'Acide Hyaluronique ont exactement la même INCI sur le site ; comparer aux étiquettes.
2. **Nouveau logo** : recherche en cours, rien de validé → `scratchpad/logo/LISEZMOI.md` (dernières propositions : L'onde, La goutte liquide ; attend son avis).

3. **Google (28/12)** : icône du site en ligne (`favicon.ico`, `favicon-96.png`, `icon-192/512.png`, `apple-touch-icon.png`, `site.webmanifest`, balises dans `headTags` de seo.js ; adresses à ne jamais renommer ; sources `scratchpad/icones/`, A = logo ONAĒ retenu ; à refaire si le logo change). En ligne aussi (« Ok », 14 h 21) : titre de l'accueil « Onaé : cosmétiques pour peaux en burn-out | Onaé Paris », alternateName « onaeparis.fr », un seul h1 sur routine.html. `/routine.html` retirée du sitemap et en noindex (28/12) : ouverte sans `?r=`, elle renvoie vers `/#routines`. À faire par lui : lien du site en bio TikTok/YouTube, Search Console (www.onaeparis.fr, sitemap, indexation), marque « Onaé » à l'INPI classe 3 (onaecare.com vend sous le même nom), liens exacts de ses comptes.

4 bis. **Vidéos sur les fiches** (en ligne le 29/12, Guillaume : « le flacon est bon, mets en ligne ») : 3 vidéos muettes de la Crème de Jour dans le carrousel photo (texture en 2e, flacon en 6e, étui en 9e). Autre soin : champ `gallery_videos` de products.json (`src`, `at`, `sec`, `alt`) + `<src>.jpg` et `<src>-mini.jpg`, 3:4, 1080x1440, sans son, traduction de `alt` dans i18n/en.json.
4 ter. **Logo goutte seul, pour Canva** (29/12) : `scratchpad/logo/goutte/` (SVG et PNG, avec rond, goutte seule, goutte blanche d'une seule couleur à feuille découpée). Canva ne recolore que les SVG.
5. **Nouveaux flacons** (branche `flacons-nouveau-logo`) : refonte avec son logo goutte, pas de noir (« je préfère clairs, voire blancs »), 3 versions claires montrées, attend son choix → `scratchpad/flacons/LISEZMOI.md` sur cette branche.

**Guillaume doit encore**
1. Regarder la fluidité de « La formule » sur son téléphone (`/produits/serum-vitamine-c-boost`, `/produits/creme-anti-age-peptides`). Jamais vérifiée sur un vrai appareil.
2. Envoyer les **photos de texture** (taille d'origine) des 10 soins restants : les 3 patchs, brume-visage-prebiotiques-acide-hyaluronique, et 6 soins cheveux (tous sauf soin-hydratant-cheveux-boucles, serum-cuir-chevelu-revitalisant, huile-fortifiante-romarin, shampoing-doux-hydratant, apres-shampoing-agrumes, apres-shampoing-hydratant et shampoing-boucles).
3. Envoyer une autre photo de texture pour la Crème Peptides **ou** la Crème alternative au Rétinol (même cliché, l'un rose, l'autre blanc) et, s'il l'a, l'original pleine taille de la texture du Sérum Peptides (le dépôt n'a que 1200 px).
4. Envoyer une photo nette du flacon actuel de la Crème de Jour (pompe blanche, capuchon transparent, comme dans ses vidéos) : la photo principale et les vignettes montrent encore la pompe noire. « Le flacon est bon » (29/12).
5. Vérifier sur son téléphone que la vidéo de texture de la Crème de Jour démarre seule ; dire si l'avis de Paula (8/12, Crème Contour des Yeux aux Peptides), qui parle d'un « sérum », est sur le bon produit.
6. Dire si le bloc « Votre rituel, en 4 fois » (PayPal) s'affiche bien sur une fiche et dans le panier depuis la France.

**Signalé, sans réponse (ne pas insister à chaque message)**
- 50 volontaires → un pourcentage ne peut être que pair, or 48 des 102 chiffres sont impairs (30 soins) : à vérifier avec le labo.
- Économie du rituel : 37,98 € au panier (prix barrés) contre 17,98 € sur la fiche (soins achetés séparément). Proposé d'aligner le panier sur 17,98 €.
- Adresse de produit inconnue = bannière d'accueil en boucle (mettre `/banniere-noel-peptides.html` en chemin absolu dans index.html).
- Durée d'un flacon (`days`) inconnue pour tout ce qui n'est pas un sérum.
- Crème au Cannabidiol, « moins de rougeurs dès l'application » : effet immédiat sans preuve, correction proposée le 29/12, il a répondu « non » : ne pas reproposer.
- Royaume-Uni ouvert à la vente : notification SCPN + TVA HMRC à faire par lui.

**Bientôt**
- Terminé le 31/12/2026 : code NOELONAE (−10 %, variable Railway `CREATOR_CODES`), s'arrête seul.
- **Janvier : retirer Noël** = mettre en ligne le nouveau site (il l'a déjà retiré partout). Seulement si on garde l'ancien site : `sed -i -E 's#<link rel="stylesheet" href="/onae-noel\.css[^>]*><script src="/onae-noel\.js[^>]*></script><!-- noel -->##' *.html scratchpad/blog/template-src.html scratchpad/blog/blog-src.html`. ⚠️ Ne pas utiliser la commande `/onae-noel/d` de HISTORIQUE.md : le bandeau cookies est sur la même ligne et disparaîtrait. Puis changer la bannière de l'accueil (une seule : `banniere-noel-peptides.html?v=5` dans `#hbTrack`).
- Idée de Guillaume (03/12, non tranchée) : nouvelle palette sans aucun rose, après Noël.

**Branche en attente** : `fiches-v11` (« La formule » v4, un geste filmé par actif ; « je réfléchis », 26/12). Dépassée en pratique par la version en ligne : ne pas la fusionner telle quelle, ne pas la reproposer sans qu'il en parle.

## Travailler avec Guillaume
- Toujours en français, réponses courtes : il lit sur son téléphone. Attend un rendu **haut de gamme, premium, désirable, « effet waouh »**.
- **Montrer avant de mettre en ligne** (captures ou vidéo, ordinateur + téléphone) et attendre son « ok », puis pousser. Pas d'allers-retours inutiles.
- **Uniquement ses photos** : jamais de matière redessinée, recréée, recolorée ou empruntée à un autre soin. Agrandissement par IA : oui pour les textures et les flacons, **jamais** pour les visages ni les avant/après.
- Peu de texte et en grand sur les visuels de carrousel. Pas d'encadrés ni d'arches dorées autour des photos ; fonds blancs, jonctions entre sections sans limite de couleur visible. Coins arrondis partout, sauf le visuel de « La formule » sur les fiches : coins droits (29/12).
- **Refusé, ne pas reproposer** : hero « Geeyom + offre », bloc « Créé par Geeyom » sur la fiche, « Pensés aussi pour vous », page Nouveautés, Box, 3D/motion dans « Vos bénéfices », promesse à délai (« en 3 semaines ») en axe de marque, prix dans le hero, coffret offert dès 60 €, livraison en Afrique, axe « stress » ou « besoin de mieux ».

## Règles de contenu
- Axe de marque : **le burn-out cutané** (peau et regard seulement ; cheveux = « mis à rude épreuve »). Fatigue, stress, pollution = causes. Toujours une image, jamais un diagnostic médical.
- Jamais « cliniquement prouvé/validé », jamais « Fabriqué/Made in France » → « Marque élaborée en France », jamais « COSMOS Organic » si l'étiquette dit Natural, pas d'allégation « sans X », pas de « en profondeur », pas de chiffre sans test. Tests = « test d'usage sur 50 volontaires, auto-évaluation ». Études citées = sur l'ingrédient, jamais sur le soin.
- Un actif cité doit être dans `ingredients_full`. Un seul vrai peptide : Hexapeptide-11.
- Pas de faux avis, pas d'avis antidaté ; « Achat vérifié » seulement si l'e-mail correspond à une commande ; publier aussi les avis négatifs. Duo = « Notre conseil », pas « Le plus choisi », tant que les commandes ne le prouvent pas.
- S'adresser aux femmes ET aux hommes : tournures neutres, sans point médian.
- Prix en ,99 ; % de remise arrondi vers le bas ; prix barré d'une offre = somme des prix de base des soins (sinon leur prix de vente). Aucune promesse d'heure limite de commande. Garantie 30 jours = produits **non ouverts**, retour remboursé jusqu'à 6 €.
- 4X PayPal : garder la mention « Attention ! Un crédit coûte de l'argent et doit être remboursé. », aucun montant ni « sans frais » écrit par nous.

## Hébergement & mise en ligne
- GitHub `avelia-ai/ona-` : **chaque push sur `main` met en ligne** (Railway, 1 à 8 min). Commits terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Vérifier : `gh api repos/avelia-ai/ona-/deployments --jq '.[0].sha'`, puis `mcp__Railway__get-status` = SUCCESS **sans « Pending work »**. Si rien ne part : commit vide, sinon `mcp__Railway__connect-service-source` (même dépôt, `staged:false`).
- Railway : projet `e14a04c1-c9ab-4da1-91f9-00ef2610867c`, service `efedf70a-8f1a-4e05-9235-87c3f13d5504`, volume `/data` (`DATA_DIR`).
- Domaine onaeparis.fr acheté chez OVH, **DNS chez Cloudflare** (`www` = CNAME Railway en « DNS only », ne pas le passer en « Proxied »). onaecosmetics.fr est perdu (IONOS, 18/12), ne pas chercher à le récupérer. Ne jamais toucher aux enregistrements mail (MX, SPF, DKIM, DMARC, autodiscover). E-mail : contact@onaeparis.fr, envois par Brevo.
- **Cache 24 h sur les images** → image remplacée = nouveau nom de fichier. Script du navigateur modifié = `?v=` +1 partout où il est appelé.
- Versions au 28/12 : products.json?v=316 · onae-menu 63 · cart 16 · bar 9 · onae-exit 16 · onae-cookies 6 · onae-stats 4 · onae-noel 13 · onae-formule 6 · onae-film 1 · onae-scenes 1 · onae-jauges 1 · onae-4x 2 · `OG_V` 11 · cart-<id>.jpg 8 (10/11 dans le Journal) · card 7/9 · bar-hd 9.

## Architecture
- Site statique + `server.js` (Node, sans dépendance). `products.json` = catalogue (prix, formules, textes, galerie, INCI). Nouveau script du navigateur → l'ajouter à `PUBLIC_JS` (server.js), sinon 404. JSON publics : products.json, journal.json. `.md`, `scratchpad/`, `private/` ne sont jamais servis.
- `seo.js` : fiches `/produits/<id>`, redirections, sitemap, robots, llms.txt, flux `/feeds/google.xml`, balises. Modules serveur : stripe, paypal, orders, accounts, loyalty (Privilège), welcome (codes −10 % et créateurs), giftcards (cartes cadeau, bons du coffret), mailing, notify, reviews, reviewmail, guide (PDF offert), stats, whatsapp (Léa, en pause), en, mail-lang, security, admin.
- Accueil (index.html), dans l'ordre : bannière · réassurance · bestsellers (`BEST_HOME`) · avis · coffret découverte · « Là où Onaé intervient » (`#manifeste`) + rituel (`#rituel`) · Nos soins (`#pourquoi`) · Notre histoire · routines par gamme (`#routines`) · Le cercle Onaé (`#newsletter-home`).
- Paiement : page Stripe hébergée + bouton PayPal direct dans le panier (`paiement.html` existe mais n'est pas utilisée). Livraison : `SHIP_ZONES` (stripe.js), offerte en France et en Europe ; UK, US, Hong Kong, Norvège 9,90 €, offerte dès 89 €. Mêmes valeurs dans cart.js et seo.js.
- Coffret découverte (19,99 €) : **hors products.json**, dans `COFFRET` (stripe.js), CATALOG (cart.js) et `COFFRET_SEO` (seo.js).
- Admin : `/admin`, `/admin/commandes`, `/admin/stats`, `/admin/emails` (toujours vérifier l'objet dans la liste « Campagnes » après une programmation).
- **Vitesse (30/12)** : photos de galerie en `<nom>-w.webp` (1200 px max, WebP 80) et miniatures `<nom>-t.webp` (240 px) écrites par `scratchpad/gen-webp.py` ; seo.js les sert dans la galerie et les vignettes des fiches ; server.js envoie aussi `<nom>-w.webp` à la place d'un JPEG/PNG quand le navigateur accepte le WebP (Vary: Accept). Pages clés : `scratchpad/pages-webp.py`. Vidéos des pages Soins : `rituel-visage-1280|720.mp4`, `rituel-cheveux-1440|810.mp4` (la petite sur téléphone). Visuels du menu et des fenêtres : `-640.webp`. **Toute nouvelle photo de produit : relancer `python3 scratchpad/gen-webp.py`.**
- Titres Google, pied de page et bloc Journal : générés par `scratchpad/seo-site.py` ; articles : `scratchpad/blog/gen.py` (⚠️ il écrase 5 articles retouchés à la main, voir HISTORIQUE, 22/12, 18 h 35).

## Fiches produits
- Un seul gabarit : **`product-signature.html`**, à modifier directement, pour les 36 soins (`TOUTES` dans seo.js ; `CLASSIQUE` = retour à product.html pour un soin).
- Textes propres à chaque soin : `scratchpad/fiche-signature/fiches.py` → écrit `signature.json` (ne pas l'éditer à la main).
- Sections : photos · titre, note, bienfaits, formules, bouton, 4X, cadeaux · avis · « Face au burn-out cutané » (`onae-scenes.js`) · avant/après · résultats (`onae-jauges.js` ; Sérum Peptides = ses photos) · **« La formule »** · questions · final.
- **« La formule »** : `onae-formule.js` + `formule.json` (écrit par `scratchpad/fiche-signature/formule-4k/reperes.py`). Avec photo de texture : images `formule4k-<id>-1440|2048|2880|4096.avif|webp`, loupe et fils d'or. Sans : film `onae-film.js` + `film.json` (`v10-sources/`). Gels transparents, crèmes opaques, couleurs de la photo inchangées. Chiffre clé = INCI, étude ou chimie de la molécule, sinon ✦.
- **Nouvelle photo de texture reçue** : la poser en `texture-<id>.jpg`, puis suivre `scratchpad/fiche-signature/formule-4k/LISEZMOI.md` (base.py → fin2.py → grille.py → reperes.py → anglais.py ; encadré « 29/12 » de ce fichier = raccourci éprouvé), montrer, attendre l'accord.
- **Nouvelle photo principale** : nouveau nom, `image` + `gallery[0]`, puis dans `scratchpad/` : `gen-page-bg.py --write`, `gen-card.py --card --cart --mf --bar --barhd <id>`, `gen-checkout.py`, `gen-og.py <id>` (+ `OG_V`), et les `?v=`.
- **Changement de prix** : products.json (formule sur **toutes** les fiches qui la portent, prix barrés recalculés), `gen-og.py`, `OG_V`, `?v=` de products.json, prix écrits en dur (alternatives-retinol.html, articles du Journal, routine-peptides.html, serum-peptides.html).

## Anglais et dollars
- Site anglais (US) sous `/en/`, traduit à la volée depuis `i18n/en.json` (textes entiers, nombres = `{n}`), noms `i18n/en-names.json`, INCI `i18n/en-inci.json`. **Tout nouveau texte français (site ou e-mail) = ajouter sa traduction dans i18n/en.json** ; corriger une phrase française = corriger aussi sa clé.
- Dollars seulement si page `/en/` + livraison US ou Hong Kong ; taux dans `onae-fx.js`. Ne jamais écrire un montant en euros en dur dans un script.

## Tests et outils
- Serveur : `(DATA_DIR=/tmp/tdata PORT=4335 PRELAUNCH=0 nohup node server.js >/tmp/srv.log 2>&1 &)`. Ne jamais faire `pkill -f "node server.js"`.
- Playwright : `NODE_PATH=$(npm root -g)`, chromium `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. Polices : `npm i @fontsource/dm-serif-display @fontsource/dm-sans --prefix /tmp/fnt`. Créer `/tmp/f` et `/tmp/wk`.
- **Avant chaque envoi qui touche les fiches** : `BASE=http://localhost:4335 node scratchpad/fiche-signature/test-36.js fr|en|us mob|pc [ids]` (5 min pour 36 ; attendu 36/36). Images de « La formule » : `formule-4k/tous.js` ; vidéos : `formule-4k/montage.js`. E-mails anglais : `node scratchpad/email/test-en.js`.
- Le shell n'atteint pas le site en ligne : contrôler avec le navigateur cloud (`?lang=fr`). Il n'a pas WebGL et voit donc les versions de repli, jamais les scènes animées ; hors de France il ne voit pas le bloc 4X.
- Hors dépôt, à réinstaller si besoin : poids Real-ESRGAN (RealESRGAN_x4plus.pth, version v0.1.0 de github.com/xinntao/Real-ESRGAN) dans `/home/claude/tx/m/` + `v9-sources/sr.py` dans `/home/claude/tx/` ; modèle MiDaS dans `/home/claude/v10/` ; pip onnx, onnxruntime, opencv-python, pillow, rembg.
