/* Onaé — prix en dollars (23/12/2026, décision de Guillaume).
   Version anglaise (/en/) + livraison aux États-Unis ou à Hong Kong = prix affichés ET encaissés en dollars.
   Partout ailleurs (Europe, Royaume-Uni, Norvège, version française) = euros.
   Une seule règle, partagée par le serveur (stripe.js, paypal, en.js) et le navigateur (cart.js, onae-en.js) :
   chaque prix en euros est converti au taux RATE puis arrondi au ,99 supérieur (34,99 € → $41.99).
   Le taux inclut une petite marge pour les frais de change Stripe/PayPal. À ajuster ici seulement. */
(function (root) {
  'use strict';
  var RATE = 1.18;                       // 1 € = 1,18 $ (marché ≈ 1,15-1,16 en décembre 2026 + frais de change)
  var USD_COUNTRIES = ['US', 'HK'];
  /* prix de vente : arrondi au ,99 supérieur */
  function usd(eur) {
    eur = Number(eur) || 0;
    if (eur <= 0) return 0;
    var v = eur * RATE;
    return Math.max(0.99, Math.ceil(v - 1e-9) - 0.01);
  }
  function usdCents(eurCents) { return Math.round(usd((Number(eurCents) || 0) / 100) * 100); }
  /* montants fixes (récompenses, bons, seuils) : dollars entiers, arrondis à l'inférieur pour une remise */
  function usdWhole(eur) { return Math.floor((Number(eur) || 0) * RATE + 1e-9); }
  /* seuil de livraison offerte : dollars ronds (multiple de 5) */
  function usdThreshold(eur) { return Math.round((Number(eur) || 0) * RATE / 5) * 5; }
  /* équivalent en euros d'un montant payé en dollars (statistiques, éclats, admin) */
  function toEur(usdAmount) { return Math.round((Number(usdAmount) || 0) / RATE * 100) / 100; }
  function isUsdCountry(c) { return USD_COUNTRIES.indexOf(String(c || '').toUpperCase()) >= 0; }
  /* Convertit tous les prix d'un catalogue (products.json) ; les champs texte suivent le format français
     « 41,99 € » car les pages les traitent comme des euros, la version anglaise remplace ensuite le symbole. */
  var frStr = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  function convertProduct(p) {
    var q = Object.assign({}, p);
    if (q.price_before) q.price_before = usd(q.price_before);
    if (q.price_raw) q.price_raw = usd(q.price_raw);
    if (Array.isArray(q.bundles)) q.bundles = q.bundles.map(function (b) {
      var c = Object.assign({}, b);
      if (c.price_raw) { c.price_raw = usd(c.price_raw); c.price = frStr(c.price_raw); }
      if (c.original_price_raw) {
        c.original_price_raw = usd(c.original_price_raw); c.original_price = frStr(c.original_price_raw);
        if (c.price_raw && c.original_price_raw > c.price_raw) c.savings = '-' + Math.floor((1 - c.price_raw / c.original_price_raw) * 100 + 1e-9) + '%';
      }
      return c;
    });
    return q;
  }
  function convertCatalog(cat) { return Object.assign({}, cat, { currency: 'usd', products: (cat.products || []).map(convertProduct) }); }
  var api = { RATE: RATE, USD_COUNTRIES: USD_COUNTRIES, usd: usd, usdCents: usdCents, usdWhole: usdWhole, usdThreshold: usdThreshold, toEur: toEur, isUsdCountry: isUsdCountry, convertCatalog: convertCatalog };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OnaeFx = api;
})(typeof window !== 'undefined' ? window : this);
