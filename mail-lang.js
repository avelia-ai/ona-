/* Onaé — langue (et devise) de chaque adresse e-mail, pour écrire à chacun dans sa langue (privé, jamais servi).
   Enregistrée à chaque formulaire envoyé depuis le site (lettre, code −10 %, Privilège, compte, contact…)
   et à chaque commande : la dernière langue utilisée l'emporte. Données : DATA_DIR/mail-lang.json
   { "email": { "l": "en"|"fr", "c": "usd"|"eur", "at": ISO } } */
const fs = require('fs');
const path = require('path');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = () => path.join(DATA_DIR, 'mail-lang.json');
const norm = e => String(e || '').trim().toLowerCase();
let memo = null;
function all() {
  if (memo) return memo;
  try { memo = JSON.parse(fs.readFileSync(FILE(), 'utf8')) || {}; } catch (_) { memo = {}; }
  return memo;
}
function set(email, lang, cur) {
  email = norm(email); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
  const l = lang === 'en' ? 'en' : 'fr', c = cur === 'usd' && l === 'en' ? 'usd' : 'eur';
  const m = all(), o = m[email];
  if (o && o.l === l && o.c === c) return;
  m[email] = { l, c, at: new Date().toISOString() };
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(FILE(), JSON.stringify(m)); } catch (e) { console.error('[mail-lang]', e.message); }
}
function get(email) { const o = all()[norm(email)]; return o ? { lang: o.l, cur: o.c } : { lang: 'fr', cur: 'eur' }; }
/* requête venue d'une page anglaise ? (cookie du sélecteur de langue ou page d'origine /en/) */
function ofReq(req) {
  const ck = String((req && req.headers && req.headers.cookie) || ''), ref = String((req && req.headers && (req.headers.referer || req.headers.referrer)) || '');
  let onPage = null;
  try { if (ref) onPage = /^\/en(\/|$)/.test(new URL(ref).pathname) ? 'en' : 'fr'; } catch (_) {}
  const lang = onPage || (/(?:^|;\s*)onae_lang=en(?:;|$)/.test(ck) ? 'en' : 'fr');
  return { lang, cur: lang === 'en' && /(?:^|;\s*)onae_cur=usd(?:;|$)/.test(ck) ? 'usd' : 'eur', fromSite: !!ref || /onae_/.test(ck) };
}
module.exports = { set, get, ofReq, _reset: () => { memo = null; } };
