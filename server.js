const http = require('http');
const renderEnglish = require('./english-render');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
function requestLanguage(req) {
  try {
    const referer = new URL(String(req.headers.referer || ''), 'https://www.onaeparis.fr');
    return /^\/en(?:\/|$)/.test(referer.pathname) ? 'en' : 'fr';
  } catch (_) { return 'fr'; }
}
const { csvCell, limiter, clientIp } = require('./security');
const checkoutHits = limiter(40, 15 * 60e3);        // 40 paiements ouverts / 15 min par adresse IP
const welcomeHits = limiter(6, 60 * 60e3);          // 6 codes de bienvenue / heure par adresse IP
const welcomeCheckHits = limiter(40, 15 * 60e3);    // vérifications de code : anti devinette
const giftcardCheckHits = limiter(40, 15 * 60e3);   // vérifications de carte cadeau : anti devinette
const loyaltyHits = limiter(10, 60 * 60e3);
const nlHits = limiter(20, 60 * 60e3);
/* une adresse a-t-elle déjà une commande payée ? (code de bienvenue = première commande uniquement) */
function hasOrdered(email){
  email = String(email || '').trim().toLowerCase(); if (!email) return false;
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'orders.json'), 'utf8')).some(o => o.status !== 'annulée' && (String(o.email || '').toLowerCase() === email || String(o.loyalty_email || '').toLowerCase() === email)); } catch (_) { return false; }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json; charset=utf-8',
};

const ROUTES = {
  '/': path.join(__dirname, 'index.html'),
  '/product': path.join(__dirname, 'product.html'),
  '/product/serum-anti-age': path.join(__dirname, 'product.html'),
  '/concours': path.join(__dirname, 'concours.html'),
  '/reglement-concours': path.join(__dirname, 'reglement-concours.html'),
};

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');

// ---------- Mode pré-lancement ----------
// PRELAUNCH=1  → toutes les pages du site redirigent vers /concours
// PREVIEW_KEY  → https://www.onaeparis.fr/?acces=<clé> ouvre la boutique pour ce navigateur (cookie 30 j)
const PRELAUNCH_OPEN = new Set(['/admin', '/admin/commandes', '/admin/stats', '/admin/emails', '/admin/emails/apercu', '/desinscription', '/admin/login', '/admin/logout', '/concours', '/concours.html', '/reglement-concours', '/reglement-concours.html', '/mentions-legales.html', '/cgv.html']);
function prelaunchGate(req, res, urlPath){
  if (process.env.PRELAUNCH !== '1') return false;
  const ext = path.extname(urlPath).toLowerCase();
  if (ext && ext !== '.html') return false;                 // images, scripts, JSON… restent servis
  if (urlPath.startsWith('/api/') || PRELAUNCH_OPEN.has(urlPath)) return false;
  const key = process.env.PREVIEW_KEY;
  const q = new URL(req.url, 'http://x').searchParams.get('acces');
  if (key && q === key) {
    res.writeHead(302, { 'Set-Cookie': 'onae_preview=' + key + '; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure', Location: urlPath });
    res.end(); return true;
  }
  const cookie = String(req.headers.cookie || '');
  if (key && cookie.split(/;\s*/).includes('onae_preview=' + key)) return false;
  res.writeHead(302, { Location: '/concours', 'Cache-Control': 'no-store' }); res.end(); return true;
}


/* Clé d'accès aux espaces privés (exports, modération) : message clair si elle manque ou ne correspond pas */
const admin = require('./admin');
function keyCheck(res, key, req){
  if (admin.allowed(req, key)) return true;
  const why = !admin.secret() ? "La variable NEWSLETTER_KEY n'est pas définie sur Railway (service onae-boutique, onglet Variables)."
    : "Connectez-vous d'abord à l'espace administrateur avec votre clé.";
  res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Accès refusé</title><div style="font:15px/1.6 system-ui;max-width:520px;margin:12vh auto;padding:0 20px"><h1 style="font-weight:500">Accès réservé</h1><p>${why}</p><p><a href="/admin" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#1c1418;color:#fff;text-decoration:none">Ouvrir l'espace administrateur</a></p></div>`);
  return false;
}

