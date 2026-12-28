# Logo Onaé : recherche du 27/12/2026 (rien de validé, rien sur le site)
Planche : https://claude.ai/artifact/1MVaYsJCyuJGxVSMpdkMU9 (page « Nouvelles pistes » ; les 2 dernières, tout en bas, titre « NOUVEAU »).

**Demande de Guillaume** : s'inspirer de OneSkin (emblème noir épais, trait liquide qui enfle et s'affine, vide sculpté, noyau au centre, nom en gras dessous, produit en lettres « labo »), en mêlant le O et le é.

**Ses retours, dans l'ordre** : 1er tour « tu peux faire beaucoup mieux » → aime « Quatre pétales » et « Le O devient é », veut un mélange → « il faut que ça représente encore mieux Onaé » → « les pétales doivent former un rond, pas un carré » → « garder les pétales de base, mais la forme finale doit faire un rond » → « je veux qu'on s'inspire de ce logo » (OneSkin) → A/B : « ça ne ressemble pas à la version originale, tu peux faire mieux » → **L'onde** et **La goutte liquide** proposées : **pas encore de réponse**.

**Recommandée : L'onde** (`svg/onde.svg`, petites tailles `svg/onde-petit.svg`) : rond = O, noyau incliné = accent du é, deux masses séparées par un vide en S. Réserve signalée : peut rappeler un yin-yang.
**Limite tenue** : pas de sablier, ni de point central rond, ni de contour en 8 : ce serait une copie de OneSkin, qui vend aussi des soins aux peptides. Recherche d'antériorité INPI à faire avant impression.

**Fichiers** : `svg/` emblèmes et nom vectoriels, `planches/` captures (`Onae logo onde.png`, `Onae logo goutte liquide.png`, `Onae logo rond.png` = 4 pétales en cercle…), `*.py` = dessin (`fin5.py` = onde et goutte). Pour relancer : `pip install skia-pathops cairosvg fonttools brotli`, et décompresser les paquets npm @fontsource/hanken-grotesk, bodoni-moda, unbounded, jetbrains-mono dans `f/<paquet>/`.
