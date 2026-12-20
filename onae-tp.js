/* Onaé — Trustpilot (20/12/2026)
   Remplit chaque élément [data-tp] avec un TrustBox officiel si l'identifiant du profil est configuré
   (variable Railway TRUSTPILOT_BU, injectée par seo.js dans window.ONAE_TP). Sans identifiant,
   le bloc garde ses liens « Lire les avis » / « Donner mon avis », qui marchent toujours.
   data-tp="mini" (note TrustScore, offre gratuite) ou "collector" (bouton de dépôt d'avis) ;
   data-tp-theme="light" | "dark". */
(function () {
  var cfg = window.ONAE_TP || {};
  var dom = cfg.domain || 'onaeparis.fr';
  var T = { mini: { id: cfg.mini || '53aa8807dec7e10d38f59f32', h: '150px' }, collector: { id: '56278e9abfbbba0bdcd568bc', h: '52px' } };
  function links() {
    document.querySelectorAll('a[data-tp-link]').forEach(function (a) {
      a.href = a.getAttribute('data-tp-link') === 'write' ? 'https://fr.trustpilot.com/evaluate/' + dom : 'https://fr.trustpilot.com/review/' + dom;
    });
  }
  function boxes() {
    var els = document.querySelectorAll('[data-tp]:not([data-tp-done])');
    if (!cfg.bu || !els.length) return;
    els.forEach(function (el) {
      el.setAttribute('data-tp-done', '1');
      var t = T[el.getAttribute('data-tp')] || T.mini;
      var w = document.createElement('div');
      w.className = 'trustpilot-widget';
      w.setAttribute('data-locale', 'fr-FR');
      w.setAttribute('data-template-id', t.id);
      w.setAttribute('data-businessunit-id', cfg.bu);
      w.setAttribute('data-style-height', t.h);
      w.setAttribute('data-style-width', '100%');
      w.setAttribute('data-theme', el.getAttribute('data-tp-theme') || 'light');
      w.innerHTML = '<a href="https://fr.trustpilot.com/review/' + dom + '" target="_blank" rel="noopener">Trustpilot</a>';
      el.appendChild(w);
      el.classList.add('tp-on');
    });
    /* le script Trustpilot initialise seul les widgets présents à son chargement ; ensuite, loadFromElement */
    if (window.Trustpilot) { document.querySelectorAll('.trustpilot-widget:not([data-tp-l])').forEach(function (w) { w.setAttribute('data-tp-l', '1'); window.Trustpilot.loadFromElement(w); }); return; }
    document.querySelectorAll('.trustpilot-widget').forEach(function (w) { w.setAttribute('data-tp-l', '1'); });
    if (!document.getElementById('tp-boot')) {
      var s = document.createElement('script'); s.id = 'tp-boot'; s.async = true;
      s.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
      document.head.appendChild(s);
    }
  }
  function run() { links(); boxes(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  /* la fiche produit est construite en JavaScript : on surveille l'arrivée du bloc */
  var n = 0, t = setInterval(function () { run(); if (++n > 40) clearInterval(t); }, 500);
})();