// ---------- Jeu-concours pré-lancement (data/concours.json) ----------
const CC_CLOSED_AT = Date.parse('2026-11-16T18:00:00+01:00');
const CC_FILE = path.join(DATA_DIR, 'concours.json');
const ccHits = new Map();
function readEntries(){ try { return JSON.parse(fs.readFileSync(CC_FILE, 'utf8')); } catch(_) { return []; } }
function handleConcours(req, res){
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  if (Date.now() >= CC_CLOSED_AT) { req.resume(); return send(410, { error: 'closed' }); }
  const ip = require('./security').clientIp(req);
  const now = Date.now(), hits = (ccHits.get(ip) || []).filter(t => now - t < 3600e3);
  if (hits.length >= 10) return send(429, { error: 'too_many' });
  let body = '';
  req.on('data', c => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => {
    let d; try { d = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    if (d.website) return send(200, { ok: true });            // pot de miel anti-robots
    const clean = (v, n) => String(v ?? '').replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
    const firstName = clean(d.firstName, 60), lastName = clean(d.lastName, 60);
    const email = String(d.email || '').trim().toLowerCase();
    if (!firstName) return send(400, { error: 'first_name_required' });
    if (!lastName) return send(400, { error: 'last_name_required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    if (d.rules !== true) return send(400, { error: 'rules_required' });
    hits.push(now); ccHits.set(ip, hits);
    const list = readEntries();
    const existing = list.find(e => e.email === email);
    if (existing) {
      if (d.newsletter === true && !existing.newsletter) { existing.newsletter = true; existing.newsletterAt = new Date().toISOString(); try { fs.writeFileSync(CC_FILE, JSON.stringify(list, null, 2)); } catch(_) {} }
      return send(200, { ok: true, already: true, firstName: existing.firstName });
    }
    list.push({ firstName, lastName, email, newsletter: d.newsletter === true, source: clean(d.source, 40), at: new Date().toISOString() });
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(CC_FILE, JSON.stringify(list, null, 2)); }
    catch(e) { console.error('concours write failed', e); return send(500, { error: 'storage' }); }
    console.log('[concours] nouvelle participation', list.length);
    mailing.autoMail('concours', email, firstName, undefined, requestLanguage(req));
    send(200, { ok: true, already: false, firstName });
  });
}

const NL_FILE = path.join(DATA_DIR, 'newsletter.json');
function readSubs(){ try { return JSON.parse(fs.readFileSync(NL_FILE, 'utf8')); } catch(_) { return []; } }

function handleNewsletter(req, res){
  let body = '';
  req.on('data', c => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => {
    const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    let data; try { data = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    const email = String(data.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    const subs = readSubs();
    const src = String(data.source || '').slice(0, 40), ex = subs.find(s => s.email === email);
    stats.identifyReq(req, email, data.name, 'newsletter');
    let dirty = false;
    const kindOf = x => x === 'makeup-bb' ? 'makeup' : x === 'homme' ? 'homme' : 'newsletter';
    let auto = null;
    if (!ex) { subs.push({ email, name: String(data.name || '').trim().slice(0, 60), source: src, at: new Date().toISOString() }); dirty = true; auto = kindOf(src); }
    else if (src && ex.source !== src && !(ex.also || []).includes(src)) { ex.also = [...(ex.also || []), src]; dirty = true; auto = kindOf(src); }   // ex. liste d'attente Makeup
    if (dirty) {
      try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(NL_FILE, JSON.stringify(subs, null, 2)); }
      catch(e) { console.error('newsletter write failed', e); return send(500, { error: 'storage' }); }
    }
    let vars;   /* nouvelle inscription à la lettre : code −10 % 1re commande dans l'e-mail de bienvenue (pas si déjà cliente) */
    if (auto === 'newsletter' && !ex && !hasOrdered(email)) { try { const r = welcome.issue(email, 'newsletter'); if (r.status === 'ok') vars = { code: r.code, percent: r.percent, expires: r.expires }; } catch (_) {} }
    if (auto) mailing.autoMail(auto, email, data.name, vars, requestLanguage(req));
    send(200, { ok: true });
  });
}

// ---------- Programme fidélité : inscriptions (data/loyalty.json) ----------
const LOY_FILE = path.join(DATA_DIR, 'loyalty.json');
function readMembers(){ try { return JSON.parse(fs.readFileSync(LOY_FILE, 'utf8')); } catch(_) { return []; } }
function writeMembers(m){ fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(LOY_FILE, JSON.stringify(m, null, 2)); }
const loyalty = require('./loyalty')(DATA_DIR);
const welcome = require('./welcome')(DATA_DIR);
const giftcards = require('./giftcards')(DATA_DIR);
const whatsapp = require('./whatsapp')(DATA_DIR, __dirname);
const mailing = require('./mailing')(DATA_DIR, __dirname);
/* campagnes : code −10 % personnel pour qui n'a pas encore commandé (même code que la pop-up, 7 jours, usage unique) */
mailing.setCoder(email => { email = String(email || '').trim().toLowerCase(); return hasOrdered(email) ? null : welcome.issue(email, 'lettre'); });
const stats = require('./stats');
/* Pop-up de sortie : code de bienvenue −10 % (1 par e-mail, 7 jours, usage unique) + inscription newsletter */
function handleWelcome(req, res){
  let body = '';
  req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
  req.on('end', () => {
    const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
    let d; try { d = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    let r; try { r = welcome.issue(email, String(d.source || 'exit-popup').slice(0, 30)); } catch(e) { console.error('welcome write failed', e); return send(500, { error: 'storage' }); }
    if (r.status === 'used') return send(409, { error: 'already_used' });
    const src = String(d.source || 'exit-popup').replace(/[^a-z-]/g, '').slice(0, 30) || 'exit-popup';
    stats.identifyReq(req, email, d.name, 'popup');
    const name = String(d.name || '').replace(/[<>]/g, '').trim().slice(0, 60);
    try { const subs = readSubs(); if (!subs.some(s => s.email === email)) { subs.push({ email, name, source: src, at: new Date().toISOString() }); fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(NL_FILE, JSON.stringify(subs, null, 2)); } } catch(_) {}
    /* pop-up de bienvenue : inscription Onaé Privilège (50 éclats offerts), même logique que /api/loyalty */
    let loy = null;
    if (d.loyalty === true) {
      try {
        const members = readMembers(); let m = members.find(x => x.email === email), created = false;
        if (!m) { m = { email, name, birthday: '', points: 50, tier: 'Rose', source: src, at: new Date().toISOString() }; members.push(m); created = true; fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(LOY_FILE, JSON.stringify(members, null, 2)); }
        try { loyalty.creditOrders(email); m = readMembers().find(x => x.email === email) || m; } catch(_) {}
        loy = created ? { created, points: 50, tier: m.tier } : { created: false, points: null, tier: null };
      } catch(e) { console.error('welcome loyalty failed', e); }
    }
    if (!r.again) mailing.autoMail('code', email, name, { code: r.code, percent: r.percent, expires: r.expires, loyalty: !!(loy && loy.created) }, requestLanguage(req));
    send(200, { ok: true, code: r.code, percent: r.percent, expires: r.expires, again: !!r.again, loyalty: loy });
  });
}
/* Bilan Onaé Privilège au démarrage (aucune donnée personnelle) : vérifie que les commandes des membres sont bien créditées */
try {
  const L = JSON.parse(fs.readFileSync(LOY_FILE, 'utf8') || '[]'), O = (() => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'orders.json'), 'utf8')); } catch (_) { return []; } })();
  const isM = e => L.some(m => String(m.email || '').toLowerCase() === String(e || '').toLowerCase());
  console.log('[loyalty-diag] ' + JSON.stringify({ membres: L.length, commandes: O.length, dernieres: O.slice(-5).map(o => ({ n: o.number, soins: (o.items || []).filter(i => !i.gift).reduce((t, i) => t + (Number(i.price) || 0) * (Number(i.qty) || 1), 0), membre: isM(o.loyalty_email || o.email), eclats: o.eclats == null ? null : o.eclats, credite: !!o.eclats_credited })) }));
} catch (e) { console.log('[loyalty-diag] indisponible', e.message); }
const accountsRoute = require('./accounts')(DATA_DIR, readMembers, writeMembers, email => loyalty.creditOrders(email),
  { welcome: (email, name, link, lang) => mailing.accountWelcome(email, name, link, lang), privilege: (email, name, lang) => mailing.autoMail('privilege', email, name, undefined, lang) });
