'use strict';
/* Onaé — version anglaise de la boutique, servie sous /en/ (jamais servi au public : module serveur).
   Les pages françaises restent la seule source : chaque page /en/x est la page /x traduite à la volée
   par le dictionnaire i18n/en.json (correspondance exacte de chaque texte, voir onae-en.js).
   Une page absente de PAGES n'existe pas en anglais : /en/x renvoie vers /x. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const core = require('./onae-en.js');
const fx = require('./onae-fx.js');   /* dollars : États-Unis / Hong Kong */

const SITE = 'https://www.onaeparis.fr';
const PAGES = [
  '/', '/soins-visage.html', '/soins-yeux.html', '/soins-cheveux.html', '/nos-gammes.html',
  '/gamme-boost.html', '/gamme-care.html', '/gamme-hydraline.html', '/gamme-repare.html',
  '/coffrets-duos.html', '/coffret-decouverte.html', '/carte-cadeau.html', '/panier.html', '/paiement.html', '/checkout.html',
  '/livraison-retours.html', '/cgv.html', '/faq.html', '/contact.html', '/mentions-legales.html', '/notre-histoire.html',
  '/suivi-commande.html', '/routine-peptides.html', '/serum-peptides.html',
  '/banniere-noel-peptides.html', '/banniere-janvier-peptides.html', '/banniere-peche.html', '/banniere-accueil.html', '/banniere-bar.html', '/banniere-stress.html',
  '/bar-a-routines.html', '/diagnostic.html', '/fidelite.html', '/homme.html', '/compte.html', '/mon-compte.html',
  '/blog-acide-hyaluronique-guide.html', '/blog-alternative-retinol.html', '/blog-burn-out-de-la-peau.html', '/blog-cernes-et-poches.html', '/blog-cuir-chevelu-gras-pellicules.html', '/blog-keratine-cheveux-abimes.html', '/blog-lire-une-liste-inci.html', '/blog-microbiome-cutane.html', '/blog-niacinamide-bienfaits.html', '/blog-ordre-application-soins-visage.html', '/blog-patchs-yeux-mode-emploi.html', '/blog-peau-deshydratee-ou-peau-seche.html', '/blog-peau-fetes-de-fin-d-annee.html', '/blog-peeling-aha-exfoliation-douce.html', '/blog-peptides-anti-age.html', '/blog-romarin-cheveux.html', '/blog-routine-cheveux-boucles.html', '/blog-routine-matin-soir.html', '/blog-taches-pigmentaires-teint-unifie.html', '/blog-vitamine-c-visage.html', '/blog.html',
];
const PAGESET = new Set(PAGES);

