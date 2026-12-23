/* Rend tous les e-mails clients en anglais et liste les textes restés en français (left.txt). node scratchpad/email/test-en.js [sortie.html] [usd] */
const R = '/home/claude/ona-';
process.env.DATA_DIR = '/tmp/maildata';
const fs = require('fs');
fs.mkdirSync('/tmp/maildata', { recursive: true });
const en = require(R + '/en.js')(R, { enhance: x => x });
const mailing = require(R + '/mailing.js')('/tmp/maildata', R);
const admin = require(R + '/admin.js');
const stripe = require(R + '/stripe.js');
const rv = require(R + '/reviewmail.js')('/tmp/maildata', R);
const P = JSON.parse(fs.readFileSync(R + '/products.json', 'utf8')).products;
const exp = new Date(Date.now() + 7 * 864e5).toISOString();
const V = { code: 'ONAE-7K2QX', percent: 10, expires: exp, loyalty: true, link: 'https://www.onaeparis.fr/api/auth/verify?t=abc' };
const r0 = { email: 'camille@exemple.fr', name: 'Camille', segs: ['newsletter', 'concours'] };
const out = [];
const add = (k, m, keep) => out.push({ k, fr: m, en: en.mail(m, { cur: process.argv[3] || 'eur', keep: ['Camille', 'Colissimo', ...(keep || [])] }) });
// accès aux gabarits internes de mailing via les routes : on reconstruit à partir des objets exportés
const M = mailing;
for (const k of Object.keys(M.AUTO)) add('auto-' + k, M.render(M.AUTO[k](V), r0, {}));
for (const k of Object.keys(M.PRESETS)) { const f = M.PRESETS[k]; add('preset-' + k, M._withCur(process.argv[3], () => M.render({ ...f, personal_code: true }, r0))); }
add('relance', M.cartReminderMail('camille@exemple.fr', 'Camille', [require(R + '/stats')._lineInfo('serum-anti-age-peptides', 1), require(R + '/stats')._lineInfo('serum-anti-age-peptides--routine', 1)].filter(Boolean), null, { code: 'ONAE-7K2QX', percent: 10, expires: exp }, process.argv[3]));
add('relance-sans-code', M.cartReminderMail('camille@exemple.fr', 'Camille', [require(R + '/stats')._lineInfo('creme-anti-age-peptides', 2)].filter(Boolean), null, null, process.argv[3]));
// bienvenue premium : via la route d'aperçu
const W = M._welcome;
if (W) for (const k of Object.keys(W.WELCOME)) { add('welcome-' + k, W.renderWelcome(W.WELCOME[k](V, 'Camille'), r0, { seg: k, why: W.TRANSAC[k] })); if (k === 'newsletter') add('welcome-newsletter-sans-code', W.renderWelcome(W.WELCOME[k]({}, 'Camille'), r0, { seg: k })); }
if (W) for (const st of [undefined, 'out', 'in']) add('unsub-' + st, { subject: '', html: W.unsubPage('camille@exemple.fr', W.sig('camille@exemple.fr'), st), text: '' });
add('expedition', admin._shippedMail({ number: 'ON6A4P4O', name: 'Camille Martin', carrier: 'Colissimo', trackingNumber: '6A12345678901', tracking: 'https://www.laposte.fr/outils/suivre-vos-envois?code=6A12345678901' }));
add('expedition-sans-suivi', admin._shippedMail({ number: 'ON6A4P4O', name: 'Camille Martin' }));
const vo = x => ({ code: x, expires: exp });
add('coffret', stripe._mails.coffretMail(vo('DECOUV-AB12C'), vo('DECOUV-CD34E')));
add('carte-cadeau', stripe._mails.giftcardMail({ code: 'CADEAU-7K2QX', initial: 5000, expires: new Date(Date.now() + 365 * 864e5).toISOString() }));
add('avis-1', rv.mail({ number: 'ON6A4P4O', name: 'Camille Martin', email: 'camille@exemple.fr' }, [P.find(p => p.id === 'serum-anti-age-peptides')]));
add('avis-3', rv.mail({ number: 'ON6A4P4O', name: 'Camille Martin', email: 'camille@exemple.fr' }, P.slice(0, 3)));
const fn = 'Camille';
add('verif-compte', { subject: 'Confirmez votre adresse e-mail · Onaé', text: `Bonjour ${fn}, confirmez votre adresse e-mail pour sécuriser votre espace Onaé : https://x (lien valable 48 h).`, html: `<div><h2>Bonjour ${fn},</h2><p style="line-height:1.6">Confirmez votre adresse e-mail pour sécuriser votre espace client : vos commandes et vos éclats Onaé Privilège y sont rattachés.</p><p style="margin:28px 0"><a href="https://x">Confirmer mon adresse</a></p><p style="color:#888;font-size:12px">Lien valable 48 heures. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.</p></div>` });