stats.setUserResolver(req => accountsRoute.currentUser(req));   // paniers abandonnés : on reconnaît la cliente connectée
/* relance : code −10 % déjà obtenu, encore valable au moins 12 h et jamais utilisé (aucun nouveau code créé) */
mailing.setRelCode(email => { if (hasOrdered(email)) return null; const e = welcome.list().find(x => String(x.email || '').toLowerCase() === email && !x.used && Date.parse(x.expires) > Date.now() + 12 * 3600e3); return e ? { code: e.code, percent: welcome.PERCENT, expires: e.expires } : null; });
stats.setMailer(mailing);                                       // relance d'un panier depuis /admin/stats
const diagRoute = require('./diagnostic')(DATA_DIR, __dirname);
const reviewsRoute = require('./reviews')(DATA_DIR, __dirname);
const reviewMail = require('./reviewmail')(DATA_DIR, __dirname);   // demande d'avis après livraison
function readReviews(){ try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'reviews.json'), 'utf8')); } catch(_) { return []; } }
function productNames(){ try { return Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8')).products.map(p => [p.id, (p.name + ' ' + (p.name_line2 || '')).trim()])); } catch(_) { return {}; } }
function reviewStats(){ try { return { reviewsPending: JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'reviews.json'), 'utf8')).filter(r => r.status === 'en_attente').length }; } catch(_) { return {}; } }
const { handleCheckout, handleWebhook, handleSessionGet, handlePhone, afterPaid } = require('./stripe');
const paypal = require('./paypal')(DATA_DIR);
const seoRoute = require('./seo')(__dirname);
function handleLoyalty(req, res){
  let body = '';
  req.on('data', c => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => {
    const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    let data; try { data = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    const email = String(data.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    if (data.consent !== true) return send(400, { error: 'consent_required' });
    stats.identifyReq(req, email, data.name, 'privilege');
    const bday = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.test(String(data.birthday || '')) ? data.birthday : '';
    const members = readMembers();
    let m = members.find(x => x.email === email), created = false;
    if (!m) {
      m = { email, name: String(data.name || '').trim().slice(0, 60), birthday: bday, points: 50, tier: 'Rose', source: String(data.source || '').slice(0, 40), at: new Date().toISOString() };
      members.push(m); created = true;
      try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(LOY_FILE, JSON.stringify(members, null, 2)); }
      catch(e) { console.error('loyalty write failed', e); return send(500, { error: 'storage' }); }
    }
    try { loyalty.creditOrders(email); m = readMembers().find(x => x.email === email) || m; } catch(e) { console.error('loyalty credit failed', e); }
    if (created) mailing.autoMail('privilege', email, m.name, undefined, requestLanguage(req));
    /* adresse déjà membre : on ne révèle ni son prénom ni ses éclats (n'importe qui peut saisir n'importe quelle adresse) */
    send(200, created ? { ok: true, created, points: 50, tier: m.tier, name: m.name } : { ok: true, created: false, points: null, tier: null, name: '' });
  });
}

// ---------- Formulaire de contact (data/contact.json) ----------
const CT_FILE = path.join(DATA_DIR, 'contact.json');
const ctHits = new Map();
function readMsgs(){ try { return JSON.parse(fs.readFileSync(CT_FILE, 'utf8')); } catch(_) { return []; } }
function handleContact(req, res){
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
  const ip = require('./security').clientIp(req);
  const now = Date.now(), hits = (ctHits.get(ip) || []).filter(t => now - t < 3600e3);
  if (hits.length >= 6) return send(429, { error: 'too_many' });
  let body = '';
  req.on('data', c => { body += c; if (body.length > 12000) req.destroy(); });
  req.on('end', () => {
    let d; try { d = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    if (d.website) return send(200, { ok: true });            // pot de miel anti-robots
    const clean = (v, n) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, n);
    const email = String(d.email || '').trim().toLowerCase();
    const name = clean(d.name, 80), message = clean(d.message, 3000);
    const TOPICS = ['commande', 'conseil', 'retour', 'fidelite', 'partenariat', 'autre'];
    if (!name) return send(400, { error: 'name_required' });
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) stats.identifyReq(req, email, name, 'contact');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    if (message.length < 10) return send(400, { error: 'message_too_short' });
    if (d.consent !== true) return send(400, { error: 'consent_required' });
    const msgs = readMsgs();
    const ref = 'ONA-' + Date.now().toString(36).toUpperCase().slice(-6);
    msgs.push({ ref, name, email, phone: clean(d.phone, 20), topic: TOPICS.includes(d.topic) ? d.topic : 'autre', order: clean(d.order, 40), message, at: new Date().toISOString(), status: 'nouveau' });
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(CT_FILE, JSON.stringify(msgs, null, 2)); }
    catch(e) { console.error('contact write failed', e); return send(500, { error: 'storage' }); }
    hits.push(now); ctHits.set(ip, hits);
    console.log('[contact] nouveau message', ref, d.topic);
    try { const e = x => String(x || '').replace(/</g, '&lt;'); require('./notify').sendMail({ subject: `Nouveau message ${ref} · ${d.topic || 'autre'}`, html: `<p><b>${e(name)}</b> (${e(email)})</p><p>${e(message).replace(/\n/g, '<br>')}</p><p>Espace admin : https://www.onaeparis.fr/admin#messages</p>` }); } catch (_) {}
    send(200, { ok: true, ref });
  });
}


