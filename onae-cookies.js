/* Onaé — choix de mesure d'audience.
   - Les statistiques internes Onaé restent distinctes et peuvent être refusées.
   - Google Analytics 4, le pixel TikTok et le pixel Meta ne sont chargés qu'après un accord explicite.
     (10/12/2026 : pixels publicitaires ajoutés ; identifiants dans window.ONAE_PX, injecté par seo.js
     depuis les variables TIKTOK_PIXEL_ID / META_PIXEL_ID. Consentement versionné : v2.)
   - Le choix est mémorisé 180 jours et peut être modifié depuis la politique cookies.
*/
(function () {
  if (window.top !== window.self) return;

  var GA_KEY = 'onae_ga4_consent';
  var GA_ID = 'G-48VWE09DFC';
  var gaLoaded = false;
  var CONSENT_V = 2;   /* un accord donné avant l'ajout des pixels publicitaires ne vaut pas pour eux : on redemande */
  var PX = window.ONAE_PX || {};
  var HAS_ADS = !!(PX.tt || PX.fb);
  var adsLoaded = false;
  var banner = null;
  var style = null;
  var interval = null;

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }
  function storageRemove(key) {
    try { localStorage.removeItem(key); } catch (_) {}
  }
  function getChoice() {
    try {
      var choice = JSON.parse(storageGet(GA_KEY) || 'null');
      if (!choice || (choice.state !== 'granted' && choice.state !== 'denied')) return null;
      if (HAS_ADS && choice.v !== CONSENT_V) return null;
      if (!choice.at || Date.now() - Number(choice.at) >= 180 * 864e5) return null;
      return choice;
    } catch (_) { return null; }
  }
  function hasConsent() {
    var choice = getChoice();
    return !!choice && choice.state === 'granted';
  }
  function hasRecentChoice() {
    return !!getChoice();
  }

  function loadGoogleAnalytics() {
    if (gaLoaded || !hasConsent() || navigator.webdriver) return;
    gaLoaded = true;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    var gaConfig = {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 34128000,
      cookie_update: false
    };
    /* Un retour depuis Stripe ne doit pas devenir une nouvelle source d'acquisition.
       L'ignorer uniquement sur cette page conserve la source initiale de la session. */
    try {
      var referrerHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
      if (/(^|\\.)stripe\\.com$/.test(referrerHost)) gaConfig.ignore_referrer = true;
    } catch (_) {}
    window.gtag('config', GA_ID, gaConfig);

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    script.onerror = function () { gaLoaded = false; };
    document.head.appendChild(script);
  }

  /* Pixels publicitaires TikTok et Meta : chargés uniquement après « Accepter ». */
  function loadAdPixels() {
    if (adsLoaded || !hasConsent() || navigator.webdriver || !HAS_ADS) return;
    adsLoaded = true;
    if (PX.tt) {
      !function (w, d, t) {
        w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
        ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
        ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
        for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
        ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
        ttq.load = function (e, n) {
          var r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
          ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {};
          var s = d.createElement('script'); s.type = 'text/javascript'; s.async = !0; s.src = r + '?sdkid=' + e + '&lib=' + t;
          var f = d.getElementsByTagName('script')[0]; f.parentNode.insertBefore(s, f);
        };
        ttq.load(PX.tt); ttq.page();
      }(window, document, 'ttq');
    }
    if (PX.fb) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', PX.fb);
      window.fbq('track', 'PageView');
    }
  }
  function clearAdCookies() {
    try {
      document.cookie.split(';').forEach(function (part) {
        var name = part.split('=')[0].trim();
        if (/^_fb[pc]$/.test(name) || /^_tt(p|_)/.test(name) || name === 'ttcsid' || /^ttcsid_/.test(name)) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=.onaeparis.fr; SameSite=Lax';
        }
      });
    } catch (_) {}
  }

  function clearGoogleAnalyticsCookies() {
    try {
      document.cookie.split(';').forEach(function (part) {
        var name = part.split('=')[0].trim();
        if (/^_ga($|_)/.test(name) || name === '_gid' || name === '_gat') {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=.onaeparis.fr; SameSite=Lax';
        }
      });
    } catch (_) {}
  }

  function saveConsent(accepted) {
    storageSet(GA_KEY, JSON.stringify({ state: accepted ? 'granted' : 'denied', at: Date.now(), v: CONSENT_V }));
    if (accepted) {
      /* Le bouton Accepter couvre les deux mesures présentées dans le bandeau. */
      storageRemove('onae_nostat');
      window['ga-disable-' + GA_ID] = false;
      loadGoogleAnalytics();
      loadAdPixels();
    } else {
      storageSet('onae_nostat', '1');
      window['ga-disable-' + GA_ID] = true;
      clearGoogleAnalyticsCookies();
      clearAdCookies();
    }
    try { window.dispatchEvent(new CustomEvent('onae:ga-consent-updated', { detail: { accepted: !!accepted } })); } catch (_) {}
  }

  function ready(fn) {
    if (document.body) fn();
    else document.addEventListener('DOMContentLoaded', fn, { once: true });
  }

  function createBanner() {
    if (banner) return;
    style = document.createElement('style');
    style.id = 'oc-style';
    style.textContent =
      /* 10/12/2026 (Guillaume) : bandeau sur UNE seule ligne, discret, sur ordinateur comme sur téléphone */
      '#oc{position:fixed;left:10px;right:10px;bottom:10px;z-index:9970;display:flex;justify-content:center;pointer-events:none;transform:translateY(160%);transition:transform .5s cubic-bezier(.16,1,.3,1)}' +
      '#oc.on{pointer-events:auto;transform:none}#oc.on.held{transform:translateY(160%)}' +
      '#oc .oc-in{max-width:640px;width:100%;background:linear-gradient(135deg,#2a0f18,#1b0b10);color:#f3e9e4;border:1px solid rgba(243,195,207,.28);box-shadow:0 14px 34px -14px rgba(0,0,0,.55);border-radius:12px;padding:7px 7px 7px 14px;display:flex;flex-wrap:nowrap;align-items:center;gap:10px;font-family:inherit}' +
      '#oc p{margin:0;flex:1;min-width:0;font-size:12.5px;line-height:1.3;color:#f3e9e4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#oc a{color:#e9b7c6;text-decoration:underline}' +
      '#oc .oc-s{display:none}' +
      '#oc .oc-b{display:flex;gap:6px;flex-shrink:0}' +
      '#oc button{border:0;cursor:pointer;font:600 12px/1 system-ui,sans-serif;letter-spacing:.01em;padding:9px 13px;white-space:nowrap;border-radius:8px}' +
      '#oc [data-oc="accept"]{background:#f3e9e4;color:#2a0f18}#oc [data-oc="accept"]:hover{background:#fff}' +
      '#oc [data-oc="refuse"]{background:transparent;color:#f3e9e4;border:1px solid rgba(243,195,207,.4)}#oc [data-oc="refuse"]:hover{border-color:rgba(243,195,207,.75)}' +
      '@media(max-width:620px){#oc{left:6px;right:6px;bottom:6px}#oc .oc-in{padding:5px 5px 5px 11px;gap:8px}#oc .oc-l{display:none}#oc .oc-s{display:inline}#oc p{font-size:12px}#oc button{padding:8px 10px;font-size:11.5px}}' +
      '@media(max-width:340px){#oc button{padding:8px 8px}}' +
      '@media(max-width:760px){html:has(.sticky-cta.visible) #oc,html.pay-dock-on #oc{bottom:80px}}' +
      '@media(prefers-reduced-motion:reduce){#oc{transition:none}}';

    banner = document.createElement('div');
    banner.id = 'oc';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Choix de mesure d’audience');
    banner.innerHTML =
      '<div class="oc-in">' +
        (HAS_ADS
          ? '<p><span class="oc-l">Mesure d’audience et publicité (Google, TikTok, Meta) uniquement avec votre accord. </span><span class="oc-s">Cookies audience et pub ? </span>'
          : '<p><span class="oc-l">Mesure d’audience (Google Analytics) uniquement avec votre accord. </span><span class="oc-s">Cookies d’audience ? </span>') +
        '<a href="/mentions-legales.html#cookies"><span class="oc-l">En savoir plus</span><span class="oc-s">Infos</span></a></p>' +
        '<div class="oc-b">' +
          '<button type="button" data-oc="refuse">Refuser</button>' +
          '<button type="button" data-oc="accept">Accepter</button>' +
        '</div>' +
      '</div>';

    banner.addEventListener('click', function (event) {
      var button = event.target.closest('[data-oc]');
      if (!button) return;
      saveConsent(button.dataset.oc === 'accept');
      closeBanner();
    });
  }

  function closeBanner() {
    if (!banner) return;
    banner.classList.remove('on');
    if (interval) { clearInterval(interval); interval = null; }
    setTimeout(function () {
      if (banner && banner.parentNode) banner.remove();
      if (style && style.parentNode) style.remove();
    }, 550);
  }

  function openBanner() {
    ready(function () {
      createBanner();
      if (!style.parentNode) document.head.appendChild(style);
      if (!banner.parentNode) document.body.appendChild(banner);

      function blocked() {
        if (document.querySelector('.ox.on')) return true;
        if (document.querySelector('.oe-cc.on, .rvm.on')) return true;
        if (innerWidth > 760) return false;
        return !!document.querySelector('.bar-mob.on');
      }
      function place() { banner.classList.toggle('held', blocked()); }
      if (interval) clearInterval(interval);
      interval = setInterval(place, 500);
      place();
      requestAnimationFrame(function () { banner.classList.add('on'); });
    });
  }

  window.OnaeCookies = {
    open: function () { openBanner(); }
  };
  document.addEventListener('click', function (event) {
    var opener = event.target.closest('[data-open-cookie-settings]');
    if (!opener) return;
    event.preventDefault();
    openBanner();
  });

  if (hasConsent()) { loadGoogleAnalytics(); loadAdPixels(); }
  else {
    window['ga-disable-' + GA_ID] = true;
    clearGoogleAnalyticsCookies();
    clearAdCookies();
  }

  if (!hasRecentChoice()) setTimeout(openBanner, 900);
})();