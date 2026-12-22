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
const NOINDEX = new Set(['/box.html', '/banniere-peptides.html', '/banniere-retinol.html', '/banniere-routine.html', '/banniere-noel.html', '/banniere-antistress.html', '/banniere-stress.html', '/banniere-noel-peptides.html', '/banniere-peptides-fatigue.html', '/banniere-eclat.html', '/banniere-fatigue.html', '/banniere-nuit.html', '/makeup.html', '/banniere-bar.html', '/apercu-banniere-serum.html', '/apercu-banniere-routine.html', '/panier.html', '/checkout.html', '/paiement.html', '/compte.html', '/mon-compte.html', '/suivi-commande.html', '/product.html', '/mentions-legales-concours.html', '/reglement-concours.html', '/reglement-concours', '/cgv.html', '/mentions-legales.html']);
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
  let enProductsCache = { mtime: 0, data: {} };
  function enProducts() {
    const file = path.join(ROOT, 'en-products.json');
    try { const m = fs.statSync(file).mtimeMs; if (m !== enProductsCache.mtime) enProductsCache = { mtime: m, data: JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (_) {}
    return enProductsCache.data;
  }
  const EN_INGREDIENTS = {"Aloe Barbadensis (Aloès) bio":"Organic Aloe Barbadensis (Aloe)","Glycérine":"Glycerin","Huile de Jojoba bio":"Organic Jojoba Oil","Hexapeptide-11":"Hexapeptide-11","Acide Hyaluronique Hydrolysé":"Hydrolyzed Hyaluronic Acid","Hyaluronate de Sodium":"Sodium Hyaluronate","Huile de Myrtille bio":"Organic Blueberry Seed Oil","Huile de Fraise":"Strawberry Seed Oil","Extrait de Ginkgo Biloba":"Ginkgo Biloba Extract","Palmitate d'Ascorbyle (Vitamine C)":"Ascorbyl Palmitate (Vitamin C)","Tocophérol (Vitamine E)":"Tocopherol (Vitamin E)","Dipalmitoyl Hydroxyproline":"Dipalmitoyl Hydroxyproline","Phytostérols":"Phytosterols","Huile de tournesol bio":"Organic Sunflower Oil","Huile de ricin bio":"Organic Castor Oil","Huile d'amande douce bio":"Organic Sweet Almond Oil","Huile d'argan bio":"Organic Argan Oil","Huile de chanvre bio":"Organic Hemp Seed Oil","Huile d'olive bio":"Organic Olive Oil","Huile d'avocat bio":"Organic Avocado Oil","Huile essentielle de menthe poivrée bio":"Organic Peppermint Essential Oil","Huile essentielle de romarin bio":"Organic Rosemary Essential Oil","Extrait d'ortie bio":"Organic Nettle Extract","Kératine hydrolysée":"Hydrolyzed Keratin","Protéines de blé":"Wheat Proteins","Vitamine E":"Vitamin E","Karité bio":"Organic Shea Butter","Avocat bio":"Organic Avocado","Amande douce bio":"Organic Sweet Almond","Huile de romarin bio":"Organic Rosemary Oil","Huile de menthe poivrée bio":"Organic Peppermint Oil","Glycérine bio":"Organic Glycerin","Extrait de chanterelle bio":"Organic Chanterelle Extract","Complexe hydratant PCA":"Moisturising PCA Complex","Aloe Vera":"Aloe Vera","Huile d'argan":"Argan Oil","Extrait de graines de lin":"Flaxseed Extract","Extrait de noix de coco":"Coconut Extract","Inuline":"Inulin","Huile de coco":"Coconut Oil","Ginkgo biloba":"Ginkgo Biloba","Bardane":"Burdock","Amidon de riz":"Rice Starch","Panthénol":"Panthenol","Échinacée":"Echinacea","Rhodiola":"Rhodiola","Huile essentielle de citron":"Lemon Essential Oil","Huile essentielle d'orange douce":"Sweet Orange Essential Oil","Protéine de blé hydrolysée":"Hydrolyzed Wheat Protein","Bétaïne":"Betaine","Jus d'aloès":"Aloe Leaf Juice","Chou marin":"Sea Kale","Romarin":"Rosemary","Menthe poivrée":"Peppermint","Poudre de noyau de cerise":"Cherry Kernel Powder","Kaolin":"Kaolin","Beurre de karité":"Shea Butter","Acide lactique":"Lactic Acid","Extrait d'algue Furcellaria":"Furcellaria Algae Extract","Huiles essentielles d'orange et de citron":"Orange and Lemon Essential Oils","Hyaluronate de sodium":"Sodium Hyaluronate","Ortie bio":"Organic Nettle","Huile de jojoba":"Jojoba Oil","Acide hyaluronique hydrolysé":"Hydrolyzed Hyaluronic Acid","Beurre de mangue":"Mango Butter","Huiles de fraise & myrtille":"Strawberry & Blueberry Oils","Tocophérol (Vit. E)":"Tocopherol (Vitamin E)","Lysat de ferment de Lactobacillus":"Lactobacillus Ferment Lysate","PCA de sodium":"Sodium PCA","Alginate":"Alginate","Huile de patchouli":"Patchouli Oil","Caféine":"Caffeine","Gomme de cellulose":"Cellulose Gum","Huiles essentielles naturelles":"Natural Essential Oils","Vitamine C":"Vitamin C","Acide hyaluronique":"Hyaluronic Acid","Acide férulique":"Ferulic Acid","Huile d'argousier bio":"Organic Sea Buckthorn Oil","Huile d'églantier bio":"Organic Rosehip Oil","Huile de jojoba bio":"Organic Jojoba Oil","Alpha-arbutine":"Alpha-Arbutin","Palmitate d'ascorbyle (Vitamine C)":"Ascorbyl Palmitate (Vitamin C)","Extrait de Bidens pilosa":"Bidens Pilosa Extract","Beurre de murumuru":"Murumuru Butter","Bidens Pilosa":"Bidens Pilosa","Aloe vera bio":"Organic Aloe Vera","Argousier bio":"Organic Sea Buckthorn","Beurre de karité bio":"Organic Shea Butter","Marron d'Inde bio":"Organic Horse Chestnut","Thé noir bio":"Organic Black Tea","Thé blanc bio":"Organic White Tea","Sauge bio":"Organic Sage","Dipalmitoyl hydroxyproline":"Dipalmitoyl Hydroxyproline","Huile de bourrache bio":"Organic Borage Oil","Ginkgo biloba bio":"Organic Ginkgo Biloba","Marron d'Inde":"Horse Chestnut","Cannabidiol":"Cannabidiol","Annona Cherimola":"Annona Cherimola","Rooibos (Aspalathus linearis)":"Rooibos (Aspalathus linearis)","Konjac":"Konjac","Extrait de rose":"Rose Extract","Fleur de grenade":"Pomegranate Flower","Niacinamide":"Niacinamide","Aloe vera":"Aloe Vera","Acide lactique (AHA)":"Lactic Acid (AHA)","Niacinamide (vitamine B3)":"Niacinamide (Vitamin B3)","Bisabolol bio":"Organic Bisabolol","Mûre arctique bio":"Organic Arctic Bramble","Pivoine":"Peony","Beurre de cacao bio":"Organic Cocoa Butter","Jojoba bio":"Organic Jojoba","Beurre de mangue bio":"Organic Mango Butter","Protéine de riz hydrolysée":"Hydrolyzed Rice Protein","Extraits de lin et de raisin bio":"Organic Flax and Grape Extracts","Glycérine naturelle":"Natural Glycerin","Aloe Vera bio":"Organic Aloe Vera","Acide hyaluronique multi-moléculaire":"Multi-Molecular Hyaluronic Acid","Jojoba et karité bio":"Organic Jojoba and Shea Butter","Airelle rouge, cassis et sureau noir bio":"Organic Lingonberry, Blackcurrant and Elderberry","Prébiotiques (rhamnose, glucose, acide glucuronique)":"Prebiotics (rhamnose, glucose, glucuronic acid)","PCA de sodium et bétaïne":"Sodium PCA and Betaine","Karité et avocat bio":"Organic Shea Butter and Avocado"};
  function withEnglishProduct(p) {
    const t = enProducts()[p.id];
    if (!t) return p;
    const out = Object.assign({}, p, t);
    const labels = { 'Gamme o·boost':'o·boost Collection', 'Gamme o·répare':'o·répare Collection', 'Gamme o·hydraline':'o·hydraline Collection', 'Gamme o·care':'o·care Collection', 'Carte cadeau':'Gift Card', 'Sélection Onaé':'Onaé Selection', 'Nouveau':'New', 'Nouveauté':'New', 'Bestseller':'Bestseller', 'En stock — expédition sous 24h':'In Stock — Ships Within 24 Hours', 'En stock':'In Stock' };
    ['gamme_label','badge','stock_label'].forEach(k => { if (typeof out[k] === 'string') out[k] = labels[out[k]] || out[k]; });
    if (!t.fatigue_active) delete out.fatigue_active;
    if (!t.texture) delete out.texture;
    if (!t.science) delete out.science;
    if (!t.efficacy) { out.efficacy = null; out.projection = null; }
    if (!t.ingredients_full) out.ingredients_full = '';
    if (!t.ingredients && Array.isArray(p.ingredients)) out.ingredients = p.ingredients.map(x => EN_INGREDIENTS[x] || x);
    if (t.image_alt) out.image_alt = t.image_alt;
    return out;
  }

  const ORG = {
    '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': SITE + '/#organization',
    name: BRAND, alternateName: ['Onaé', 'Onae', 'ONAĒ', 'Onaé Cosmetics', 'Onae Cosmetics'], url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/logo_onae_homepage.png', width: 200, height: 200 }, image: SITE + '/og/onae.jpg', email: 'contact@onaeparis.fr',
    description: 'Marque française de soins pour les peaux en burn-out cutané (épuisées par le stress, la pollution et les nuits courtes) et les cheveux mis à rude épreuve : des rituels courts, en trois gestes.',
    disambiguatingDescription: 'Boutique en ligne de soins visage, contour des yeux et cheveux, fondée par Geeyom. À ne pas confondre avec ONAE CARE (onaecare.com) ni avec l’institut de beauté Onaé de Rennes (onae.fr).',
    founder: { '@type': 'Person', name: 'Geeyom' },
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
  const orgLd = () => Object.assign({}, ORG, social().length ? { sameAs: social() } : {}, { hasMerchantReturnPolicy: RETURN_POLICY });
  const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: BRAND, alternateName: ['Onaé', 'Onaé Cosmetics'], url: SITE + '/', inLanguage: 'fr-FR', publisher: { '@id': SITE + '/#organization' } };

  // ---------- Fiche produit rendue côté serveur ----------
  function productLd(p, lang = 'fr') {
    const o = mainOffer(p), cat = CAT[p.category || 'visage'] || CAT.visage;
    const catLabel = lang === 'en' ? ({ visage: 'Face Care', yeux: 'Eye Care', cheveux: 'Hair Care' }[p.category || 'visage'] || cat.label) : cat.label;
    const productUrl = lang === 'en' ? SITE + '/en/produits/' + encodeURIComponent(p.slug || p.id) : purl(p);
    const product = {
      '@context': 'https://schema.org', '@type': 'Product', '@id': productUrl + '#product',
      name: lang === 'en' ? fullName(p) : (p.seo_h1 || fullName(p)), sku: p.id, mpn: p.id, url: productUrl,
      image: (p.gallery && p.gallery.length ? p.gallery : [p.image]).slice(0, 6).map(img),
      description: cut(p.description || p.subtitle, 900), inLanguage: lang === 'en' ? 'en-GB' : 'fr-FR',
      brand: { '@type': 'Brand', name: BRAND }, category: catLabel,
    };
    if (p.volume) product.size = p.volume;
    if (Array.isArray(p.ingredients) && p.ingredients.length) product.additionalProperty = [{ '@type': 'PropertyValue', name: lang === 'en' ? 'Key Ingredients' : 'Ingrédients clés', value: p.ingredients.join(', ') }];
    if (o) product.offers = {
      '@type': 'Offer', url: productUrl, priceCurrency: 'EUR', price: o.price_raw.toFixed(2),
      availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', priceValidUntil: until(),
      seller: { '@id': SITE + '/#organization' }, shippingDetails: shippingAll(o.price_raw), hasMerchantReturnPolicy: RETURN_POLICY,
    };
    // Pas d'aggregateRating tant qu'il n'y a pas de vrais avis vérifiés.
    const out = [product, {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: lang === 'en' ? 'Home' : 'Accueil', item: SITE + (lang === 'en' ? '/en/' : '/') },
        { '@type': 'ListItem', position: 2, name: catLabel, item: SITE + (lang === 'en' ? '/en' + cat.url : cat.url) },
        { '@type': 'ListItem', position: 3, name: lang === 'en' ? fullName(p) : (p.seo_h1 || fullName(p)), item: productUrl },
      ] }];
    if (Array.isArray(p.faq) && p.faq.length) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang === 'en' ? 'en-GB' : 'fr-FR',
      mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    return out.map(ld).join('\n');
  }

  // Contenu identique à celui que le JavaScript affiche ensuite (pas de contenu caché) :
  // les robots qui n'exécutent pas le JS (GPTBot, ClaudeBot, PerplexityBot…) lisent la fiche complète.
  function productBody(p, lang = 'fr') {
    const o = mainOffer(p), cat = CAT[p.category || 'visage'] || CAT.visage;
    const en = lang === 'en';
    const catLabel = en ? ({ visage: 'Face Care', yeux: 'Eye Care', cheveux: 'Hair Care' }[p.category || 'visage'] || cat.label) : cat.label;
    const catUrl = en ? '/en' + cat.url : cat.url;
    const list = (arr, f) => Array.isArray(arr) && arr.length ? arr.map(f).join('') : '';
    return `<article class="ssr-prod" style="max-width:760px;margin:0 auto;padding:28px 20px;font-family:'DM Sans',system-ui,sans-serif;color:#141414;line-height:1.6">
<nav style="font-size:12px;color:#888"><a href="${en ? '/en/' : '/'}" style="color:inherit">${en ? 'Home' : 'Accueil'}</a> › <a href="${catUrl}" style="color:inherit">${esc(catLabel)}</a></nav>
<img src="${esc(p.image)}" alt="${esc(p.image_alt || fullName(p))}" width="560" height="700" style="width:100%;max-width:420px;height:auto;margin:18px 0;border-radius:16px">
<p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#888">${esc(p.gamme_label || '')}${p.volume ? ' · ' + esc(p.volume) : ''}</p>
<h1 style="font-family:'DM Serif Display',Georgia,serif;font-weight:400;font-size:32px;line-height:1.15">${esc(en ? fullName(p) : (p.seo_h1 || fullName(p)))}</h1>
<p>${esc(p.subtitle || '')}</p>
${o ? `<p style="font-size:22px;margin:10px 0">${esc(o.price)}</p>` : ''}
${p.description ? `<h2 style="font-size:18px;margin-top:22px">Description</h2><p>${esc(p.description)}</p>` : ''}
${list(p.benefits, b => `<h3 style="font-size:15px;margin-top:12px">${esc(b.title)}</h3><p>${esc(b.desc)}</p>`) ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'Benefits' : 'Bienfaits'}</h2>` + list(p.benefits, b => `<h3 style="font-size:15px;margin-top:12px">${esc(b.title)}</h3><p>${esc(b.desc)}</p>`) : ''}
${p.fatigue_active ? `<h2 style="font-size:18px;margin-top:22px">${en ? (p.category === 'cheveux' ? 'Targeted hair care' : 'Skin under stress · featured active') : (p.category === 'cheveux' ? 'Le soin ciblé' : 'Face au burn-out cutané')} : ${esc(p.fatigue_active.name)}</h2><p>${esc(p.fatigue_active.intro)}</p><ul>${list(p.fatigue_active.actions, a => `<li>${esc(a.damage)} : ${esc(a.text)}</li>`)}</ul>` : ''}
${list(p.how_to_use, s => `<li>${esc(s.title)} : ${esc(s.desc)}</li>`) ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'How to Use' : "Conseils d'utilisation"}</h2><ol>${list(p.how_to_use, s => `<li>${esc(s.title)} : ${esc(s.desc)}</li>`)}</ol>` : ''}
${Array.isArray(p.ingredients) && p.ingredients.length ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'Key Ingredients' : 'Ingrédients clés'}</h2><p>${esc(p.ingredients.join(', '))}</p>` : ''}
${p.ingredients_full ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'Full Ingredients (INCI)' : 'Composition (INCI)'}</h2><p>${esc(p.ingredients_full)}</p>` : ''}
${list(p.faq, f => `<h3 style="font-size:15px;margin-top:12px">${esc(f.q)}</h3><p>${esc(f.a)}</p>`) ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'Frequently Asked Questions' : 'Questions fréquentes'}</h2>` + list(p.faq, f => `<h3 style="font-size:15px;margin-top:12px">${esc(f.q)}</h3><p>${esc(f.a)}</p>`) : ''}
${(() => { const arts = journal().filter(a => (a.products || []).includes(p.id)).slice(0, 4); return arts.length ? `<h2 style="font-size:18px;margin-top:22px">${en ? 'From the Onaé Journal' : 'Nos conseils du Journal'}</h2><ul>${arts.map(a => `<li><a href="${esc(a.url)}">${esc(a.title)}</a></li>`).join('')}</ul>` : ''; })()}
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
  function headTags({ title, description, canonical, image, imageAlt, type = 'website', robots, extra = '' }) {
    const im = image || SITE + '/og/onae.jpg', is1200 = /\/og\//.test(im);
    return [
      verifyTags(),
      robots ? `<meta name="robots" content="${robots}">` : '',
      canonical ? `<link rel="canonical" href="${esc(canonical)}">` : '',
      canonical ? `<link rel="alternate" hreflang="fr-FR" href="${esc(canonical)}">\n<link rel="alternate" hreflang="x-default" href="${esc(canonical)}">` : '',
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
      `<meta name="theme-color" content="#fbf6f3">`,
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
    if (!html.includes('onae-cookies.js')) tags += '\n<script src="/onae-cookies.js?v=6" defer></script>';
    if (!html.includes('onae-stats.js')) tags += '\n<script src="/onae-stats.js?v=4" defer></script>';
    if (!html.includes('onae-round.css')) tags += '\n<link rel="stylesheet" href="/onae-round.css?v=1">';   /* arrondis de tout le site (scratchpad/round) */
    html = html.replace('</title>', '</title>\n' + tags);
    if (/<html(?![^>]*\blang=)/i.test(html)) html = html.replace(/<html/i, '<html lang="fr"');
    else if (!/<html/i.test(html)) html = '<html lang="fr">\n' + html;
    return html;
  }

  function renderProduct(html, p, lang = 'fr') {
    const o = mainOffer(p);
    const title = lang === 'en' ? cut(fullName(p) + ' | Onaé', 60) : (p.seo_title || (fullName(p) + ' — ' + BRAND));
    const description = cut(lang === 'en'
      ? (p.description || p.subtitle || ('Discover ' + fullName(p) + ' by Onaé.'))
      : (p.seo_description || ((p.subtitle || '') + (o ? ' ' + o.price + '.' : '') + ' Découvrez ce soin Onaé.')), 158);
    const robots = DEMO.has(p.id) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
    const canonical = lang === 'en' ? SITE + '/en/produits/' + encodeURIComponent(p.slug || p.id) : purl(p);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n<base href="/">\n<meta name="description" content="${esc(description)}">`);
    html = inject(html, headTags({ title, description, canonical, image: ogImg(p), imageAlt: fullName(p) + ' — Onaé', type: 'product', robots,
      extra: productLd(p, lang) + (o ? `\n<meta property="product:price:amount" content="${o.price_raw.toFixed(2)}">\n<meta property="product:price:currency" content="EUR">\n<meta property="product:availability" content="in stock">\n<meta property="product:brand" content="${BRAND}">` : '') }));
    html = html.replace(/<div id="app">[\s\S]*?<\/div>/, `<div id="app">${productBody(p, lang)}</div>`);
    if (lang === 'en') {
      const frUrl = purl(p), enUrl = canonical;
      html = html.replace(/<html([^>]*)lang="fr"/i, '<html$1lang="en"');
      html = html.replace(/<meta property="og:locale" content="fr_FR">/i, '<meta property="og:locale" content="en_GB">');
      html = html.split(frUrl).join(enUrl);
      html = html.replace(/<link rel="alternate" hreflang="fr-FR" href="[^"]+">/, '<link rel="alternate" hreflang="fr-FR" href="' + frUrl + '">\n<link rel="alternate" hreflang="en" href="' + enUrl + '">');
      html = html.replace(/<link rel="alternate" hreflang="x-default" href="[^"]+">/, '<link rel="alternate" hreflang="x-default" href="' + frUrl + '">');
      html = html.replace('</title>', '</title>\n<script src="/onae-i18n-en.js?v=3"></script>');
    } else if (Object.prototype.hasOwnProperty.call(enProducts(), p.id)) {
      const enUrl = SITE + '/en/produits/' + encodeURIComponent(p.slug || p.id);
      html = html.replace(/<link rel="alternate" hreflang="x-default" href="[^"]+">/,
        '<link rel="alternate" hreflang="en" href="' + enUrl + '">\n<link rel="alternate" hreflang="x-default" href="' + purl(p) + '">');
    }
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
    }
    const robots = (NOINDEX.has(page) || hardNoindex) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
    let enhanced = inject(html, headTags({ title, description, canonical, image: ogImg ? img(ogImg) : undefined, imageAlt: ogImg ? title : undefined, type: page.startsWith('/blog-') ? 'article' : 'website', robots, extra }));
    if (!NOINDEX.has(page)) {
      let enMeta = {};
      try { enMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'en-page-meta.json'), 'utf8')); } catch (_) {}
      const key = page === '/index.html' ? '/' : page;
      if (Object.prototype.hasOwnProperty.call(enMeta, key)) {
        const enUrl = SITE + '/en' + (key === '/' ? '/' : key);
        enhanced = enhanced.replace(/<link rel="alternate" hreflang="x-default" href="[^"]+">/,
          '<link rel="alternate" hreflang="en" href="' + enUrl + '">\n<link rel="alternate" hreflang="x-default" href="' + canonical + '">');
      }
    }
    return enhanced;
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
    const stat = f => { try { return fs.statSync(path.join(ROOT, f)).mtimeMs; } catch (_) { return Date.now(); } };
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
        const pri = f === 'index.html' ? '1.0' : /^(soins-|makeup|homme|box|nos-gammes|gamme-|routine-peptides|alternatives-retinol|serum-peptides|carte-cadeau|bar-a-routines|coffrets-duos)/.test(f) ? '0.8' : /^blog/.test(f) ? '0.6' : '0.4';
        urls.push({ loc, lastmod: day(stat(f)), pri });
      }
      /* English pages are included only when a dedicated EN title/description exists and the
         matching public HTML page is present. Transactional pages remain noindex and excluded. */
      let enMeta = {};
      try { enMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'en-page-meta.json'), 'utf8')); } catch (_) {}
      for (const key of Object.keys(enMeta)) {
        const page = key === '/' ? '/index.html' : key;
        const file = page.replace(/^\//, '');
        if (!file.endsWith('.html') || NOINDEX.has(page) || !fs.existsSync(path.join(ROOT, file))) continue;
        try { if (hasHardNoindex(fs.readFileSync(path.join(ROOT, file), 'utf8').slice(0, 4000))) continue; } catch (_) {}
        const priority = key === '/' ? '1.0' : (/^(\/soins-|\/nos-gammes|\/gamme-|\/coffrets-duos|\/routine|\/bar-a-routines)/.test(key) ? '0.8' : '0.5');
        urls.push({ loc: SITE + '/en' + (key === '/' ? '/' : key), lastmod: day(stat(file)), pri: priority });
      }
      const pm = day(stat('products.json'));
      for (const p of real()) {
        const images = [p.image, ...(p.gallery || [])].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 8).map(img);
        urls.push({ loc: purl(p), lastmod: pm, pri: '0.9', images, title: fullName(p) });
        if (Object.prototype.hasOwnProperty.call(enProducts(), p.id)) {
          urls.push({ loc: SITE + '/en/produits/' + encodeURIComponent(p.slug || p.id), lastmod: pm, pri: '0.9', images, title: fullName(withEnglishProduct(p)) });
        }
      }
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
  function pingIndexNow() {
    if (prelaunch() || !process.env.RAILWAY_ENVIRONMENT) return;           // seulement en production, boutique ouverte
    const body = JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: allUrls().slice(0, 10000) });
    const req = https.request({ hostname: 'api.indexnow.org', path: '/indexnow', method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) }, timeout: 15000 },
      r => { console.log('[indexnow]', r.statusCode, JSON.parse(body).urlList.length, 'URL'); r.resume(); });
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
  const route = function seo(req, res, urlPath, lang = 'fr') {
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

    if (urlPath === '/product.html' || urlPath === '/product' || urlPath === '/product/serum-anti-age') {
      const q = new URL(req.url, 'http://x').searchParams;
      const id = q.get('id') || 'serum-anti-age-peptides';
      const p = find(RETIRED[id] || id);
      if (p) {
        q.delete('id');
        const rest = q.toString();
        res.writeHead(301, { Location: `${lang === 'en' ? '/en' : ''}/produits/${encodeURIComponent(p.slug || p.id)}${rest ? '?' + rest : ''}` }); res.end(); return true;
      }
    }
    const m = urlPath.match(/^\/produits\/([a-z0-9-]+)$/);
    if (m) {
      if (RETIRED_TO[m[1]]) { const target = RETIRED_TO[m[1]]; res.writeHead(301, { Location: lang === 'en' ? '/en' + target : target }); res.end(); return true; }
      if (RETIRED[m[1]]) { res.writeHead(301, { Location: `${lang === 'en' ? '/en' : ''}/produits/${RETIRED[m[1]]}` }); res.end(); return true; }
      const rawProduct = find(m[1]);
      if (!rawProduct) return false;
      const p = lang === 'en' ? withEnglishProduct(rawProduct) : rawProduct;
      fs.readFile(path.join(ROOT, 'product.html'), 'utf8', (err, html) => {
        if (err) { res.writeHead(500); res.end('Erreur'); return; }
        send('text/html; charset=utf-8', renderProduct(html, p, lang), 'no-cache');
      });
      return true;
    }
    return false;
  };
  route.enhance = enhancePage;
  return route;
};