// ---------- Presse & partenariats (data/partners.json) ----------
const PT_FILE = path.join(DATA_DIR, 'partners.json');
const ptHits = new Map();
function readPartners(){ try { return JSON.parse(fs.readFileSync(PT_FILE, 'utf8')); } catch(_) { return []; } }
function handlePartner(req, res){
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
  const ip = require('./security').clientIp(req);
  const now = Date.now(), hits = (ptHits.get(ip) || []).filter(t => now - t < 3600e3);
  if (hits.length >= 5) return send(429, { error: 'too_many' });
  let body = '';
  req.on('data', c => { body += c; if (body.length > 12000) req.destroy(); });
  req.on('end', () => {
    let d; try { d = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    if (d.website) return send(200, { ok: true });
    const clean = (v, n) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, n);
    const TYPES = ['createur', 'presse', 'professionnel', 'marque', 'autre'];
    const type = TYPES.includes(d.type) ? d.type : 'autre';
    const email = String(d.email || '').trim().toLowerCase();
    const name = clean(d.name, 80), message = clean(d.message, 3000);
    if (!name) return send(400, { error: 'name_required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return send(400, { error: 'invalid_email' });
    if (message.length < 10) return send(400, { error: 'message_too_short' });
    if (d.consent !== true) return send(400, { error: 'consent_required' });
    const list = readPartners();
    const ref = 'PRT-' + Date.now().toString(36).toUpperCase().slice(-6);
    const platforms = Array.isArray(d.platforms) ? d.platforms.slice(0, 8).map(x => clean(x, 24)) : [];
    list.push({ ref, type, name, email, phone: clean(d.phone, 20), company: clean(d.company, 120), handle: clean(d.handle, 120), platforms, audience: clean(d.audience, 30), niche: clean(d.niche, 80), link: clean(d.link, 300), message, at: new Date().toISOString(), status: 'nouveau' });
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(PT_FILE, JSON.stringify(list, null, 2)); }
    catch(e) { console.error('partner write failed', e); return send(500, { error: 'storage' }); }
    hits.push(now); ptHits.set(ip, hits);
    console.log('[partenariat] nouvelle demande', ref, type);
    try { const e = x => String(x || '').replace(/</g, '&lt;'); require('./notify').sendMail({ subject: `Nouvelle demande de partenariat ${ref} · ${type}`, html: `<p><b>${e(name)}</b> (${e(email)}) · ${e(type)}${d.company ? ' · ' + e(clean(d.company, 120)) : ''}</p><p>${e(message).replace(/\n/g, '<br>')}</p><p>À consulter dans l'espace admin : https://www.onaeparis.fr/admin#partenariats</p>` }); } catch (_) {}
    send(200, { ok: true, ref });
  });
}

// ---------- Suivi de commande (data/orders.json) ----------
const trHits = new Map();
function handleTrack(req, res){
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const ip = require('./security').clientIp(req);
  const now = Date.now(), hits = (trHits.get(ip) || []).filter(t => now - t < 15 * 60e3);
  if (hits.length >= 12) return send(429, { error: 'too_many' });
  let body = '';
  req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
  req.on('end', () => {
    let d; try { d = JSON.parse(body || '{}'); } catch(_) { return send(400, { error: 'invalid_json' }); }
    hits.push(now); trHits.set(ip, hits);
    const num = String(d.number || '').trim().toUpperCase().replace(/^#/, '');
    const contact = String(d.contact || '').trim().toLowerCase();
    if (!num || !contact) return send(400, { error: 'missing' });
    const digits = s => String(s || '').replace(/\D/g, '').replace(/^33/, '0');
    let orders = []; try { orders = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'orders.json'), 'utf8')); } catch(_) {}
    const o = orders.find(x => String(x.number || x.id).toUpperCase() === num &&
      ((x.email && x.email.toLowerCase() === contact) || (x.phone && digits(x.phone) && digits(x.phone) === digits(contact))));
    if (!o) return send(404, { error: 'not_found' });
    const v = require('./orders').forClient(o);
    send(200, { order: { ...v, address: undefined, name: undefined } });
  });
}

// ── Performance : compression Brotli/Gzip + revalidation (ETag / 304) ─────────
// Toutes les réponses texte (pages, catalogue, scripts, styles, SVG) partent compressées,
// et un navigateur qui a déjà la bonne version reçoit un simple « 304 » au lieu de tout retélécharger.
// Les versions compressées sont gardées en mémoire (une seule compression par version de fichier).
const zlib = require('zlib');
const crypto = require('crypto');
const ZTYPES = /^(text\/|application\/(json|javascript|xml|manifest\+json)|image\/svg\+xml)/;
const ZCACHE = new Map();
function zcache(key, make) {
  let v = ZCACHE.get(key);
  if (v) { ZCACHE.delete(key); ZCACHE.set(key, v); return v; }
  v = make(); ZCACHE.set(key, v);
  if (ZCACHE.size > 400) ZCACHE.delete(ZCACHE.keys().next().value);
  return v;
}
function enableCompression(req, res) {
  if (req.method !== 'GET' || req.url.startsWith('/api/')) return;
  const ae = String(req.headers['accept-encoding'] || '');
  const enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
  const _wh = res.writeHead.bind(res), _write = res.write.bind(res), _end = res.end.bind(res);
  let held = null;                                   // en-têtes retenus jusqu'à ce que le corps soit connu
  res.writeHead = (code, a, b) => { held = { code, headers: Object.assign({}, typeof a === 'object' && a ? a : (b || {})) }; return res; };
  const flush = () => { if (held && !res.headersSent) { _wh(held.code, held.headers); } held = null; };
  res.write = (...args) => { flush(); return _write(...args); };   // flux (vidéos, plages d'octets) : inchangé
  res.end = (body, ...rest) => {
    if (typeof body === 'function') { rest.unshift(body); body = undefined; }
    if (!held && !res.headersSent) held = { code: res.statusCode, headers: {} };
    if (!held || body == null || (held.code !== 200)) { flush(); return _end(body, ...rest); }
    const h = held.headers, get = n => { const k = Object.keys(h).find(x => x.toLowerCase() === n); return k ? h[k] : res.getHeader(n); };
    const type = String(get('content-type') || '');
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body), typeof rest[0] === 'string' ? rest[0] : 'utf8');
    if (!ZTYPES.test(type) || get('content-encoding') || buf.length < 1024) { flush(); return _end(body, ...rest); }
    for (const k of Object.keys(h)) if (k.toLowerCase() === 'content-length') delete h[k];
    const tag = '"' + crypto.createHash('sha1').update(buf).digest('base64').slice(0, 22) + '"';
    h['ETag'] = tag; h['Vary'] = 'Accept-Encoding';
    const inm = String(req.headers['if-none-match'] || '');
    if (inm && inm.split(/\s*,\s*/).some(t => t.replace(/^W\//, '').replace(/-(br|gzip)"$/, '"') === tag)) {
      held = null; _wh(304, { 'ETag': tag, 'Vary': 'Accept-Encoding', 'Cache-Control': get('cache-control') || 'no-cache' }); return _end();
    }
    let out = buf;
    if (enc) {
      out = zcache(tag + enc, () => enc === 'br'
        ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } })
        : zlib.gzipSync(buf, { level: 9 }));
      h['Content-Encoding'] = enc;
    }
    h['Content-Length'] = out.length;
    held = null; _wh(200, h); return _end(out);
  };
}

/* ── Sécurité ─────────────────────────────────────────────────────────────
   1. En-têtes de protection sur toutes les réponses.
   2. Adresse normalisée : toute adresse contenant « .. », « // », « /./ », un caractère nul ou un
      segment caché (.git, .env…) est refusée → impossible de sortir du dossier du site ou de lire
      le code du serveur et les données (commandes, comptes, fidélité).
   3. Fichiers du serveur et dossiers internes jamais servis (liste blanche des scripts publics). */
