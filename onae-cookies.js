/* Onaé — choix de mesure d'audience.
   - Les statistiques internes Onaé restent distinctes et peuvent être refusées.
   - Google Analytics 4 n'est chargé qu'après un accord explicite.
   - Le choix est mémorisé 180 jours et peut être modifié depuis la politique cookies.
*/
(function () {
  if (window.top !== window.self) return;

  var GA_KEY = 'onae_ga4_consent';
  var GA_ID = 'G-48VWE09DFC';
  var gaLoaded = false;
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
    window.gtag('config', GA_ID, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 34128000,
      cookie_update: false
    });

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    script.onerror = function () { gaLoaded = false; };
    document.head.appendChild(script);
  }

  function clearGoogleAnalyticsCookies() {
    try {
      document.cookie.split(';').forEach(function (part) {
        var name = part.split('=')[0].trim();
        if (/^_ga($|_)/.test(name) || name === '_gid' || name === '_gat') {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=.onaecosmetics.fr; SameSite=Lax';
        }
      });
    } catch (_) {}
  }

  function saveConsent(accepted) {
    storageSet(GA_KEY, JSON.stringify({ state: accepted ? 'granted' : 'denied', at: Date.now() }));
    if (accepted) {
      /* Le bouton Accepter couvre les deux mesures présentées dans le bandeau. */
      storageRemove('onae_nostat');
      window['ga-disable-' + GA_ID] = false;
      loadGoogleAnalytics();
    } else {
      storageSet('onae_nostat', '1');
      window['ga-disable-' + GA_ID] = true;
      clearGoogleAnalyticsCookies();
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
      '#oc{position:fixed;left:14px;right:14px;bottom:14px;z-index:9970;display:flex;justify-content:center;pointer-events:none;transform:translateY(140%);transition:transform .5s cubic-bezier(.16,1,.3,1)}' +
      '#oc.on{pointer-events:auto;transform:none}#oc.on.held{transform:translateY(140%)}' +
      '#oc .oc-in{max-width:680px;width:100%;background:linear-gradient(135deg,#2a0f18,#1b0b10);color:#f3e9e4;border:1px solid rgba(243,195,207,.28);box-shadow:0 20px 50px -14px rgba(0,0,0,.55);border-radius:3px;padding:16px 18px;display:flex;align-items:center;gap:16px;font-family:inherit}' +
      '#oc p{margin:0;flex:1;font-size:13px;line-height:1.5;color:#f3e9e4}#oc a{color:#e9b7c6;text-decoration:underline}' +
      '#oc .oc-b{display:flex;gap:8px;flex-shrink:0}' +
      '#oc button{border:0;cursor:pointer;font:600 12px/1.2 system-ui,sans-serif;letter-spacing:.01em;padding:11px 15px;white-space:nowrap}' +
      '#oc [data-oc="accept"]{background:#f3e9e4;color:#2a0f18}#oc [data-oc="accept"]:hover{background:#fff}' +
      '#oc [data-oc="refuse"]{background:transparent;color:#f3e9e4;border:1px solid rgba(243,195,207,.4)}#oc [data-oc="refuse"]:hover{border-color:rgba(243,195,207,.75)}' +
      '@media(max-width:620px){#oc{left:10px;right:10px;bottom:10px}#oc .oc-in{flex-direction:column;align-items:stretch;gap:12px;padding:15px}#oc .oc-b{flex-direction:column}#oc button{width:100%;padding:12px}}' +
      '@media(prefers-reduced-motion:reduce){#oc{transition:none}}';

    banner = document.createElement('div');
    banner.id = 'oc';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Choix de mesure d’audience');
    banner.innerHTML =
      '<div class="oc-in">' +
        '<p>Onaé utilise une mesure d’audience interne et propose Google Analytics pour mieux comprendre la fréquentation du site. Google Analytics ne sera activé qu’avec votre accord. Vous pouvez modifier votre choix à tout moment. <a href="/mentions-legales.html#cookies">En savoir plus</a></p>' +
        '<div class="oc-b">' +
          '<button type="button" data-oc="refuse">Refuser</button>' +
          '<button type="button" data-oc="accept">Accepter la mesure d’audience</button>' +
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
        return !!(document.querySelector('.sticky-cta.visible') || document.querySelector('.bar-mob.on'));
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

  if (hasConsent()) loadGoogleAnalytics();
  else {
    window['ga-disable-' + GA_ID] = true;
    clearGoogleAnalyticsCookies();
  }

  if (!hasRecentChoice()) setTimeout(openBanner, 900);
})();