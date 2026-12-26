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
