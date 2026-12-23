/* Onaé — panier partagé entre toutes les pages (stocké dans le navigateur). */
(function(){
  /* CATALOG est peuplé dynamiquement depuis products.json.
     Un catalogue statique minimal sert de fallback si le fetch échoue. */
  const CATALOG = {};

  /* Gammes : couleurs de fond pour les icônes panier */
  const GAMME_COLORS = {
    'o·boost':   { color:'#d3e6ff', deep:'#4f86b3' },
    'o·care':    { color:'#ffefff', deep:'#9b6fb5' },
    'o·hydraline': { color:'#f9db86', deep:'#a07d00' },
    'o·répare':  { color:'#f6dbe6', deep:'#c9556e' },
  };
  function gammeColors(g){ return GAMME_COLORS[g] || { color:'#f0ece8', deep:'#9b6fb5' }; }

  /* Bar à routines : routine sur mesure de 3 soins = −20 % (au moins), prix terminé en ,99.
     Ligne de panier « <soin1>--bar-<soin1>.<soin2>.<soin3> » ; même calcul dans stripe.js (barPriceCents). */
  const BAR_OFF = 0.20;
  const PRODS = {};
  function barPriceCents(sumC){ const t = Math.floor(sumC * (1 - BAR_OFF)); return Math.floor((t + 1) / 100) * 100 - 1; }
  function barEntry(id){
    const m = /^([a-z0-9-]+)--bar-([a-z0-9.-]+)$/.exec(id); if(!m) return null;
    const ids = m[2].split('.'); if(ids.length !== 3 || new Set(ids).size !== 3 || ids[0] !== m[1]) return null;
    const ps = ids.map(i => PRODS[i]);
    if(ps.some(p => !p || p.virtual || ['box','cadeau'].includes(p.category) || !(p.bundles && p.bundles[0] && p.bundles[0].price_raw > 0))) return null;
    const sumC = ps.reduce((s,p) => s + Math.round(p.bundles[0].price_raw * 100), 0), gc = gammeColors(ps[0].gamme);
    const refC = ps.reduce((s,p) => s + Math.round((p.bundles[0].original_price_raw || p.bundles[0].price_raw) * 100), 0);
    return { name:'Ma routine sur mesure', sub:'−20\u00a0% · ' + ps.map(p => p.name).join(' + '), gamme:'Bar à routines', color:gc.color, deep:gc.deep,
      price: barPriceCents(sumC) / 100, was: sumC / 100, ref: sumC / 100, vol:'3 soins choisis au Bar à routines', img:'bar-' + ps[0].id + '-v2.jpg', items: ids, virtual:false };
  }

  /* File d'attente : ajouts demandés avant que le catalogue soit prêt */
  let catalogReady = false;
  const pendingAdds = [];

  /* Lien de l'e-mail « Votre rituel vous attend » : ?panier=id*qté|id*qté recharge le panier laissé (prix relus dans le catalogue) */
  function restoreFromUrl(){
    let raw = null; try { raw = new URLSearchParams(location.search).get('panier'); } catch(_) {}
    if (!raw) return;
    const L = read().slice();
    raw.split('|').slice(0, 25).forEach(x => {
      const m = /^([a-z0-9.-]{1,160})\*([1-9])$/.exec(x); if (!m) return;
      const id = m[1], q = Number(m[2]);
      if (!CATALOG[id]) { const e = barEntry(id); if (e) CATALOG[id] = e; }
      if (!CATALOG[id]) return;
      const f = L.find(l => l.id === id); if (f) f.qty = Math.max(f.qty, q); else L.push({ id, qty: q });
    });
    write(L);
    try { const u = new URL(location.href); u.searchParams.delete('panier'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch(_) {}
  }

  /* Charge products.json et peuple CATALOG */
  function loadCatalog(){
    return fetch('/products.json?v=313')
      .then(r => r.json())
      .then(data => {
        (data.products || []).forEach(p => { PRODS[p.id] = p; });
        (data.products || []).forEach(p => {
          const gc = gammeColors(p.gamme);
          CATALOG[p.id] = {
            name:  p.name,
            sub:   p.name_line2 || '',
            gamme: p.gamme_label || p.gamme || '',
            color: gc.color,
            deep:  gc.deep,
            price: (p.bundles && p.bundles[0]) ? p.bundles[0].price_raw : 0,
            ref:   (p.bundles && p.bundles[0] && p.bundles[0].original_price_raw) || 0,
            vol:   p.volume || '',
            img:   'cart-' + p.id + '.jpg',
            virtual: !!p.virtual,
          };
          /* Formules (duo, rituel…) : prix toujours relus dans le catalogue, pour que le panier affiche
             exactement ce que Stripe facturera, même si le prix a changé depuis l'ajout */
          (p.bundles || []).slice(1).forEach(b => {
            if (!(b.price_raw > 0)) return;
            CATALOG[p.id + '--' + b.id] = {
              name: b.name, sub: p.name + ' ' + (p.name_line2 || ''), gamme: p.gamme_label || p.gamme || '',
              color: gc.color, deep: gc.deep, price: b.price_raw, ref: b.original_price_raw || 0, vol: b.description || p.volume || '',
              img: 'cart-' + p.id + '.jpg', virtual: !!p.virtual, routine: (b.product_images || []).length >= 3,
            };
          });
        });
        /* Coffret découverte (22/12/2026) : hors products.json, prix fixe, 1 par commande */
        CATALOG['coffret-decouverte'] = { name: 'Coffret découverte', sub: '4 soins signatures en mini + 2 bons de 10 €', gamme: 'Édition découverte',
          color: '#7a2443', deep: '#4b1328', price: USD() ? window.OnaeFx.usd(19.99) : 19.99, ref: 0, vol: '4 mini formats', img: 'cart-coffret-decouverte.jpg', virtual: false, max: 1 };
        catalogReady = true;
        /* Retire du panier les articles qui n'existent plus (formule supprimée…) : sinon ils seraient affichés mais non facturés */
        read().forEach(l => { const e = barEntry(l.id); if(e) CATALOG[l.id] = e; });
        const cur = read(), kept = cur.filter(l => CATALOG[l.id]);
        if (kept.length !== cur.length) write(kept);
        /* Rejoue les ajouts mis en file d'attente pendant le chargement */
        pendingAdds.splice(0).forEach(({ id, snap }) => Cart.addWithFeedback(id, snap));
        restoreFromUrl();
        /* Notifie les abonnés que le catalogue est prêt */
        listeners.forEach(fn => { try { fn(read()); } catch(_) {} });
        paintBadges();
      })
      .catch(() => {
        catalogReady = true; /* fallback : on laisse passer pour ne pas bloquer */
        pendingAdds.splice(0).forEach(({ id, snap }) => Cart.addWithFeedback(id, snap));
      });
  }
  const FREE_SHIPPING = 0; // livraison offerte sans minimum en France et en Europe (30/11/2026 ; avant : 49)
  /* Pays livrés (mêmes zones que stripe.js, qui fait foi) : UE + Suisse + Monaco = livraison offerte sans minimum (30/11/2026) ;
     Royaume-Uni, États-Unis, Hong Kong, Norvège = 9,90 € / offerte dès 89 € */
  const COUNTRIES = [
    ['FR','France'],['DE','Allemagne'],['AT','Autriche'],['BE','Belgique'],['BG','Bulgarie'],['CY','Chypre'],['HR','Croatie'],['DK','Danemark'],
    ['ES','Espagne'],['EE','Estonie'],['US','États-Unis'],['FI','Finlande'],['GR','Grèce'],['HK','Hong Kong'],['HU','Hongrie'],['IE','Irlande'],['GB','Royaume-Uni'],
    ['IT','Italie'],['LV','Lettonie'],['LT','Lituanie'],['LU','Luxembourg'],['MT','Malte'],['MC','Monaco'],['NO','Norvège'],['NL','Pays-Bas'],
    ['PL','Pologne'],['PT','Portugal'],['CZ','République tchèque'],['RO','Roumanie'],['SK','Slovaquie'],['SI','Slovénie'],
    ['SE','Suède'],['CH','Suisse'],
  ];
  const INTL = ['GB','US','HK','NO'];
  /* dollars (version anglaise + États-Unis / Hong Kong, onae-fx.js) : mêmes conversions que stripe.js */
  function USD(){ return window.ONAE_CUR === 'usd' && !!window.OnaeFx; }
  const zoneOf = c => INTL.includes(c) ? (USD() && window.OnaeFx.isUsdCountry(c) ? { id:'intl', cost: window.OnaeFx.usd(9.90), free: window.OnaeFx.usdWhole(89), days:'7 à 15 jours ouvrés', customs:true, currency:'usd' } : { id:'intl', cost:9.90, free:89, days:'7 à 15 jours ouvrés', customs:true })
    : { id:'eu', cost:4.90, free:FREE_SHIPPING, days: c === 'FR' ? '2 à 3 jours ouvrés' : '5 à 10 jours ouvrés', customs: c === 'CH' };
  const getCountry = () => { try { const c = localStorage.getItem('onae_country'); if (COUNTRIES.some(x => x[0] === c)) return c; } catch(_) {} return 'FR'; };
  const setCountry = c => {
    if (!COUNTRIES.some(x => x[0] === c)) return;
    try { localStorage.setItem('onae_country', c); } catch(_) {}
    /* version anglaise : passer de l'Europe aux États-Unis / Hong Kong (ou l'inverse) change la devise → on recharge la page */
    if (/^\/en(\/|$)/.test(location.pathname) && window.OnaeFx) {
      const cur = window.OnaeFx.isUsdCountry(c) ? 'usd' : 'eur';
      if (cur !== (window.ONAE_CUR || 'eur')) {
        try { document.cookie = 'onae_cur=' + cur + '; Path=/; Max-Age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch(_) {}
        setTimeout(() => location.reload(), 30);
      }
    }
  };
  const KEY = 'onae-cart-v1';
  let mem = null;
  function read(){
    if(mem) return mem;
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); mem = Array.isArray(v) ? v.filter(l => l.id && l.qty > 0) : []; }
    catch(_) { mem = []; }
    return mem;
  }
  function write(lines){
    mem = lines;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch(_) {}
    listeners.forEach(fn => { try { fn(lines); } catch(_) {} });
    paintBadges();
  }
  const listeners = [];
  const fmt = n => n.toFixed(2).replace('.', ',') + ' €';
  const info = id => { if(CATALOG[id]) return CATALOG[id]; const l = read().find(x => x.id === id); return l && l.p ? l.p : null; };
  const Cart = {
    CATALOG, FREE_SHIPPING, COUNTRIES, zoneOf, getCountry, setCountry, fmt, info,
    lines(){ return read().map(l => ({...l})); },
    count(){ return read().reduce((s,l) => s + l.qty, 0); },
    subtotal(){ return read().reduce((s,l) => s + l.qty * (info(l.id) || {price:0}).price, 0); },
    add(id, qty=1, snap){ if(!CATALOG[id] && !(snap && snap.name && snap.price > 0)) return false; const L = read().slice(); const f = L.find(l => l.id === id);
      const mx = (CATALOG[id] && CATALOG[id].max) || 9; if(f) f.qty = Math.min(mx, f.qty + qty); else L.push(CATALOG[id] ? {id, qty:Math.min(mx, qty)} : {id, qty:Math.min(9, qty), p:snap}); write(L); return true; },
    set(id, qty){ let L = read().slice(); const f = L.find(l => l.id === id); if(!f) return;
      if(qty <= 0) L = L.filter(l => l.id !== id); else f.qty = Math.min((CATALOG[id] && CATALOG[id].max) || 9, qty); write(L); },
    remove(id){ write(read().filter(l => l.id !== id)); },
    restore(line, index){ const L = read().filter(l => l.id !== line.id); L.splice(Math.min(index, L.length), 0, line); write(L); },
    onChange(fn){ listeners.push(fn); },
    /* Bar à routines : enregistre la routine (ids dans l'ordre d'application) et renvoie l'id de la ligne, ou null */
    barId(ids){ const id = ids[0] + '--bar-' + ids.join('.'); const e = barEntry(id); if(!e) return null; CATALOG[id] = e; return id; },
    barPrice(sum){ return barPriceCents(Math.round(sum * 100)) / 100; },
    BAR_OFF,
    /* % de remise affiché, toujours arrondi à l'inférieur (jamais supérieur à la vraie remise) */
    pct(ref, price){ return ref > price ? Math.floor((1 - price / ref) * 100 + 1e-9) : 0; },
  };
  window.OnaeCart = Cart;
  // other tabs
  window.addEventListener('storage', e => { if(e.key === KEY){ mem = null; listeners.forEach(fn => fn(read())); paintBadges(); } });

  /* ---------- header badges + links ---------- */
  function paintBadges(bump){
    const n = Cart.count();
    document.querySelectorAll('.cart-n, .cart-badge span').forEach(b => {
      b.textContent = n;
      if(bump){ b.classList.remove('cart-bump'); void b.offsetWidth; b.classList.add('cart-bump'); }
    });
  }
  function wire(){
    document.querySelectorAll('.cart-btn').forEach(a => a.setAttribute('href', 'panier.html'));
    document.querySelectorAll('a[aria-label="Compte"]').forEach(a => a.setAttribute('href', 'mon-compte.html'));
    document.querySelectorAll('.cart-badge').forEach(b => { b.style.cursor = 'pointer'; b.onclick = () => location.href = 'panier.html'; });
    paintBadges();
    const st = document.createElement('style');
    st.textContent = `
      @keyframes cartBump{0%{transform:scale(1)}35%{transform:scale(1.55)}70%{transform:scale(.9)}100%{transform:scale(1)}}
      .cart-bump{animation:cartBump .6s cubic-bezier(.16,1,.3,1)}
      .oc-toast{position:fixed;right:24px;bottom:24px;z-index:9999;display:flex;align-items:center;gap:14px;padding:12px 14px 12px 12px;background:#141414;color:#fff;font-family:'DM Sans',system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.25);transform:translateY(20px);opacity:0;transition:opacity .4s,transform .6s cubic-bezier(.16,1,.3,1);max-width:calc(100vw - 32px)}
      .oc-toast.on{opacity:1;transform:none}
      .oc-toast img{width:48px;height:60px;object-fit:cover;flex-shrink:0}
      .oc-toast small{display:block;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#d4a0ab;margin-bottom:3px}
      .oc-toast b{font-weight:400;font-size:14px}
      .oc-toast a{margin-left:10px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:10px 14px;background:#fff;color:#141414;white-space:nowrap;text-decoration:none}
      @media(max-width:600px){.oc-toast{left:16px;right:16px;bottom:16px}}`;
    document.head.appendChild(st);
  }
  let toastTimer = null;
  function toast(id){
    const p = info(id); if(!p && !Cart.lines().find(l => l.id === id)) return;
    const pf = p || { name: 'Produit', sub: '', img: '' };
    let t = document.querySelector('.oc-toast');
    if(!t){ t = document.createElement('div'); t.className = 'oc-toast'; t.setAttribute('role','status'); document.body.appendChild(t); }
    t.innerHTML = `<img src="${pf.img}" alt=""><div><small>Ajouté au panier</small><b>${pf.name} ${pf.sub}</b></div><a href="panier.html">Voir le panier</a>`;
    requestAnimationFrame(() => t.classList.add('on'));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
  }
  Cart.toast = toast;
  Cart.addWithFeedback = function(id, snap){
    /* Si le catalogue n'est pas encore chargé et qu'on n'a pas de snap valide,
       on met l'ajout en file d'attente au lieu de le perdre silencieusement */
    if(!catalogReady && !CATALOG[id] && !(snap && snap.name && snap.price > 0)){
      pendingAdds.push({ id, snap });
      /* Feedback optimiste : animation du badge + message toast générique */
      paintBadges(true);
      return true;
    }
    if(Cart.add(id, 1, snap)){ paintBadges(true); toast(id); return true; }
    return false;
  };

  /* ---------- "Ajouter au panier" buttons on catalogue pages ---------- */
  const GAMMES = {
    boost:     { gamme:'Boost',     color:'#d3e6ff', deep:'#4f86b3', img:'gamme-boost.jpg' },
    care:      { gamme:'Care',      color:'#ffefff', deep:'#9b6fb5', img:'gamme-care.jpg?v=2' },
    o·hydraline: { gamme:'Hydracare', color:'#f9db86', deep:'#a07d00', img:'gamme-hydraline.jpg' },
    hydracare: { gamme:'Hydracare', color:'#f9db86', deep:'#a07d00', img:'gamme-hydraline.jpg' },
    repare:    { gamme:'Repare',    color:'#ffefff', deep:'#a0659f', img:'gamme-repare.jpg' },
  };
  const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const slug = t => norm(t).replace(/ /g, '-').slice(0, 60);
  const txt = (root, sel) => { const el = root.querySelector(sel); return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const price = t => { const m = (t || '').replace(/\s/g, '').match(/(\d+)[,.](\d{2})/); return m ? parseFloat(m[1] + '.' + m[2]) : 0; };
  // Read the product the visitor actually clicked from its card (name, price, gamme, picture).
  function fromCard(btn){
    const card = btn.closest('.pcard, .cat-card, .feat-card, article, a');
    if(!card) return null;
    const a = btn.closest('a[href*="id="]') || card.querySelector('a[href*="id="]');
    const hrefId = a ? new URL(a.getAttribute('href'), location.href).searchParams.get('id') : null;
    let name = txt(card, '.pname, .cat-name, .feat-name, h3');
    let sub = txt(card, '.psub');
    const pr = price(txt(card, '.pprice, .cat-price, .feat-price'));
    let vol = '';
    const vm = sub.match(/(\d+\s?ml)/i); if(vm){ vol = vm[1]; sub = sub.replace(/·?\s*\d+\s?ml/i, '').replace(/[·\s]+$/, '').trim(); }
    sub = sub.replace(/·?\s*\d+\s*[×x]\s*$/i, '').replace(/[·\s]+$/, '').trim();
    const badge = norm(txt(card, '.pbadge, .cat-gamme, .feat-body .cat-gamme'));
    const gk = Object.keys(GAMMES).find(k => badge.includes(k)) || 'boost';
    // same product as the catalogue entry? (same price and the names overlap)
    if(hrefId && CATALOG[hrefId]){
      const c = CATALOG[hrefId], words = norm(name).split(' ').filter(w => w.length > 3);
      const overlap = words.some(w => norm(c.name + ' ' + c.sub).includes(w));
      if(!pr || (Math.abs(c.price - pr) < .01 && (overlap || !name))) return { id: hrefId };
    }
    if(!name || !pr) return hrefId && CATALOG[hrefId] ? { id: hrefId } : null;
    const img0 = card.querySelector('img');
    const src = img0 ? img0.getAttribute('src') || '' : '';
    const g = GAMMES[gk];
    const snap = { name, sub, gamme:g.gamme, color:g.color, deep:g.deep, price:pr, vol, img: (src && !src.startsWith('data:') && src.length < 300) ? src : g.img };
    return { id: 'p-' + slug(name + ' ' + sub), snap };
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.padd, .cat-add, [data-add-to-cart]');
    if(!btn) return;
    let r = btn.dataset.addToCart ? { id: btn.dataset.addToCart } : fromCard(btn);
    if(!r) return;
    e.preventDefault(); e.stopPropagation();
    if(!Cart.addWithFeedback(r.id, r.snap)) return;
    const old = btn.textContent; btn.textContent = '✓ Ajouté'; setTimeout(() => btn.textContent = old, 1600);
  }, true);

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  /* Charge le catalogue dès que possible */
  loadCatalog();
  /* Expose une promesse pour que product.html puisse attendre le catalogue */
  Cart.catalogReady = loadCatalog;
})();