const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=(), payment=(self), usb=(), interest-cohort=()',
  'Content-Security-Policy': "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
};
const PUBLIC_JS = new Set(['onae-noel.js', 'cart.js', 'onae-menu.js', 'onae-exit.js', 'onae-lea.js', 'bar.js', 'pump3d.js', 'coffret3d.js', 'drop3d.js', 'banner-ctl.js', 'perf.js', 'onae-stats.js', 'onae-cookies.js']);
const PUBLIC_JSON = new Set(['products.json', 'journal.json']);
const PRIVATE_DIRS = new Set(['data', 'scratchpad', 'node_modules', 'uploads', 'reviews-photos', 'tdata', 'private']);
function safePath(raw){
  let p; try { p = decodeURIComponent(String(raw).split('?')[0].split('#')[0]); } catch (_) { return null; }
  if (!p.startsWith('/') || p.includes('\0') || p.includes('\\') || /\/\.{1,2}(\/|$)/.test(p) || p.includes('//')) return null;
  const segs = p.split('/').filter(Boolean);
  if (segs.some(s => s.startsWith('.') && s !== '.well-known')) return null;
  return p.replace(/\/$/, '') || '/';
}
function isPrivateFile(p){
  const segs = p.split('/').filter(Boolean), base = segs[segs.length - 1] || '';
  if (segs.length && PRIVATE_DIRS.has(segs[0])) return true;
  if (/\.js$/i.test(base)) return !(segs.length === 1 && PUBLIC_JS.has(base));          // scripts du navigateur seulement
  if (/\.json$/i.test(base)) return !(segs.length === 1 && PUBLIC_JSON.has(base));      // catalogue et Journal seulement
  return /\.(md|py|sh|log|bak|sql|env|config|cfg|ini|ya?ml|pem|key|crt|p12|pfx|lock)$/i.test(base);
}

