while pgrep -f "sr.py duo" >/dev/null; do sleep 2; done
python3 film.py fiche 0 690 fiche.mp4 > fiche.log 2>&1 & python3 film.py story 0 690 story.mp4 > story.log 2>&1 & wait
for f in fiche story; do ffmpeg -y -loglevel error -i $f.mp4 -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -movflags +faststart -an o_$f.mp4; done; echo fini > fini
