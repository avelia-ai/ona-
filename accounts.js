// ---------- Comptes clients Onaé : inscription (e-mail ou téléphone), connexion, profil ----------
// Stockage JSON dans DATA_DIR (volume Railway monté sur /data).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

module.exports = function createAccounts(DATA_DIR, readMembers, writeMembers, onJoin, mails){
  mails = mails || {};   /* { welcome(email, prénom, lien) → Promise<bool>, privilege(email, prénom) } : e-mails soignés de mailing.js */
  const ACC_FILE = path.join(DATA_DIR, 'accounts.json');
  const SES_FILE = path.join(DATA_DIR, 'sessions.json');
  const ORD_FILE = path.join(DATA_DIR, 'orders.json');
  const COOKIE = 'onae_sid';
  const SESSION_DAYS = 30;

  const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch(_) { return d; } };
  const write = (f, v) => { fs.mkdirSync(DATA_DIR, { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(v, null, 2)); fs.renameSync(tmp, f); };

  // ---- helpers ----
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const normEmail = v => String(v || '').trim().toLowerCase();
  function normPhone(v){
    let p = String(v || '').replace(/[\s.\-()]/g, '');
    if (/^0[1-9]\d{8}$/.test(p)) p = '+33' + p.slice(1);
    else if (/^0033[1-9]\d{8}$/.test(p)) p = '+' + p.slice(2);
    return /^\+[1-9]\d{7,14}$/.test(p) ? p : '';
  }
  const clean = (v, n) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, n);
  function hashPw(pw, salt = crypto.randomBytes(16).toString('hex')){
    return salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
  }
  function checkPw(pw, stored){
    const [salt, h] = String(stored || '').split(':'); if (!salt || !h) return false;
    const a = Buffer.from(h, 'hex'), b = crypto.scryptSync(String(pw), salt, 64);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  function parseCookies(req){
    const out = {}; String(req.headers.cookie || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
    return out;
  }
  const isHttps = req => String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  function setCookie(req, res, token, maxAge){
    res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` + (isHttps(req) ? '; Secure' : ''));
  }
  const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  function body(req, cb, max = 16384){
    let b = ''; req.on('data', c => { b += c; if (b.length > max) req.destroy(); });
    req.on('end', () => { try { cb(JSON.parse(b || '{}')); } catch(_) { cb(null); } });
  }

  // brute-force guard: 8 tentatives / 15 min par IP + identifiant
  const attempts = new Map();
  function limited(key){
    const now = Date.now(), a = (attempts.get(key) || []).filter(t => now - t < 15 * 60e3);
    attempts.set(key, a); return a.length >= 8;
  }
  const note = key => { const a = attempts.get(key) || []; a.push(Date.now()); attempts.set(key, a); };
  const ip = req => require('./security').clientIp(req);
  const loginIp = require('./security').limiter(30, 15 * 60e3);   // 30 échecs / 15 min par adresse IP, tous identifiants confondus
  const { sendMail, canSend } = require('./notify');
  const ORD = require('./orders');
  const SITE = 'https://www.onaeparis.fr';
  const sha = t => crypto.createHash('sha256').update(String(t)).digest('hex');
  const verifyMail = require('./security').limiter(4, 60 * 60e3);
  /* E-mail de confirmation de l'adresse : prouve que la cliente possède bien cette boîte (protège ses commandes et ses éclats) */
  function requestLanguage(req){ try { return /^\/en(?:\/|$)/.test(new URL(String(req.headers.referer || ''), 'https://www.onaeparis.fr').pathname) ? 'en' : 'fr'; } catch(_) { return 'fr'; } }
  function sendVerify(u, welcome, language){
    if (!u.email) return false;
    const token = crypto.randomBytes(32).toString('hex');
    u.verify = { h: sha(token), exp: Date.now() + 48 * 3600e3, email: u.email };
    const link = SITE + '/api/auth/verify?t=' + token;
    /* création de compte : e-mail de bienvenue complet (avec le bouton de confirmation) ; repli sur l'e-mail simple s'il échoue */
    if (welcome && mails.welcome) { mails.welcome(u.email, u.firstName, link, language).then(ok => { if (!ok) plainVerify(u, link, language); }).catch(() => plainVerify(u, link, language)); return true; }
    plainVerify(u, link, language); return true;
  }
  function plainVerify(u, link, language){
    const en = language === 'en';
    const name = String(u.firstName || '').replace(/[<>&"]/g, '');
    const subject = en ? 'Confirm your email address · Onaé' : 'Confirmez votre adresse e-mail · Onaé';
    const greeting = en ? 'Hello' : 'Bonjour';
    const intro = en
      ? 'Confirm your email address to secure your customer account. Your orders and Onaé Rewards points are linked to it.'
      : 'Confirmez votre adresse e-mail pour sécuriser votre espace client : vos commandes et vos éclats Onaé Privilège y sont rattachés.';
    const button = en ? 'Confirm my email address' : 'Confirmer mon adresse';
    const note = en
      ? 'This link is valid for 48 hours. If you did not request this, simply ignore this email.'
      : "Lien valable 48 heures. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.";
    sendMail({ to: u.email, subject,
      text: `${greeting} ${name}, ${intro} ${link} (${note})`,
      html: `<!doctype html><html lang="${en ? 'en' : 'fr'}"><div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1c1418"><p style="font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#c9556e">Onaé Paris</p><h2 style="font-family:Georgia,serif;font-weight:400">${greeting} ${name},</h2><p style="line-height:1.6">${intro}</p><p style="margin:28px 0"><a href="${link}" style="background:#1c1418;color:#fff;text-decoration:none;padding:14px 26px;font-size:13px;letter-spacing:.14em;text-transform:uppercase">${button}</a></p><p style="color:#888;font-size:12px">${note}</p></div></html>` }).catch(() => {});
  }

  // ---- sessions ----
  function newSession(req, res, uid){
    const token = crypto.randomBytes(32).toString('hex');
    const s = read(SES_FILE, {}); const now = Date.now();
    for (const k of Object.keys(s)) if (s[k].exp < now) delete s[k];
    s[crypto.createHash('sha256').update(token).digest('hex')] = { uid, exp: now + SESSION_DAYS * 864e5 };
    write(SES_FILE, s); setCookie(req, res, token, SESSION_DAYS * 86400);
  }
  function currentUser(req){
    const token = parseCookies(req)[COOKIE]; if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const s = read(SES_FILE, {})[crypto.createHash('sha256').update(token).digest('hex')];
    if (!s || s.exp < Date.now()) return null;
    return read(ACC_FILE, []).find(u => u.id === s.uid) || null;
  }

  /* éclats utilisables sans adresse confirmée : bienvenue + commandes passées connectée à CE compte − récompenses déjà utilisées */
  function ownPoints(m, u){
    const earned = read(ORD_FILE, []).filter(o => o.uid === u.id && o.status !== 'annulée').reduce((t, o) => t + (Number(o.eclats) || 0), 0);
    const spent = (m.history || []).filter(h => h.points < 0).reduce((t, h) => t - h.points, 0);
    return Math.max(0, Math.min(m.points || 0, 50 + earned - spent));
  }

  // ---- profil public (sans mot de passe) + fidélité + commandes ----
  const TIERS = [{ name: 'Rose', min: 0, rate: 1 }, { name: 'Nacre', min: 200, rate: 1.25 }, { name: 'Écrin', min: 500, rate: 1.5 }];
  function view(u){
    const { pw, verify, ...pub } = u;
    pub.emailVerified = !!u.emailVerified; pub.canVerify = canSend();
    /* commandes : celles passées connectée à ce compte, et celles de son adresse e-mail seulement une fois l'adresse confirmée
       (sinon n'importe qui pourrait créer un compte avec l'e-mail d'une autre cliente et voir ses commandes) */
    const orders = read(ORD_FILE, []).filter(o => !o.test_hidden && (o.uid === u.id || (o.claimedBy || []).includes(u.id) || (u.emailVerified && u.email && (o.email === u.email || o.loyalty_email === u.email)))).sort((a, b) => String(b.at).localeCompare(String(a.at))).map(ORD.forClient);
    const m = u.email ? readMembers().find(x => x.email === u.email) : null;
    let loyalty = null;
    if (m) {
      const yearAgo = Date.now() - 365 * 864e5;
      const spent = orders.filter(o => Date.parse(o.at) > yearAgo && !/annul/i.test(o.status || '')).reduce((t, o) => t + (Number(o.subtotal) || 0), 0);
      let ti = 0; TIERS.forEach((t, i) => { if (spent >= t.min) ti = i; });
      const next = TIERS[ti + 1] || null;
      const own = u.emailVerified ? null : ownPoints(m, u);
      loyalty = { points: own == null ? (m.points || 0) : own, verified: !!u.emailVerified, tier: TIERS[ti].name, rate: TIERS[ti].rate, spent12m: Math.round(spent * 100) / 100,
        next: next ? { name: next.name, min: next.min, left: Math.max(0, Math.round((next.min - spent) * 100) / 100) } : null,
        since: m.at, birthday: m.birthday || '', history: own == null ? (m.history || [{ label: 'Bienvenue dans Onaé Privilège', points: 50, at: m.at }]) : [{ label: 'Bienvenue dans Onaé Privilège', points: 50, at: m.at }] };
    }
    const DG = read(path.join(DATA_DIR, 'diagnostics.json'), []);
    const diagnostics = (u.diagnostics || []).map(x => { const d = DG.find(g => g.id === x.id); if (!d) return null; const r = d.report || {};
      return { id: d.id, at: d.at, savedAt: x.at, mode: d.mode, titre: r.titre || '', resume: r.resume || '', peau: r.peau && r.peau.visible ? { score: r.peau.score, type: r.peau.type || '' } : null,
        cheveux: r.cheveux && r.cheveux.visible ? { score: r.cheveux.score } : null, produits: (r.produits || []).map(p => p.id) }; }).filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return { ...pub, orders, loyalty, diagnostics };
  }

  // ---- routes ----
  function register(req, res){
    if (limited('reg:' + ip(req))) return send(res, 429, { error: 'too_many' });
    body(req, d => {
      if (!d) return send(res, 400, { error: 'invalid_json' });
      note('reg:' + ip(req));
      const method = d.method === 'phone' ? 'phone' : 'email';
      const email = normEmail(d.email), phone = normPhone(d.phone);
      if (method === 'email' && (!EMAIL_RE.test(email) || email.length > 254)) return send(res, 400, { error: 'invalid_email' });
      if (method === 'phone' && !phone) return send(res, 400, { error: 'invalid_phone' });
      const firstName = clean(d.firstName, 40);
      if (!firstName) return send(res, 400, { error: 'first_name_required' });
      const pw = String(d.password || '');
      if (pw.length < 8 || pw.length > 128 || !/[A-Za-zÀ-ÿ]/.test(pw) || !/\d/.test(pw)) return send(res, 400, { error: 'weak_password' });
      if (d.terms !== true) return send(res, 400, { error: 'terms_required' });
      const users = read(ACC_FILE, []);
      if (method === 'email' && users.some(u => u.email === email)) return send(res, 409, { error: 'email_taken' });
      if (method === 'phone' && users.some(u => u.phone === phone)) return send(res, 409, { error: 'phone_taken' });
      const u = { id: crypto.randomUUID(), email: method === 'email' ? email : '', phone: method === 'phone' ? phone : '',
        firstName, lastName: clean(d.lastName, 60), birthday: '', pw: hashPw(pw), createdAt: new Date().toISOString(), emailVerified: false,
        addresses: [], skin: { type: '', concerns: [] }, prefs: { newsletter: d.newsletter === true, sms: false } };
      if (u.email) sendVerify(u, true, requestLanguage(req));
      users.push(u);
      try { write(ACC_FILE, users); } catch(e) { console.error('accounts write failed', e); return send(res, 500, { error: 'storage' }); }
      newSession(req, res, u.id);
      send(res, 201, { ok: true, user: view(u) });
    });
  }

  function login(req, res){
    body(req, d => {
      if (!d) return send(res, 400, { error: 'invalid_json' });
      const raw = String(d.id || '').trim();
      const key = 'login:' + ip(req) + ':' + raw.toLowerCase();
      if (limited(key) || loginIp.blocked(ip(req))) return send(res, 429, { error: 'too_many' });
      const users = read(ACC_FILE, []);
      const email = normEmail(raw), phone = normPhone(raw);
      const u = users.find(x => (x.email && x.email === email) || (phone && x.phone === phone));
      if (!u || !checkPw(d.password, u.pw)) { note(key); loginIp.hit(ip(req)); return send(res, 401, { error: 'bad_credentials' }); }
      attempts.delete(key);
      newSession(req, res, u.id);
      send(res, 200, { ok: true, user: view(u) });
    });
  }

  function logout(req, res){
    const token = parseCookies(req)[COOKIE];
    if (token) { const s = read(SES_FILE, {}); delete s[crypto.createHash('sha256').update(token).digest('hex')]; try { write(SES_FILE, s); } catch(_) {} }
    setCookie(req, res, '', 0); send(res, 200, { ok: true });
  }

  function me(req, res){
    const u = currentUser(req); if (!u) return send(res, 401, { error: 'not_logged_in' });
    send(res, 200, { user: view(u) });
  }

  function update(req, res){
    const cur = currentUser(req); if (!cur) return send(res, 401, { error: 'not_logged_in' });
    body(req, d => {
      if (!d) return send(res, 400, { error: 'invalid_json' });
      const users = read(ACC_FILE, []); const u = users.find(x => x.id === cur.id);
      if ('firstName' in d) { const v = clean(d.firstName, 40); if (!v) return send(res, 400, { error: 'first_name_required' }); u.firstName = v; }
      if ('lastName' in d) u.lastName = clean(d.lastName, 60);
      if ('birthday' in d) { const b = String(d.birthday || ''); if (b && !/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.test(b)) return send(res, 400, { error: 'invalid_birthday' }); u.birthday = b; }
      if ('email' in d) {
        const e = normEmail(d.email);
        if (e && !EMAIL_RE.test(e)) return send(res, 400, { error: 'invalid_email' });
        if (!e && !u.phone) return send(res, 400, { error: 'contact_required' });
        if (e && users.some(x => x.id !== u.id && x.email === e)) return send(res, 409, { error: 'email_taken' });
        if (e !== u.email) { u.email = e; u.emailVerified = false; delete u.verify; if (e) sendVerify(u, false, requestLanguage(req)); }
      }
      if ('phone' in d) {
        const raw = String(d.phone || '').trim(), p = normPhone(raw);
        if (raw && !p) return send(res, 400, { error: 'invalid_phone' });
        if (!p && !u.email) return send(res, 400, { error: 'contact_required' });
        if (p && users.some(x => x.id !== u.id && x.phone === p)) return send(res, 409, { error: 'phone_taken' });
        u.phone = p;
      }
      if (d.skin && typeof d.skin === 'object') {
        const types = ['', 'sèche', 'normale', 'mixte', 'grasse', 'sensible'];
        const okC = ['rides', 'éclat', 'taches', 'imperfections', 'hydratation', 'cernes', 'fermeté', 'sensibilité', 'cheveux'];
        u.skin = { type: types.includes(d.skin.type) ? d.skin.type : '', concerns: (Array.isArray(d.skin.concerns) ? d.skin.concerns : []).filter(c => okC.includes(c)).slice(0, 6) };
      }
      if (d.prefs && typeof d.prefs === 'object') u.prefs = { newsletter: d.prefs.newsletter === true, sms: d.prefs.sms === true };
      if (Array.isArray(d.addresses)) {
        u.addresses = d.addresses.slice(0, 6).map(a => ({ id: /^[a-z0-9-]{6,40}$/.test(a.id || '') ? a.id : crypto.randomUUID(), label: clean(a.label, 30) || 'Domicile',
          name: clean(a.name, 80), line1: clean(a.line1, 120), line2: clean(a.line2, 120), zip: clean(a.zip, 10), city: clean(a.city, 60),
          country: 'France', phone: clean(a.phone, 20), isDefault: a.isDefault === true })).filter(a => a.name && a.line1 && /^\d{5}$/.test(a.zip) && a.city);
        if (u.addresses.length && !u.addresses.some(a => a.isDefault)) u.addresses[0].isDefault = true;
      }
      try { write(ACC_FILE, users); } catch(e) { return send(res, 500, { error: 'storage' }); }
      send(res, 200, { ok: true, user: view(u) });
    });
  }

  function password(req, res){
    const cur = currentUser(req); if (!cur) return send(res, 401, { error: 'not_logged_in' });
    body(req, d => {
      if (!d) return send(res, 400, { error: 'invalid_json' });
      const key = 'pw:' + cur.id; if (limited(key)) return send(res, 429, { error: 'too_many' });
      const users = read(ACC_FILE, []); const u = users.find(x => x.id === cur.id);
      if (!checkPw(d.current, u.pw)) { note(key); return send(res, 401, { error: 'bad_password' }); }
      const pw = String(d.next || '');
      if (pw.length < 8 || pw.length > 128 || !/[A-Za-zÀ-ÿ]/.test(pw) || !/\d/.test(pw)) return send(res, 400, { error: 'weak_password' });
      u.pw = hashPw(pw); write(ACC_FILE, users);
      const tok = parseCookies(req)[COOKIE], keep = tok ? sha(tok) : '';
      const s = read(SES_FILE, {}); for (const k of Object.keys(s)) if (s[k].uid === u.id && k !== keep) delete s[k]; try { write(SES_FILE, s); } catch(_) {}
      send(res, 200, { ok: true });
    });
  }

  /* « Une commande n'apparaît pas ? » : la cliente la rattache avec son numéro ; l'e-mail de la commande doit être celui du compte */
  const claimHits = new Map();
  function claimOrder(req, res){
    const u = currentUser(req); if (!u) return send(res, 401, { error: 'not_logged_in' });
    const now = Date.now(), h = (claimHits.get(u.id) || []).filter(t => now - t < 15 * 60e3);
    if (h.length >= 10) return send(res, 429, { error: 'too_many' });
    h.push(now); claimHits.set(u.id, h);
    body(req, d => {
      const num = String(d.number || '').trim().toUpperCase().replace(/^#|\s/g, '');
      if (!/^ON[A-Z0-9-]{3,12}$/.test(num)) return send(res, 400, { error: 'bad_number' });
      const list = read(ORD_FILE, []);
      const o = list.find(x => String(x.number).toUpperCase() === num);
      if (!o || !u.email || !(o.email === u.email || o.loyalty_email === u.email)) return send(res, 404, { error: 'not_found' });
      if (o.uid && o.uid !== u.id && !(o.claimedBy || []).includes(u.id)) { o.claimedBy = [...(o.claimedBy || []), u.id]; }
      else if (!o.uid) o.uid = u.id;
      try { ORD.write(list); } catch (e) { return send(res, 500, { error: 'storage' }); }
      send(res, 200, { ok: true, user: view(u) });
    });
  }

  function joinLoyalty(req, res){
    const u = currentUser(req); if (!u) return send(res, 401, { error: 'not_logged_in' });
    if (!u.email) return send(res, 400, { error: 'email_required' });
    const members = readMembers();
    if (!members.some(m => m.email === u.email)) {
      members.push({ email: u.email, name: u.firstName, birthday: u.birthday || '', points: 50, tier: 'Rose', source: 'espace-client', at: new Date().toISOString() });
      try { writeMembers(members); } catch(e) { return send(res, 500, { error: 'storage' }); }
      try { if (mails.privilege) mails.privilege(u.email, u.firstName, requestLanguage(req)); } catch(_) {}   // e-mail « Bienvenue dans Onaé Privilège »
    }
    try { if (onJoin) onJoin(u.email); } catch(e) { console.error('loyalty credit failed', e); }
    send(res, 200, { ok: true, user: view(u) });
  }

  function remove(req, res){
    const cur = currentUser(req); if (!cur) return send(res, 401, { error: 'not_logged_in' });
    body(req, d => {
      const users = read(ACC_FILE, []); const u = users.find(x => x.id === cur.id);
      if (!d || !checkPw(d.password, u.pw)) return send(res, 401, { error: 'bad_password' });
      write(ACC_FILE, users.filter(x => x.id !== u.id));
      const s = read(SES_FILE, {}); for (const k of Object.keys(s)) if (s[k].uid === u.id) delete s[k]; write(SES_FILE, s);
      setCookie(req, res, '', 0); send(res, 200, { ok: true });
    });
  }

  function saveDiag(req, res, del){
    const cur = currentUser(req); if (!cur) return send(res, 401, { error: 'not_logged_in' });
    body(req, d => {
      const id = String(d && d.id || '');
      if (!/^[A-Za-z0-9_-]{4,20}$/.test(id)) return send(res, 400, { error: 'invalid_id' });
      const users = read(ACC_FILE, []); const u = users.find(x => x.id === cur.id); if (!u) return send(res, 401, { error: 'not_logged_in' });
      const list = (u.diagnostics || []).filter(x => x.id !== id);
      if (!del) {
        if (!read(path.join(DATA_DIR, 'diagnostics.json'), []).some(g => g.id === id)) return send(res, 404, { error: 'not_found' });
        list.unshift({ id, at: new Date().toISOString() });
      }
      u.diagnostics = list.slice(0, 20);
      try { write(ACC_FILE, users); } catch(e) { return send(res, 500, { error: 'storage' }); }
      send(res, 200, { ok: true, user: view(u) });
    });
  }

  // renvoie true si la requête a été prise en charge
  const route = function route(req, res, urlPath){
    const M = req.method;
    if (urlPath === '/api/auth/register' && M === 'POST') { register(req, res); return true; }
    if (urlPath === '/api/auth/login' && M === 'POST') { login(req, res); return true; }
    if (urlPath === '/api/auth/logout' && M === 'POST') { logout(req, res); return true; }
    if (urlPath === '/api/me' && M === 'GET') { me(req, res); return true; }
    if (urlPath === '/api/me' && M === 'PATCH') { update(req, res); return true; }
    if (urlPath === '/api/me/password' && M === 'POST') { password(req, res); return true; }
    if (urlPath === '/api/me/loyalty' && M === 'POST') { joinLoyalty(req, res); return true; }
    if (urlPath === '/api/me/orders/claim' && M === 'POST') { claimOrder(req, res); return true; }
    if (urlPath === '/api/me/delete' && M === 'POST') { remove(req, res); return true; }
    if (urlPath === '/api/me/verify' && M === 'POST') {
      const cur = currentUser(req); if (!cur) { send(res, 401, { error: 'not_logged_in' }); return true; }
      if (!cur.email) { send(res, 400, { error: 'email_required' }); return true; }
      if (cur.emailVerified) { send(res, 200, { ok: true, already: true }); return true; }
      if (!canSend()) { send(res, 503, { error: 'mail_unavailable' }); return true; }
      if (verifyMail.take(cur.id)) { send(res, 429, { error: 'too_many' }); return true; }
      const users = read(ACC_FILE, []), u = users.find(x => x.id === cur.id); sendVerify(u, false, requestLanguage(req)); write(ACC_FILE, users);
      send(res, 200, { ok: true }); return true;
    }
    if (urlPath === '/api/auth/verify' && M === 'GET') {
      const t = new URL(req.url, 'http://x').searchParams.get('t') || '';
      const users = read(ACC_FILE, []), h = /^[a-f0-9]{64}$/.test(t) ? sha(t) : '';
      const u = h && users.find(x => x.verify && x.verify.h === h);
      let ok = false;
      if (u && u.verify.exp > Date.now() && u.verify.email === u.email) { u.emailVerified = true; u.emailVerifiedAt = new Date().toISOString(); delete u.verify; write(ACC_FILE, users); ok = true; }
      res.writeHead(302, { Location: '/mon-compte.html?verifie=' + (ok ? '1' : '0'), 'Cache-Control': 'no-store' }); res.end(); return true;
    }
    if (urlPath === '/api/me/diagnostics' && M === 'POST') { saveDiag(req, res, false); return true; }
    if (urlPath === '/api/me/diagnostics/delete' && M === 'POST') { saveDiag(req, res, true); return true; }
    return false;
  };
  route.currentUser = currentUser;
  route.ownPoints = ownPoints;
  route.view = view;
  return route;
};
