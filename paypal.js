/**
 * Onaé — paiement PayPal direct (sans Stripe), via l'API REST Orders v2 de PayPal.
 *   GET  /api/paypal/config   → { enabled, clientId } (le bouton n'apparaît que si les identifiants sont présents)
 *   POST /api/paypal/capture  → { orderID } : vérifie la commande chez PayPal, l'encaisse, puis enregistre la commande
 *   POST /api/paypal/cancel   → { orderID } : libère le code / la récompense / la carte cadeau réservés
 * La commande PayPal est créée par /api/checkout (provider: 'paypal', dans stripe.js) pour réutiliser
 * exactement les mêmes prix, la même livraison et les mêmes remises qu'un paiement Stripe.
 * Variables : PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET (identifiants « Live »), PAYPAL_ENV=sandbox pour les tests.
 */
'use strict';
const https = require('https');
const fs = require('fs');
const path = require('path');

module.exports = function createPaypal(dataDir) {
  const ID = () => (process.env.PAYPAL_CLIENT_ID || '').trim();
  const SECRET = () => (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const SANDBOX = () => /^sandbox$/i.test(process.env.PAYPAL_ENV || '');
  const HOST = () => SANDBOX() ? 'api-m.sandbox.paypal.com' : 'api-m.paypal.com';
  const enabled = () => !!(ID() && SECRET());

  /* ── appels API ─────────────────────────────────────────── */
  function call(method, p, body, headers) {
    return new Promise((resolve, reject) => {
      const data = body == null ? null : (typeof body === 'string' ? body : JSON.stringify(body));
      const req = https.request({ host: HOST(), path: p, method, headers: Object.assign({ Accept: 'application/json' }, data ? { 'Content-Length': Buffer.byteLength(data) } : {}, headers) }, res => {
        let raw = ''; res.on('data', c => { raw += c; });
        res.on('end', () => {
          let j = {}; try { j = raw ? JSON.parse(raw) : {}; } catch (_) { j = { raw: raw.slice(0, 300) }; }
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(j);
          else { const e = new Error(`PayPal ${res.statusCode} ${j.name || ''} ${j.message || ''}`.trim()); e.status = res.statusCode; e.body = j; reject(e); }
        });
      });
      req.setTimeout(20000, () => req.destroy(new Error('PayPal timeout')));
      req.on('error', reject);
      if (data) req.write(data);
      req.end();
    });
  }
  let tok = null;
  async function token() {
    if (tok && tok.until > Date.now() + 60000) return tok.value;
    const j = await call('POST', '/v1/oauth2/token', 'grant_type=client_credentials', {
      Authorization: 'Basic ' + Buffer.from(ID() + ':' + SECRET()).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' });
    tok = { value: j.access_token, until: Date.now() + (Number(j.expires_in) || 3000) * 1000 };
    return tok.value;
  }
  const api = async (method, p, body, extra) => call(method, p, body, Object.assign({ Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, extra));

  /* ── commandes en attente de paiement (contexte rejoué à l'encaissement) ── */
  const FILE = path.join(dataDir, 'paypal-pending.json');
  const readP = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (_) { return {}; } };
  const writeP = m => { try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(m)); } catch (e) { console.error('[paypal] pending write', e.message); } };

  const eur = c => (Math.round(c) / 100).toFixed(2);
  const cut = (s, n) => String(s || '').slice(0, n);

  /* Crée la commande chez PayPal à partir des lignes déjà calculées par stripe.js */
  async function createOrder(o) {
    const lines = o.lineItems.filter(li => {
      const pd = li.price_data && li.price_data.product_data || {};
      const md = pd.metadata || {};
      // Shipping is sent in PayPal's shipping breakdown, never counted again as a merchandise item.
      return md.type !== 'shipping' && !/^(?:Livraison|Onaé shipping|International shipping)\b/i.test(pd.name || '');
    });
    const itemTotal = lines.reduce((s, li) => s + li.price_data.unit_amount * li.quantity, 0);
    const items = lines.map(li => {
      const pd = li.price_data.product_data, md = pd.metadata || {};
      return { name: cut(pd.name, 127), description: cut(pd.description, 127) || undefined, sku: cut((md.product_id || '') + (md.bundle && md.bundle !== 'solo' ? '--' + md.bundle : ''), 127) || undefined,
        quantity: String(li.quantity), unit_amount: { currency_code: 'EUR', value: eur(li.price_data.unit_amount) },
        category: o.physical ? 'PHYSICAL_GOODS' : 'DIGITAL_GOODS' };
    });
    const total = itemTotal + o.shippingCents - o.discountCents;
    if (total !== o.totalCents || total < 50) throw new Error('montant incohérent');
    const breakdown = { item_total: { currency_code: 'EUR', value: eur(itemTotal) } };
    if (o.physical) breakdown.shipping = { currency_code: 'EUR', value: eur(o.shippingCents) };
    if (o.discountCents) breakdown.discount = { currency_code: 'EUR', value: eur(o.discountCents) };
    const body = {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'onae', description: 'Commande Onaé Paris', soft_descriptor: 'ONAE PARIS',
        amount: { currency_code: 'EUR', value: eur(total), breakdown }, items,
      }],
      payment_source: { paypal: { experience_context: {
        brand_name: 'Onaé Paris', locale: o.lang === 'en' ? 'en-GB' : 'fr-FR', user_action: 'PAY_NOW',
        shipping_preference: o.physical ? 'GET_FROM_FILE' : 'NO_SHIPPING',
        return_url: 'https://www.onaeparis.fr' + (o.lang === 'en' ? '/en' : '') + '/panier.html', cancel_url: 'https://www.onaeparis.fr' + (o.lang === 'en' ? '/en' : '') + '/panier.html?canceled=1',
      } } },
    };
    const r = await api('POST', '/v2/checkout/orders', body);
    const m = readP(), now = Date.now();
    for (const k of Object.keys(m)) if (now - (m[k].at || 0) > 3 * 864e5) delete m[k];
    m[r.id] = { at: now, total, shipping: o.shippingCents, discount: o.discountCents, physical: !!o.physical, countries: o.countries, email: o.email || '', meta: o.meta,
      lines: o.lineItems.map(li => ({ name: li.price_data.product_data.name, qty: li.quantity, unit: li.price_data.unit_amount, md: li.price_data.product_data.metadata || {} })) };
    writeP(m);
    return r;
  }

  function release(id, deps) {
    const p = readP()[id]; if (!p) return;
    const ref = 'pp_' + id, md = p.meta || {};
    try { if (md.eclats_email && md.eclats_reward && deps.loyalty) deps.loyalty.release(md.eclats_email, ref); if (md.welcome_code && deps.welcome) deps.welcome.release(md.welcome_code, ref); if (md.giftcard_code && deps.giftcards) deps.giftcards.release(md.giftcard_code, ref); } catch (_) {}
  }

  /* Encaisse une commande approuvée par l'acheteur, puis rejoue la même suite qu'un paiement Stripe */
  async function capture(id, deps) {
    const m = readP(), p = m[id];
    if (!p) {   /* déjà encaissée (double clic, rechargement) : on renvoie la commande existante */
      try { const o = JSON.parse(fs.readFileSync(path.join(dataDir, 'orders.json'), 'utf8')).find(x => x.stripe_session_id === 'pp_' + id); if (o) return { ok: true, number: o.number, session_id: 'pp_' + id }; } catch (_) {}
      return { error: 'unknown_order' };
    }
    let order = await api('GET', '/v2/checkout/orders/' + encodeURIComponent(id));
    if (order.status !== 'COMPLETED') {
      if (order.status !== 'APPROVED') return { error: 'not_approved' };
      const pu = (order.purchase_units || [])[0] || {};
      const cc = pu.shipping && pu.shipping.address && pu.shipping.address.country_code;
      /* adresse hors de la zone payée : on n'encaisse pas (la livraison choisie au panier ne la couvre pas) */
      if (p.physical && cc && !(p.countries || []).includes(cc)) return { error: 'country_not_served', country: cc };
      try { order = await api('POST', '/v2/checkout/orders/' + encodeURIComponent(id) + '/capture', {}, { 'PayPal-Request-Id': 'onae-cap-' + id }); }
      catch (e) {
        const issue = e.body && e.body.details && e.body.details[0] && e.body.details[0].issue;
        if (issue === 'INSTRUMENT_DECLINED' || issue === 'PAYER_ACTION_REQUIRED') return { error: 'declined', restart: true };
        if (issue !== 'ORDER_ALREADY_CAPTURED') throw e;
        order = await api('GET', '/v2/checkout/orders/' + encodeURIComponent(id));
      }
    }
    const pu = (order.purchase_units || [])[0] || {};
    const cap = ((pu.payments && pu.payments.captures) || [])[0] || {};
    if (order.status !== 'COMPLETED' || cap.status !== 'COMPLETED') return { error: 'not_completed', status: cap.status || order.status };
    const paid = Math.round(Number(cap.amount && cap.amount.value) * 100);
    if (paid !== p.total || (cap.amount && cap.amount.currency_code) !== 'EUR') console.error(`[paypal] montant inattendu ${id} : ${paid} au lieu de ${p.total}`);

    /* « session » au format Stripe pour réutiliser saveOrder, éclats, codes, cartes cadeau, e-mails */
    const payer = order.payer || {}, sh = pu.shipping || {}, a = sh.address || {};
    const email = String(p.email || payer.email_address || '').toLowerCase();
    const name = (sh.name && sh.name.full_name) || [payer.name && payer.name.given_name, payer.name && payer.name.surname].filter(Boolean).join(' ');
    const lines = p.lines.map(l => ({ description: l.name, quantity: l.qty, amount_total: l.unit * l.qty, price: { product: { metadata: l.md } } }));
    const full = {
      id: 'pp_' + id, provider: 'paypal', payment_status: 'paid', livemode: !SANDBOX(),
      payment_intent: cap.id || '', metadata: p.meta || {},
      customer_email: email, customer_details: { email, name, phone: (payer.phone && payer.phone.phone_number && payer.phone.phone_number.national_number) || '' },
      shipping_details: a.country_code ? { name, address: { line1: a.address_line_1 || '', line2: a.address_line_2 || '', city: a.admin_area_2 || '', state: a.admin_area_1 || '', postal_code: a.postal_code || '', country: a.country_code } } : null,
      line_items: { data: lines },
      amount_total: paid, total_details: { amount_discount: p.discount || 0 },
    };
    const number = await deps.afterPaid(full, dataDir, deps);
    const mm = readP(); delete mm[id]; writeP(mm);
    console.log(`[paypal] commande ${number} encaissée (${id})`);
    return { ok: true, number, session_id: full.id };
  }

  /* ── routes ─────────────────────────────────────────────── */
  function route(req, res, urlPath, deps) {
    const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
    if (urlPath === '/api/paypal/config' && req.method === 'GET') return send(200, enabled() ? { enabled: true, clientId: ID(), sandbox: SANDBOX() } : { enabled: false }), true;
    if ((urlPath === '/api/paypal/capture' || urlPath === '/api/paypal/cancel') && req.method === 'POST') {
      let body = '';
      req.on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
      req.on('end', async () => {
        let d; try { d = JSON.parse(body || '{}'); } catch (_) { return send(400, { error: 'invalid_json' }); }
        const id = String(d.orderID || '');
        if (!/^[A-Z0-9]{8,40}$/.test(id)) return send(400, { error: 'invalid_id' });
        if (!enabled()) return send(503, { error: 'paypal_not_configured' });
        if (urlPath === '/api/paypal/cancel') { release(id, deps); return send(200, { ok: true }); }
        try {
          const r = await capture(id, deps);
          if (r.error === 'country_not_served') return send(400, r);
          send(r.ok ? 200 : 400, r);
        } catch (e) { console.error('[paypal] capture', e.message, e.body ? JSON.stringify(e.body).slice(0, 500) : ''); send(500, { error: 'paypal_error' }); }
      });
      return true;
    }
    return false;
  }

  return { enabled, createOrder, capture, release, route };
};
