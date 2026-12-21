/* Onaé — mesure d'audience interne, anonyme (aucun outil tiers, aucune adresse IP enregistrée).
   Envoie à /api/ev : pages vues, fiches produits vues, ajouts au panier, temps passé.
   Identifiants aléatoires : visiteur (cookie onae_v, 13 mois), visite (cookie onae_s, 30 min d'inactivité).
   Refus : https://www.onaeparis.fr/?nostat=1 (mémorisé dans ce navigateur). */
(function () {
  if (window.top !== window.self) return;   /* bannières en iframe : pas comptées */
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('nostat') === '1') localStorage.setItem('onae_nostat', '1');
    if (q.get('nostat') === '0') localStorage.removeItem('onae_nostat');
    if (localStorage.getItem('onae_nostat') === '1' || navigator.webdriver) return;
  } catch (_) { return; }

  var END = '/api/ev', now = Date.now();
  function rid() { var a = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function getC(n) { var m = document.cookie.match('(?:^|; )' + n + '=([a-f0-9]{16})'); return m ? m[1] : ''; }
  function setC(n, v, age) { document.cookie = n + '=' + v + '; Path=/; SameSite=Lax' + (age ? '; Max-Age=' + age : '') + (location.protocol === 'https:' ? '; Secure' : ''); }

  /* visiteur : 13 mois maximum (recommandation CNIL pour la mesure d'audience) */
  var v = getC('onae_v'), isNew = 0;
  if (!v) { v = rid(); isNew = 1; }
  setC('onae_v', v, 34128000);

  /* visite : nouvelle après 30 min sans activité */
  var s = '', last = 0, newSess = 0;
  try { var st = JSON.parse(localStorage.getItem('onae_ss') || '{}'); s = st.id || ''; last = st.t || 0; } catch (_) {}
  if (!/^[a-f0-9]{16}$/.test(s) || now - last > 30 * 60e3) { s = rid(); newSess = 1; }
  function touch() { try { localStorage.setItem('onae_ss', JSON.stringify({ id: s, t: Date.now() })); } catch (_) {} setC('onae_s', s, 1800); }
  touch();

  function send(o, beacon) {
    o.v = v; o.s = s; o.p = location.pathname;
    var body = JSON.stringify(o);
    try {
      if (beacon && navigator.sendBeacon) { navigator.sendBeacon(END, new Blob([body], { type: 'text/plain' })); return; }
      fetch(END, { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'same-origin' }).catch(function () {});
    } catch (_) {}
  }
  /* contenu du panier : « id*quantité » séparés par | (sert à retrouver le panier d'une visite abandonnée) */
  function lines() { try { var C = window.OnaeCart; var l = C ? C.lines() : JSON.parse(localStorage.getItem('onae-cart-v1') || '[]'); return (l || []).filter(function (x) { return x && x.id && x.qty > 0; }).slice(0, 25).map(function (x) { return String(x.id).slice(0, 160) + '*' + Math.min(9, x.qty); }).join('|').slice(0, 1500); } catch (_) { return ''; } }
  function cart() { try { var C = window.OnaeCart; if (C) return { cc: C.count(), cv: Math.round(C.subtotal() * 100), ci: lines() }; var l = JSON.parse(localStorage.getItem('onae-cart-v1') || '[]'); return { cc: l.reduce(function (t, x) { return t + (x.qty || 0); }, 0), ci: lines() }; } catch (_) { return {}; } }
  /* GA4 — aucun événement n'est transmis sans accord explicite. Aucun identifiant personnel n'est inclus. */
  var GA_ID = 'G-48VWE09DFC';
  var PX = window.ONAE_PX || {}, HAS_ADS = !!(PX.tt || PX.fb);
  function consentOk() {
    try {
      var c = JSON.parse(localStorage.getItem('onae_ga4_consent') || 'null');
      return !!(c && c.state === 'granted' && c.at && Date.now() - Number(c.at) < 180 * 864e5 &&
        (!HAS_ADS || c.v === 2) && !navigator.webdriver);
    } catch (_) { return false; }
  }
  function gaAllowed() {
    return consentOk() && typeof window.gtag === 'function' && window['ga-disable-' + GA_ID] !== true;
  }
  /* Pixels TikTok / Meta : mêmes événements que GA4, traduits en événements standard. Jamais sans accord. */
  var AD_MAP = { view_item: ['ViewContent', 'ViewContent'], add_to_cart: ['AddToCart', 'AddToCart'],
    begin_checkout: ['InitiateCheckout', 'InitiateCheckout'], purchase: ['Purchase', 'Purchase'] };
  function adEvent(name, params) {
    var m = AD_MAP[name]; if (!m || !consentOk()) return;
    params = params || {};
    var items = params.items || [], value = Number(params.value) || 0, cur = params.currency || 'EUR';
    var eid = params.transaction_id ? String(params.transaction_id) : name + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    try {
      if (window.ttq && PX.tt) window.ttq.track(m[0], {
        contents: items.map(function (i) { return { content_id: i.item_id, content_name: i.item_name, content_type: 'product', quantity: i.quantity || 1, price: i.price }; }),
        content_type: 'product', value: value, currency: cur }, { event_id: eid });
    } catch (_) {}
    try {
      if (window.fbq && PX.fb) {
        var fp = { content_ids: items.map(function (i) { return i.item_id; }), content_type: 'product',
          contents: items.map(function (i) { return { id: i.item_id, quantity: i.quantity || 1, item_price: i.price }; }), value: value, currency: cur };
        if (name === 'begin_checkout' || name === 'purchase') fp.num_items = items.reduce(function (t, i) { return t + (i.quantity || 1); }, 0);
        window.fbq('track', m[1], fp, { eventID: eid });
      }
    } catch (_) {}
  }
  var pendingGaEvents = [];
  function gaChoiceDenied() {
    try {
      var c = JSON.parse(localStorage.getItem('onae_ga4_consent') || 'null');
      return !!(c && c.state === 'denied' && c.at && Date.now() - Number(c.at) < 180 * 864e5 && (!HAS_ADS || c.v === 2));
    } catch (_) { return false; }
  }
  function gaEvent(name, params) {
    if (!consentOk()) {
      /* En attente du choix : les événements restent uniquement en mémoire et ne sont jamais transmis avant l'accord. */
      if (!gaChoiceDenied() && pendingGaEvents.length < 40) pendingGaEvents.push({ name: name, params: params || {} });
      return false;
    }
    adEvent(name, params);
    if (!gaAllowed()) return HAS_ADS;
    try { window.gtag('event', name, params || {}); return true; } catch (_) { return false; }
  }
  window.addEventListener('onae:ga-consent-updated', function (event) {
    if (!event.detail || event.detail.accepted !== true) { pendingGaEvents = []; return; }
    if (!consentOk()) return;
    var queued = pendingGaEvents.slice();
    pendingGaEvents = [];
    queued.forEach(function (item) {
      adEvent(item.name, item.params);
      if (gaAllowed()) { try { window.gtag('event', item.name, item.params); } catch (_) {} }
    });
  });
  function gaItemFromLine(line) {
    var C = window.OnaeCart, info = line.p || {};
    try {
      var fromCart = C && C.info && C.info(line.id);
      if (fromCart) info = Object.assign({}, info, fromCart);
    } catch (_) {}
    /* Sur les soins vendus seuls, le catalogue sépare le nom en deux champs.
       Les fusionner ici aligne add_to_cart sur le nom complet envoyé par view_item.
       Les bundles/routines gardent leur propre nom commercial. */
    var itemName = String(info.name || line.id || 'Soin Onaé').trim();
    var isBundleLine = String(line.id || '').indexOf('--') !== -1;
    var nameSuffix = String(info.sub || '').trim();
    if (!isBundleLine && nameSuffix && itemName.toLowerCase().indexOf(nameSuffix.toLowerCase()) === -1) {
      itemName = (itemName + ' ' + nameSuffix).trim();
    }
    var item = {
      item_id: String(line.id || '').slice(0, 100),
      item_name: itemName.slice(0, 150),
      item_brand: 'Onaé',
      price: Math.max(0, Number(info.price) || 0),
      quantity: Math.max(1, Math.min(9, Number(line.qty) || 1))
    };
    if (info.sub) item.item_variant = String(info.sub).slice(0, 100);
    if (info.gamme) item.item_category = String(info.gamme).slice(0, 100);
    return item;
  }
  function gaItemsFromLines(input) {
    var C = window.OnaeCart;
    return (input || []).map(function (line) {
      if (!line || !line.id) return null;
      var qty = Math.max(1, Math.min(9, Number(line.qty) || 1));
      return gaItemFromLine({ id: String(line.id), qty: qty, p: line.p });
    }).filter(function (item) { return item && item.item_id; });
  }
  function gaValue(items) {
    return Math.round((items || []).reduce(function (sum, item) {
      return sum + (Math.max(0, Number(item.price) || 0) * Math.max(1, Number(item.quantity) || 1));
    }, 0) * 100) / 100;
  }
  function gaProductItem(p, bundleId) {
    if (!p || !p.id || !Array.isArray(p.bundles)) return null;
    var b = p.bundles.find(function (x) { return x.id === bundleId; }) || p.bundles.find(function (x) { return x.price_raw > 0; }) || p.bundles[0];
    if (!b) return null;
    var solo = b.id === 'solo';
    var item = {
      item_id: String(p.id) + (solo ? '' : '--' + String(b.id)),
      item_name: String(solo ? [p.name, p.name_line2].filter(Boolean).join(' ') : b.name || p.name).slice(0, 150),
      item_brand: 'Onaé',
      price: Math.max(0, Number(b.price_raw) || 0),
      quantity: 1
    };
    var category = p.gamme_label || p.gamme || p.category;
    if (category) item.item_category = String(category).slice(0, 100);
    if (!solo && b.id) item.item_variant = String(b.id).slice(0, 100);
    return item;
  }


  var m = location.pathname.match(/^\/produits\/([a-z0-9-]+)/), pid = m ? m[1] : (q.get('id') || '');
  var ref = document.referrer || '';
  try { if (ref && new URL(ref).host === location.host) ref = ''; } catch (_) {}

  function pv() {
    var c = cart();
    send({ e: 'pv', n: isNew, ns: newSess, r: ref.slice(0, 300), us: (q.get('utm_source') || '').slice(0, 60), um: (q.get('utm_medium') || '').slice(0, 60), uc: (q.get('utm_campaign') || '').slice(0, 80),
      w: screen.width || 0, z: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40), l: (navigator.language || '').slice(0, 10), id: pid.slice(0, 80), cc: c.cc || 0, cv: c.cv || 0, ci: c.ci || '' });
  }
  pv();

  /* e-mail saisi sur la page de paiement : rattaché à cette visite pour pouvoir rappeler le panier si le paiement n'aboutit pas */
  var lastId = '';
  window.OnaeStats = {
    identify: function (em) {
      em = String(em || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) || em.length > 120 || em === lastId) return;
      lastId = em;
      var c = cart(); send({ e: 'id', em: em, cc: c.cc || 0, cv: c.cv || 0, ci: c.ci || '' });
    },
    viewItem: function (p, bundleId) {
      var item = gaProductItem(p, bundleId);
      if (!item) return false;
      return gaEvent('view_item', { currency: 'EUR', value: item.price, items: [item] });
    },
    beginCheckout: function (input) {
      var items = gaItemsFromLines(input);
      if (!items.length) return false;
      return gaEvent('begin_checkout', { currency: 'EUR', value: gaValue(items), items: items });
    },
    purchase: function (payload) {
      if (!payload || !payload.transaction_id || !Array.isArray(payload.items) || !payload.items.length) return false;
      return gaEvent('purchase', payload);
    }
  };

  /* ajouts au panier : on écoute OnaeCart.add (toutes les cartes, fiches, Bar à routines, upsell) */
  var hooked = false;
  function hook() {
    var C = window.OnaeCart; if (!C || hooked || !C.add) return; hooked = true;
    var orig = C.add;
    C.add = function (id, qty, snap) {
      var ok = orig.apply(this, arguments);
      if (ok) {
        var i = (C.info && C.info(id)) || snap || {};
        var q = Math.max(1, Math.min(9, Number(qty) || 1));
        touch();
        send({ e: 'add', id: String(id).slice(0, 160), q: q, val: Math.round((Number(i.price) || 0) * 100 * q) });
        var item = gaItemFromLine({ id: String(id), qty: q, p: snap });
        if (!(Number(item.price) > 0)) item.price = Math.max(0, Number(i.price) || 0);
        gaEvent('add_to_cart', { currency: 'EUR', value: Math.round(item.price * q * 100) / 100, items: [item] });
      }
      return ok;
    };
  }
  hook(); if (!hooked) { document.addEventListener('DOMContentLoaded', hook); addEventListener('load', hook); setTimeout(hook, 2500); }

  if (/\/panier\.html?$/.test(location.pathname)) {
    var cartViewSent = false;
    function sendCartView() {
      if (cartViewSent) return;
      var C = window.OnaeCart;
      if (!C || !C.lines) return;
      var items = gaItemsFromLines(C.lines());
      /* Attendre le chargement du catalogue : un événement sans nom ni prix fausserait le rapport. */
      if (!items.length || items.some(function (item) { return !(item.price > 0) || item.item_name === item.item_id; })) return;
      cartViewSent = true;
      gaEvent('view_cart', { currency: 'EUR', value: gaValue(items), items: items });
    }
    sendCartView();
    if (window.OnaeCart && window.OnaeCart.onChange) window.OnaeCart.onChange(sendCartView);
    setTimeout(sendCartView, 1200);
  }

  /* temps réellement passé sur la page (onglet visible) + profondeur de lecture */
  var shown = document.visibilityState === 'visible' ? Date.now() : 0, active = 0, depth = 0, sent = false;
  addEventListener('scroll', function () {
    var el = document.scrollingElement || document.documentElement, b = document.body;
    var top = Math.max(el.scrollTop || 0, b ? b.scrollTop : 0), h = Math.max(el.scrollHeight, b ? b.scrollHeight : 0) - innerHeight;
    if (h > 0) depth = Math.max(depth, Math.min(100, Math.round(top / h * 100)));
  }, { passive: true, capture: true });
  function flush() {
    if (shown) { active += Date.now() - shown; shown = 0; }
    if (sent || active < 500) return; sent = true; touch();
    var c = cart(); send({ e: 'end', dur: Math.min(active, 3600e3), sc: depth, cc: c.cc || 0, cv: c.cv || 0, ci: c.ci || '' }, true);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
    else { shown = Date.now(); if (sent) { sent = false; active = 0; } }
  });
  addEventListener('pagehide', flush);
})();

/* Signale aux pages produit et confirmation que les fonctions de suivi sont prêtes. */
try { window.dispatchEvent(new Event('onae:stats-ready')); } catch (_) {}