http.createServer((req, res) => {
  for (const k in SECURITY_HEADERS) res.setHeader(k, SECURITY_HEADERS[k]);
  const urlPath = safePath(req.url);
  if (!urlPath) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Bad request'); return; }
  stats.botHit(req, urlPath);   /* robots des IA (ChatGPT, Perplexity, Claude…) : relevés pour /admin/stats */
  /* Domaine canonique unique : https://www.onaeparis.fr — sans www, http et /index.html redirigent en 301 vers l'équivalent */
  { const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0].toLowerCase();
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    /* l'adresse technique Railway servait une copie complète du site : tout renvoie vers l'adresse officielle (hors API) */
    /* 18/12/2026 : domaine supprimé par IONOS (période de rédemption Afnic) → l'adresse Railway sert de nouveau le site,
       sinon tout renverrait vers un domaine mort. Remettre le renvoi Railway → www une fois le domaine restauré. */
    /* 19/12/2026 (audit SEO) : www.onaeparis.fr en ligne → le renvoi Railway → www est de nouveau actif par défaut
       (copie complète du site indexable sinon). RAILWAY_TO_WWW=0 pour le couper en urgence. */
    /* 18/12/2026 : nouveau domaine onaeparis.fr (OVH). L'ancien onaecosmetics.fr (s'il revient) renvoie entièrement vers lui. */
    const apex = host === 'onaeparis.fr' || /(^|\.)onaecosmetics\.fr$/.test(host) || (process.env.RAILWAY_TO_WWW !== '0' && /\.up\.railway\.app$/.test(host) && !req.url.startsWith('/api/'));
    const plain = proto === 'http' && /(^|\.)onaeparis\.fr$/.test(host);
    const idx = urlPath === '/index.html' || urlPath === '/index';
    if (apex || plain || idx) {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      const path301 = idx ? '/' + qs : req.url.split('#')[0];
      res.writeHead(301, { Location: (apex || plain) ? 'https://www.onaeparis.fr' + path301 : path301, 'Cache-Control': 'public, max-age=86400' }); res.end(); return;
    } }
  enableCompression(req, res);
  if (prelaunchGate(req, res, urlPath)) return;
  // jeu-concours terminé (16/11) : une fois la boutique ouverte, l'ancienne page renvoie définitivement vers l'accueil (Google remplace l'ancien résultat)
  /* Fichier de vérification Google Search Console (contenu exact, sans injection SEO) */
  /* Apple Pay : Stripe exige que ce fichier (sans extension, donc ignoré par le
     service des fichiers statiques) soit servi en text/plain sur le domaine, sinon
     le bouton Apple Pay ne s'affiche JAMAIS sur iPhone, sans message d'erreur.
     Déposer à la racine du dépôt le fichier téléchargé dans Stripe →
     Paiements → Moyens de paiement → Apple Pay → Ajouter un domaine. */
  if (urlPath === '/.well-known/apple-developer-merchantid-domain-association') {
    const f = path.join(__dirname, 'apple-developer-merchantid-domain-association');
    if (fs.existsSync(f)) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      res.end(fs.readFileSync(f));
    } else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); }
    return;
  }

  if (urlPath === '/google5cae758b4448656d.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end('google-site-verification: google5cae758b4448656d.html'); return; }
  /* Liens courts réseaux sociaux : /tiktok, /tiktok/<video>, /geeyom → accueil + suivi utm (code créateur seulement si SOCIAL_CODE est défini) */
  { const m = urlPath.toLowerCase().match(/^\/(tiktok|geeyom|insta|instagram)(?:\/([a-z0-9_-]{1,40}))?\/?$/);
    if (m) { const src = m[1] === 'insta' || m[1] === 'instagram' ? 'instagram' : 'tiktok';
      const qs = new URLSearchParams({ utm_source: src, utm_medium: m[2] ? 'video' : 'bio', utm_campaign: 'lancement' }); if (m[2]) qs.set('utm_content', m[2]);
      const code = (process.env.SOCIAL_CODE || '').toUpperCase(); if (code && code !== '0') qs.set('code', code);
      res.writeHead(302, { Location: '/?' + qs.toString(), 'Cache-Control': 'no-store' }); res.end(); return; } }
  /* Visites envoyées par un assistant IA (ChatGPT, Perplexity, Gemini…) sur la page Presse & partenariats :
     ce sont des prospects, pas des journalistes → accueil (utm conservés pour /admin/stats). ?pro=1 pour y accéder quand même. */
  if (req.method === 'GET' && (urlPath === '/presse-partenariats.html' || urlPath === '/presse-partenariats')) {
    const q = new URLSearchParams(req.url.includes('?') ? req.url.slice(req.url.indexOf('?') + 1) : '');
    const AI_SRC = /(chatgpt|openai|perplexity|claude\.ai|gemini|bard\.google|copilot|edgeservices\.bing|mistral|you\.com|phind|poe\.com|meta\.ai|deepseek|grok|kagi|qwen|kimi|moonshot|doubao)/i;
    let refHost = ''; try { refHost = new URL(req.headers.referer || '').hostname; } catch (_) {}
    if (!q.has('pro') && (AI_SRC.test(q.get('utm_source') || '') || AI_SRC.test(refHost))) {
      if (!q.get('utm_source') && refHost) q.set('utm_source', refHost);
      const qs = q.toString();
      res.writeHead(302, { Location: '/' + (qs ? '?' + qs : ''), 'Cache-Control': 'no-store', Vary: 'Referer' }); res.end(); return;
    }
  }
  // Onaé Makeup retiré du site pour le moment (03/12/2026) : page gardée sur le disque, redirection temporaire
  if (urlPath === '/makeup.html' || urlPath === '/makeup') { res.writeHead(302, { Location: '/soins-visage.html', 'Cache-Control': 'no-store' }); res.end(); return; }
  if (process.env.PRELAUNCH !== '1' && (urlPath === '/concours' || urlPath === '/concours.html')) { res.writeHead(301, { Location: '/', 'Cache-Control': 'public, max-age=3600' }); res.end(); return; }
  if (mailing.route(req, res, urlPath, admin)) return;   // e-mails : /admin/emails, /desinscription
  if (stats.route(req, res, urlPath, admin, admin.toPrep)) return;   // statistiques : /api/ev (collecte), /admin/stats
  if (admin.route(req, res, urlPath, { entries: readEntries, stats: reviewStats, reviews: readReviews, names: productNames, wa: whatsapp.summary, partners: readPartners, contacts: readMsgs })) return;   // espace administrateur /admin
  if (urlPath === '/products.json' && req.method === 'GET') {          // catalogue + notes réelles (avis publiés), pour toutes les cartes du site
    try {
      const cat = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));
      const pub = readReviews().filter(r => r.status === 'publie'), agg = {};
      pub.forEach(r => { const a = agg[r.productId] || (agg[r.productId] = { n: 0, s: 0 }); a.n++; a.s += r.rating; });
      (cat.products || []).forEach(p => { const a = agg[p.id]; p.rating = a ? Math.round(a.s / a.n * 10) / 10 : 0; p.review_count = a ? a.n : 0; });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(JSON.stringify(cat)); return;
    } catch (e) { console.error('products.json', e); }
  }
  // English storefront: same product catalogue and templates, under stable /en/ URLs.
  if (urlPath === '/en' || urlPath === '/en/' || urlPath.startsWith('/en/')) {
    let sourcePath = urlPath === '/en' || urlPath === '/en/' ? '/' : urlPath.slice(3);
    if (!sourcePath.startsWith('/')) sourcePath = '/' + sourcePath;
    if (seoRoute(req, res, sourcePath, 'en')) return;

    let supportedMeta = {};
    try { supportedMeta = JSON.parse(fs.readFileSync(path.join(__dirname, 'en-page-meta.json'), 'utf8')); } catch (_) {}
    let supportedPath = sourcePath;
    if (supportedPath !== '/' && !path.extname(supportedPath)) supportedPath += '.html';
    if (!Object.prototype.hasOwnProperty.call(supportedMeta, supportedPath === '/index.html' ? '/' : supportedPath)) {
      const queryAt = String(req.url || '').indexOf('?');
      const query = queryAt >= 0 ? String(req.url).slice(queryAt) : '';
      res.writeHead(302, { Location: sourcePath + query, 'Cache-Control': 'no-store' });
      res.end(); return;
    }

    let relative = sourcePath === '/' ? 'index.html' : sourcePath.slice(1);
    let normalizedPath = sourcePath;
    if (!path.extname(relative)) {
      if (fs.existsSync(path.join(__dirname, relative + '.html'))) {
        relative += '.html';
        normalizedPath += '.html';
      }
    }
    const englishFile = path.resolve(__dirname, relative);
    if (!englishFile.startsWith(path.resolve(__dirname) + path.sep) || !fs.existsSync(englishFile) || path.extname(englishFile).toLowerCase() !== '.html') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return;
    }
    fs.readFile(englishFile, 'utf8', (err, html) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      html = seoRoute.enhance(html, normalizedPath);
      // Translate static HTML and structured data before sending the first response to browsers and crawlers.
      html = renderEnglish(html);
      let metas = {};
      try { metas = JSON.parse(fs.readFileSync(path.join(__dirname, 'en-page-meta.json'), 'utf8')); } catch (_) {}
      const meta = metas[normalizedPath] || metas[sourcePath] || (normalizedPath === '/index.html' ? metas['/'] : null);
      const frPath = normalizedPath === '/index.html' ? '/' : normalizedPath;
      const enPath = '/en' + (frPath === '/' ? '/' : frPath);
      const frCanonical = 'https://www.onaeparis.fr' + frPath;
      const enCanonical = 'https://www.onaeparis.fr' + enPath;
      const escHtml = value => String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      if (meta && meta.title) {
        html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escHtml(meta.title) + '</title>');
        html = html.replace(/<meta property="og:title" content="[^"]*">/i, '<meta property="og:title" content="' + escHtml(meta.title) + '">');
        html = html.replace(/<meta name="twitter:title" content="[^"]*">/i, '<meta name="twitter:title" content="' + escHtml(meta.title) + '">');
      }
      if (meta && meta.description) {
        const tag = '<meta name="description" content="' + escHtml(meta.description) + '">';
        if (/<meta name="description" content="[^"]*">/i.test(html)) html = html.replace(/<meta name="description" content="[^"]*">/i, tag);
        else html = html.replace('</title>', '</title>\n' + tag);
        html = html.replace(/<meta property="og:description" content="[^"]*">/i, '<meta property="og:description" content="' + escHtml(meta.description) + '">');
        html = html.replace(/<meta name="twitter:description" content="[^"]*">/i, '<meta name="twitter:description" content="' + escHtml(meta.description) + '">');
      }
      html = html.replace(/<html\b([^>]*)>/i, (tag, attrs) => {
        const cleanAttrs = attrs.replace(/\s+lang=["'][^"']*["']/i, '');
        return '<html' + cleanAttrs + ' lang="en">';
      });
      html = html.replace(/<meta property="og:locale" content="fr_FR">/i, '<meta property="og:locale" content="en_GB">');
      /* enhancePage peut ajouter le hreflang EN réciproque côté FR ; on le reconstruit ici avec l'URL EN exacte. */
      html = html.replace(/<link rel="alternate" hreflang="en" href="[^"]+">\s*/ig, '');
      html = html.replace(/<link rel="canonical" href="[^"]+">/i, '<link rel="canonical" href="' + enCanonical + '">');
      html = html.replace(/<link rel="alternate" hreflang="fr-FR" href="[^"]+">/i, '<link rel="alternate" hreflang="fr-FR" href="' + frCanonical + '">');
      html = html.replace(/<link rel="alternate" hreflang="x-default" href="[^"]+">/i, '<link rel="alternate" hreflang="x-default" href="' + frCanonical + '">');
      html = html.replace('<link rel="alternate" hreflang="x-default" href="' + frCanonical + '">', '<link rel="alternate" hreflang="en" href="' + enCanonical + '">\n<link rel="alternate" hreflang="x-default" href="' + frCanonical + '">');
      html = html.replace(/<meta property="og:url" content="[^"]*">/i, '<meta property="og:url" content="' + enCanonical + '">');
      html = html.replace(/<meta property="og:locale" content="[^"]*">/i, '<meta property="og:locale" content="en_GB">');
      if (!/<base\s/i.test(html)) html = html.replace('</title>', '</title>\n<base href="/">');
      /* Keep structured data aligned with the English canonical and on-page metadata. */
      let enProductTranslations = {}, productCatalog = [];
      try { enProductTranslations = JSON.parse(fs.readFileSync(path.join(__dirname, 'en-products.json'), 'utf8')); } catch (_) {}
      try { productCatalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8')).products || []; } catch (_) {}
      const enProductsByUrl = {};
      productCatalog.forEach(p => {
        const slug = p.slug || p.id;
        const t = enProductTranslations[p.id];
        if (t) enProductsByUrl['/produits/' + encodeURIComponent(slug)] = { name: [t.name, t.name_line2].filter(Boolean).join(' '), url: 'https://www.onaeparis.fr/en/produits/' + encodeURIComponent(slug) };
      });
      const crumbLabels = {
        'Accueil':'Home','Nos gammes':'Our collections','Soins visage':'Face care',
        'Soins contour des yeux':'Eye care','Soins yeux':'Eye care','Soins cheveux':'Hair care',
        'Coffrets & duos':'Gift sets & duos','Le Journal':'The Journal','Notre histoire':'Our story'
      };
      const localizeSchema = value => {
        if (Array.isArray(value)) return value.map(localizeSchema);
        if (!value || typeof value !== 'object') return value;
        const type = value['@type'];
        if (typeof value.inLanguage === 'string') value.inLanguage = 'en-GB';
        if (type === 'CollectionPage' || type === 'WebPage' || type === 'AboutPage' || type === 'ContactPage') {
          if (meta && meta.title) value.name = meta.title;
          if (meta && meta.description) value.description = meta.description;
          value.url = enCanonical;
          if (value['@id']) value['@id'] = enCanonical + '#webpage';
        }
        if (typeof value.name === 'string') {
          if (crumbLabels[value.name]) value.name = crumbLabels[value.name];
          if (meta && value.name === (meta.title || '')) value.name = meta.title;
        }
        ['url','item','mainEntityOfPage'].forEach(key => {
          if (typeof value[key] !== 'string') return;
          try {
            const u = new URL(value[key]);
            if (u.origin !== 'https://www.onaeparis.fr') return;
            const product = enProductsByUrl[u.pathname];
            if (product) {
              value[key] = product.url;
              if (value.name && /ListItem/.test(type || '')) value.name = product.name;
              return;
            }
            const localPath = u.pathname === '/' ? '/' : u.pathname;
            if (Object.prototype.hasOwnProperty.call(supportedMeta, localPath)) {
              value[key] = 'https://www.onaeparis.fr/en' + (localPath === '/' ? '/' : localPath);
            }
          } catch (_) {}
        });
        Object.keys(value).forEach(key => { if (key !== 'item' && key !== '@id') value[key] = localizeSchema(value[key]); });
        if (value.item && typeof value.item === 'object') value.item = localizeSchema(value.item);
        return value;
      };
      html = html.replace(/<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi, (whole, raw) => {
        try { return whole.replace(raw, JSON.stringify(localizeSchema(JSON.parse(raw)))); } catch (_) { return whole; }
      });
      if (!html.includes('/onae-i18n-en.js')) html = html.replace('</title>', '</title>\n<script src="/onae-i18n-en.js?v=3"></script>');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(html);
    });
    return;
  }

  if (seoRoute(req, res, urlPath)) return;          // robots.txt, sitemap.xml, llms.txt, /produits/<slug>

  if ((urlPath === '/api/guide' || urlPath === '/api/me/guide') && require('./guide').route(req, res, urlPath, accountsRoute)) return;
  if (urlPath.startsWith('/api/auth/') || urlPath === '/api/me' || urlPath.startsWith('/api/me/')) { if (accountsRoute(req, res, urlPath)) return; res.writeHead(404); res.end('Not found'); return; }
  if (urlPath.startsWith('/api/wa/')) { whatsapp.route(req, res, urlPath); return; }
  if (urlPath === '/api/welcome' && req.method === 'POST') { if (welcomeHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); } return handleWelcome(req, res); }
  if (urlPath === '/api/welcome/check' && req.method === 'GET') { if (welcomeCheckHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"ok":false,"error":"too_many"}'); } const r = welcome.check(new URL(req.url, 'http://x').searchParams.get('code')); res.writeHead(r.ok ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(r.ok ? { ok: true, code: r.code, percent: r.percent, expires: r.expires, creator: !!r.creator, label: r.label || '' } : r)); }
  if (urlPath === '/api/giftcard/check' && req.method === 'GET') { if (giftcardCheckHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"ok":false,"error":"too_many"}'); } const r = giftcards.check(new URL(req.url, 'http://x').searchParams.get('code')); res.writeHead(r.ok ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(r)); }
  if (urlPath === '/api/checkout' && req.method === 'POST') { if (checkoutHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); }
    return handleCheckout(req, res, __dirname, { user: accountsRoute.currentUser(req), loyalty, welcome, giftcards, whatsapp, paypal, ownPoints: accountsRoute.ownPoints, hasOrdered }); }
  if (urlPath === '/api/checkout/session' && req.method === 'GET') return handleSessionGet(req, res, DATA_DIR);
  if (urlPath.startsWith('/api/paypal/')) { if (req.method === 'POST' && checkoutHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); }
    if (paypal.route(req, res, urlPath, { afterPaid, loyalty, welcome, whatsapp, giftcards })) return; }
  if (urlPath === '/api/checkout/phone' && req.method === 'POST') { if (checkoutHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); } return handlePhone(req, res, DATA_DIR); }
  if (urlPath === '/api/stripe/webhook' && req.method === 'POST') return handleWebhook(req, res, DATA_DIR, loyalty, welcome, whatsapp, giftcards);
  if (urlPath === '/api/track' && req.method === 'POST') return handleTrack(req, res);
  if (urlPath === '/api/reviews' || urlPath.startsWith('/api/reviews/')) { if (!reviewsRoute(req, res, urlPath)) { res.writeHead(404); res.end('Not found'); } return; }
  if (urlPath === '/api/diagnostic' || urlPath.startsWith('/api/diagnostic/')) { if (diagRoute(req, res, urlPath) === false) { res.writeHead(404); res.end('Not found'); } return; }
  if (urlPath === '/api/partner' && req.method === 'POST') return handlePartner(req, res);
  if (urlPath === '/api/partner/export' && req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    if (!keyCheck(res, key, req)) return;
    const csv = 'reference,date,type,nom,email,telephone,structure,compte,plateformes,audience,univers,lien,message,statut\n' + readPartners().map(m => [m.ref, m.at, m.type, m.name, m.email, m.phone, m.company, m.handle, (m.platforms || []).join(' / '), m.audience, m.niche, m.link, m.message, m.status].map(csvCell).join(',')).join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="demandes-partenariat-onae.csv"' });
    res.end('\ufeff' + csv); return;
  }
  if (urlPath === '/api/contact' && req.method === 'POST') return handleContact(req, res);
  if (urlPath === '/api/contact/export' && req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    if (!keyCheck(res, key, req)) return;
    const csv = 'reference,date,nom,email,telephone,sujet,commande,message,statut\n' + readMsgs().map(m => [m.ref, m.at, m.name, m.email, m.phone, m.topic, m.order, m.message, m.status].map(csvCell).join(',')).join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="messages-contact-onae.csv"' });
    res.end('﻿' + csv); return;
  }
  if (urlPath === '/api/concours' && req.method === 'POST') return handleConcours(req, res);
  if (urlPath === '/api/concours/admin' && req.method === 'GET') {        // ancienne adresse : renvoie vers /admin (et connecte si la clé est bonne)
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    const h = { Location: '/admin', 'Cache-Control': 'no-store' };
    if (admin.keyMatches(key)) h['Set-Cookie'] = 'onae_admin=' + require('crypto').createHash('sha256').update('onae-admin|' + admin.secret()).digest('hex').slice(0, 48) + '; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure';
    res.writeHead(303, h); res.end(); return;
  }
  if (urlPath === '/api/concours/export' && req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    if (!keyCheck(res, key, req)) return;
    const csv = 'prenom,nom,email,newsletter,source,date\n' + readEntries().map(m => [m.firstName, m.lastName, m.email, m.newsletter ? 'oui' : 'non', m.source, m.at].map(csvCell).join(',')).join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="participants-concours-onae.csv"' });
    res.end('﻿' + csv); return;
  }
  if (urlPath === '/api/newsletter' && req.method === 'POST') { if (nlHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); } return handleNewsletter(req, res); }
  if (urlPath === '/api/loyalty' && req.method === 'POST') { if (loyaltyHits.take(clientIp(req))) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too_many"}'); } return handleLoyalty(req, res); }
  if (urlPath === '/api/loyalty/export' && req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    if (!keyCheck(res, key, req)) return;
    const csv = 'email,prenom,anniversaire,eclats,palier,source,date\n' + readMembers().map(m => [m.email, m.name, m.birthday, m.points, m.tier, m.source, m.at].map(csvCell).join(',')).join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="fidelite-onae.csv"' });
    res.end(csv); return;
  }
  if (urlPath === '/api/newsletter/export' && req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key');
    if (!keyCheck(res, key, req)) return;
    const subs = readSubs();
    const csv = 'email,prenom,source,date\n' + subs.map(s => [s.email, s.name, s.source, s.at].map(csvCell).join(',')).join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="newsletter-onae.csv"' });
    res.end(csv); return;
  }
  // jamais de code serveur, de données ni de fichiers internes en accès direct
  if (isPrivateFile(urlPath)) { res.writeHead(404); res.end('Not found'); return; }

  // Fichiers statiques (images, etc.)
  const staticFile = path.join(__dirname, urlPath);
  if (staticFile !== __dirname && !staticFile.startsWith(__dirname + path.sep)) { res.writeHead(404); res.end('Not found'); return; }
  const ext = path.extname(urlPath).toLowerCase();
  if (ext === '.html' && fs.existsSync(staticFile)) {
    fs.readFile(staticFile, 'utf8', (err, html) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' });
      res.end(seoRoute.enhance(html, urlPath));
    });
    return;
  }
  if (ext && MIME[ext] && fs.existsSync(staticFile)) {
    const cc = (ext === '.html' || ext === '.js' || ext === '.css' || ext === '.json') ? 'no-cache' : 'public, max-age=86400';
    const size = fs.statSync(staticFile).size;
    const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range) {                                   // byte ranges: required by iOS Safari for <video>
      let start = range[1] === '' ? size - Number(range[2]) : Number(range[1]);
      let end = range[1] !== '' && range[2] !== '' ? Number(range[2]) : size - 1;
      if (isNaN(start) || start < 0 || start >= size || end < start) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); res.end(); return; }
      end = Math.min(end, size - 1);
      res.writeHead(206, { 'Content-Type': MIME[ext], 'Cache-Control': cc, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      fs.createReadStream(staticFile, { start, end }).pipe(res);
      return;
    }
    if (ZTYPES.test(MIME[ext]) && req.method === 'GET') {   // texte : lu d'un bloc pour partir compressé (+ ETag)
      fs.readFile(staticFile, (err, buf) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': cc });
        res.end(buf);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': cc, 'Accept-Ranges': 'bytes', 'Content-Length': size });
    fs.createReadStream(staticFile).pipe(res);
    return;
  }

  // URL inconnue : vrai code 404 (évite les « soft 404 » pénalisés par Google), avec la page d'accueil pour ne perdre personne
  const known = ROUTES[urlPath];
  const file = known || ROUTES['/'];
  fs.readFile(file, 'utf8', (err, html) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    if (!known) html = html.replace('</title>', '</title>\n<meta name="robots" content="noindex">');
    res.writeHead(known ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(known ? seoRoute.enhance(html, urlPath) : html);
  });
}).listen(PORT, () => console.log(`Onaé boutique live on port ${PORT}`));

