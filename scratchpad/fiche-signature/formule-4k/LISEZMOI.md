# Raccourci éprouvé le 29/12 (cannabidiol, soin 3 en 1, cuir chevelu) — environ 10 min par soin
Installer d'abord : poids RealESRGAN_x4plus.pth dans /home/claude/tx/m/, `../v9-sources/sr.py` dans /home/claude/tx/, dossiers /home/claude/tx/hd et /tmp/wk ; pip onnx onnxruntime opencv-python-headless.
1. Photo → `texture-<id>.jpg` à la racine. Déclarer le soin : `M` de base.py ('n'), `T` et `OM` de fin2.py, `TH` de sheet_th.py et de reperes.py (couleur de la gamme, copier un soin de la même gamme).
2. `base.py <id>` (4 à 5 min). Puis `sil.py` (changer `I` et les chemins /home/claude/vid) : compare les silhouettes. Pour une crème blanche sur ombre grise, `neutre()` gagne presque toujours ; la lisser (`lisse(m,48 à 64)`) sauf aux pointes et filets fins : voir les cas dans `sil()` de fin2.py.
3. `apv.py` : deux développements côte à côte sur la couleur de la gamme, contour et graduations pour poser les repères. Crèmes : expo .60, nb .10. Gel : gel .10, hl 25, expo .48, nb .55 (bords gris → dorés).
4. `fin2.py <id> 4096`, repères et `alt` dans reperes.py puis `reperes.py`, traduction de l'alt dans anglais.py puis `anglais.py`. Un seul soin doit changer dans formule.json.
5. `test-36.js` fr mob, fr pc, en mob sur ce soin ; `capture.js <id>` (NODE_PATH=$(npm root -g), polices dans /tmp/fnt, écrit dans /home/claude/vid) ; montrer une planche ordinateur + téléphone. Vérifier que l'étiquette du téléphone et la loupe ne cachent pas un numéro.

# « La formule », tous les soins (26/12/2026)
base.py (recadrage, très haute définition) → fin2.py (fond transparent, développement, contour, exports) → reperes.py (repères + chiffres clés → formule.json) → anglais.py (traductions).
Aides : sheet.py / grille.py / coupe.py (planches de contrôle), tous.js (images de plusieurs soins), montage.js (vidéo). Fichiers de travail hors dépôt : /home/claude/tx/hd, /tmp/wk.
peptides.json = repères du Sérum Peptides (posés le 26/12, image faite par fin.py, voir plus bas).

---
# « La formule » v3 (26/12/2026) : photo 4K, contour doré, animation fluide
1. `v9-sources/sr.py` → /home/claude/tx/ ; poids RealESRGAN_x4plus.pth (releases GitHub xinntao/Real-ESRGAN v0.1.0) → /home/claude/tx/m/
2. `up.py` : photo d'origine 1200 px ×4 (≈ 6 min). `tta.py` : bulles recalculées 8 fois et moyennées (≈ 5 min). `net.py` : poussières retirées.
3. `fin.py <image>` : même recadrage que l'ancienne photo (les repères du module restent justes), fond transparent, exports
   formule4k-<id>-1440|2048|2880|4096.avif|webp, contour lissé → /tmp/wk/path.json (à coller dans CFG.path).
Si Guillaume envoie l'original de la photo (plus de 4000 px) : sauter 1 et 2, repartir de l'original.
Contrôle : `still.js` (images fixes), `film.js` (vidéo image par image), `inter.js` (survol, onglets, tailles, connexion lente, anglais),
`perf.js` (travail par image), `wk.py` (moteur de Safari : apt install webkit2gtk-driver xvfb, puis xvfb-run python3 wk.py 1440x980 nom 1.5,4.6,7,12).
