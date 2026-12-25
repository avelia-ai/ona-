/* Onaé — version anglaise (/en/). Cœur de traduction partagé serveur + navigateur.
   Principe : un texte est traduit EN ENTIER par correspondance exacte (jamais de remplacement de mots),
   les nombres sont remplacés par {n} dans la clé puis réinjectés au format américain (34,99 € → €34.99).
   Dictionnaire : i18n/en.json (servi au navigateur par /en/dict.js). */
(function (root) {
  'use strict';
  var NUM = /\d+(?:[ \u00a0\u202f\u2009]\d{3})*(?:,\d+)?/g;
  function norm(s) {
    return String(s).replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function fmtNum(n, raw) {
    if (raw) return n.replace(/,(\d{1,2})$/, '.$1');   // identifiants (SIRET…) : groupes d'espaces conservés
    var s = n.replace(/[ \u00a0\u202f\u2009]/g, ',');
    return s.replace(/,(\d{1,2})$/, '.$1').replace(/,(\d)(?!\d)/, '.$1');
  }
  function keyOf(s) {
    var nums = [];
    var k = norm(s).replace(NUM, function (m) { nums.push(m); return '{n}'; });
    return { key: k, nums: nums };
  }
  function fill(tpl, nums, raw) {
    var i = 0;
    return tpl.replace(/\{(n|#?\d)\}/g, function (m, g) {
      var v = g === 'n' ? nums[i++] : nums[Number(g.replace('#', '')) - 1];
      return v == null ? '' : fmtNum(v, raw);
    });
  }
  // texte sans lettres (prix, pourcentages, notes) : format américain
  function numeric(key, nums) {
    var bare = key.replace(/€|%|\{n\}/g, '');
    if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(bare)) return null;
    var out = key;
    out = out.replace(/\{n\} ?€/g, '€{n}');
    out = out.replace(/\{n\} %/g, '{n}%');
    return fill(out, nums, !/[€%]/.test(key));
  }
  var NUMSRC = '\\d+(?:[ \\u00a0\\u202f\\u2009]\\d{3})*(?:,\\d+)?';
  function make(dict) {
    var D = dict || {}, PAT = [];
    // modèles avec trous : {*} = texte quelconque (traduit à son tour), {n} = nombre
    Object.keys(D).forEach(function (k) {
      if (k.indexOf('{*}') < 0) return;
      var types = [], src = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(n|\\\*|\*)\\?\}|\{(n|\*)\}/g, function (m) { var t = /n/.test(m) ? 'n' : '*'; types.push(t); return t === 'n' ? '(' + NUMSRC + ')' : '(.+?)'; });
      try { PAT.push({ re: new RegExp('^' + src + '$'), types: types, val: D[k] }); } catch (_) {}
    });
    PAT.sort(function (a, b) { return b.re.source.length - a.re.source.length; });
    function pattern(text, depth) {
      if (!PAT.length || depth > 2) return null;
      for (var i = 0; i < PAT.length; i++) {
        var m = PAT[i].re.exec(text);
        if (!m) continue;
        var nums = [], txt = [];
        for (var g = 1; g < m.length; g++) (PAT[i].types[g - 1] === 'n' ? nums : txt).push(m[g]);
        // un trou texte qui ne se traduit pas : ce modèle ne convient pas (évite « After un peeling »)
        if (txt.some(function (t) { return /[àâçéèêëîïôûùüÿœ]|\b(le|la|les|un|une|des|du|de|et|avec|pour)\b/i.test(t) && tr(t, depth + 1) === t; })) continue;
        var ni = 0, ti = 0;
        return PAT[i].val.replace(/\{(n|\*|#\d|\*\d)\}/g, function (all, t) {
          if (t === 'n') return nums[ni] == null ? '' : fmtNum(nums[ni++]);
          if (t === '*') { var v = txt[ti++]; return v == null ? '' : tr(v, depth + 1); }
          if (t[0] === '#') { var nv = nums[Number(t[1]) - 1]; return nv == null ? '' : fmtNum(nv); }
          var tv = txt[Number(t[1]) - 1]; return tv == null ? '' : tr(tv, depth + 1);
        });
      }
      return null;
    }
    function tr(text, depth) {
      if (text == null) return text;
      var raw = String(text);
      if (!/[A-Za-zÀ-ÖØ-öø-ÿ0-9€]/.test(raw)) return raw;
      var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      var r = keyOf(raw), hit = Object.prototype.hasOwnProperty.call(D, r.key) ? D[r.key] : null;
      if (hit != null) hit = fill(hit, r.nums);
      else hit = numeric(r.key, r.nums);
      if (hit == null) hit = pattern(norm(raw), depth || 0);
      if (hit == null) return raw;
      hit = String(hit).replace(/(^|[^\d.,])1 (month|week|day|pair|product|point|hour|review)s\b/g, '$11 $2');
      return lead + hit + trail;
    }
    function translate(text) { return tr(text, 0); }
    function has(text) { return Object.prototype.hasOwnProperty.call(D, keyOf(text).key); }
    return { translate: translate, has: has, key: function (s) { return keyOf(s).key; } };
  }
  var api = { make: make, norm: norm, keyOf: keyOf };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- Navigateur ---------- */
  var w = root, doc = w.document;
  if (!/^\/en(\/|$)/.test(w.location.pathname)) return;
  var cfg = w.ONAE_EN || { d: {}, pages: [] };
  var T0 = make(cfg.d), PAGES = {};
  (cfg.pages || []).forEach(function (p) { PAGES[p] = 1; });

  /* Devise (23/12/2026) : dollars si le pays de livraison est les États-Unis ou Hong Kong (onae-fx.js).
     Sans pays choisi, on le déduit du fuseau horaire : hors Europe = États-Unis (Hong Kong pour Asia/Hong_Kong).
     Le cookie onae_cur dit au serveur quelle devise afficher ; s'il a rendu la page dans l'autre devise, on recharge une fois. */
  var FX = w.OnaeFx, CUR = 'eur';
  (function () {
    var c = null, tz = '';
    try { c = w.localStorage.getItem('onae_country'); } catch (_) {}
    if (!c) {
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
      if (tz && !/^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(tz)) {
        c = tz === 'Asia/Hong_Kong' ? 'HK' : 'US';
        try { w.localStorage.setItem('onae_country', c); } catch (_) {}
      }
    }
    CUR = FX && FX.isUsdCountry(c) ? 'usd' : 'eur';
    try { doc.cookie = 'onae_cur=' + CUR + '; Path=/; Max-Age=31536000; SameSite=Lax' + (w.location.protocol === 'https:' ? '; Secure' : ''); } catch (_) {}
    var srv = w.ONAE_CUR_SRV || 'eur';
    try {
      if (srv !== CUR && /onae_cur=/.test(doc.cookie) && !w.sessionStorage.getItem('onae_cur_rl')) { w.sessionStorage.setItem('onae_cur_rl', '1'); w.location.reload(); }
      else if (srv === CUR) w.sessionStorage.removeItem('onae_cur_rl');
    } catch (_) {}
  })();
  w.ONAE_CUR = CUR;
  /* en dollars, les montants calculés par les pages viennent déjà du catalogue converti : seul le symbole change */
  /* prix restés au format français dans une phrase non traduite (« · 68,99 € ») : remis à l'anglaise */
  function money(t) {
    if (typeof t !== 'string' || t.indexOf('€') < 0) return t;
    t = t.replace(/(\d{1,3}(?:[ \u00a0\u202f]\d{3})*)(?:,(\d{1,2}))?[ \u00a0\u202f]?€/g, function (m, a, d) { return '€' + a.replace(/[ \u00a0\u202f]/g, ',') + (d ? '.' + (d.length === 1 ? d + '0' : d) : ''); });
    return CUR === 'usd' ? t.replace(/€(?=\s?\d)/g, '$') : t;
  }
  var T = { translate: function (v) { return money(T0.translate(v)); }, has: T0.has, key: T0.key };
  w.OnaeEN = { t: T.translate, lang: 'en', currency: CUR };

  // catalogue : la version anglaise remplace products.json pour tous les scripts
  var _fetch = w.fetch;
  if (_fetch) w.fetch = function (input, init) {
    try {
      var u = typeof input === 'string' ? input : (input && input.url) || '';
      var url = new URL(u, w.location.href);
      if (url.origin === w.location.origin && url.pathname === '/products.json') { url.pathname = '/en/products.json'; input = url.toString(); }
    } catch (_) {}
    return _fetch.call(this, input, init);
  };

  function enHref(h) {
    if (!h || /^(#|mailto:|tel:|javascript:|data:|https?:\/\/(?!(www\.)?onaeparis\.fr))/i.test(h)) return null;
    var url;
    try { url = new URL(h, w.location.origin + '/'); } catch (_) { return null; }
    if (url.origin !== w.location.origin) return null;
    if (url.searchParams.get('lang') === 'fr') return null;
    var p = url.pathname;
    if (/^\/en(\/|$)/.test(p)) return null;
    var page = p === '/' ? '/' : p.replace(/\/$/, '');
    if (!PAGES[page] && !/^\/produits\/[a-z0-9-]+$/.test(page)) return null;
    return '/en' + (page === '/' ? '/' : page) + url.search + url.hash;
  }
  var ATTRS = ['alt', 'title', 'placeholder', 'aria-label'];
  function trEl(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute && el.getAttribute(a);
      if (v) { var t = T.translate(v); if (t !== v) el.setAttribute(a, t); }
    }
    if (el.tagName === 'INPUT' && /^(submit|button)$/i.test(el.type) && el.value) { var tv = T.translate(el.value); if (tv !== el.value) el.value = tv; }
    if (el.tagName === 'A' && !el.hasAttribute('hreflang') && !el.hasAttribute('data-nolang')) { var h = el.getAttribute('href'), n = enHref(h); if (n) el.setAttribute('href', n); }
    if (el.tagName === 'IFRAME') { var s = el.getAttribute('src'), ns = enHref(s); if (ns) el.setAttribute('src', ns); }
  }
  function trText(n) {
    var p = n.parentNode;
    if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return;
    var v = n.nodeValue, t = T.translate(v);
    if (t !== v) n.nodeValue = t;
  }
  function walk(node) {
    if (node.nodeType === 3) { trText(node); return; }
    if (node.nodeType !== 1 || node.nodeName === 'SCRIPT' || node.nodeName === 'STYLE') return;
    trEl(node);
    var all = node.querySelectorAll ? node.querySelectorAll('[alt],[title],[placeholder],[aria-label],a[href],iframe[src],input[type=submit],input[type=button]') : [];
    for (var i = 0; i < all.length; i++) trEl(all[i]);
    var tw = doc.createTreeWalker(node, 4, null), t;
    while ((t = tw.nextNode())) trText(t);
  }
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'characterData') trText(m.target);
      else if (m.type === 'attributes') trEl(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(doc.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['alt', 'title', 'placeholder', 'aria-label', 'href', 'src', 'value'] });
  doc.addEventListener('DOMContentLoaded', function () { walk(doc.documentElement); });
  // boîtes de dialogue écrites par les scripts
  ['alert', 'confirm'].forEach(function (f) { var o = w[f]; if (o) w[f] = function (m) { return o.call(w, T.translate(m)); }; });
})(typeof window !== 'undefined' ? window : this);
