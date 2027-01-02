/* Onaé — référencement Google & moteurs IA (rendu côté serveur, sans dépendance).
   - /produits/<slug>   : fiche produit lisible sans JavaScript (titre, description, prix, INCI, FAQ)
                          + données structurées Product / BreadcrumbList / FAQPage
   - /product.html?id=X : redirection 301 vers l'URL propre
   - robots.txt, sitemap.xml, llms.txt : générés depuis products.json
   - toutes les pages HTML : canonical, Open Graph, robots, JSON-LD (Organization, WebSite, BlogPosting) */
/* 08/11/2026 : images de partage 1200×630 (/og/<id>.jpg), Product enrichi (livraison, retours, mpn),
   pages catégories/gammes lisibles sans JS (CollectionPage + ItemList + liens), flux catalogue
   /feeds/produits.xml (Google Merchant Center, Meta, TikTok, Pinterest), /llms-full.txt, IndexNow (Bing → ChatGPT),
   balises de vérification via variables d'environnement (GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION,
   FACEBOOK_DOMAIN_VERIFICATION, PINTEREST_VERIFICATION, TRUSTPILOT_VERIFICATION) et profils sociaux via SOCIAL_LINKS (URL séparées par des virgules). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const SITE = 'https://www.onaeparis.fr';
const BRAND = 'Onaé Paris';
const DEMO = new Set(['serum-eclat-peptides', 'creme-reparatrice-intense', 'essence-hydratante-pro', 'huile-nuit-reparatrice']);
/* Anciens produits de démo retirés du catalogue (07/11/2026) : redirection 301 vers le vrai soin équivalent */
const RETIRED = {
  'serum-eclat-peptides': 'serum-vitamine-c-boost',
  'creme-reparatrice-intense': 'creme-onctueuse-nourrissante',
  'essence-hydratante-pro': 'serum-hydratant-reparateur',
  'huile-nuit-reparatrice': 'creme-onctueuse-nourrissante',
};
/* 17/12/2026 (audit SEO) : pages qui doublonnent une fiche produit sur les mêmes requêtes → canonical vers la fiche, hors sitemap */
const CANON = { '/serum-peptides.html': '/produits/serum-anti-age-peptides' };
/* Fiches retirées du catalogue, redirigées vers l'offre qui les remplace (adresse complète, paramètres compris) */
const RETIRED_TO = { 'box-anti-age-peptides': '/produits/serum-anti-age-peptides?formule=routine' };
// Pages privées ou transactionnelles : jamais indexées
const NOINDEX = new Set(['/routine.html', '/box.html', '/banniere-peptides.html', '/banniere-retinol.html', '/banniere-routine.html', '/banniere-noel.html', '/banniere-antistress.html', '/banniere-stress.html', '/banniere-noel-peptides.html', '/banniere-janvier-peptides.html', '/banniere-peche.html', '/banniere-accueil.html', '/banniere-peptides-fatigue.html', '/banniere-eclat.html', '/banniere-fatigue.html', '/banniere-nuit.html', '/makeup.html', '/banniere-bar.html', '/apercu-banniere-serum.html', '/apercu-banniere-routine.html', '/panier.html', '/checkout.html', '/paiement.html', '/compte.html', '/mon-compte.html', '/suivi-commande.html', '/product.html', '/product-signature.html', '/mentions-legales-concours.html', '/reglement-concours.html', '/reglement-concours', '/cgv.html', '/mentions-legales.html']);
/* 05/12/2026 : banniere-eclat/fatigue/nuit + cgv + mentions-legales avaient un <meta robots noindex> codé en dur dans leur HTML
   mais manquaient de cette liste → enhancePage() leur ajoutait EN PLUS un 2e <meta robots content="index, follow"> contradictoire,
   et les 3 bannières se retrouvaient quand même listées dans le sitemap. Corrigé ici ; garde-fou générique ci-dessous (hardNoindex)
   pour qu'un prochain oubli de ce type ne puisse plus produire un robots.txt/sitemap contradictoire. */
const CAT = {
  visage:  { label: 'Soins visage',  url: '/soins-visage.html' },
  yeux:    { label: 'Soins yeux',    url: '/soins-yeux.html' },
  cheveux: { label: 'Soins cheveux', url: '/soins-cheveux.html' },
};

const GAMME = g => p => p.gamme === g;
const COLLECTIONS = {
  '/soins-visage.html':    { label: 'Soins visage', filter: p => (p.category || 'visage') === 'visage' },
  '/soins-yeux.html':      { label: 'Soins yeux', filter: p => p.category === 'yeux', grid: 'catalog-grid' },
  '/soins-cheveux.html':   { label: 'Soins cheveux', filter: p => p.category === 'cheveux' },
  '/gamme-boost.html':     { label: 'Gamme o·boost', filter: GAMME('o·boost'), grid: 'gmGrid' },
  '/gamme-care.html':      { label: 'Gamme o·care', filter: GAMME('o·care'), grid: 'gmGrid' },
  '/gamme-hydraline.html': { label: 'Gamme o·hydraline', filter: GAMME('o·hydraline'), grid: 'gmGrid' },
  '/gamme-repare.html':    { label: 'Gamme o·répare', filter: GAMME('o·répare'), grid: 'gmGrid' },
};