module.exports = function (ROOT, seo) {
  /* devise de la page anglaise : cookie onae_cur posé par onae-en.js (pays de livraison ou fuseau horaire) */
  const curOf = req => /(?:^|;\s*)onae_cur=usd(?:;|$)/.test(String((req && req.headers && req.headers.cookie) || '')) ? 'usd' : 'eur';
  let CUR = 'eur';   /* devise de la page en cours de traduction (traitement synchrone) */
  /* montant en euros déjà mis au format anglais (€41.99, €89) → dollars : centimes = prix (,99 supérieur), entier = seuil/bon (dollars entiers) */
  const toUsdText = t => t.replace(/€\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?/g, (m, a, d) => {
    const v = Number(a.replace(/,/g, '') + (d || ''));
    return '$' + (d ? fx.usd(v).toFixed(2) : String(fx.usdWhole(v)));
  });
  let codeHash = '';
  try { codeHash = crypto.createHash('sha1').update(['onae-en.js', 'onae-fx.js', 'onae-en.css'].map(f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (_) { return ''; } }).join('|')).digest('hex').slice(0, 6); } catch (_) {}
  const DICT_FILE = path.join(ROOT, 'i18n', 'en.json');
  let cache = { mtime: 0, dict: {}, T: core.make({}), hash: '0' };
  function load() {
    try {
      const st = fs.statSync(DICT_FILE);
      if (st.mtimeMs !== cache.mtime) {
        const raw = fs.readFileSync(DICT_FILE, 'utf8');
        const dict = JSON.parse(raw);
        delete dict._comment;
        cache = { mtime: st.mtimeMs, dict, T: core.make(dict), hash: crypto.createHash('sha1').update(raw).digest('hex').slice(0, 10) };
      }
    } catch (e) { if (cache.mtime === 0) console.error('[en] dictionnaire', e.message); }
    return cache;
  }
  let rec = null;   // relevé des textes (scripts d'extraction)
  let MAILT = null;   /* dictionnaire des e-mails (dictionnaire du site + noms des produits), actif seulement pendant mail() */
  const tr = s => { if (rec) rec(s); return (MAILT || load().T).translate(s); };
  let mailDict = { key: '', T: null };
  function mailTranslator() {
    const c = load(), nt = nameTable();
    let st = 0; try { st = fs.statSync(path.join(ROOT, 'products.json')).mtimeMs; } catch (_) {}
    const key = c.hash + '|' + st + '|' + Object.keys(nt).length;
    if (mailDict.key === key) return mailDict.T;
    const extra = {};
    try {
      for (const p of JSON.parse(fs.readFileSync(path.join(ROOT, 'products.json'), 'utf8')).products || []) {
        const n = nt[p.id]; if (!n) continue;
        const put = (fr, en) => { fr = String(fr || '').trim(); if (fr && en) { const k = core.keyOf(fr).key; if (!(k in c.dict)) extra[k] = en; } };
        put(p.name, n[0]); put(p.name_line2, n[1]); put((p.name + ' ' + (p.name_line2 || '')).trim(), (n[0] + ' ' + (n[1] || '')).trim());
      }
    } catch (_) {}
    mailDict = { key, T: core.make(Object.assign({}, extra, c.dict)) };
    return mailDict.T;
  }

  const pageOf = p => {
    if (p === '/' || p === '/index.html' || p === '/index') return '/';
    if (/^\/produits\/[a-z0-9-]+$/.test(p)) return p;
    return path.extname(p) ? p : p + '.html';
  };
  const hasPage = p => { const pg = pageOf(p); return PAGESET.has(pg) || /^\/produits\/[a-z0-9-]+$/.test(pg); };

  /* ---------- Catalogue anglais : chaque texte du catalogue passe par le dictionnaire ---------- */
  const SKIP = new Set(['id', 'slug', 'image', 'images', 'gallery', 'gallery_lead', 'src', 'img', 'url', 'href', 'category', 'gamme', 'add_id', 'product_images', 'items', 'c', 'drop', 'page_bg', 'gallery_gradient', 'ingredients_full', 'box_items', 'popular', 'tag_color', 'color', 'bg', 'x', 'y', 'icon']);
  function deep(v, k) {
    if (typeof v === 'string') return SKIP.has(k) || /^(https?:|\/|[\w-]+\.(jpe?g|png|webp|svg|mp4))/.test(v) ? v : tr(v);
    if (Array.isArray(v)) return SKIP.has(k) ? v : v.map(x => deep(x, k));
    if (v && typeof v === 'object') { const o = {}; for (const kk of Object.keys(v)) o[kk] = deep(v[kk], kk); return o; }
    return v;
  }
  const jcache = {};
  function jsonFile(name) {
    try { const f = path.join(ROOT, 'i18n', name), st = fs.statSync(f), c = jcache[name];
      if (!c || c.m !== st.mtimeMs) jcache[name] = { m: st.mtimeMs, v: JSON.parse(fs.readFileSync(f, 'utf8')) };
      return jcache[name].v; } catch (_) { return {}; }
  }
  let names = { mtime: 0, v: {} };
  function nameTable() {
    try { const f = path.join(ROOT, 'i18n', 'en-names.json'), st = fs.statSync(f); if (st.mtimeMs !== names.mtime) names = { mtime: st.mtimeMs, v: JSON.parse(fs.readFileSync(f, 'utf8')) }; } catch (_) {}
    return names.v;
  }
  const englishProduct = p => {
    const o = deep(Object.assign({}, p, { name: '', name_line2: '' }), '');
    const n = nameTable()[p.id];
    o.name = n ? n[0] : tr(p.name || ''); o.name_line2 = n ? n[1] : tr(p.name_line2 || '');
    const inci = jsonFile('en-inci.json')[p.id]; if (inci) o.ingredients_full = inci;
    o._en = true;
    return o;
  };
  function catalog(cat) { return Object.assign({}, cat, { products: (cat.products || []).map(englishProduct) }); }

  /* ---------- Traduction d'une page HTML ---------- */
  const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '’', lsquo: '‘', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', ecirc: 'ê', ocirc: 'ô', uuml: 'ü', euml: 'ë', iuml: 'ï', middot: '·', euro: '€', times: '×', copy: '©', reg: '®', trade: '™', rarr: '→', larr: '←', thinsp: '\u2009', shy: '' };
  const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return isNaN(n) ? m : String.fromCodePoint(n); }
    return Object.prototype.hasOwnProperty.call(NAMED, e.toLowerCase()) ? NAMED[e.toLowerCase()] : m;
  });
  const escText = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escAttr = s => escText(s).replace(/"/g, '&quot;');
  function trChunk(raw) {
    if (!/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(raw)) return raw;
    const dec = decode(raw);
    let out = tr(dec);
    if (CUR === 'usd') out = toUsdText(out);
    return out === dec ? raw : escText(out);
  }
  function enHref(h) {
    if (!h || /^(#|mailto:|tel:|javascript:|data:)/i.test(h)) return null;
    let u;
    try { u = new URL(h, SITE + '/'); } catch (_) { return null; }
    if (u.origin !== SITE && !/^\/\//.test(h)) { if (!/^https?:/i.test(h)) {} else return null; }
    if (/^https?:/i.test(h) && u.origin !== SITE) return null;
    if (/^\/en(\/|$)/.test(u.pathname)) return null;
    if (!hasPage(u.pathname)) return null;
    const pg = pageOf(u.pathname);
    return '/en' + (pg === '/' ? '/' : pg) + u.search + u.hash;
  }
  const TR_ATTR = /\b(alt|title|placeholder|aria-label)="([^"]*)"/gi;
  function trTag(tag) {
    if (/^<\//.test(tag) || /^<!/.test(tag)) return tag;
    const name = (tag.match(/^<([a-z0-9-]+)/i) || [])[1] || '';
    tag = tag.replace(TR_ATTR, (m, a, v) => { const d = decode(v), t = tr(d); return t === d ? m : `${a}="${escAttr(t)}"`; });
    if (/^meta$/i.test(name) && /\b(name|property)="(description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"/i.test(tag))
      tag = tag.replace(/\bcontent="([^"]*)"/i, (m, v) => { const d = decode(v), t = tr(d); return t === d ? m : `content="${escAttr(t)}"`; });
    if (/^input$/i.test(name) && /\btype="(submit|button)"/i.test(tag))
      tag = tag.replace(/\bvalue="([^"]*)"/i, (m, v) => { const d = decode(v), t = tr(d); return t === d ? m : `value="${escAttr(t)}"`; });
    if (/^(a|link)$/i.test(name) && !/\brel="(canonical|alternate)"/i.test(tag)) tag = tag.replace(/\bhref="([^"]*)"/i, (m, v) => { const n = enHref(decode(v)); return n ? `href="${escAttr(n)}"` : m; });
    if (/^iframe$/i.test(name)) tag = tag.replace(/\bsrc="([^"]*)"/i, (m, v) => { const n = enHref(decode(v)); return n ? `src="${escAttr(n)}"` : m; });
    return tag;
  }
  const LD_SKIP = /^(@id|@type|@context|url|item|image|logo|contentUrl|thumbnailUrl|sameAs|sku|mpn|gtin\d*|priceCurrency|availability|itemCondition|addressCountry|applicableCountry|returnPolicyCategory|returnMethod|returnFees|merchantReturnLink|inLanguage|email|priceValidUntil|datePublished|dateModified)$/;
  function trLd(v, k) {
    if (typeof v === 'string') return LD_SKIP.test(k || '') ? (k === 'inLanguage' ? 'en-US' : v) : tr(v);
    if (Array.isArray(v)) return v.map(x => trLd(x, k));
    if (v && typeof v === 'object') { const o = {}; for (const kk of Object.keys(v)) o[kk] = trLd(v[kk], kk); return o; }
    return v;
  }
  function translateHtml(html, cur) {
    CUR = cur === 'usd' ? 'usd' : 'eur';
    /* prix écrit en deux morceaux (« 19,99<small>€</small> ») : symbole devant, à l'anglaise, et converti si besoin */
    html = html.replace(/(\d+),(\d{2})<small>€<\/small>/g, (m, a, b) => CUR === 'usd' ? `<small>$</small>${fx.usd(Number(a + '.' + b)).toFixed(2)}` : `<small>€</small>${a}.${b}`);
    const parts = html.split(/(<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]+>)/i);
    for (let i = 0; i < parts.length; i++) {
      const s = parts[i];
      if (!s) continue;
      if (i % 2 === 0) { parts[i] = trChunk(s); continue; }
      if (/^<!--/.test(s) || /^<style/i.test(s)) continue;
      if (/^<script/i.test(s)) {
        const m = s.match(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i);
        if (m && /application\/ld\+json/i.test(m[1])) { try { parts[i] = m[1] + JSON.stringify(trLd(JSON.parse(m[2]), '')).replace(/</g, '\\u003c') + m[3]; } catch (_) {} }
        continue;
      }
      parts[i] = trTag(s);
    }
    return parts.join('');
  }

  /* ---------- E-mails en anglais (23/12/2026) ----------
     Même dictionnaire que les pages : chaque e-mail français est traduit texte par texte, ses liens pointent vers /en/,
     ses montants passent en dollars si la cliente paie en dollars. Les codes (ONAE-…, CADEAU-…, n° de commande, suivi)
     et le prénom ne sont jamais traduits. */
  function htmlText(h) {
    h = h.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<title[\s\S]*?<\/title>/gi, '').replace(/<div style="display:none[\s\S]*?<\/div>/i, '')
      .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (m0, u, t) => { const tt = t.replace(/<\/(p|div|td)>|<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); u = decode(u); if (tt === '★') return /note=5\b/.test(u) ? `★★★★★ (${u})` : ''; return tt && /^https?:/.test(u) && !/<img/i.test(t) ? `${tt} (${u})` : (tt || ''); })
      .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|h1|h2|h3|tr|div|li|table)>/gi, '\n\n').replace(/<\/td>/gi, ' ').replace(/<[^>]+>/g, '');
    return decode(h).split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function mail(m, opt) {
    MAILT = mailTranslator();
    try { return mailIn(m, opt); } finally { MAILT = null; }
  }
  function mailIn(m, opt) {
    opt = opt || {}; const cur = opt.cur === 'usd' ? 'usd' : 'eur';
    const keep = [], seen = new Set();
    const tok = i => 'Zq' + String.fromCharCode(65 + Math.floor(i / 26)) + String.fromCharCode(65 + (i % 26)) + 'qZ';
    const add = v => { v = String(v || '').trim(); if (v.length > 1 && !seen.has(v)) { seen.add(v); keep.push(v); } };
    (opt.keep || []).forEach(add);
    const all = [m.subject, m.html, m.text].join('\n');
    (all.match(/\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9][A-Z0-9-]{4,}[A-Z0-9]\b/g) || []).forEach(add);
    keep.sort((a, b) => b.length - a.length);
    const hide = s => { s = String(s == null ? '' : s); keep.forEach((k, i) => { s = s.split(k).join(tok(i)); }); return s; };
    const show = s => { keep.forEach((k, i) => { s = s.split(tok(i)).join(k); }); return s; };
    const abs = u => { const n = enHref(u); return n ? SITE + n : u; };
    const line = t => { CUR = cur; let o = tr(t); if (cur === 'usd') o = toUsdText(o); return o; };
    const urls = s => s.replace(/https:\/\/www\.onaeparis\.fr(?:\/[^\s"'<>)]*)?/g, u => /\/desinscription\?/.test(u) ? u.replace('/desinscription?', '/desinscription?l=en&') : abs(u));
    /* pré-en-tête : son texte est suivi d'espaces invisibles, séparés ici pour que la phrase soit traduite seule */
    let html = m.html ? translateHtml(hide(m.html).replace(/(&#8199;&#847; )/, '<!--p-->$1'), cur).replace('<!--p-->', '') : m.html;
    if (html) html = html.split(/(<[^>]+>)/).map((x, i) => i % 2 ? x : x.replace(/[ \u00a0\u202f]([:;!?])(?=[\s<]|$)/g, '$1').replace(/&nbsp;([:;!?])/g, '$1')).join('');
    if (html) html = html.replace(/&nbsp;%/g, '%');
    /* visuels avec du texte : version anglaise « -en » si elle existe (email-w-seal-en.png…) */
    if (html) html = html.replace(/(src="https:\/\/www\.onaeparis\.fr\/)(email-[a-z0-9-]+)\.(png|jpg)"/g, (m0, a1, f, e) => fs.existsSync(path.join(ROOT, `${f}-en.${e}`)) ? `${a1}${f}-en.${e}"` : m0);
    if (html) html = html.replace(/<html\b([^>]*)\blang="fr"/i, '<html$1lang="en"')
      .replace(/\bhref="\/en\//g, `href="${SITE}/en/`).replace(/\bhref="\/en"/g, `href="${SITE}/en/"`)
      .replace(/(href=")(https:\/\/www\.onaeparis\.fr\/desinscription\?)/g, '$1$2l=en&amp;');
    /* version texte : refaite à partir du HTML traduit (même contenu, aucun texte à traduire deux fois) */
    const text = html ? htmlText(html) : (m.text ? urls(hide(m.text).split('\n').map(line).join('\n')) : m.text);
    return Object.assign({}, m, { subject: m.subject ? show(line(hide(m.subject))) : m.subject, html: html ? show(html) : html, text: text ? show(text) : text });
  }

  /* ---------- En-tête : langue, adresses canoniques, versions FR/EN ---------- */
  const frUrl = pg => SITE + (pg === '/' ? '/' : pg);
  const enUrl = pg => SITE + '/en' + (pg === '/' ? '/' : pg);
  function headFix(html, pg) {
    const v = load().hash + codeHash;
    const boot = `<script>window.ONAE_CUR_SRV=${JSON.stringify(CUR)}</script>\n<script src="/en/dict.js?v=${v}"></script>\n<script src="/onae-fx.js?v=${v}"></script>\n<script src="/onae-en.js?v=${v}"></script>\n<link rel="stylesheet" href="/onae-en.css?v=${v}">`;
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + '\n' + boot) : boot + '\n' + html;
    html = html.replace(/<html\b([^>]*)>/i, (m, a) => '<html' + a.replace(/\s+lang="[^"]*"/i, '') + ' lang="en">');
    html = html.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${enUrl(pg)}">`);
    html = html.replace(/<link rel="alternate" hreflang="fr-FR" href="[^"]*">\s*<link rel="alternate" hreflang="x-default" href="[^"]*">/i,
      `<link rel="alternate" hreflang="fr-FR" href="${frUrl(pg)}">\n<link rel="alternate" hreflang="en" href="${enUrl(pg)}">\n<link rel="alternate" hreflang="x-default" href="${frUrl(pg)}">`);
    html = html.replace(/<meta property="og:url" content="[^"]*">/i, `<meta property="og:url" content="${enUrl(pg)}">`);
    html = html.replace(/<meta property="og:locale" content="[^"]*">/i, '<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="fr_FR">');
    return html;
  }
  // côté français : annoncer la version anglaise aux moteurs
  function frAlternate(html, urlPath) {
    const pg = pageOf(urlPath);
    if (!hasPage(pg)) return html;
    return html.replace(/(<link rel="alternate" hreflang="fr-FR" href="[^"]*">)/i, `$1\n<link rel="alternate" hreflang="en" href="${enUrl(pg)}">`);
  }

  function sendHtml(res, status, html, lang) {
    const h = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Language': lang || 'en' };
    /* l'anglais n'est retenu que si la personne navigue déjà sur le site (sélecteur EN, lien interne) : arriver sur une page /en/
       depuis Google ou un lien partagé ne fait plus basculer tout le site en anglais (31/12/2026) */
    if (lang !== 'fr' && res._onaeInside) h['Set-Cookie'] = 'onae_lang=en; Path=/; Max-Age=31536000; SameSite=Lax; Secure';
    res.writeHead(status, h); res.end(html);
  }
  // capture la réponse d'une route existante (fiche produit rendue par seo.js) pour la traduire
  function capture(run, done) {
    const fake = { status: 200, headers: {}, writeHead(c, h) { this.status = c; Object.assign(this.headers, h || {}); return this; }, setHeader(k, v) { this.headers[k] = v; }, end(b) { done(this.status, this.headers, b == null ? '' : String(b)); } };
    return run(fake);
  }

  /* ---------- Routes ---------- */
  function route(req, res, urlPath) {
    if (urlPath === '/en/dict.js') {
      const c = load();
      const body = 'window.ONAE_EN=' + JSON.stringify({ d: c.dict, pages: PAGES }) + ';';
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable' });
      res.end(body); return true;
    }
    if (urlPath === '/en/products.json') {
      try {
        const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'products.json'), 'utf8'));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Cookie' });
        const en = catalog(cat);
        res.end(JSON.stringify(curOf(req) === 'usd' ? fx.convertCatalog(en) : en));
      } catch (e) { res.writeHead(500); res.end('{}'); }
      return true;
    }
    if (!(urlPath === '/en' || urlPath.startsWith('/en/'))) return false;
    try { res._onaeInside = new URL(req.headers.referer || '').host === String(req.headers.host || '') && !/banniere-/.test(urlPath) && /^(document)?$/.test(String(req.headers['sec-fetch-dest'] || '')); } catch (_) { res._onaeInside = false; }
    const q = (req.url.match(/\?.*$/) || [''])[0];
    const src = urlPath === '/en' || urlPath === '/en/' ? '/' : urlPath.slice(3);
    const pg = pageOf(src);
    if (!hasPage(pg)) { res.writeHead(302, { Location: src + q, 'Cache-Control': 'no-store' }); res.end(); return true; }
    if (urlPath === '/en' && !/^\/en\//.test(req.url)) { res.writeHead(301, { Location: '/en/' + q }); res.end(); return true; }
    if (/^\/produits\//.test(pg)) {
      const ok = seo.renderProductPage(pg.slice(10), englishProduct, html => {
        if (html == null) { res.writeHead(404); res.end('Not found'); return; }
        sendHtml(res, 200, headFix(translateHtml(html, curOf(req)), pg));
      });
      if (!ok) { res.writeHead(302, { Location: src + q }); res.end(); }
      return true;
    }
    const file = path.join(ROOT, pg === '/' ? 'index.html' : pg.slice(1));
    fs.readFile(file, 'utf8', (err, html) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      html = seo.enhance(html, pg === '/' ? '/' : pg);
      sendHtml(res, 200, headFix(translateHtml(html, curOf(req)), pg));
    });
    return true;
  }

  /* Cliente qui a choisi l'anglais : une page française qui existe en anglais la renvoie vers /en/.
     ?lang=fr (sélecteur de langue) revient au français et l'enregistre. Les robots n'ont pas de cookie : non concernés. */
  function langRedirect(req, res, urlPath) {
    if (req.method !== 'GET' || urlPath.startsWith('/en/') || urlPath === '/en' || urlPath.startsWith('/api/') || urlPath.startsWith('/admin')) return false;
    const q = new URL(req.url, 'http://x').searchParams;
    if (q.get('lang') === 'fr') { res.setHeader('Set-Cookie', 'onae_lang=fr; Path=/; Max-Age=31536000; SameSite=Lax; Secure'); return false; }
    if (!/(?:^|;\s*)onae_lang=en(?:;|$)/.test(String(req.headers.cookie || ''))) return false;
    if (/bot|crawl|spider|slurp|google|bing|facebookexternalhit/i.test(String(req.headers['user-agent'] || '')) && !/\bGSA\//.test(String(req.headers['user-agent'] || ''))) return false;   // un robot lit toujours l'adresse demandée
    const ext = path.extname(urlPath);
    if (ext && ext !== '.html') return false;
    if (!hasPage(urlPath)) return false;
    const pg = pageOf(urlPath);
    const qs = (req.url.match(/\?.*$/) || [''])[0];
    res.writeHead(302, { Location: '/en' + (pg === '/' ? '/' : pg) + qs, 'Cache-Control': 'no-store', Vary: 'Cookie' }); res.end();
    return true;
  }

  return { setRecorder: f => { rec = f; }, mail, route, langRedirect, frAlternate, hasPage, translate: tr, translateHtml, englishProduct, catalog, PAGES, dict: () => load().dict };
};
