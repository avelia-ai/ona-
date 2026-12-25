/* Paiement en 4X PayPal (25/12/2026), commun aux fiches et au panier.
   L'écrin s'ouvre quand PayPal confirme que le paiement en plusieurs fois est proposé (FUNDING.PAYLATER).
   Avant, il attendait le petit message texte de PayPal (Messages), qui peut revenir vide.
   Si ce message arrive quand même, il remplace la ligne « Proposé par PayPal ». Aucun montant écrit par nous. */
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
      function message(v){
        if (!o.P.Messages) return; var me = ++turn, n = 0;
        try {
          o.P.Messages({ amount: v, placement: o.placement || 'product', currency: usd() ? 'USD' : 'EUR',
            style: { layout: 'text', logo: { type: 'primary', position: 'left' }, text: { color: o.color || 'white', size: 12 } }
          }).render(el).catch(function(){});
        } catch(_) { return; }
        var t = setInterval(function(){ if (me !== turn) return clearInterval(t);
          var f = el.querySelector('iframe'), h = !!(f && f.offsetHeight > 10); W.classList.toggle('has-msg', h);
          if (h || ++n > 40) clearInterval(t); }, 250);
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
          var T = window.ONAE_4X_TEST, s = document.createElement('script');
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
