/* Onaé English storefront layer — FR remains the default. */
(function () {
  'use strict';
  var isEnglish = /^\/en(?:\/|$)/.test(location.pathname);
  if (!isEnglish) return;

  var DICT = {
    "Accueil":"Home","Produits":"Products","Nos produits":"Our products","Nos soins":"Our skincare",
    "Soins visage":"Face care","Soins yeux":"Eye care","Soins cheveux":"Hair care","Nos gammes":"Our collections",
    "Coffrets & Duos":"Gift Sets & Duos","Coffrets & duos":"Gift Sets & Duos","Bar à routines":"Build a Routine",
    "Diagnostic":"Skin & Hair Quiz","Homme":"Men","Onaé Homme":"Onaé Men","Journal":"Journal",
    "La Maison":"Our Brand","Programme de fidélité":"Rewards Programme","Faire mon diagnostic":"Take the Quiz",
    "Un soin, un actif, un besoin…":"A product, an ingredient or a concern…","Rechercher un soin":"Search products",
    "Aucun soin ne correspond à":"No products found for","Essayez":"Try","Bestsellers":"Bestsellers",
    "Coups de cœur":"Customer Favourites","Nouveau":"New","Notre histoire":"Our Story",
    "Nos engagements":"Our Commitments","Nos ingrédients":"Our Ingredients","Contact":"Contact","Commande confirmée":"Order confirmed","Impossible de charger votre commande":"Unable to load your order","Merci pour":"Thank you for","Paiement annulé":"Payment cancelled","Retour au panier":"Back to bag","Votre commande a bien été enregistrée. Un e-mail de confirmation vous sera envoyé prochainement.":"Your order has been confirmed. A confirmation email will be sent shortly.","Votre paiement a été annulé. Votre panier a été conservé — vous pouvez reprendre votre commande quand vous le souhaitez.":"Your payment was cancelled. Your bag has been saved — you can resume your order whenever you are ready.","Adresse e-mail":"Email address","Téléphone (facultatif)":"Phone (optional)","Vos coordonnées":"Your details","Livraison":"Delivery","Confirmation":"Confirmation",
    "FAQ":"FAQ","Questions fréquentes":"Frequently Asked Questions","Livraison & retours":"Delivery & Returns",
    "Suivi de commande":"Track Your Order","Mon compte":"My Account","Compte":"Account","Panier":"Bag",
    "Votre panier":"Your Shopping Bag","Continuer mes achats":"Continue Shopping","Votre panier est vide":"Your bag is empty",
    "Ajouter au panier":"Add to Bag","J'ajoute au panier":"Add to Bag","Acheter maintenant":"Buy Now",
    "Passer au paiement":"Proceed to Checkout","Paiement sécurisé":"Secure Payment","Paiement":"Payment",
    "Confirmation de commande":"Order Confirmation","Récapitulatif de commande":"Order Summary",
    "Code promo":"Promo Code","Appliquer":"Apply","Sous-total":"Subtotal","Livraison":"Shipping",
    "Total":"Total","Quantité":"Quantity","Supprimer":"Remove","Continuer":"Continue",
    "Choisissez votre formule":"Choose your Set","Choisissez votre rituel":"Choose your Routine",
    "Solo":"Single","Duo":"Duo","Rituel":"Routine","Routine":"Routine",
    "Le plus populaire":"Most Popular","Meilleure offre":"Best Value","Économisez":"Save",
    "Ses bienfaits":"The Benefits","Vos bénéfices":"Your Benefits","Ce que votre peau va ressentir.":"What Your Skin Will Feel.",
    "Ce que vos cheveux vont ressentir.":"What Your Hair Will Feel.","Ce que votre regard va ressentir.":"What Your Eyes Will Feel.",
    "Description":"Description","Bienfaits":"Benefits","Ingrédients clés":"Key Ingredients",
    "Composition (INCI)":"Full Ingredients (INCI)","Conseils d'utilisation":"How to Use",
    "Questions fréquentes":"Frequently Asked Questions","En stock — expédition sous 24h":"In Stock — Ships Within 24 Hours",
    "En stock — expédition sous 24 h":"In Stock — Ships Within 24 Hours","Expédition":"Dispatch",
    "Livraison offerte en France et en Europe":"Free Delivery in France & Europe",
    "Livraison offerte en France & Europe":"Free Delivery in France & Europe",
    "30 jours pour changer d’avis":"30-Day Returns","30 jours pour changer d'avis":"30-Day Returns",
    "Marque élaborée en France":"Brand Developed in France","élaborée en France":"Developed in France",
    "Vegan":"Vegan","& cruelty-free":"& Cruelty-Free","volontaires · test d'usage":"Volunteers · User Test",
    "Offerts avec votre commande":"Free Gifts With Your Order","Offert avec votre commande":"Free With Your Order",
    "Bombe de bain":"Bath Bomb","Guide Beauté":"Beauty Guide","Vos cadeaux Onaé":"Your Onaé Gifts",
    "Le soin ciblé":"Targeted Care","Face au burn-out cutané":"For Skin Under Stress",
    "Lire la suite":"Read More","Réduire":"Show Less","Lire l'article":"Read Article",
    "Nos conseils du Journal":"From the Onaé Journal","Nos conseils pour ce soin":"Tips for This Product",
    "Le Journal Onaé":"The Onaé Journal","Voir tous les articles":"View All Articles",
    "Voir tous les soins":"View All Products","Découvrir":"Discover","En savoir plus":"Learn More",
    "Je découvre":"Discover","Je veux voir":"Explore","Voir le produit":"View Product",
    "Ajouter":"Add","Fermer":"Close","Rechercher":"Search","Valider":"Confirm",
    "Prénom":"First Name","Nom":"Last Name","Adresse e-mail":"Email Address","E-mail":"Email",
    "Téléphone":"Phone","Adresse":"Address","Code postal":"Postcode","Ville":"City",
    "Pays":"Country","Votre message":"Your Message","Envoyer":"Send",
    "Votre commande":"Your Order","Suivre ma commande":"Track My Order",
    "Connectez-vous":"Sign In","Créer un compte":"Create an Account","Mot de passe":"Password",
    "Mot de passe oublié ?":"Forgot Password?","Se connecter":"Sign In","S'inscrire":"Sign Up",
    "Déconnexion":"Sign Out","Mon espace":"My Account","Mes commandes":"My Orders",
    "Fidélité":"Rewards","Mes éclats":"My Points","Conditions générales de vente":"Terms & Conditions",
    "Mentions légales":"Legal Notice","Politique de confidentialité":"Privacy Policy",
    "Retours":"Returns","Délai de livraison":"Delivery Time","En savoir davantage":"Find Out More",
    "Naturel":"Natural","Naturelle":"Natural","Peau":"Skin","Cheveux":"Hair","Visage":"Face",
    "Regard":"Eyes","Soin":"Care","Sérum":"Serum","Crème":"Cream","Brume":"Mist",
    "Huile":"Oil","Masque":"Mask","Shampoing":"Shampoo","Après-shampoing":"Conditioner",
    "Peptides":"Peptides","Acide hyaluronique":"Hyaluronic Acid","Vitamine C":"Vitamin C",
    "Routine visage":"Face Routine","Routine cheveux":"Hair Routine","Tous les soins":"All Products",
    "Aide":"Help","La marque":"The Brand","Actualités":"News","En rupture de stock":"Out of Stock",
    "Chargement…":"Loading…","Chargement...":"Loading...","Aucun résultat":"No Results",
    "Retour":"Back","Suivant":"Next","Précédent":"Previous","Voir plus":"See More",
    "Voir moins":"See Less","Date":"Date","Référence":"Reference","Statut":"Status",
    "Merci pour votre commande !":"Thank You for Your Order!",
    "Votre commande a bien été enregistrée.":"Your order has been received.",
    "Paiement refusé":"Payment declined","Une erreur est survenue.":"Something went wrong.",
    "En attente":"Pending","Validé":"Confirmed","Annulé":"Cancelled",
    "France":"France","Allemagne":"Germany","Autriche":"Austria","Belgique":"Belgium",
    "Bulgarie":"Bulgaria","Chypre":"Cyprus","Croatie":"Croatia","Danemark":"Denmark",
    "Espagne":"Spain","Estonie":"Estonia","États-Unis":"United States","Finlande":"Finland",
    "Grèce":"Greece","Hong Kong":"Hong Kong","Hongrie":"Hungary","Irlande":"Ireland",
    "Royaume-Uni":"United Kingdom","Italie":"Italy","Lettonie":"Latvia","Lituanie":"Lithuania",
    "Luxembourg":"Luxembourg","Malte":"Malta","Monaco":"Monaco","Norvège":"Norway",
    "Pays-Bas":"Netherlands","Pologne":"Poland","Portugal":"Portugal",
    "République tchèque":"Czech Republic","Roumanie":"Romania","Slovaquie":"Slovakia",
    "Slovénie":"Slovenia","Suède":"Sweden","Suisse":"Switzerland",
    "Nettoyer":"Cleanse","Appliquer":"Apply","Masser":"Massage","Finaliser":"Finish",
    "Matin et/ou soir":"Morning and/or evening","Matin":"Morning","Soir":"Evening",
    "Peau sensible":"Sensitive skin","Tous types de peaux":"All skin types",
    "Peaux sensibles":"Sensitive skin","En savoir plus":"Learn More"
  };

  Object.assign(DICT, {
    "Dernière étape":"Final step",
    "Votre rituel":"Your ritual","vous attend":"is waiting for you",
    "Quelques informations, et nous préparons votre colis avec le plus grand soin.":"Just a few details, and we will carefully prepare your parcel.",
    "Paiement express":"Express checkout","ou poursuivez ci-dessous":"or continue below",
    "France & Europe":"France & Europe","Chiffré de bout en bout":"End-to-end encrypted",
    "Préparée avec soin et expédiée sous 24 h ouvrées. Livraison en 2 à 3 jours ouvrés en France, 5 à 10 jours ouvrés dans le reste de l'Europe.":"Carefully prepared and dispatched within 24 business hours. Delivery takes 2–3 business days in France and 5–10 business days elsewhere in Europe.",
    "Un cadeau glissé dans votre colis":"A gift in your parcel",
    "Votre Bombe de bain Menthe & Eucalyptus esprit SPA, offerte.":"Your complimentary Mint & Eucalyptus spa bath bomb.",
    "Payer":"Pay now","Paiement chiffré":"Encrypted payment","et sécurisé":"and secure",
    "Expédition sous 24 h":"Dispatch within 24 hours",
    "Marque élaborée en France":"Brand developed in France",
    "Paiement traité par Stripe : vos coordonnées bancaires ne transitent jamais par nos serveurs.":"Payments are processed by Stripe. Your card details never pass through our servers.",
    "En validant votre commande, vous acceptez nos":"By placing your order, you agree to our",
    "conditions générales de vente":"Terms and Conditions",
    "Votre peau est en burn-out ?":"Is your skin feeling burnt out?",
    "Rendez-lui son équilibre.":"Restore its balance.",
    "Merci pour":"Thank you for","votre ":"your ","confiance":"trust",
    "Commande":"Order","Statut":"Status","E-mail":"Email",
    "Sous-total":"Subtotal","Livraison":"Delivery","Offerte":"Free",
    "Adresse de livraison":"Shipping address","Que se passe-t-il":"What happens",
    "ensuite ?":"next?","Confirmation par e-mail":"Email confirmation",
    "Un récapitulatif de votre commande vous est envoyé à l'adresse renseignée lors du paiement.":"An order summary will be sent to the email address provided at checkout.",
    "Préparation de votre colis":"Preparing your parcel",
    "Notre équipe prépare et contrôle votre commande dans les 24 h (jours ouvrés).":"Our team prepares and checks your order within 24 business hours.",
    "Expédition & suivi":"Dispatch & tracking",
    "Vous recevez un e-mail avec votre numéro de suivi dès que votre colis est confié au transporteur.":"You will receive an email with your tracking number as soon as your parcel is handed to the carrier.",
    "Découvrir nos gammes":"Explore our collections","Suivre ma commande":"Track your order"
  });
  var DICT_KEYS = Object.keys(DICT).sort(function(a,b){return b.length-a.length;});
  function translateText(value) {
    if (!value) return value;
    var trimmed = value.trim();
    if (DICT[trimmed]) return value.replace(trimmed, DICT[trimmed]);
    var out = value;
    DICT_KEYS.forEach(function (key) {
      if (out.indexOf(key) !== -1) out = out.split(key).join(DICT[key]);
    });
    return out;
  }

  var catalogPromise = null;
  function loadTranslations() {
    if (!catalogPromise) {
      catalogPromise = fetch('/en-products.json', { cache: 'force-cache' })
        .then(function(r){ if (!r.ok) throw new Error('English catalogue unavailable'); return r.json(); })
        .catch(function(){ return {}; });
    }
    return catalogPromise;
  }
  function money(value) {
    var n = Number(value);
    return Number.isFinite(n) ? '€' + n.toFixed(2) : value;
  }
  function mergeProduct(p, translations) {
    var t = translations && translations[p.id];
    if (!t) return p;
    var out = Object.assign({}, p, t);
    var englishName = [out.name, out.name_line2].filter(Boolean).join(' ').trim();
    out.seo_h1 = englishName;
    out.seo_title = englishName + ' | Onaé';
    out.seo_description = out.description || out.subtitle || ('Discover ' + englishName + ' by Onaé.');
    out.image_alt = t.image_alt || (englishName + ' — Onaé Paris');
    ['gamme_label','badge','stock_label','origin'].forEach(function(k) {
      if (typeof out[k] === 'string') out[k] = translateText(out[k]);
    });
    if (Array.isArray(p.ingredients)) out.ingredients = p.ingredients.map(translateText);
    /* Do not reintroduce French-only editorial/science panels after the English page hydrates. */
    if (!t.fatigue_active) {
      delete out.fatigue_active;
      delete out.texture;
      delete out.science;
    }
    if (!t.efficacy) out.efficacy = null;
    if (!t.projection) out.projection = null;
    if (Array.isArray(out.efficacy_when)) out.efficacy_when = out.efficacy_when.map(translateText);
    if (Array.isArray(p.bundles)) {
      out.bundles = p.bundles.map(function(b) {
        var bt = t.bundles && t.bundles[b.id] || {};
        var merged = Object.assign({}, b, bt);
        if (typeof b.price_raw === 'number') merged.price = money(b.price_raw);
        if (typeof b.original_price_raw === 'number') merged.original_price = money(b.original_price_raw);
        if (b.name && !bt.name) merged.name = translateText(b.name);
        if (b.description && !bt.description) merged.description = translateText(b.description);
        if (b.popular_label) merged.popular_label = translateText(b.popular_label);
        if (b.tag) merged.tag = translateText(b.tag);
        return merged;
      });
    }
    if (Array.isArray(p.proof)) {
      out.proof = p.proof.map(function(item) {
        return Object.assign({}, item, {value:translateText(item.value),label:translateText(item.label)});
      });
    }
    if (Array.isArray(p.benefits)) {
      out.benefits = p.benefits.map(function(item) {
        if (typeof item === 'string') return translateText(item);
        return Object.assign({}, item, {title:translateText(item.title),desc:translateText(item.desc)});
      });
    }
    if (Array.isArray(p.how_to_use)) {
      out.how_to_use = p.how_to_use.map(function(item) {
        if (typeof item === 'string') return translateText(item);
        return Object.assign({}, item, {title:translateText(item.title),desc:translateText(item.desc)});
      });
    }
    if (Array.isArray(p.faq)) {
      out.faq = p.faq.map(function(item) {
        return Object.assign({}, item, {q:translateText(item.q),a:translateText(item.a)});
      });
    }
    return out;
  }
  function localizeCatalog(products) {
    return loadTranslations().then(function(translations) {
      window.__ONAE_EN_PRODUCTS__ = translations;
      return (products || []).map(function(p){ return mergeProduct(p, translations); });
    });
  }

  function rewriteLink(a) {
    if (!a || a.dataset.onaeLangDone) return;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return;
    var u;
    try { u = new URL(raw, location.origin); } catch (_) { return; }
    if (u.origin !== location.origin || /^\/en(?:\/|$)/.test(u.pathname)) return;
    if (/\.(?:jpg|jpeg|png|gif|webp|svg|pdf|mp4|webm|js|css|json|xml|txt)$/i.test(u.pathname)) return;
    if (/^\/api\//.test(u.pathname)) return;
    u.pathname = '/en' + (u.pathname === '/' ? '/' : u.pathname);
    a.setAttribute('href', u.pathname + u.search + u.hash);
    a.dataset.onaeLangDone = '1';
  }
  function switchHref(lang) {
    var p = location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    var u = p + location.search + location.hash;
    return lang === 'en' ? '/en' + (p === '/' ? '/' : p) + location.search + location.hash : u;
  }
  function addLanguageSwitch() {
    if (document.querySelector('.onae-lang-switch')) return;
    var host = document.querySelector('.header .hactions') || document.querySelector('header.header') || document.querySelector('.header') || document.querySelector('.ph-sec');
    if (!host) return;
    var wrap = document.createElement('nav');
    wrap.className = 'onae-lang-switch';
    wrap.setAttribute('aria-label','Language');
    wrap.innerHTML = '<a href="' + switchHref('fr') + '" lang="fr">FR</a><span aria-hidden="true">/</span><a href="' + switchHref('en') + '" lang="en" aria-current="page">EN</a>';
    host.appendChild(wrap);
  }
  function translateDOM(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|CODE|PRE|SVG)$/i.test(parent.tagName)) continue;
      if (parent.closest('[data-no-translate],script,style,svg,textarea,input,code,pre')) continue;
      nodes.push(node);
    }
    nodes.forEach(function(n) {
      var next = translateText(n.nodeValue);
      if (next !== n.nodeValue) n.nodeValue = next;
    });
    root.querySelectorAll && root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function(el) {
      ['placeholder','aria-label','title'].forEach(function(attr) {
        if (el.hasAttribute(attr)) el.setAttribute(attr, translateText(el.getAttribute(attr)));
      });
    });
    root.querySelectorAll && root.querySelectorAll('a[href]').forEach(rewriteLink);
  }
  function start() {
    document.documentElement.lang = 'en';
    addLanguageSwitch();
    translateDOM(document.body);
    var style = document.createElement('style');
    style.textContent = '.onae-lang-switch{display:inline-flex!important;align-items:center;gap:6px;margin-left:12px;font:500 10px/1.2 var(--font-b,Arial,sans-serif);letter-spacing:.12em;color:#68616a;white-space:nowrap;z-index:5}.onae-lang-switch a{padding:5px 3px;text-decoration:none}.onae-lang-switch a[aria-current=page]{color:#9a5266;border-bottom:1px solid #c9556e}.onae-lang-switch span{opacity:.5}@media(max-width:767px){.onae-lang-switch{margin-left:7px;gap:3px;font-size:9px}}';
    document.head.appendChild(style);
    if (window.MutationObserver) {
      var observer = new MutationObserver(function(records) {
        records.forEach(function(record) {
          if (record.type === 'childList') record.addedNodes.forEach(function(n) {
            if (n.nodeType === 1) { translateDOM(n); if (n.matches && n.matches('.header,.hactions')) addLanguageSwitch(); }
            else if (n.nodeType === 3) { var v=translateText(n.nodeValue); if(v!==n.nodeValue)n.nodeValue=v; }
          });
          else if (record.type === 'characterData') {
            var v=translateText(record.target.nodeValue);
            if(v!==record.target.nodeValue)record.target.nodeValue=v;
          }
        });
        addLanguageSwitch();
      });
      observer.observe(document.body,{childList:true,subtree:true,characterData:true});
    }
    loadTranslations();
  }
  window.OnaeI18n = {
    language:'en',
    translate:translateText,
    product:function(p){ return mergeProduct(p,window.__ONAE_EN_PRODUCTS__ || {}); },
    localizeCatalog:localizeCatalog,
    formatMoney:money
  };
  /* Localise every catalogue consumer (home cards, collections, search, routine builder and cart). */
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function(input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var pathname = '';
    try { pathname = new URL(url, location.href).pathname; } catch (_) {}
    return nativeFetch(input, init).then(function(response) {
      if (pathname !== '/products.json' || !response.ok) return response;
      return response.clone().json().then(function(data) {
        return localizeCatalog(data.products || []).then(function(products) {
          data.products = products;
          return new Response(JSON.stringify(data), {status:response.status,statusText:response.statusText,headers:response.headers});
        });
      }).catch(function(){ return response; });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();