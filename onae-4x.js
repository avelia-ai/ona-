/* Paiement en 4X PayPal (25/12/2026, v2 du 26/12), commun aux fiches et au panier.
   L'écrin s'ouvre quand PayPal confirme que le paiement en plusieurs fois est proposé (FUNDING.PAYLATER).
   Notre ligne « Proposé par PayPal, sous réserve d'acceptation. » est toujours affichée : elle ne dépend plus de PayPal.
   Le message officiel de PayPal (Messages) s'ajoute au-dessus quand il existe vraiment. PayPal le rend transparent
   (opacity:0) s'il est en partie coupé au moment où il arrive : on le prépare donc hors cadre, puis on le montre.
   Aucun montant écrit par nous. Contrôle en ligne : ?pp4x=test (compte de test public PayPal, réglé sur la France). */
(function(){
  var MIN = 20, MAX = 3000;
  function usd(){ return window.ONAE_CUR === 'usd'; }
  function eligible(P){
    try { if (P.isFundingEligible && P.isFundingEligible(P.FUNDING.PAYLATER)) return true; } catch(_) {}
    try { if (P.Buttons && P.Buttons({ fundingSource: P.FUNDING.PAYLATER }).isEligible()) return true; } catch(_) {}
    return false;
  }
  window.Onae4X = {
    params: '&components=messages,buttons,funding-eligibility&enable-funding=paylater',
    eligible: eligible,
    /* o = { P, wrap, box, amount(), color, placement } ; renvoie draw(), à rappeler quand le montant change */
    mount: function(o){
      var ok = eligible(o.P), last = 0, turn = 0, W = o.wrap, el = o.box;
      function open(){
        if (!W.hasAttribute('data-wait')) return;
        W.removeAttribute('data-wait');
        /* Pay in 4 américain : échéances non mensuelles */
        if (usd()) { var L = ['Today', '2nd payment', '3rd payment', '4th payment'];
          W.querySelectorAll('.x4-s span').forEach(function(s, i){ if (L[i]) s.textContent = L[i]; }); }
        if (!window.IntersectionObserver) { W.classList.add('in'); return; }
        new IntersectionObserver(function(es, ob){ es.forEach(function(e){ if (e.isIntersecting) { W.classList.add('in'); ob.disconnect(); } }); }, { threshold: .3 }).observe(W);
      }
      var cur = null;
      function seen(f){ return !!f && f.offsetHeight > 10 && getComputedStyle(f).opacity !== '0'; }
      function message(v){
        if (!o.P.Messages) return; var me = ++turn, n = 0, old = cur, s = document.createElement('div');
        s.className = 'x4-m'; el.appendChild(s); cur = s;
        if (old) { old.remove(); W.classList.remove('has-msg'); }
        try {
          var r = o.P.Messages({ amount: v, placement: o.placement || 'product', currency: usd() ? 'USD' : 'EUR',
            style: { layout: 'text', logo: { type: 'primary', position: 'left' }, text: { color: o.color || 'white', size: 12 } }
          }).render(s); if (r && r.catch) r.catch(function(){});
        } catch(_) { return; }
        var ok2 = 0, t = setInterval(function(){ if (me !== turn) return clearInterval(t);
          /* présent, visible et stable deux fois de suite : on le montre ; il peut encore être retiré s'il s'efface */
          ok2 = seen(s.querySelector('iframe')) ? ok2 + 1 : 0;
          var h = ok2 > 1; s.classList.toggle('on', h); W.classList.toggle('has-msg', h);
          if (++n > 60) clearInterval(t); }, 250);
      }
      return function(){
        var v = Number(o.amount()) || 0;
        if (!ok || v < MIN || v > MAX) { W.setAttribute('data-wait', '1'); last = 0; return; }
        open(); if (Math.abs(v - last) < 0.005) return; last = v; message(v);
      };
    },
    /* Fiches : charge le SDK après la page puis monte l'écrin */
    product: function(o){
      var tries = 0;
      function go(){
        var W = document.getElementById('pd4xW'), el = document.getElementById('pd4x');
        if (!W || !el) { if (++tries < 40) setTimeout(go, 250); return; }
        fetch('/api/paypal/config', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(c){
          if (!c || !c.enabled || !c.clientId) return;
          var T = window.ONAE_4X_TEST || /[?&]pp4x=test\b/.test(location.search), s = document.createElement('script');
          s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(T ? 'sb' : c.clientId) + '&currency=' + (usd() ? 'USD' : 'EUR') +
            '&locale=' + (document.documentElement.lang === 'en' ? 'en_US' : 'fr_FR') + Onae4X.params + (T ? '&buyer-country=FR' : '');
          s.setAttribute('data-namespace', 'paypalMsg');
          s.onload = function(){ if (!window.paypalMsg) return;
            window.__pp4x = Onae4X.mount({ P: window.paypalMsg, wrap: W, box: el, amount: o.amount, color: o.color }); window.__pp4x(); };
          document.head.appendChild(s);
        }).catch(function(){});
      }
      function later(){ setTimeout(function(){ if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else go(); }, 600); }
      if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
    }
  };
})();
