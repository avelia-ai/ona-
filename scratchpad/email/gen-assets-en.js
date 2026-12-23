/* Versions anglaises des visuels d'e-mail qui contiennent du texte (sceau, carte Privilège) : email-w-seal-en.png, email-w-card-rose-en.png.
   Même dessin que gen-assets.js, textes traduits. Lancer depuis la racine : NODE_PATH=$(npm root -g) node scratchpad/email/gen-assets-en.js
   Les e-mails anglais prennent automatiquement le fichier « -en » s'il existe (en.js → mail()). */
const fs = require('fs');
let s = fs.readFileSync(__dirname + '/gen-assets.js', 'utf8');
const R = [
  ['BIENVENUE ✦ DANS LA MAISON ✦ ONAÉ PARIS ✦', 'WELCOME ✦ TO THE HOUSE ✦ OF ONAÉ PARIS ✦'],
  ['>Vous êtes<', ">You're<"], ['>des nôtres<', '>one of us<'],
  ['50 <span style="font-size:26px;font-style:italic;color:${BERRY}">éclats</span>', '50 <span style="font-size:26px;font-style:italic;color:${BERRY}">Glow Points</span>'],
  ['offerts à votre arrivée ✦', 'your welcome gift ✦'], ['>CARTE ROSE<', '>ROSE CARD<'],
  ["'email-w-seal.png'", "'email-w-seal-en.png'"], ["path: 'email-w-card-rose.png'", "path: 'email-w-card-rose-en.png'"], ["console.log('email-w-card-rose.png')", "console.log('email-w-card-rose-en.png')"],
];
for (const [a, b] of R) { if (!s.includes(a)) throw new Error('introuvable : ' + a); s = s.split(a).join(b); }
/* seuls le sceau et la carte : les icônes n'ont pas de texte */
s = s.replace(/  'email-w-ico-[\s\S]*?(?=  'email-w-seal-en\.png')/, '');
fs.writeFileSync('/tmp/gen-assets-en.js', s.replace("require('playwright')", "require(require.resolve('playwright', { paths: [process.env.NODE_PATH || ''] }))"));
require('/tmp/gen-assets-en.js');