const BRAND = /Onaé|o·répare|Écrin|éclats? Privilège/g;
const FR = /[àâçéèêëîïôûùüÿœÀÉÈ«»]|\b(le|la|les|un|une|des|du|de|et|avec|pour|votre|vos|nous|vous|est|sur|dans|au|aux|ou)\b/i;
const left = new Map();
const scan = (k, s, where) => {
  if (!s) return;
  const parts = where === 'html' ? s.replace(/<style[\s\S]*?<\/style>/gi, '').split(/<[^>]+>/) : s.split('\n');
  if (where === 'html') (s.match(/\b(alt|title)="([^"]*)"/g) || []).forEach(a => parts.push(a.replace(/^\w+="|"$/g, '')));
  for (let t of parts) {
    t = t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&#8199;&#847;/g, '').replace(/\s+/g, ' ').trim();
    if (!t || !FR.test(t.replace(BRAND, '')) || /^https?:/.test(t)) continue;
    if (!left.has(t)) left.set(t, new Set()); left.get(t).add(k);
  }
};
const chunks = h => h.replace(/<style[\s\S]*?<\/style>/gi, '').split(/<[^>]+>/).map(t => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8199;&#847;/g, '').replace(/\s+/g, ' ').trim());
const SAME_OK = /^(Onaé( Paris| Privilège| Cosmetics)?|NOELONAE|o·(boost|care|hydraline|répare)|Rose|Nacre|Écrin|Hong Kong|contact@onaeparis\.fr|onaeparis\.fr|Instagram|TikTok|[\W\d€$%]*|Duo|Box|Camille|Colissimo|Zq[A-Z]+qZ)$/;
for (const o of out) {
  scan(o.k, o.en.subject, 'text');
  const a = chunks(o.fr.html || ''), b = chunks(o.en.html || '');
  if (a.length === b.length) a.forEach((t, i) => { if (t && t === b[i] && /[A-Za-zÀ-ÿ]{3}/.test(t) && !SAME_OK.test(t) && !/^https?:/.test(t)) { if (!left.has(t)) left.set(t, new Set()); left.get(t).add(o.k); } else if (b[i] && FR.test(b[i].replace(BRAND, ''))) { if (!left.has(b[i])) left.set(b[i], new Set()); left.get(b[i]).add(o.k); } });
  else { console.log('structure différente', o.k); scan(o.k, o.en.html, 'html'); }
}
const rows = [...left].map(([t, ks]) => t + '\t' + [...ks].join(','));
fs.writeFileSync('/tmp/mail-left.txt', rows.join('\n'));
console.log(out.length, 'e-mails ·', left.size, 'textes encore en français');
if (process.argv[2]) fs.writeFileSync(process.argv[2], out.map(o => `<h1 style="background:#000;color:#fff;padding:8px">${o.k} — ${o.en.subject}</h1>` + o.en.html).join('\n'));
module.exports = out;