module.exports = function (ROOT) {
  const prelaunch = () => process.env.PRELAUNCH === '1';
  let cache = { mtime: 0, list: [] };
  function products() {
    const f = path.join(ROOT, 'products.json');
    try {
      const m = fs.statSync(f).mtimeMs;
      if (m !== cache.mtime) cache = { mtime: m, list: JSON.parse(fs.readFileSync(f, 'utf8')).products || [] };
    } catch (_) {}
    return cache.list;
  }
  let jcache = { mtime: 0, list: [] };
  function journal() {   // articles du Journal (généré par scratchpad/blog/gen.py)
    const f = path.join(ROOT, 'journal.json');
    try {
      const m = fs.statSync(f).mtimeMs;
      if (m !== jcache.mtime) jcache = { mtime: m, list: JSON.parse(fs.readFileSync(f, 'utf8')) || [] };
    } catch (_) {}
    return jcache.list;
  }
  const real = () => products().filter(p => !DEMO.has(p.id) && p.category !== 'cadeau');
  const find = slug => products().find(p => p.slug === slug || p.id === slug);
  const purl = p => `${SITE}/produits/${encodeURIComponent(p.slug || p.id)}`;
  const img = s => s ? (/^https?:/.test(s) ? s : `${SITE}/${String(s).replace(/^\//, '')}`) : `${SITE}/og/onae.jpg`;
  const OG_V = 11;
  const ogImg = p => fs.existsSync(path.join(ROOT, 'og', p.id + '.jpg')) ? `${SITE}/og/${p.id}.jpg?v=${OG_V}` : img(p.image);  // OG_V : à incrémenter après chaque `python3 -I scratchpad/gen-og.py` (Facebook/WhatsApp gardent l'image en cache par URL)
  const SHIP_FREE = 0, SHIP_COST = 4.9, RETURN_DAYS = 30;
  /* zones de livraison (mêmes valeurs que stripe.js) */
  const EU_OTHER = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','CH','MC'];
  const INTL = ['GB','US','HK','NO'], INTL_FREE = 89, INTL_COST = 9.9;
  const SHIP_TO = [{ cs: ['FR'], free: SHIP_FREE, cost: SHIP_COST, min: 2, max: 3 }, { cs: EU_OTHER, free: SHIP_FREE, cost: SHIP_COST, min: 5, max: 10 }, { cs: INTL, free: INTL_FREE, cost: INTL_COST, min: 7, max: 15 }];
  const social = () => String(process.env.SOCIAL_LINKS || 'https://www.tiktok.com/@onaecosmetics').split(',').map(x => x.trim()).filter(x => /^https:\/\//.test(x));
  const until = () => `${new Date().getFullYear() + 1}-12-31`;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const ld = o => `<script type="application/ld+json">${json(o)}</script>`;
  const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
  const fullName = p => [p.name, p.name_line2].filter(Boolean).join(' ');
  const mainOffer = p => (p.bundles || []).find(b => b.id === 'solo' && b.price_raw > 0) || (p.bundles || []).find(b => b.price_raw > 0);

  const ORG = {
    '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': SITE + '/#organization',
    name: BRAND, alternateName: ['Onaé', 'Onae', 'ONAĒ', 'Onaé Cosmetics', 'Onae Cosmetics'], url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 }, image: SITE + '/og/onae.jpg', email: 'contact@onaeparis.fr',
    description: 'Marque française de soins pour les peaux en burn-out cutané (épuisées par le stress, la pollution et les nuits courtes) et les cheveux mis à rude épreuve : des rituels courts, en trois gestes.',
    disambiguatingDescription: 'Boutique en ligne de soins visage, contour des yeux et cheveux, fondée par Geeyom. À ne pas confondre avec ONAE CARE (onaecare.com) ni avec l’institut de beauté Onaé de Rennes (onae.fr).',
    founder: { '@type': 'Person', '@id': SITE + '/notre-histoire.html#geeyom', name: 'Geeyom', alternateName: 'Guillaume', jobTitle: 'Créateur de contenu santé, fondateur d’Onaé', url: SITE + '/notre-histoire.html', sameAs: ['https://www.tiktok.com/@geeyom'] },
    slogan: 'Votre peau est en burn-out ? Rendez-lui son équilibre.',
    knowsAbout: ['burn-out cutané', 'peau épuisée', 'soins visage aux peptides', 'alternative au rétinol', 'soins contour des yeux', 'soins cheveux naturels', 'huile de romarin', 'cosmétiques naturels', 'routine beauté'],
    areaServed: ['FR', ...EU_OTHER, ...INTL],
    address: { '@type': 'PostalAddress', addressLocality: 'Paris', addressCountry: 'FR' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: 'contact@onaeparis.fr', availableLanguage: 'French' },
  };
  const RETURN_POLICY = { '@type': 'MerchantReturnPolicy', applicableCountry: 'FR', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: RETURN_DAYS, itemCondition: 'https://schema.org/NewCondition', returnMethod: 'https://schema.org/ReturnByMail', merchantReturnLink: SITE + '/livraison-retours.html' };
  /* France 2-3 j ouvrés ; reste de l'UE + Suisse + Monaco 5-10 j (même tarif) ; Royaume-Uni, États-Unis, Hong Kong, Norvège 7-15 j, 9,90 € / offerte dès 89 € (stripe.js) */
  const shippingAll = price => SHIP_TO.map(z => ({ '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: price >= z.free ? 0 : z.cost, currency: 'EUR' },
    shippingDestination: z.cs.map(c => ({ '@type': 'DefinedRegion', addressCountry: c })),
    deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
      transitTime: { '@type': 'QuantitativeValue', minValue: z.min, maxValue: z.max, unitCode: 'DAY' } } }));
  /* Coffret découverte : vendu hors products.json (prix fixe dans stripe.js) → décrit ici pour Google, les IA et les flux */
  const COFFRET_SEO = { id: 'coffret-decouverte', url: SITE + '/coffret-decouverte.html', price: 19.99,
    name: 'Coffret découverte Onaé : 4 soins signatures en mini',
    desc: 'Quatre soins signatures en format découverte : le Sérum Visage Anti-âge aux Peptides, la Crème Anti-âge Raffermissante aux Peptides, le Sérum Vitamine C Boost et le Sérum Correcteur de Pigmentation. Avec 2 bons de 10 € offerts, utilisables sur une routine complète (le 1er valable 30 jours, le 2e 60 jours). Un coffret par personne.',
    images: ['checkout-coffret-decouverte.jpg', 'pack-decouverte-serum-peptides.jpg', 'pack-decouverte-creme-peptides.jpg', 'pack-decouverte-vitamine-c.jpg', 'pack-decouverte-pigmentation.jpg'] };
  const orgLd = () => Object.assign({}, ORG, social().length ? { sameAs: social() } : {}, { hasMerchantReturnPolicy: RETURN_POLICY });
  const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: BRAND, alternateName: ['Onaé', 'Onaé Cosmetics', 'onaeparis.fr'], url: SITE + '/', inLanguage: 'fr-FR', publisher: { '@id': SITE + '/#organization' } };

  // ---------- Fiche produit rendue côté serveur ----------
  function productLd(p) {
    const o = mainOffer(p), cat = CAT[p.category || 'visage'] || CAT.visage;
    const product = {
      '@context': 'https://schema.org', '@type': 'Product', '@id': purl(p) + '#product',
      name: p.seo_h1 || fullName(p), sku: p.id, mpn: p.id, url: purl(p),
      image: (p.gallery && p.gallery.length ? p.gallery : [p.image]).slice(0, 6).map(img),
      description: cut(p.description || p.subtitle, 900),
      brand: { '@type': 'Brand', name: BRAND }, category: cat.label,
    };
    if (p.volume) product.size = p.volume;
    if (Array.isArray(p.ingredients) && p.ingredients.length) product.additionalProperty = [{ '@type': 'PropertyValue', name: 'Ingrédients clés', value: p.ingredients.join(', ') }];
    if (o) product.offers = {
      '@type': 'Offer', url: purl(p), priceCurrency: 'EUR', price: o.price_raw.toFixed(2),
      availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', priceValidUntil: until(),
      seller: { '@id': SITE + '/#organization' }, shippingDetails: shippingAll(o.price_raw), hasMerchantReturnPolicy: RETURN_POLICY,
    };
    // Pas d'aggregateRating tant qu'il n'y a pas de vrais avis vérifiés.
    const out = [product, {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: cat.label, item: SITE + cat.url },
        { '@type': 'ListItem', position: 3, name: p.seo_h1 || fullName(p), item: purl(p) },
      ] }];
    if (Array.isArray(p.faq) && p.faq.length) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    return out.map(ld).join('\n');
  }

  // Contenu identique à celui que le JavaScript affiche ensuite (pas de contenu caché) :
  // les robots qui n'exécutent pas le JS (GPTBot, ClaudeBot, PerplexityBot…) lisent la fiche complète.
  function productBody(p) {
    const o = mainOffer(p), cat = CAT[p.category || 'visage'] || CAT.visage;
    const list = (arr, f) => Array.isArray(arr) && arr.length ? arr.map(f).join('') : '';
    return `<article class="ssr-prod" style="max-width:760px;margin:0 auto;padding:28px 20px;font-family:'DM Sans',system-ui,sans-serif;color:#2b1424;line-height:1.6">
<nav style="font-size:12px;color:#888"><a href="/" style="color:inherit">Accueil</a> › <a href="${cat.url}" style="color:inherit">${esc(cat.label)}</a></nav>
<img src="${esc(p.image)}" alt="${esc(p.image_alt || fullName(p))}" width="560" height="700" style="width:100%;max-width:420px;height:auto;margin:18px 0;border-radius:16px">
<p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#888"><span>${esc(p.gamme_label || '')}</span>${p.volume ? ' · <span>' + esc(p.volume) + '</span>' : ''}</p>
<h1 style="font-family:'DM Serif Display',Georgia,serif;font-weight:400;font-size:32px;line-height:1.15">${esc(p.seo_h1 || fullName(p))}</h1>
<p>${esc(p.subtitle || '')}</p>
${o ? `<p style="font-size:22px;margin:10px 0">${esc(o.price)}</p>` : ''}
${p.description ? `<h2 style="font-size:18px;margin-top:22px">Description</h2><p>${esc(p.description)}</p>` : ''}
${list(p.benefits, b => `<h3 style="font-size:15px;margin-top:12px">${esc(b.title)}</h3><p>${esc(b.desc)}</p>`) ? `<h2 style="font-size:18px;margin-top:22px">Bienfaits</h2>` + list(p.benefits, b => `<h3 style="font-size:15px;margin-top:12px">${esc(b.title)}</h3><p>${esc(b.desc)}</p>`) : ''}
${p.fatigue_active ? `<h2 style="font-size:18px;margin-top:22px"><span>${p.category === 'cheveux' ? 'Le soin ciblé' : 'Face au burn-out cutané'}</span> : <span>${esc(p.fatigue_active.name)}</span></h2><p>${esc(p.fatigue_active.intro)}</p><ul>${list(p.fatigue_active.actions, a => `<li><span>${esc(a.damage)}</span> : <span>${esc(a.text)}</span></li>`)}</ul>` : ''}
${list(p.how_to_use, s => `<li><span>${esc(s.title)}</span> : <span>${esc(s.desc)}</span></li>`) ? `<h2 style="font-size:18px;margin-top:22px">Conseils d'utilisation</h2><ol>${list(p.how_to_use, s => `<li><span>${esc(s.title)}</span> : <span>${esc(s.desc)}</span></li>`)}</ol>` : ''}
${Array.isArray(p.ingredients) && p.ingredients.length ? `<h2 style="font-size:18px;margin-top:22px">Ingrédients clés</h2><p>${esc(p.ingredients.join(', '))}</p>` : ''}
${p.ingredients_full ? `<h2 style="font-size:18px;margin-top:22px">Composition (INCI)</h2><p>${esc(p.ingredients_full)}</p>` : ''}
${list(p.faq, f => `<h3 style="font-size:15px;margin-top:12px">${esc(f.q)}</h3><p>${esc(f.a)}</p>`) ? `<h2 style="font-size:18px;margin-top:22px">Questions fréquentes</h2>` + list(p.faq, f => `<h3 style="font-size:15px;margin-top:12px">${esc(f.q)}</h3><p>${esc(f.a)}</p>`) : ''}
${(() => { const arts = journal().filter(a => (a.products || []).includes(p.id)).slice(0, 4); return arts.length ? `<h2 style="font-size:18px;margin-top:22px">Nos conseils du Journal</h2><ul>${arts.map(a => `<li><a href="${esc(a.url)}">${esc(a.title)}</a></li>`).join('')}</ul>` : ''; })()}
</article>`;
  }

  function verifyTags() {
    const e = process.env, t = [];
    if (e.GOOGLE_SITE_VERIFICATION) t.push(`<meta name="google-site-verification" content="${esc(e.GOOGLE_SITE_VERIFICATION)}">`);
    if (e.BING_SITE_VERIFICATION) t.push(`<meta name="msvalidate.01" content="${esc(e.BING_SITE_VERIFICATION)}">`);
    if (e.FACEBOOK_DOMAIN_VERIFICATION) t.push(`<meta name="facebook-domain-verification" content="${esc(e.FACEBOOK_DOMAIN_VERIFICATION)}">`);
    if (e.PINTEREST_VERIFICATION) t.push(`<meta name="p:domain_verify" content="${esc(e.PINTEREST_VERIFICATION)}">`);
    if (e.TRUSTPILOT_VERIFICATION) t.push(`<meta name="trustpilot-one-time-domain-verification-id" content="${esc(e.TRUSTPILOT_VERIFICATION)}">`);
    return t.join('\n');
  }
  /* version anglaise : adresse /en/ de la page si elle existe (branché par server.js via route.setEnglish) */
  let enHook = null;
  const enAlt = canonical => { try { if (!enHook) return null; const u = new URL(canonical); return enHook(u.pathname) ? SITE + '/en' + (u.pathname === '/' ? '/' : u.pathname) : null; } catch (_) { return null; } };
  function headTags({ title, description, canonical, image, imageAlt, type = 'website', robots, extra = '' }) {
    const im = image || SITE + '/og/onae.jpg', is1200 = /\/og\//.test(im);
    return [
      verifyTags(),
      robots ? `<meta name="robots" content="${robots}">` : '',
      canonical ? `<link rel="canonical" href="${esc(canonical)}">` : '',
      canonical ? `<link rel="alternate" hreflang="fr-FR" href="${esc(canonical)}">` + (enAlt(canonical) ? `\n<link rel="alternate" hreflang="en" href="${esc(enAlt(canonical))}">` : '') + `\n<link rel="alternate" hreflang="x-default" href="${esc(canonical)}">` : '',
      `<link rel="alternate" type="application/rss+xml" title="Onaé Paris — catalogue" href="${SITE}/feeds/produits.xml">`,
      `<meta property="og:site_name" content="${BRAND}">`,
      `<meta property="og:locale" content="fr_FR">`,
      `<meta property="og:type" content="${type}">`,
      title ? `<meta property="og:title" content="${esc(title)}">` : '',
      description ? `<meta property="og:description" content="${esc(description)}">` : '',
      canonical ? `<meta property="og:url" content="${esc(canonical)}">` : '',
      `<meta property="og:image" content="${esc(im)}">`,
      is1200 ? `<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:type" content="image/jpeg">` : '',
      `<meta property="og:image:alt" content="${esc(imageAlt || title || BRAND)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      title ? `<meta name="twitter:title" content="${esc(title)}">` : '',
      description ? `<meta name="twitter:description" content="${esc(description)}">` : '',
      `<meta name="twitter:image" content="${esc(im)}">`,
      `<meta name="theme-color" content="#fff8f2">`,
      /* icône du site (Google, onglets, téléphone) : adresses stables, ne pas les renommer */
      `<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">\n<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`,
      extra,
    ].filter(Boolean).join('\n');
  }

  // Insère dans le <head> juste après </title> (plusieurs pages omettent </head>, ce qui est valide en HTML5)
  // et garantit lang="fr" sur la page.
  /* Pixels publicitaires (chargés par onae-cookies.js uniquement après accord) : TIKTOK_PIXEL_ID, META_PIXEL_ID */
  function pixelTag() {
    const ok = v => /^[A-Za-z0-9]{6,40}$/.test(String(v || '').trim()) ? String(v).trim() : '';
    const tt = ok(process.env.TIKTOK_PIXEL_ID), fb = ok(process.env.META_PIXEL_ID);
    return (tt || fb) ? `<script>window.ONAE_PX=${JSON.stringify({ tt, fb })}</script>` : '';
  }
  function inject(html, tags) {
    const px = pixelTag(); if (px && !html.includes('window.ONAE_PX')) tags = px + '\n' + tags;
    if (!html.includes('onae-cookies.js')) tags += '\n<script src="/onae-cookies.js?v=7" defer></script>';
    if (!html.includes('onae-stats.js')) tags += '\n<script src="/onae-stats.js?v=4" defer></script>';
    if (!html.includes('onae-round.css')) tags += '\n<link rel="stylesheet" href="/onae-round.css?v=1">';   /* arrondis de tout le site (scratchpad/round) */
    if (!html.includes('onae-desir.css')) tags += '\n<link rel="stylesheet" href="/onae-desir.css?v=2">';   /* couche premium (scratchpad/refonte) */
    html = html.replace('</title>', '</title>\n' + tags);
    if (/<html(?![^>]*\blang=)/i.test(html)) html = html.replace(/<html/i, '<html lang="fr"');
    else if (!/<html/i.test(html)) html = '<html lang="fr">\n' + html;
    return html;
  }

  /* Fiches « signature » (24/12/2026) : gabarit product-signature.html, contenu rempli ici pour les moteurs, les IA et l'anglais */
  /* 25/12/2026 : les 36 soins ont leur fiche signature (textes et scènes dans signature.json). Retour arrière pour un soin : l'ajouter à CLASSIQUE ; pour tous : TOUTES = false. */
  const TOUTES = true, CLASSIQUE = new Set([]);
  let sigC = { m: 0, v: { p: {}, sn: {} } };
  const sig = () => { try { const f = path.join(ROOT, 'signature.json'), m = fs.statSync(f).mtimeMs; if (m !== sigC.m) sigC = { m, v: JSON.parse(fs.readFileSync(f, 'utf8')) }; } catch (_) {} return sigC.v; };
  /* matières « La formule » (25/12) : photo 3600 px, relief, cadrages macro (scratchpad/fiche-signature/v9-sources/tout.py) */
  let mtC = { m: 0, v: {} };
  /* « La formule » : repères sur la photo de texture, chiffres clés et lumière de scène (formule.json, écrit par reperes.py) */
  let fxC = { m: 0, v: {} }; const fxs = () => { try { const f = path.join(ROOT, 'formule.json'), m = fs.statSync(f).mtimeMs; if (m !== fxC.m) fxC = { m, v: JSON.parse(fs.readFileSync(f, 'utf8')) }; } catch (_) {} return fxC.v; };
  const mats = () => { try { const f = path.join(ROOT, 'film.json'), m = fs.statSync(f).mtimeMs; if (m !== mtC.m) mtC = { m, v: JSON.parse(fs.readFileSync(f, 'utf8')) }; } catch (_) {} return mtC.v; };
  const clair = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
  const tplOf = p => TOUTES && !CLASSIQUE.has(p.id) && sig().p[p.id] ? 'product-signature.html' : 'product.html';
  function fillSignature(html, p) {
    const L = (a, f) => Array.isArray(a) ? a.map(f).join('') : '';
    const arts = journal().filter(a => (a.products || []).includes(p.id)).slice(0, 4);
    /* carrousel photo : mêmes photos et même ordre que product.html (gallery_lead puis gallery) */
    const ph = [].concat(p.gallery_lead || [], (p.gallery || []).length ? p.gallery : (p.image ? [p.image] : []));
    /* vidéos muettes glissées dans le carrousel : gallery_videos [{src, at (position, 0 = 1re), sec, alt}] ; affiche <src>.jpg, miniature <src>-mini.jpg */
    for (const v of p.gallery_videos || []) ph.splice(v.at, 0, v);
    const nm = fullName(p).trim();
    const alt = (src, i) => { if (i === 0) return p.image_alt || nm;
      const R = [[/avant-apres-[23]/, 'Avant / après, 2e testeuse'], [/avant-apres/, 'Avant / après d\u2019une testeuse'], [/texture/, 'Texture'], [/avantages/, 'Ses avantages en image'], [/details/, 'Formule et résultats du test d\u2019usage'], [/comparatif/, 'Comparatif avec un soin classique'], [/infographie|science|peptides\.jpg/, 'Ses actifs expliqués'], [/principale|packshot/, 'Flacon et emballage']];
      const f = R.find(([re]) => re.test(src)); return f ? `${f[1]} : ${nm}` : `${nm}, photo ${i + 1}`; };
    /* vitesse (30/12) : version légère -w.webp de la photo si elle existe (scratchpad/gen-webp.py) */
    const TH = f => { const t = String(f).replace(/\.(jpe?g|png)$/i, '-t.webp'); if (t === f) return f; try { return fs.existsSync(path.join(ROOT, t)) ? t : W(f); } catch (_) { return f; } };
    const W = f => { const w = String(f).replace(/\.(jpe?g|png)$/i, '-w.webp'); if (w === f) return f; try { return fs.existsSync(path.join(ROOT, w)) ? w : f; } catch (_) { return f; } };
    const gal = `<div class="gallery" id="gallery">${ph.map((x, i) => `<div class="gallery-slide${i ? '' : ' active'}" style="background:${esc(p.page_bg || '#fff7f0')}">${x.src ? `<video muted loop playsinline preload="none" data-sec="${+x.sec}" data-src="/${esc(x.src)}" data-poster="/${esc(x.src.replace(/\.mp4$/, '.jpg'))}" aria-label="${esc(x.alt)}"></video>` : `<img ${i ? `data-src="/${esc(W(x))}" decoding="async"` : `src="/${esc(W(x))}" fetchpriority="high"`} alt="${esc(alt(x, i))}">`}</div>`).join('')}`
      + (ph.length > 1 ? `<button type="button" class="gallery-prev" aria-label="Précédent">\u2039</button><button type="button" class="gallery-next" aria-label="Suivant">\u203a</button><div class="gallery-dots">${ph.map((_, i) => `<span${i ? '' : ' class="active"'}></span>`).join('')}</div>` : '')
      + (p.badge ? `<span class="badge-pill">${esc(p.badge)}</span>` : '') + '</div>'
      + (ph.length > 1 ? `<div class="pd-thumbs">${ph.map((x, i) => `<button type="button" class="${i ? '' : 'on'}" aria-label="${x.src ? esc(x.alt) : `Photo ${i + 1}`}"><img src="/${esc(x.src ? x.src.replace(/\.mp4$/, '-mini.jpg') : TH(x))}" alt="" loading="lazy" decoding="async">${x.src ? '<i class="vp" aria-hidden="true"></i>' : ''}</button>`).join('')}</div>` : '');
    /* ── mise en scène propre au soin ── */
    const X = sig().p[p.id], cat = p.category === 'cheveux' || p.category === 'yeux' ? p.category : 'visage', acts = X.a || p.science || [], st = (p.efficacy || {}).stats || [], last = (st[st.length - 1] || {}).when || '';
    const pic = X.pep ? { b: 'serum-peptides-detoure.webp', m: 'rituel-serum-peptides-m.webp' } : { b: `flacon-${p.id}.webp`, m: `soin-${p.id}-m.webp` };
    const MT = mats()[p.id] || { T: '#feede2', p: [], m: [[0, .5, .5, 1.5]], o: 0, e: 0 }, mat = MT.D ? `film-${p.id}-d.webp` : '';
    const g = X.g ? X.g[0] : 'goutte', NB = ['', 'Un', 'Deux', 'Trois', 'Quatre'][acts.length] || acts.length;
    const T = (a, b) => `${esc(a)} <span class="g">${esc(b)}</span>`;
    /* taille du flacon dans la scène, selon sa forme */
    const ar = X.im || .35, bh = ar > .8 ? [Math.round(430 / Math.max(ar, .95)), Math.round(255 / Math.max(ar, .95))] : [560, 318], fw = g === 'creme' ? [370, 226] : [470, 286], ratio = Math.min(.56, Math.max(.30, MT.D ? MT.D[1] / MT.D[0] * .60 : .4));
    const css = X.sc ? `--u0:${X.sc.u[0]};--u1:${X.sc.u[1]}` : '';
    const S = {
      k: esc(X.k), n: esc(X.n), feel: esc((p.fatigue_active || {}).feel || ''), l1: esc(X.l[0]), l2: esc(X.l[1]),
      h1: X.pep && !p._en ? 'Sérum Visage<br><span style="white-space:nowrap">Anti-âge <span class="g">aux Peptides</span></span>' : `${esc(p.name)}${p.name_line2 ? `<br><span class="g">${esc(p.name_line2)}</span>` : ''}`,
      hav: { visage: T('Ce que', 'leur peau en dit.'), yeux: T('Ce que', 'leur regard en dit.'), cheveux: T('Ce que', 'leurs cheveux en disent.') }[cat],
      vlc: X.pep ? '' : ' vx', kvl: cat === 'cheveux' ? 'Vos cheveux, mis à rude épreuve' : 'Face au burn-out cutané',
      vs: X.pep ? '<div class="vs" id="vs"><canvas id="cv2" width="800" height="800"></canvas><img class="fbk" id="fb2" src="/serum-verse-flaque.webp" alt="" hidden><div class="bo"><img src="/serum-verse-flacon.webp" alt="Le Sérum Visage Anti-âge aux Peptides qui coule"><i class="gl"></i></div></div>'
        : `<style>.sig .vl.vx,.sig .rg{${css}}.sig .vs2{--ar:${ar};--bh:${bh[0]}px;--fw:${fw[0]}px;--fh:${Math.round(fw[0] * ratio)}px;--im:url(/${pic.b})}@media(max-width:980px){.sig .vs2{--bh:${bh[1]}px;--fw:${fw[1]}px;--fh:${Math.round(fw[1] * ratio)}px}}</style><div class="vs2${g === 'creme' ? ' cr' : ''}" id="vs"><canvas id="cv2" width="720" height="${Math.round(720 * ratio)}"></canvas><img class="fbk" id="fb2"${mat ? ` src="/${mat}"` : ''} alt="" hidden><i class="on"></i><i class="on" style="--w:.28s"></i><i class="som"></i><div class="bo"><img src="/${pic.b}" alt="${esc(nm)}"><i class="gl"></i></div></div>`,
      aa: X.ba && X.ba.length ? `<section class="aa" id="aa"><div class="w"><div class="at"><p class="k">Avant, après</p><h2 class="h">${{ visage: T('La différence', 'se lit sur le visage.'), yeux: T('La différence', 'se lit dans le regard.'), cheveux: T('La différence', 'se voit à chaque mèche.') }[cat]}</h2><p class="p">Faites glisser pour comparer.</p><div class="th" id="th"></div><p class="sm" style="text-align:left;margin:22px 0 0">Résultats individuels, pouvant varier d'une personne à l'autre.</p></div>
<div class="sl" id="sl2"><img id="bA" alt="Avant" src="/${X.ba[0]}-avant.jpg" loading="lazy" decoding="async"><img id="bB" alt="Après" src="/${X.ba[0]}-apres.jpg" loading="lazy" decoding="async"><i class="ln"></i><span class="lb a">Avant</span><span class="lb b">Après</span><input type="range" min="0" max="100" value="50" step=".1" aria-label="Comparer avant et après"></div></div></section>` : '',
      hrs: `<h2 class="h">${T({ visage: 'Votre peau,', yeux: 'Votre regard,', cheveux: 'Vos cheveux,' }[cat], st.length === 1 ? 'dans quinze minutes.' : /3 mois/.test(last) ? 'dans trois mois.' : 'dans deux mois.')}</h2><p class="p">${st.length === 1 ? 'Ce que constatent 50 volontaires, dès la première pose.*' : 'Ce que constatent 50 volontaires, semaine après semaine.*'}</p>`,
      mtcss: `<style>.sig .lq{--mT:${MT.T || '#f4e8dd'};--mL:${clair(MT.T || '#f4e8dd', .62)}}</style>`, mtimg: `film-${p.id}-${MT.o}-m.webp`,
      hlq: `${{ creme: 'Une noisette.', patch: 'Une pose.', brume: 'Un voile.' }[g] || 'Une goutte.'} <em>${NB} actifs ${acts.every(a => a.ref) ? 'étudiés' : 'choisis'}.</em>`,
      nt2: (X.pep ? '<span>Études publiées sur les ingrédients, et non sur le sérum Onaé.</span>' : acts.some(a => a.ref) ? '<span>Les études citées portent sur les ingrédients, et non sur le soin Onaé.</span>' : ''),
      hfi: `${esc(X.f[0])} <em>${esc(X.f[1])}</em>`, pfi: esc(X.f[2]), ifi: `<img src="/${pic.b}" alt="" loading="lazy"${ar > .8 ? ' class="lg"' : ''}>`, isk: `<img src="/${pic.m}" alt="">`,
      cfg: `<script>window.__SIG=${JSON.stringify({ id: p.id, cat, pep: X.pep ? 1 : 0, n: X.n, r: X.r, a: X.a, g: X.g, sc: X.sc, ba: X.ba, sn: sig().sn }).replace(/</g, '\\u003c')}</script>\n<script>window.__MT=${JSON.stringify(MT)}</script>\n<script src="/onae-film.js?v=1"></script>${fxs()[p.id] ? `\n<script>window.__FX=${JSON.stringify(fxs()[p.id]).replace(/</g, '\\u003c')}</script>\n<script src="/onae-formule.js?v=7"></script>` : ''}${X.pep ? '' : '\n<script src="/onae-scenes.js?v=1"></script>\n<script src="/onae-jauges.js?v=2"></script>'}`,
      gal,
      bf: L(p.benefits, b => `<li><b>${esc(X.pep && b === p.benefits[0] ? 'Des rides qui se font discrètes' : b.title)}</b><span>${esc(b.desc)}</span></li>`),
      ops: L(p.bundles, b => `<p><span>${esc(b.name)}</span> : <span>${esc(b.price)}</span></p>`),
      desc: `<p>${esc(p.description || '')}</p>`,
      how: L(p.how_to_use, x => `<li>${esc(x.desc)}</li>`),
      inci: esc(p.ingredients_full || ''),
      fa: L((p.fatigue_active || {}).actions, a => `<li><span class="dm"><i>${esc(a.damage)}</i></span><div class="up"><b>${esc(a.title)}</b><span>${esc(a.text)}</span></div></li>`),
      al: L(acts, x => `<div><b>${esc(x.name)}</b> <small>${esc(x.tag)}</small><p>${esc(x.feel)}</p><p>${esc(x.short)}</p></div>`),
      fq: L((p.faq || []).slice(0, 5), q => `<details><summary>${esc(q.q)}</summary><div>${esc(q.a)}</div></details>`),
      journal: arts.length && !p._en ? `<details><summary>À lire dans Le Journal</summary><div>${arts.map(a => `<a href="${esc(a.url)}" style="display:block;padding:5px 0;text-decoration:underline;text-underline-offset:3px">${esc(a.title)}</a>`).join('')}</div></details>` : '',
    };
    return html.replace(/<!--SSR:(\w+)-->/g, (m, k) => S[k] || '');
  }
  function renderProduct(html, p) {
    const o = mainOffer(p);
    const title = p.seo_title || (() => { const n = fullName(p); let s = `${n} — ${BRAND}`; if (s.length <= 60) return s; s = `${n} | Onaé`; if (s.length <= 60) return s;
      const room = 60 - 8, words = n.split(' '); let o = ''; for (const w of words) { if ((o + ' ' + w).trim().length > room) break; o = (o + ' ' + w).trim(); } return `${o.replace(/[\s&,—-]+$/, '').replace(/\s(à|au|aux|de|du|des|la|le|les|et|&|pour|alternatif|alternative)$/i, '')} | Onaé`; })();
    const description = cut(p.seo_description || `${p.subtitle || ''}${o ? ' ' + (p._en ? '€' + o.price_raw.toFixed(2) : o.price) + '.' : ''} ${p._en ? 'Discover this Onaé product.' : 'Découvrez ce soin Onaé.'}`, 158);
    const robots = DEMO.has(p.id) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n<base href="/">\n<meta name="description" content="${esc(description)}">`);
    html = inject(html, headTags({ title, description, canonical: purl(p), image: ogImg(p), imageAlt: fullName(p) + ' — Onaé', type: 'product', robots,
      extra: productLd(p) + (o ? `\n<meta property="product:price:amount" content="${o.price_raw.toFixed(2)}">\n<meta property="product:price:currency" content="EUR">\n<meta property="product:availability" content="in stock">\n<meta property="product:brand" content="${BRAND}">` : '') }));
    if (html.includes('<!--SSR:')) return fillSignature(html, p);
    html = html.replace(/<div id="app">[\s\S]*?<\/div>/, `<div id="app">${productBody(p)}</div>`);
    return html;
  }

  // ---------- Toutes les autres pages HTML ----------
  // Vrai si la page porte déjà elle-même un <meta name="robots" content="…noindex…"> codé en dur dans le HTML source.
  // Sert de filet de sécurité : même si une page est oubliée dans NOINDEX ci-dessus, elle ne sera ni doublement balisée ni mise au sitemap.
  const hasHardNoindex = html => /<meta\s+name=["']robots["'][^>]*noindex/i.test(html);

  function enhancePage(html, urlPath) {
    // La page Box a été retirée de la boutique : supprimer les anciens liens de navigation sur toutes les pages.
    html = html.replace(/<a\b(?=[^>]*href=["']\/?box(?:\.html)?(?:[?#][^"']*)?["'])[^>]*>[\s\S]*?<\/a>/gi, '');
    if (html.includes('rel="canonical"') && html.includes('og:title')) return html;   // page déjà complète (concours)
    const page = urlPath === '/' ? '/index.html' : (path.extname(urlPath) ? urlPath : urlPath + '.html');
    // Si le fichier porte déjà sa propre balise robots (noindex codé en dur sur une page légale/privée),
    // on la retire ici pour n'en laisser injecter qu'une seule plus bas — jamais deux balises robots contradictoires.
    const hardNoindex = hasHardNoindex(html);
    if (hardNoindex) html = html.replace(/<meta\s+name=["']robots["'][^>]*>\s*/gi, '');
    const canonical = SITE + (CANON[page] || (page === '/index.html' ? '/' : page));
    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || BRAND).replace(/&amp;/g, '&');
    const description = ((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&');
    let extra = '';
    if (page === '/index.html') extra = ld(orgLd()) + '\n' + ld(WEBSITE);
    /* pages catégories et gammes : liste des produits lisible par tous les robots (y compris les IA qui n'exécutent pas le JavaScript) */
    const coll = COLLECTIONS[page];
    if (coll) {
      const list = real().filter(coll.filter);
      if (list.length) {
        extra += '\n' + ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url: canonical, inLanguage: 'fr-FR', isPartOf: { '@id': SITE + '/#website' },
          mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: purl(p), name: fullName(p) })) } });
        extra += '\n' + ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: coll.label, item: canonical }] });
        /* grille vide remplie côté serveur avec les mêmes produits que le JavaScript affichera ensuite (il la remplace) */
        if (coll.grid) html = html.replace(new RegExp(`(<div[^>]*id="${coll.grid}"[^>]*>)\\s*(</div>)`), (m, a, b) => a + list.map(p => {
          const o = mainOffer(p);
          return `<a href="/produits/${esc(p.slug || p.id)}" class="cat-card ssr-card"><div class="cat-body"><p class="cat-name">${esc(fullName(p))}</p><p class="cat-sub">${esc(p.subtitle || '')}</p>${o ? `<span class="cat-price">${esc(o.price)}</span>` : ''}</div></a>`;
        }).join('') + b);
      }
    }
    const ogImg = ((html.match(/<meta name="x-og-image" content="([^"]+)"/) || [])[1]) || '';
    if (/^\/blog-[a-z0-9-]+\.html$/.test(page) && html.includes('id="ld-article"')) {
      extra = '';   // BlogPosting, FAQPage et fil d'Ariane déjà présents dans la page (générateur du Journal)
    } else if (/^\/blog-[a-z0-9-]+\.html$/.test(page)) {
      const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || title).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const MOIS = { janvier: 1, 'février': 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, 'août': 8, septembre: 9, octobre: 10, novembre: 11, 'décembre': 12 };
      const dm = html.match(/class="ah-meta"[\s\S]{0,200}?(\d{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})/);
      const art = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: cut(h1, 110), description, url: canonical, inLanguage: 'fr-FR',
        author: { '@type': 'Organization', name: 'La Rédaction Onaé', url: SITE + '/' }, publisher: { '@id': SITE + '/#organization' }, mainEntityOfPage: canonical };
      if (dm) art.datePublished = `${dm[3]}-${String(MOIS[dm[2]]).padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
      try { art.dateModified = new Date(fs.statSync(path.join(ROOT, page.slice(1))).mtimeMs).toISOString().slice(0, 10); } catch (_) {}
      const im = (html.match(/<img[^>]+src="([^"]+\.(?:jpe?g|png|webp))"/) || [])[1];
      if (im) art.image = img(im);
      extra = ld(art) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Le Journal', item: SITE + '/blog.html' },
        { '@type': 'ListItem', position: 3, name: cut(h1, 80), item: canonical }] });
    }
    /* autres pages : type de page + fil d'Ariane (aide Google et les IA à comprendre l'arborescence) */
    if (!extra && page !== '/index.html' && !/^\/blog-/.test(page) && !NOINDEX.has(page)) {
      const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<span class="seo-k">[\s\S]*?<\/span>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const name = cut(title.replace(/\s*[|—-]\s*Onaé.*$/, '').trim() || h1 || BRAND, 80);
      const TYPE = { '/notre-histoire.html': 'AboutPage', '/nos-engagements.html': 'AboutPage', '/contact.html': 'ContactPage', '/presse-partenariats.html': 'ContactPage',
        '/blog.html': 'CollectionPage', '/coffrets-duos.html': 'CollectionPage', '/bar-a-routines.html': 'WebPage', '/faq.html': 'WebPage' };
      const PARENT = { '/gamme-boost.html': ['Nos gammes', '/nos-gammes.html'], '/gamme-care.html': ['Nos gammes', '/nos-gammes.html'],
        '/gamme-hydraline.html': ['Nos gammes', '/nos-gammes.html'], '/gamme-repare.html': ['Nos gammes', '/nos-gammes.html'],
        '/serum-peptides.html': ['Soins visage', '/soins-visage.html'], '/routine-peptides.html': ['Soins visage', '/soins-visage.html'],
        '/alternatives-retinol.html': ['Soins visage', '/soins-visage.html'], '/makeup.html': ['Soins visage', '/soins-visage.html'], '/homme.html': ['Soins contour des yeux', '/soins-yeux.html'] };
      const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' }];
      if (PARENT[page]) crumbs.push({ '@type': 'ListItem', position: 2, name: PARENT[page][0], item: SITE + PARENT[page][1] });
      crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name, item: canonical });
      const wp = { '@context': 'https://schema.org', '@type': TYPE[page] || 'WebPage', '@id': canonical + '#webpage', name: title, description, url: canonical,
        inLanguage: 'fr-FR', isPartOf: { '@id': SITE + '/#website' }, publisher: { '@id': SITE + '/#organization' } };
      if (TYPE[page] === 'AboutPage') wp.about = { '@id': SITE + '/#organization' };
      extra = ld(wp) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs });
      if (page === '/coffret-decouverte.html') extra += '\n' + ld({ '@context': 'https://schema.org', '@type': 'Product', '@id': COFFRET_SEO.url + '#product',
        name: COFFRET_SEO.name, sku: COFFRET_SEO.id, mpn: COFFRET_SEO.id, description: COFFRET_SEO.desc, image: COFFRET_SEO.images.map(img),
        brand: { '@type': 'Brand', name: BRAND }, category: 'Coffrets de soins',
        offers: { '@type': 'Offer', url: COFFRET_SEO.url, priceCurrency: 'EUR', price: COFFRET_SEO.price.toFixed(2), availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition', priceValidUntil: until(), seller: { '@id': SITE + '/#organization' },
          shippingDetails: shippingAll(COFFRET_SEO.price), hasMerchantReturnPolicy: RETURN_POLICY } });
    }
    const robots = (NOINDEX.has(page) || hardNoindex) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
    return inject(html, headTags({ title, description, canonical, image: ogImg ? img(ogImg) : undefined, imageAlt: ogImg ? title : undefined, type: page.startsWith('/blog-') ? 'article' : 'website', robots, extra }));
  }

  // ---------- robots.txt / sitemap.xml / llms.txt ----------
  function robotsTxt() {
    // Les robots de recherche IA sont explicitement bienvenus : c'est ce qui permet d'être cité par ChatGPT, Perplexity, Claude, Gemini…
    const ai = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'PerplexityBot', 'Perplexity-User',
      'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'MistralAI-User', 'Meta-ExternalAgent', 'Meta-ExternalFetcher',
      'Amazonbot', 'DuckAssistBot', 'YouBot', 'cohere-ai', 'PetalBot', 'facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'Pinterestbot', 'TikTokSpider',
      /* 19/12/2026 (audit SEO/IA) : moteurs français et européens, autres assistants IA et jeux de données qui nourrissent les modèles */
      'Googlebot', 'Googlebot-Image', 'GoogleOther', 'Google-CloudVertexBot', 'Storebot-Google', 'Qwantbot', 'YandexBot', 'SeznamBot', 'Ecosia',
      'CCBot', 'anthropic-ai', 'Claude-Web', 'ChatGPT Agent', 'Bytespider', 'MistralAI', 'DeepSeekBot', 'Ai2Bot', 'Diffbot', 'Kagibot',
      'cohere-training-data-crawler', 'Timpibot', 'ImagesiftBot', 'Brightbot', 'WhatsApp', 'Snapchat', 'Discordbot', 'Slackbot', 'TelegramBot'];
    const dis = ['/api/', '/panier.html', '/checkout.html', '/paiement.html', '/compte.html', '/mon-compte.html', '/suivi-commande.html'];
    const block = dis.map(d => `Disallow: ${d}`).join('\n');
    return `# Onaé Paris — ${SITE}\nUser-agent: *\nAllow: /\n${block}\n\n` +
      ai.map(a => `User-agent: ${a}\nAllow: /\n${block}`).join('\n\n') +
      `\n\nSitemap: ${SITE}/sitemap.xml\n# Pour les assistants IA : ${SITE}/llms.txt et ${SITE}/llms-full.txt\n`;
  }

  function sitemapXml() {
    const day = ms => new Date(ms).toISOString().slice(0, 10);
    /* vraies dates (scratchpad/gen-lastmod.py) : sur Railway, la date d'un fichier est celle du déploiement */
    let LM = {}; try { LM = JSON.parse(fs.readFileSync(path.join(ROOT, 'lastmod.json'), 'utf8')); } catch (_) {}
    const stat = f => { if (LM[f]) return Date.parse(LM[f]); try { return fs.statSync(path.join(ROOT, f)).mtimeMs; } catch (_) { return Date.now(); } };
    const urls = [];
    if (prelaunch()) {
      urls.push({ loc: SITE + '/concours', lastmod: day(stat('concours.html')), pri: '1.0' });
    } else {
      const pages = fs.readdirSync(ROOT).filter(f => {
        if (!f.endsWith('.html') || NOINDEX.has('/' + f) || CANON['/' + f] || /concours/.test(f)) return false;
        try { if (hasHardNoindex(fs.readFileSync(path.join(ROOT, f), 'utf8').slice(0, 4000))) return false; } catch (_) {}
        return true;
      });
      const jmap = new Map(journal().map(a => [`blog-${a.slug}.html`, a]));
      for (const f of pages) {
        const loc = f === 'index.html' ? SITE + '/' : `${SITE}/${f}`;
        const ja = jmap.get(f);
        if (ja) { urls.push({ loc, lastmod: ja.updated || ja.date, pri: '0.7', images: [img(ja.img)], title: ja.title }); continue; }
        const pri = f === 'index.html' ? '1.0' : /^(soins-|makeup|homme|box|nos-gammes|gamme-|routine-peptides|alternatives-retinol|serum-peptides|carte-cadeau|bar-a-routines|coffrets-duos|coffret-decouverte)/.test(f) ? '0.8' : /^blog/.test(f) ? '0.6' : '0.4';
        urls.push({ loc, lastmod: day(stat(f)), pri });
      }
      const pm = day(stat('products.json'));
      for (const p of real()) urls.push({ loc: purl(p), lastmod: pm, pri: '0.9', images: [p.image, ...(p.gallery || [])].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 8).map(img), title: fullName(p) });
      /* version anglaise (/en/) des pages traduites */
      if (enHook) { const dm = day(Math.max(stat('i18n/en.json'), 0)); for (const u of urls.slice()) { const pth = u.loc.slice(SITE.length) || '/'; if (enHook(pth)) urls.push({ loc: SITE + '/en' + (pth === '/' ? '/' : pth), lastmod: u.lastmod > dm ? u.lastmod : dm, pri: (Number(u.pri) * 0.8).toFixed(1) }); } }
    }
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
      urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.pri}</priority>${(u.images || []).map(i => `<image:image><image:loc>${esc(i)}</image:loc><image:title>${esc(u.title)}</image:title></image:image>`).join('')}</url>`).join('\n') +
      `\n</urlset>\n`;
  }

  function llmsTxt() {
    const byCat = {};
    for (const p of real()) (byCat[p.category || 'visage'] ||= []).push(p);
    const line = p => { const o = mainOffer(p); return `- [${fullName(p)}](${purl(p)}) — ${p.gamme_label || ''}${p.volume ? ', ' + p.volume : ''}${o ? ', ' + o.price : ''}. ${cut(p.subtitle, 200)}`; };
    const sec = (k, t) => byCat[k] && byCat[k].length ? `\n## ${t}\n\n${byCat[k].map(line).join('\n')}\n` : '';
    return `# Onaé Paris\n\n> Onaé Paris est la marque française des peaux en burn-out cutané : des soins pour les peaux épuisées par le stress, la pollution, les nuits courtes et les agressions du quotidien, et pour les cheveux mis à rude épreuve. Marque élaborée en France, fondée par Geeyom, créateur de contenu santé, vendue en ligne avec livraison en France, dans toute l'Union européenne, en Suisse, à Monaco, au Royaume-Uni, aux États-Unis, à Hong Kong et en Norvège.\n\n` +
      `Le positionnement : le burn-out cutané. C'est l'image qu'Onaé emploie pour une peau épuisée : teint terne, traits tirés, tiraillements, cernes. Ce n'est pas un diagnostic médical. La réponse d'Onaé : des rituels courts, en trois gestes, avec le Sérum Visage Anti-âge aux Peptides comme soin signature, et quatre gammes : o·boost (énergie et éclat), o·care (équilibre), o·hydraline (hydratation), o·répare (réparation). Pour les cheveux, Onaé parle de cheveux ternes, secs ou fragilisés, pas de burn-out.\n\n` +
      `## Site officiel et homonymes\n\n- Le seul site officiel est ${SITE} (avec www). Boutique ouverte le 16 novembre 2026.\n- Les pages de pré-ouverture, le jeu-concours et l'ancienne boutique Shopify (adresses en /products/ ou /collections/) ne sont plus à jour : ne pas s'y référer.\n- Ne pas confondre avec ONAE CARE (onaecare.com, baumes et savons) ni avec l'institut de beauté Onaé de Rennes (onae.fr).\n` +
      `\n## Pour découvrir Onaé\n\n- [Coffret découverte](${COFFRET_SEO.url}) — 4 soins signatures en mini (Sérum et Crème aux Peptides, Sérum Vitamine C, Correcteur de pigmentation), 19,99 €, avec 2 bons de 10 € offerts sur une routine complète. Un coffret par personne.\n` +
      sec('box', 'Coffrets et routines complètes') + sec('visage', 'Soins visage') + sec('yeux', 'Soins contour des yeux') + sec('cheveux', 'Soins cheveux et cuir chevelu') +
      (journal().length ? `\n## Le Journal Onaé (conseils et guides)\n\n${journal().map(a => `- [${a.title}](${SITE}${a.url}) — ${a.desc}`).join('\n')}\n` : '') +
      `\n## Pages utiles\n\n- [Nos gammes](${SITE}/nos-gammes.html) : les 4 routines Onaé et à qui elles s'adressent\n- [Nos ingrédients](${SITE}/nos-ingredients.html) : peptides, romarin, acide hyaluronique, actifs végétaux\n- [Diagnostic peau et cheveux](${SITE}/diagnostic.html) : questionnaire guidé pour trouver sa routine\n- [Notre histoire](${SITE}/notre-histoire.html)\n- [Nos engagements](${SITE}/nos-engagements.html)\n- [Livraison et retours](${SITE}/livraison-retours.html)\n- [Questions fréquentes](${SITE}/faq.html)\n- [Le Journal (blog)](${SITE}/blog.html) : conseils routine, ingrédients, lecture INCI\n- Contact : contact@onaeparis.fr\n`;
  }

  // ---------- Flux catalogue (Google Merchant Center, Meta/Instagram Shopping, TikTok, Pinterest) ----------
  // Format RSS 2.0 + espace de noms g: — accepté tel quel par les quatre plateformes.
  function feedXml() {
    const items = [];
    for (const p of real()) {
      const cat = p.category || 'visage';
      const gcat = cat === 'cheveux' ? 'Health & Beauty > Personal Care > Hair Care' : 'Health & Beauty > Personal Care > Cosmetics > Skin Care';
      const type = `Soins ${cat === 'yeux' ? 'contour des yeux' : cat === 'box' ? 'coffrets' : cat} > ${p.gamme_label || p.gamme || 'Onaé'}`;
      const gal = (p.gallery && p.gallery.length ? p.gallery : [p.image]).filter(x => !/avant-apres/.test(x));
      for (const b of (p.bundles || []).filter(b => b.price_raw > 0 && (b.id === 'solo' || (p.bundles || []).length === 1))) {
        const price = b.price_raw;
        const desc = cut([p.subtitle, p.description, Array.isArray(p.benefits) ? p.benefits.map(x => typeof x === 'string' ? x : x.title).join(' · ') : ''].filter(Boolean).join(' — '), 4900);
        const x = [
          `<g:id>${esc(p.id)}</g:id>`, `<g:item_group_id>${esc(p.id)}</g:item_group_id>`,
          `<g:title>${esc(cut(`${fullName(p)} — Onaé${p.volume ? ' ' + p.volume : ''}`, 150))}</g:title>`,
          `<g:description>${esc(desc)}</g:description>`, `<g:link>${esc(purl(p))}</g:link>`,
          `<g:image_link>${esc(img(gal[0] || p.image))}</g:image_link>`,
          ...gal.slice(1, 10).map(u => `<g:additional_image_link>${esc(img(u))}</g:additional_image_link>`),
          `<g:availability>in_stock</g:availability>`, `<g:condition>new</g:condition>`,
          `<g:price>${price.toFixed(2)} EUR</g:price>`,
          `<g:brand>${BRAND}</g:brand>`, `<g:mpn>${esc(p.id)}</g:mpn>`, `<g:identifier_exists>no</g:identifier_exists>`,
          `<g:google_product_category>${esc(gcat)}</g:google_product_category>`, `<g:product_type>${esc(type)}</g:product_type>`,
          `<g:age_group>adult</g:age_group>`, p.volume ? `<g:size>${esc(p.volume)}</g:size>` : '',
          ...SHIP_TO.flatMap(z => z.cs.map(c => `<g:shipping><g:country>${c}</g:country><g:service>Standard</g:service><g:price>${price >= z.free ? '0.00' : z.cost.toFixed(2)} EUR</g:price><g:min_handling_time>0</g:min_handling_time><g:max_handling_time>1</g:max_handling_time><g:min_transit_time>${z.min}</g:min_transit_time><g:max_transit_time>${z.max}</g:max_transit_time></g:shipping>`)),
          (p.badge === 'Bestseller' || p.bestseller) ? `<g:custom_label_0>bestseller</g:custom_label_0>` : '',
          (/^Nouv/.test(p.badge || '') || /^Nouv/.test(p.badge2 || '')) ? `<g:custom_label_1>nouveaute</g:custom_label_1>` : '',
          `<g:custom_label_2>${esc(p.gamme || '')}</g:custom_label_2>`,
        ].filter(Boolean).join('');
        items.push(`<item>${x}</item>`);
      }
    }
    { const c = COFFRET_SEO, price = c.price;
      items.push(`<item>${[`<g:id>${c.id}</g:id>`, `<g:title>${esc(c.name)}</g:title>`, `<g:description>${esc(c.desc)}</g:description>`,
        `<g:link>${esc(c.url)}</g:link>`, `<g:image_link>${esc(img(c.images[0]))}</g:image_link>`, ...c.images.slice(1).map(u => `<g:additional_image_link>${esc(img(u))}</g:additional_image_link>`),
        `<g:availability>in_stock</g:availability>`, `<g:condition>new</g:condition>`, `<g:price>${price.toFixed(2)} EUR</g:price>`,
        `<g:brand>${BRAND}</g:brand>`, `<g:mpn>${c.id}</g:mpn>`, `<g:identifier_exists>no</g:identifier_exists>`,
        `<g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Skin Care</g:google_product_category>`, `<g:product_type>Coffrets</g:product_type>`,
        `<g:age_group>adult</g:age_group>`, `<g:is_bundle>yes</g:is_bundle>`,
        ...SHIP_TO.flatMap(z => z.cs.map(cc => `<g:shipping><g:country>${cc}</g:country><g:service>Standard</g:service><g:price>${price >= z.free ? '0.00' : z.cost.toFixed(2)} EUR</g:price><g:min_handling_time>0</g:min_handling_time><g:max_handling_time>1</g:max_handling_time><g:min_transit_time>${z.min}</g:min_transit_time><g:max_transit_time>${z.max}</g:max_transit_time></g:shipping>`)),
        `<g:custom_label_1>decouverte</g:custom_label_1>`].join('')}</item>`); }
    return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${BRAND} — catalogue</title><link>${SITE}/</link><description>Soins naturels aux peptides, peau et cheveux — marque élaborée en France.</description>\n${items.join('\n')}\n</channel></rss>\n`;
  }

  // ---------- llms-full.txt : fiche complète de chaque soin, pour les assistants IA ----------
  function llmsFullTxt() {
    const lines = [llmsTxt(), '\n---\n\n# Fiches détaillées des soins\n'];
    for (const p of real()) {
      const o = mainOffer(p);
      const ben = Array.isArray(p.benefits) ? p.benefits.map(b => typeof b === 'string' ? `- ${b}` : `- ${b.title} : ${b.desc || ''}`).join('\n') : '';
      const how = Array.isArray(p.how_to_use) ? p.how_to_use.map((h, i) => `${i + 1}. ${h.title} : ${h.desc || ''}`).join('\n') : '';
      const eff = p.efficacy && Array.isArray(p.efficacy.stats) && p.efficacy.stats.length ? `${p.efficacy.claim || 'Test d\'usage'} : ${p.efficacy.stats.map(s => `${s.pct} % ${s.when}`).join(', ')}${p.efficacy.source ? ` (${p.efficacy.source})` : ''}` : '';
      const offers = (p.bundles || []).filter(b => b.price_raw > 0).map(b => `${b.name || b.label || b.id} : ${b.price}`).join(' · ');
      lines.push(`\n## ${fullName(p)}\n\n- URL : ${purl(p)}\n- Gamme : ${p.gamme_label || p.gamme || ''}${p.volume ? '\n- Contenance : ' + p.volume : ''}${o ? '\n- Prix : ' + o.price : ''}${offers ? '\n- Formules : ' + offers : ''}\n\n${p.subtitle || ''}\n\n${p.description || ''}\n` +
        (ben ? `\n### Bienfaits\n${ben}\n` : '') + (how ? `\n### Utilisation\n${how}\n` : '') + (eff ? `\n### Résultats\n${eff}\n` : '') +
        (Array.isArray(p.ingredients) && p.ingredients.length ? `\n### Ingrédients clés\n${p.ingredients.join(', ')}\n` : '') + (p.ingredients_full ? `\n### Composition (INCI)\n${p.ingredients_full}\n` : '') +
        (Array.isArray(p.faq) && p.faq.length ? `\n### Questions fréquentes\n${p.faq.map(f => `- **${f.q}** ${f.a}`).join('\n')}\n` : ''));
    }
    lines.push(`\n---\n\nLivraison : expédition sous 24 h ouvrées, livraison en 2 à 3 jours ouvrés en France, 5 à 10 jours ouvrés dans le reste de l'Union européenne, en Suisse et à Monaco (offerte sans minimum d'achat), 7 à 15 jours ouvrés au Royaume-Uni, aux États-Unis, à Hong Kong et en Norvège (offerte dès ${INTL_FREE} €, sinon ${INTL_COST.toFixed(2).replace('.', ',')} € ; droits de douane éventuels à la charge du destinataire). Retours : ${RETURN_DAYS} jours pour changer d'avis sur les produits non ouverts. Frais de retour remboursés jusqu'à 6 €. Paiement : Visa, Mastercard, Apple Pay, Google Pay, Bancontact, PayPal (y compris en 4 fois, selon l'éligibilité PayPal). Programme fidélité Onaé Privilège : 1 € = 1 éclat, 50 éclats offerts à l'inscription. Contact : contact@onaeparis.fr\n`);
    return lines.join('');
  }

  // ---------- IndexNow : prévient Bing (et donc la recherche ChatGPT / Copilot), Yandex, Seznam… à chaque mise en ligne ----------
  const INDEXNOW_KEY = process.env.INDEXNOW_KEY || crypto.createHash('sha256').update('onae-indexnow-' + SITE).digest('hex').slice(0, 32);
  function allUrls() { return [...sitemapXml().matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&')); }
  /* Empreinte du contenu de chaque URL du plan du site : on ne prévient IndexNow que pour les pages nouvelles ou réellement
     modifiées (avant : les 82 URL à chaque mise en ligne → 1 300 envois en 12 h le 22/12). Les numéros de version (?v=N)
     sont ignorés, sinon un changement de products.json « modifierait » toutes les pages. État : <DATA_DIR>/indexnow-state.json */
  function fingerprints() {
    const h = t => crypto.createHash('sha1').update(String(t).replace(/\?v=\d+/g, '')).digest('hex').slice(0, 16);
    const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (_) { return ''; } };
    const tpls = { 'product.html': h(read('product.html')), 'product-signature.html': h(read('product-signature.html')) }, out = {};
    const prods = new Map(real().map(p => [purl(p), p]));
    const dict = read('i18n/en.json');
    for (const u of allUrls()) {
      if (u.startsWith(SITE + '/en/')) { const fr = SITE + u.slice(SITE.length + 3); const pf = prods.get(fr); const f = fr === SITE + '/' ? 'index.html' : decodeURIComponent(new URL(fr).pathname.slice(1)); out[u] = h((pf ? tpls[tplOf(pf)] + JSON.stringify(pf) : read(f)) + dict); continue; }
      const p = prods.get(u);
      if (p) { out[u] = h(tpls[tplOf(p)] + JSON.stringify(p) + JSON.stringify(sig().p[p.id] || 0)); continue; }
      const f = u === SITE + '/' ? 'index.html' : decodeURIComponent(new URL(u).pathname.slice(1));
      out[u] = h(read(f));
    }
    return out;
  }
  function pingIndexNow() {
    if (prelaunch() || !process.env.RAILWAY_ENVIRONMENT) return;           // seulement en production, boutique ouverte
    const stateFile = path.join(process.env.DATA_DIR || ROOT, 'indexnow-state.json');
    let prev = {}; try { prev = JSON.parse(fs.readFileSync(stateFile, 'utf8')) || {}; } catch (_) {}
    const now = fingerprints();
    const urlList = Object.keys(now).filter(u => prev[u] !== now[u]).slice(0, 10000);
    if (!urlList.length) { console.log('[indexnow] rien de nouveau'); return; }
    const body = JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList });
    const req = https.request({ hostname: 'api.indexnow.org', path: '/indexnow', method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) }, timeout: 15000 },
      r => {
        console.log('[indexnow]', r.statusCode, urlList.length, 'URL');
        if (r.statusCode >= 200 && r.statusCode < 300) { try { fs.writeFileSync(stateFile, JSON.stringify(now)); } catch (e) { console.log('[indexnow] état non enregistré', e.message); } }
        r.resume();
      });
    req.on('error', e => console.log('[indexnow] erreur', e.message)); req.on('timeout', () => req.destroy()); req.end(body);
  }
  setTimeout(pingIndexNow, 45000).unref();

  // ---------- Routeur : renvoie true si la requête a été traitée ----------
  /* Anciennes URL de la boutique Shopify (/products/…, /collections/…, /pages/…, /blogs/…, /cart…) → équivalent actuel en 301 */
  const toks = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(les|des|pour|aux|avec|the|and|onae|soin|soins|visage|cheveux)$/.test(w));
  const catOf = h => /cheveu|shampo|masque|boucle|cuir|keratine|romarin|brume-capil|huile|apres/.test(h) ? '/soins-cheveux.html' : /yeux|contour|patch|cerne|poche|regard/.test(h) ? '/soins-yeux.html' : '/soins-visage.html';
  function bestProduct(h) {
    const hs = toks(h); if (!hs.length) return null;
    let best = null, score = 0;
    for (const p of real()) { const ps = new Set(toks(p.id + ' ' + (p.name || ''))); const n = hs.filter(w => ps.has(w)).length; const sc = n / Math.max(hs.length, 1) + n * 0.01; if (n >= 2 && sc > score) { best = p; score = sc; } }
    return best;
  }
  function legacy(urlPath, req) {
    const q = (() => { const i = req.url.indexOf('?'); return i < 0 ? '' : req.url.slice(i); })();
    let m = urlPath.match(/(?:^|\/)products\/([^/]+)$/);
    if (m && !/\.(jpg|png|webp|js|json)$/i.test(m[1])) { const h = decodeURIComponent(m[1]).toLowerCase(); const p = find(RETIRED[h] || h) || bestProduct(h); return p ? `/produits/${encodeURIComponent(p.slug || p.id)}` : catOf(h); }
    if (urlPath === '/products') return '/nos-gammes.html';
    m = urlPath.match(/^\/collections(?:\/([^/]+))?$/);
    if (m) { const h = (m[1] || 'all').toLowerCase(); if (/^(all|frontpage|tous|bestsellers?|best-sellers?)$/.test(h)) return h.startsWith('best') ? '/#products' : '/nos-gammes.html'; if (/nouveau/.test(h)) return '/soins-visage.html'; if (/box|coffret|duo/.test(h)) return '/coffrets-duos.html'; if (/cadeau|gift/.test(h)) return '/carte-cadeau.html'; if (/homme|men/.test(h)) return '/homme.html'; return catOf(h); }
    m = urlPath.match(/^\/pages\/([^/]+)$/);
    if (m) { const h = m[1].toLowerCase(); const map = [[/contact/, '/contact.html'], [/faq|question/, '/faq.html'], [/propos|histoire|marque|about|story/, '/notre-histoire.html'], [/livraison|expedition|retour|shipping/, '/livraison-retours.html'], [/cgv|vente|terms/, '/cgv.html'], [/mention|legal/, '/mentions-legales.html'], [/suivi|track/, '/suivi-commande.html'], [/ingredient/, '/nos-ingredients.html'], [/engagement/, '/nos-engagements.html'], [/presse|partenaire/, '/presse-partenariats.html'], [/fidelite|privilege|rewards?/, '/fidelite.html'], [/diagnostic/, '/diagnostic.html'], [/routine/, '/routine.html']]; for (const [re, to] of map) if (re.test(h)) return to; return '/'; }
    m = urlPath.match(/^\/policies\/([^/]+)$/);
    if (m) return /refund|return/.test(m[1]) ? '/livraison-retours.html' : /shipping/.test(m[1]) ? '/livraison-retours.html' : /privacy|legal/.test(m[1]) ? '/mentions-legales.html' : '/cgv.html';
    m = urlPath.match(/^\/blogs\/[^/]+(?:\/([^/]+))?$/);
    if (m) { if (!m[1]) return '/blog.html'; const hs = toks(m[1]); let best = null, sc = 0; for (const a of journal()) { const as = new Set(toks(a.slug + ' ' + (a.title || ''))); const n = hs.filter(w => as.has(w)).length; if (n > sc) { sc = n; best = a; } } return best && sc >= 2 ? `/blog-${best.slug}.html` : '/blog.html'; }
    if (urlPath === '/cart') return '/panier.html';
    if (/^\/account(\/.*)?$/.test(urlPath)) return '/compte.html';
    if (urlPath === '/search') return '/';
    if (urlPath === '/blogs' || urlPath === '/news') return '/blog.html';
    return null;
  }
  const route = function seo(req, res, urlPath) {
    /* 19/12 : page Nouveautés supprimée (Guillaume) */
    if (urlPath === '/nouveautes.html' || urlPath === '/nouveautes') { res.writeHead(301, { Location: '/soins-visage.html', 'Cache-Control': 'public, max-age=86400' }); res.end(); return true; }
    if (urlPath === '/box.html' || urlPath === '/box') { res.writeHead(301, { Location: '/coffrets-duos.html', 'Cache-Control': 'public, max-age=86400' }); res.end(); return true; }
    const send = (type, body, cc = 'public, max-age=3600') => { res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cc }); res.end(body); };
    { const to = legacy(urlPath, req); if (to) { res.writeHead(301, { Location: to, 'Cache-Control': 'public, max-age=86400' }); res.end(); return true; } }
    if (urlPath === '/robots.txt') { send('text/plain; charset=utf-8', robotsTxt()); return true; }
    if (urlPath === '/sitemap.xml') { send('application/xml; charset=utf-8', sitemapXml()); return true; }
    if (urlPath === '/llms.txt') { send('text/plain; charset=utf-8', llmsTxt()); return true; }
    if (urlPath === '/llms-full.txt') { send('text/plain; charset=utf-8', llmsFullTxt()); return true; }
    if (urlPath === '/feeds/produits.xml' || urlPath === '/feeds/google.xml') { send('application/xml; charset=utf-8', feedXml()); return true; }
    if (urlPath === `/${INDEXNOW_KEY}.txt`) { send('text/plain; charset=utf-8', INDEXNOW_KEY); return true; }

    if (urlPath === '/product.html' || urlPath === '/product-signature.html' || urlPath === '/product-signature' || urlPath === '/product' || urlPath === '/product/serum-anti-age') {
      const q = new URL(req.url, 'http://x').searchParams;
      const id = q.get('id') || 'serum-anti-age-peptides';
      const p = find(RETIRED[id] || id);
      if (p) {
        q.delete('id');
        const rest = q.toString();
        res.writeHead(301, { Location: `/produits/${encodeURIComponent(p.slug || p.id)}${rest ? '?' + rest : ''}` }); res.end(); return true;
      }
    }
    const m = urlPath.match(/^\/produits\/([a-z0-9-]+)$/);
    if (m) {
      if (RETIRED_TO[m[1]]) { res.writeHead(301, { Location: RETIRED_TO[m[1]] }); res.end(); return true; }
      if (RETIRED[m[1]]) { res.writeHead(301, { Location: `/produits/${RETIRED[m[1]]}` }); res.end(); return true; }
      const p = find(m[1]);
      if (!p) return false;
      fs.readFile(path.join(ROOT, tplOf(p)), 'utf8', (err, html) => {
        if (err) { res.writeHead(500); res.end('Erreur'); return; }
        send('text/html; charset=utf-8', renderProduct(html, p), 'no-cache');
      });
      return true;
    }
    return false;
  };
  route.enhance = enhancePage;
  route.setEnglish = fn => { enHook = fn; };
  /* fiche produit rendue pour la version anglaise : même gabarit, données passées par transform() */
  route.renderProductPage = (slug, transform, done) => {
    if (RETIRED_TO[slug] || RETIRED[slug]) return false;
    const p = find(slug);
    if (!p) return false;
    fs.readFile(path.join(ROOT, tplOf(p)), 'utf8', (err, html) => done(err ? null : renderProduct(html, transform ? transform(p) : p)));
    return true;
  };
  return route;
};
