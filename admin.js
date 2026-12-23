/* Onaé — espace administrateur : https://www.onaeparis.fr/admin
   Connexion avec la clé NEWSLETTER_KEY (variable Railway) saisie dans un formulaire : plus besoin de la mettre dans l'adresse.
   Un cookie sécurisé garde la session 30 jours sur ce navigateur. Les exports et la modération des avis l'acceptent aussi. */
const crypto = require('crypto');

/* la clé telle que définie sur Railway, débarrassée des espaces / guillemets copiés par erreur */
function secret(){
  return String(process.env.NEWSLETTER_KEY || '').trim().replace(/^["']+|["']+$/g, '').trim();
}
function token(){ const s = secret(); return s ? crypto.createHash('sha256').update('onae-admin|' + s).digest('hex').slice(0, 48) : ''; }
function cookie(req, name){ const m = String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(name + '=')); return m ? decodeURIComponent(m.slice(name.length + 1)) : ''; }
function same(a, b){ a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); }
function keyMatches(k){ const s = secret(); return !!s && k != null && same(String(k).trim(), s); }
function isAdmin(req){ const t = token(); return !!t && same(cookie(req, 'onae_admin'), t); }
/* accès autorisé : clé dans l'adresse (?key=) OU session ouverte via /admin */
const { limiter, clientIp } = require('./security');
const badKey = limiter(10, 30 * 60e3), badKeyAll = limiter(300, 60 * 60e3);   /* 10 essais / 30 min par adresse IP, 300 / h au total */
function allowed(req, key){
  if (isAdmin(req)) return true;
  if (key == null || key === '') return false;
  const ip = clientIp(req);
  if (badKey.blocked(ip) || badKeyAll.blocked('*')) return false;
  if (keyMatches(key)) return true;
  badKey.hit(ip); badKeyAll.hit('*'); return false;
}

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BASE = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{--berry:#8e2a47;--rose:#c9556e;--ink:#1c1418;--mid:#6b5d63;--line:#efe3e6;--bg:#fbf6f7}
*{box-sizing:border-box}body{margin:0;font:15px/1.6 'DM Sans',system-ui,sans-serif;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
.logo{font-family:'DM Serif Display',Georgia,serif;font-size:26px;letter-spacing:.18em}
.logo .m{position:relative;display:inline-block;letter-spacing:0;line-height:1}.logo .m::before{content:"";position:absolute;left:10%;right:10%;top:-.08em;height:.07em;background:currentColor}
h1,h2{font-family:'DM Serif Display',Georgia,serif;font-weight:400;margin:0}
a{color:inherit}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:600 13px 'DM Sans',sans-serif;letter-spacing:.06em;text-decoration:none;cursor:pointer;transition:background .25s,transform .25s}
.btn:hover{background:var(--berry);transform:translateY(-1px)}
.wa-box{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px;margin:12px 0 30px}.wa-box>p{margin:0 0 12px;color:var(--mid);font-size:14px}
.wa-hum{background:#fff4f6;border:1px solid #f3cbd5;border-radius:12px;padding:12px 16px;margin-bottom:14px;font-size:14px}.wa-hum ul{margin:6px 0 0;padding-left:18px}
.wa-sim{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0}.wa-sim input{flex:1;min-width:120px;padding:11px 14px;border:1px solid var(--line);border-radius:10px;font:inherit}
.wa-out{min-height:20px;font-size:14px;color:var(--berry);white-space:pre-wrap}
.wa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.wa-c{border:1px solid var(--line);border-radius:14px;padding:12px;background:#f7f2ec;max-height:420px;overflow:auto}.wa-h{font-size:14px;margin-bottom:8px}.wa-h span{color:var(--mid);font-size:12px}
.wa-m{margin:6px 0;padding:8px 11px;border-radius:12px;font-size:13.5px;white-space:pre-wrap;max-width:88%}.wa-m small{display:block;font-size:10.5px;color:var(--mid);margin-bottom:2px}
.wa-m.in{background:#fff}.wa-m.out{background:#dcf3e2;margin-left:auto}
.wa-tpls{margin-top:16px;font-size:14px}.wa-tpls summary{cursor:pointer;font-weight:500}.wa-t{border-top:1px solid var(--line);padding:10px 0}.wa-t span{display:block;font-size:12px;color:var(--mid)}.wa-t p{margin:4px 0 0}.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}.btn.ghost:hover{background:#fff;border-color:var(--rose);color:var(--berry)}
</style>`;

function loginPage(msg){
  return BASE + `<title>Espace Onaé · Connexion</title>
<style>
body{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(70% 60% at 50% 0%,#f6dfe5 0%,rgba(246,223,229,0) 70%),var(--bg)}
.card{width:min(420px,100%);padding:44px 36px 36px;border-radius:26px;background:#fff;box-shadow:0 40px 80px -40px rgba(90,25,50,.35),0 0 0 1px var(--line);text-align:center}
.card h1{font-size:30px;margin:22px 0 6px}.card p{margin:0 0 26px;color:var(--mid);font-size:14px}
label{display:block;text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mid);margin-bottom:8px}
.f{position:relative}input{width:100%;padding:15px 48px 15px 16px;border:1px solid var(--line);border-radius:14px;font:15px 'DM Sans',sans-serif;background:#fffdfd;outline:none;transition:border .2s,box-shadow .2s}
input:focus{border-color:var(--rose);box-shadow:0 0 0 4px rgba(201,85,110,.12)}
.eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;cursor:pointer;color:var(--mid);border-radius:10px}
.btn{width:100%;margin-top:18px;padding:15px}
.err{margin:0 0 18px;padding:12px 14px;border-radius:12px;background:#fdecef;color:var(--berry);font-size:13.5px;text-align:left}
small{display:block;margin-top:20px;color:#a3959b;font-size:12px;line-height:1.5}
</style>
<form class="card" method="post" action="/admin/login" autocomplete="on">
  <div class="logo">ONA<span class="m">E</span></div>
  <h1>Espace administrateur</h1>
  <p>Inscrits, exports et avis clients.</p>
  ${msg ? `<div class="err">${msg}</div>` : ''}
  <label for="k">Clé d'accès</label>
  <div class="f"><input id="k" name="key" type="password" required autofocus autocomplete="current-password" placeholder="Votre clé NEWSLETTER_KEY">
  <button class="eye" type="button" aria-label="Afficher la clé" onclick="var i=document.getElementById('k');i.type=i.type==='password'?'text':'password'">👁</button></div>
  <button class="btn" type="submit">Se connecter</button>
  <small>Votre navigateur reste connecté 30 jours.<br>La clé est celle de la variable NEWSLETTER_KEY sur Railway.</small>
</form>`;
}

function waSection(w){
  if (!w) return '';
  const st = w.live ? '<b style="color:#2e7d4f">Envoi réel actif</b>' : '<b style="color:#a8834f">Mode répétition</b> : aucun message n\'est envoyé, tout est enregistré ici. Ajoutez WA_TOKEN, WA_PHONE_ID et WA_NUMBER sur Railway pour activer.';
  const ai = w.ai ? 'IA active' : 'IA inactive (ajoutez ANTHROPIC_API_KEY) : Léa envoie une réponse d\'attente';
  const conv = (w.conversations || []).map(c => `<div class="wa-c"><div class="wa-h"><b>${esc(c.name || 'Sans prénom')}</b> <span>${esc(c.phone)}${c.optout ? ' · désinscrit' : ''}</span></div>${c.msgs.map(m => `<p class="wa-m ${m.dir}"><small>${esc(new Date(m.at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }))}${m.kind && m.dir === 'out' ? ' · ' + esc(m.kind) : ''}${m.status ? ' · ' + esc(m.status) : ''}</small>${esc(m.text)}</p>`).join('')}</div>`).join('');
  const hum = (w.humain || []).map(h => `<li><b>${esc(h.name || 'Sans prénom')}</b> ${esc(h.phone)} : « ${esc(h.last ? h.last.text : '')} »</li>`).join('');
  const tpl = Object.entries(w.templates || {}).map(([k, t]) => `<div class="wa-t"><b>${esc(k)}</b><span>Variables : ${t.vars.map((v, i) => '{{' + (i + 1) + '}} = ' + esc(v)).join(', ')}</span><p>${esc(t.text)}</p></div>`).join('');
  return `<h2 id="lea">Léa · WhatsApp <small>${w.inscrites} inscrits · ${w.paniers} paniers suivis · ${w.desinscrites} désinscrits</small></h2>
  <div class="wa-box"><p>${st}<br>${ai}${w.number ? ' · Numéro : +' + esc(w.number) : ''}</p>
  ${hum ? `<div class="wa-hum"><b>À traiter par l'équipe</b><ul>${hum}</ul></div>` : ''}
  <form id="waSim" class="wa-sim"><b>Tester Léa</b><input name="name" placeholder="Prénom" value="Camille"><input name="phone" placeholder="Téléphone" value="0600000000"><input name="text" placeholder="Message du client" value="Bonjour, j'ai des ridules et la peau sèche, que me conseillez-vous ?" style="flex:2"><button class="btn">Envoyer</button></form>
  <p id="waOut" class="wa-out"></p>
  <div class="wa-grid">${conv || '<div class="empty">Aucune conversation pour le moment.</div>'}</div>
  <details class="wa-tpls"><summary>Modèles de messages à faire valider par Meta (catégorie Marketing, langue français)</summary>${tpl}</details></div>`;
}

function reqSection(id, title, list, kind){
  list = (list || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const TY = { createur: 'Créateur·rice', presse: 'Presse', professionnel: 'Professionnel', marque: 'Marque', autre: 'Autre', commande: 'Commande', conseil: 'Conseil', retour: 'Retour', fidelite: 'Fidélité', partenariat: 'Partenariat' };
  const rows = list.map(m => {
    const meta = kind === 'p' ? [m.company, m.handle, (m.platforms || []).join(' / '), m.audience ? 'audience ' + m.audience : '', m.niche, m.phone].filter(Boolean).map(esc).join(' · ') : [m.order ? 'commande ' + m.order : '', m.phone].filter(Boolean).map(esc).join(' · ');
    return `<div class="rv ${m.status === 'nouveau' ? 'en_attente' : ''}"><div class="rv-h"><span class="rv-st">${esc(TY[kind === 'p' ? m.type : m.topic] || m.type || m.topic || '')}</span><span class="rv-p">${esc(m.name)}</span><span class="rv-d">${esc(m.ref)} · ${esc(new Date(m.at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }))}</span></div><p><a href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re : votre demande Onaé ' + m.ref)}">${esc(m.email)}</a>${meta ? ' · ' + meta : ''}${m.link ? ' · <a href="' + esc(m.link) + '" target="_blank" rel="noopener">' + esc(m.link) + '</a>' : ''}</p><p>${esc(m.message).replace(/\n/g, '<br>')}</p></div>`;
  }).join('');
  return `<h2 id="${id}">${title} <small>${list.length} au total</small></h2><div class="rvs">${rows || '<div class="empty tw">Aucune demande pour le moment.</div>'}</div>`;
}
function dashboard(entries, stats, reviews, names, wa, partners, contacts){
  reviews = (reviews || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at))); names = names || {};
  const pend = reviews.filter(r => r.status === 'en_attente').length;
  const ST = { en_attente: 'En attente', publie: 'Publié', refuse: 'Refusé' };
  const rvRows = reviews.map(r => `<div class="rv ${esc(r.status)}" data-id="${esc(r.id)}"><div class="rv-h"><span class="rv-st">${ST[r.status] || esc(r.status)}</span><span class="rv-p">${esc(names[r.productId] || r.productId)}</span><span class="rv-d">${esc(new Date(r.at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }))}</span></div><div class="rv-s">${'★'.repeat(r.rating)}<i>${'★'.repeat(5 - r.rating)}</i></div>${r.title ? `<b class="rv-t">${esc(r.title)}</b>` : ''}<p>${esc(r.text)}</p>${(r.photos || []).length ? '<div class="rv-ph">' + r.photos.map(f => `<a href="/api/reviews/photo/${esc(f)}" target="_blank"><img src="/api/reviews/photo/${esc(f)}" alt=""></a>`).join('') + '</div>' : ''}<div class="rv-f"><span>${esc(r.name)} · ${esc(r.email)}${r.skin ? ' · peau ' + esc(String(r.skin).toLowerCase()) : ''}${r.verified ? ' · ✓ achat vérifié' : ''}${r.gifted ? ' · 🎁 produit offert' : ''}</span><span class="rv-b"><button data-g="${r.gifted ? '0' : '1'}">${r.gifted ? 'Retirer « Produit offert »' : 'Produit offert'}</button><button data-s="publie">Publier</button><button data-s="refuse">Refuser</button></span></div></div>`).join('');
  const ppl = people(entries);
  const dayP = d => d ? new Date(d).toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' }) : '';
  const today = dayP(new Date().toISOString());
  const todayN = ppl.filter(p => dayP(p.last) === today).length, weekN = ppl.filter(p => Date.now() - Date.parse(p.last) < 7 * 864e5).length, okN = ppl.filter(p => p.consent).length;
  const ORDER = ['Pop-up −10 %', 'Newsletter', 'Onaé Privilège', 'Compte client', 'Attente Makeup', 'Attente Homme', 'Jeu-concours'];
  const cnt = {}; ppl.forEach(p => p.srcs.forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }));
  const chips = `<button class="ch on" data-f="">Tous <i>${ppl.length}</i></button>` + ORDER.filter(k => cnt[k]).map(k => `<button class="ch" data-f="${esc(k)}">${esc(k)} <i>${cnt[k]}</i></button>`).join('');
  const rows = ppl.map(p => `<tr data-s="${esc(p.srcs.join('|'))}"><td>${esc(new Date(p.last).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }))}</td><td><b>${esc(p.name) || '<span class="no">—</span>'}</b></td><td><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></td><td>${p.srcs.map(x => `<span class="sb">${esc(x)}</span>`).join(' ')}</td><td>${p.unsub ? '<span class="no">Désinscrit</span>' : p.consent ? '<span class="y">Oui</span>' : '<span class="no">Non</span>'}</td><td>${p.buyer ? '<span class="y">✓ Client</span>' : ''}</td></tr>`).join('');
  const exp = (href, t, d) => `<a class="x" href="${href}"><b>${t}</b><span>${d}</span></a>`;
  return BASE + `<title>Espace Onaé · Inscrits</title>
<style>
${NAV_CSS}
main{width:min(1200px,100% - 40px);margin:40px auto 80px}
.eye{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#a3959b;margin:0 0 10px}
h1{font-size:clamp(32px,4vw,46px);line-height:1.05}h1 em{color:var(--rose)}
.kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:32px 0}
.kpi div{padding:22px 22px 20px;border-radius:20px;background:#fff;box-shadow:0 0 0 1px var(--line)}
.kpi div:first-child{background:linear-gradient(140deg,#2a1820,#4a1f2f);color:#fff;box-shadow:0 24px 50px -24px rgba(90,25,50,.6)}
.kpi b{display:block;font-family:'DM Serif Display',serif;font-weight:400;font-size:44px;line-height:1}
.kpi span{display:block;margin-top:8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.bar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin:8px 0 16px}
.search{flex:1;min-width:220px;max-width:380px;padding:12px 16px;border:1px solid var(--line);border-radius:999px;font:14px 'DM Sans',sans-serif;background:#fff;outline:none}
.search:focus{border-color:var(--rose)}
.tw{overflow-x:auto;border-radius:20px;background:#fff;box-shadow:0 0 0 1px var(--line)}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:13px 16px;border-bottom:1px solid var(--line);white-space:nowrap}
th{position:sticky;top:0;background:#fff;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a3959b;font-weight:500}
tr:last-child td{border-bottom:0}tbody tr:hover{background:#fdf7f8}td.n{color:#a3959b}
td a{color:var(--ink);text-decoration:none}td a:hover{color:var(--berry)}
.y{padding:3px 10px;border-radius:999px;background:#fbe9ee;color:var(--berry);font-size:12px;font-weight:600}.no{color:#bbb;font-size:12px}
h2{font-size:26px;margin:48px 0 16px}
.xs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.x{display:block;padding:18px 20px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px var(--line);text-decoration:none;transition:box-shadow .25s,transform .25s}
.x:hover{transform:translateY(-2px);box-shadow:0 0 0 1px var(--rose),0 16px 30px -18px rgba(90,25,50,.4)}
.x b{display:block;font-weight:600}.x span{font-size:13px;color:var(--mid)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.ch{padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:#fff;font:500 13px 'DM Sans',sans-serif;cursor:pointer;color:var(--ink)}.ch i{font-style:normal;color:#a3959b;margin-left:4px}.ch.on{background:var(--ink);border-color:var(--ink);color:#fff}.ch.on i{color:rgba(255,255,255,.6)}
.sb{display:inline-block;padding:3px 9px;border-radius:999px;background:#f5eef0;color:#5c4a51;font-size:11.5px;margin:1px 0}
.empty{padding:40px;text-align:center;color:var(--mid)}
.rvs{display:grid;gap:14px}
.rv{padding:20px 22px;border-radius:20px;background:#fff;box-shadow:0 0 0 1px var(--line)}
.rv.en_attente{box-shadow:0 0 0 1.5px var(--rose),0 18px 34px -24px rgba(90,25,50,.5)}.rv.refuse{opacity:.55}
.rv-h{display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--mid)}
.rv-st{padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#f1ecee;color:var(--mid)}
.rv.en_attente .rv-st{background:var(--rose);color:#fff}.rv.publie .rv-st{background:#e3f4ea;color:#2a7a4b}
.rv-p{font-weight:600;color:var(--ink)}.rv-d{margin-left:auto}
.rv-s{margin-top:10px;color:var(--rose);font-size:18px;letter-spacing:2px}.rv-s i{font-style:normal;color:#e6dde0}
.rv-t{display:block;margin-top:6px;font-family:'DM Serif Display',serif;font-weight:400;font-size:19px}.rv p{margin:6px 0 0;color:#3d3236}
.rv-ph{display:flex;gap:8px;margin-top:12px}.rv-ph img{width:84px;height:84px;object-fit:cover;border-radius:12px}
.rv-f{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-top:14px;font-size:13px;color:var(--mid)}
.rv-b{display:flex;gap:8px}.rv-b button{padding:10px 18px;border-radius:999px;border:1px solid var(--line);background:#fff;font:600 13px 'DM Sans',sans-serif;cursor:pointer;transition:all .2s}
.rv-b button[data-s=publie]{background:#2a7a4b;border-color:#2a7a4b;color:#fff}.rv-b button:hover{transform:translateY(-1px)}
.rv.publie .rv-b button[data-s=publie],.rv.refuse .rv-b button[data-s=refuse]{display:none}
h2 small{font-family:'DM Sans',sans-serif;font-size:14px;color:var(--mid);margin-left:10px}

@media(max-width:760px){.kpi{grid-template-columns:1fr 1fr}header .logo{font-size:20px}}
</style>
${adminNav('dash', ORD.read().filter(o => (o.status || 'Confirmée') === 'Confirmée' && !isTest(o)).length)}
<main>
  <p class="eye">Pop-ups, newsletter, Onaé Privilège, comptes clients, listes d'attente et jeu-concours</p>
  <h1>Les <em>inscrits</em></h1>
  <div class="kpi">
    <div><b>${ppl.length}</b><span>Inscrits</span></div>
    <div><b>${todayN}</b><span>Aujourd'hui</span></div>
    <div><b>${weekN}</b><span>7 derniers jours</span></div>
    <div><b>${okN}</b><span>Acceptent nos e-mails</span></div>
  </div>
  <div class="chips" id="chips">${chips}</div>
  <div class="bar"><input class="search" id="q" type="search" placeholder="Rechercher un nom ou un e-mail…"><span><button class="btn" type="button" id="csv">Télécharger la liste (CSV)</button></span></div>
  <div class="tw"><table><thead><tr><th>Dernière inscription</th><th>Prénom</th><th>E-mail</th><th>Inscrit via</th><th>E-mails</th><th>Commande</th></tr></thead><tbody id="tb">${rows || '<tr><td colspan="6" class="empty">Aucun inscrit pour le moment.</td></tr>'}</tbody></table></div>
  <p style="font-size:12.5px;color:var(--mid);margin:10px 4px 0">Une ligne par adresse e-mail, même inscrite à plusieurs endroits. « E-mails : Oui » = a accepté de recevoir nos e-mails (les listes d'attente Makeup/Homme ne comptent pas). Le pop-up −10 % inscrit aussi à la newsletter et, pour la bienvenue, à Onaé Privilège.</p>
  <h2 id="avis">Avis clients <small>${pend} en attente · ${reviews.length} au total</small></h2>
  <div class="rvs">${rvRows || '<div class="empty tw">Aucun avis reçu pour le moment.</div>'}</div>
  ${reqSection('partenariats', 'Demandes de partenariat', partners, 'p')}
  ${reqSection('messages', 'Messages de contact', contacts, 'c')}
  ${waSection(wa)}
  <h2>Autres données</h2>
  <div class="xs">
    ${exp('/api/newsletter/export', 'Newsletter', 'Fichier des inscrits (CSV)')}
    ${exp('/api/concours/export', 'Jeu-concours', 'Participants du concours terminé (CSV)')}
    ${exp('/api/contact/export', 'Messages de contact', 'Fichier des demandes (CSV)')}
    ${exp('/api/partner/export', 'Partenariats', 'Demandes presse et influence (CSV)')}
    ${exp('/api/loyalty/export', 'Fidélité', 'Membres Onaé Privilège (CSV)')}
  </div>
</main>
<script>
document.addEventListener('click',async function(e){var g=e.target.closest('.rv-b button[data-g]');if(g){var cg=g.closest('.rv');g.disabled=true;try{var rg=await fetch('/api/reviews/moderate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:cg.dataset.id,gifted:g.dataset.g==='1'})});if(rg.ok){var on=g.dataset.g==='1';g.dataset.g=on?'0':'1';g.textContent=on?'Retirer « Produit offert »':'Produit offert'}else alert('Échec, réessayez.')}catch(_){}g.disabled=false;return}var b=e.target.closest('.rv-b button[data-s]');if(!b)return;var c=b.closest('.rv');b.disabled=true;try{var r=await fetch('/api/reviews/moderate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.dataset.id,status:b.dataset.s})});if(r.ok){c.className='rv '+b.dataset.s;c.querySelector('.rv-st').textContent=b.dataset.s==='publie'?'Publié':'Refusé'}else alert('Échec, réessayez.')}catch(_){}b.disabled=false});
var ws=document.getElementById('waSim');if(ws)ws.addEventListener('submit',async function(e){e.preventDefault();var o=document.getElementById('waOut'),b=ws.querySelector('button');b.disabled=true;o.textContent='Léa écrit…';try{var r=await fetch('/api/wa/simulate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:ws.name.value,phone:ws.phone.value,text:ws.text.value})});var j=await r.json();o.textContent=j.reply?('Léa : '+j.reply.text):'Erreur';setTimeout(function(){location.hash='lea';location.reload()},2500)}catch(_){o.textContent='Erreur'}b.disabled=false});
var F='';function flt(){var v=document.getElementById('q').value.toLowerCase();document.querySelectorAll('#tb tr').forEach(function(r){var s=(r.dataset.s||'').split('|');r.style.display=(r.textContent.toLowerCase().indexOf(v)>-1&&(!F||s.indexOf(F)>-1))?'':'none'})}
document.getElementById('q').addEventListener('input',flt);
document.getElementById('chips').addEventListener('click',function(e){var b=e.target.closest('.ch');if(!b)return;F=b.dataset.f;document.querySelectorAll('#chips .ch').forEach(function(x){x.classList.toggle('on',x===b)});flt()});
document.getElementById('csv').addEventListener('click',function(){var L=[['Derniere inscription','Prenom','E-mail','Inscrit via','Accepte les e-mails','Client']];document.querySelectorAll('#tb tr').forEach(function(r){if(r.style.display==='none'||!r.cells[2])return;L.push([r.cells[0].innerText,r.cells[1].innerText,r.cells[2].innerText,(r.dataset.s||'').split('|').join(' + '),r.cells[4].innerText,r.cells[5].innerText?'oui':''])});var c='\ufeff'+L.map(function(x){return x.map(function(v){v=String(v).replace(/"/g,'""');if(/^[=+\\-@]/.test(v))v="'"+v;return '"'+v+'"'}).join(';')}).join('\\r\\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/csv;charset=utf-8'}));a.download='inscrits-onae.csv';a.click()});
</script>`;
}

/* ─────────────── Espace Commandes /admin/commandes ─────────────── */
const ORD = require('./orders');
const eur = n => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
const dt = d => d ? new Date(d).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'medium', timeStyle: 'short' }) : '';
function adminNav(cur, toPrep){
  return `<header><div class="logo">ONA<span class="m">E</span></div><nav class="tabs"><a class="${cur === 'dash' ? 'on' : ''}" href="/admin">Tableau de bord</a><a class="${cur === 'cmd' ? 'on' : ''}" href="/admin/commandes">Commandes${toPrep ? ` <i>${toPrep}</i>` : ''}</a><a class="${cur === 'stats' ? 'on' : ''}" href="/admin/stats">Statistiques</a><a class="${cur === 'mail' ? 'on' : ''}" href="/admin/emails">E-mails</a></nav><nav><a class="btn ghost" href="/" target="_blank">Voir le site</a><a class="btn ghost" href="/admin/logout">Se déconnecter</a></nav></header>`;
}
const NAV_CSS = `header{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px max(20px,calc((100% - 1200px)/2));background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
header nav{display:flex;gap:10px;align-items:center}.tabs a{padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:500;font-size:14px;color:var(--mid)}.tabs a.on{background:#2a1820;color:#fff}.tabs a i{font-style:normal;display:inline-block;min-width:20px;padding:0 6px;margin-left:4px;border-radius:999px;background:var(--rose);color:#fff;font-size:11px;line-height:20px;text-align:center}
@media(max-width:760px){header{flex-wrap:wrap}.tabs{order:3;width:100%;overflow-x:auto}.tabs a{white-space:nowrap}}`;
/* Tous les inscrits, toutes sources confondues (une ligne par e-mail) */
function people(concours){
  const fs = require('fs'), path = require('path'), DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
  const rd = (n, d) => { try { return JSON.parse(fs.readFileSync(path.join(DIR, n), 'utf8')); } catch (_) { return d; } };
  const norm = e => String(e || '').trim().toLowerCase();
  const map = new Map();
  const add = (email, name, src, at, consent) => {
    email = norm(email); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
    const p = map.get(email) || { email, name: '', first: at || '', last: at || '', srcs: [], consent: false };
    if (!p.name && name) p.name = String(name).trim().split(/\s+/)[0].slice(0, 40);
    if (at && (!p.first || at < p.first)) p.first = at;
    if (at && (!p.last || at > p.last)) p.last = at;
    if (!p.srcs.includes(src)) p.srcs.push(src);
    if (consent) p.consent = true;
    map.set(email, p);
  };
  const NL = s => /popup/.test(s || '') ? 'Pop-up −10 %' : s === 'makeup-bb' ? 'Attente Makeup' : s === 'homme' ? 'Attente Homme' : 'Newsletter';
  for (const s of rd('newsletter.json', [])) [s.source, ...(s.also || [])].filter((x, i) => i === 0 || x).forEach(x => add(s.email, s.name, NL(x), s.at, !/^(makeup-bb|homme)$/.test(x || '')));
  for (const m of rd('loyalty.json', [])) add(m.email, m.name, 'Onaé Privilège', m.at, true);
  const acc = rd('accounts.json', []); if (Array.isArray(acc)) for (const u of acc) if (u.email) add(u.email, u.firstName, 'Compte client', u.createdAt, !!(u.prefs && u.prefs.newsletter));
  for (const c of (concours || [])) add(c.email, c.firstName, 'Jeu-concours', c.at, c.newsletter === true);
  const un = new Set(rd('unsub.json', []).map(u => norm(u.email)));
  let buyers = new Set(); try { buyers = new Set(ORD.read().filter(o => !isTest(o) && o.status !== 'Annulée').map(o => norm(o.email))); } catch (_) {}
  return [...map.values()].map(p => Object.assign(p, { unsub: un.has(p.email), consent: p.consent && !un.has(p.email), buyer: buyers.has(p.email) })).sort((a, b) => String(b.last).localeCompare(String(a.last)));
}
function isTest(o){ return o.test != null ? !!o.test : (o.livemode === false || (Number(o.total) || 0) < 2); }
function ordersPage(){
  const list = ORD.read().slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const real = list.filter(o => !isTest(o) && o.status !== 'Annulée');
  const n = st => list.filter(o => (o.status || 'Confirmée') === st && !isTest(o)).length;
  const month = new Date().toISOString().slice(0, 7);
  const ca = real.filter(o => String(o.at).slice(0, 7) === month).reduce((t, o) => t + (Number(o.total) || 0), 0);
  const carriers = Object.keys(ORD.CARRIERS);
  const addr = a => a ? [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(' '), a.country].filter(Boolean).map(esc).join('<br>') : '';
  const cards = list.map(o => {
    const st = o.status || 'Confirmée', t = isTest(o), v = ORD.forClient(o);
    const items = v.items.map(i => `<li>${i.img ? `<img src="${esc(i.img)}" alt="">` : '<span class="ph"></span>'}<div><b>${esc(i.name)}</b><span>Quantité : ${i.qty}${i.gift ? ' · à glisser dans le colis' : ''}</span></div><em>${i.gift ? 'Offert' : eur(i.price * i.qty)}</em></li>`).join('');
    const hist = Object.entries(o.history || {}).map(([k, d]) => `<span>${esc(k)} · ${esc(dt(d))}</span>`).join('');
    return `<article class="oc st-${esc(st.normalize('NFD').replace(/[^a-zA-Z]/g, ''))}${t ? ' test' : ''}" data-n="${esc(o.number)}" data-st="${esc(st)}" data-test="${t ? 1 : 0}" data-q="${esc([o.number, o.name, o.email, o.phone, o.city, o.trackingNumber].join(' ').toLowerCase())}">
  <div class="oc-h"><div><b class="oc-n">${esc(o.number)}</b>${t ? '<span class="tag">Test</span>' : ''}<span class="pill">${esc(st)}</span></div><div class="oc-d">${esc(dt(o.at))}</div><div class="oc-t">${eur(o.total)}${o.paid && o.paid.currency === 'usd' ? `<br><small style="font-size:11px;color:#8a7a80">payé $${Number(o.paid.total).toFixed(2)}</small>` : ''}</div></div>
  <div class="oc-b">
    <div class="oc-l">
      <div class="oc-cli"><div><small>Client</small><b>${esc(o.name || '—')}</b><a href="mailto:${esc(o.email)}">${esc(o.email)}</a>${o.phone ? `<a href="tel:${esc(o.phone)}">${esc(o.phone)}</a>` : ''}</div><div><small>Livraison</small><p>${esc(o.name || '')}<br>${addr(o.address) || esc(o.city || '')}</p></div></div>
      <ul class="oc-it">${items}</ul>
      <div class="oc-sum"><span>Livraison</span><b>${o.shipping ? eur(o.shipping) : 'Offerte'}</b>${o.discount ? `<span>Remise</span><b>−${eur(o.discount)}</b>` : ''}<span>Total payé</span><b class="big">${eur(o.total)}</b></div>
      <div class="oc-hist">${hist}</div>
    </div>
    <form class="oc-f">
      <label>Statut<select name="status">${ORD.STATUSES.map(x => `<option${x === st ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
      <label>Transporteur<select name="carrier"><option value="">—</option>${carriers.map(c => `<option${c === o.carrier ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
      <label>Numéro de suivi<input name="trackingNumber" value="${esc(o.trackingNumber || '')}" placeholder="Ex. 6A12345678901" autocomplete="off"></label>
      <label class="cu"${o.carrier === 'Autre' ? '' : ' hidden'}>Lien de suivi (https://…)<input name="trackingUrl" value="${esc(o.trackingCustom || '')}"></label>
      <label>Note interne<textarea name="note" rows="2" placeholder="Visible uniquement ici">${esc(o.note || '')}</textarea></label>
      <label class="ck"><input type="checkbox" name="test"${t ? ' checked' : ''}> Commande de test (exclue du chiffre d'affaires)</label>
      <div class="oc-a"><button class="btn" type="submit">Enregistrer</button>${o.tracking ? `<a class="btn ghost" href="${esc(o.tracking)}" target="_blank" rel="noopener">Voir le suivi</a>` : ''}<button class="btn ghost" type="button" data-print>Imprimer le bon</button></div>
      <p class="oc-m"></p>
    </form>
  </div></article>`;
  }).join('');
  return BASE + `<title>Espace Onaé · Commandes</title>
<style>${NAV_CSS}
main{width:min(1200px,100% - 40px);margin:36px auto 80px}
.eye{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#a3959b;margin:0 0 10px}
h1{font-size:clamp(32px,4vw,46px);line-height:1.05}h1 em{color:var(--rose)}
.kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:28px 0}
.kpi div{padding:20px;border-radius:20px;background:#fff;box-shadow:0 0 0 1px var(--line)}.kpi div:first-child{background:linear-gradient(140deg,#2a1820,#4a1f2f);color:#fff}
.kpi b{display:block;font-family:'DM Serif Display',serif;font-weight:400;font-size:40px;line-height:1}.kpi span{display:block;margin-top:8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.fl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 18px}.fl button{padding:9px 16px;border-radius:999px;border:1px solid var(--line);background:#fff;font:500 13px 'DM Sans',sans-serif;cursor:pointer}.fl button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.search{flex:1;min-width:220px;max-width:340px;margin-left:auto;padding:11px 16px;border:1px solid var(--line);border-radius:999px;font:14px 'DM Sans',sans-serif;background:#fff;outline:none}
.oc{background:#fff;border-radius:20px;box-shadow:0 0 0 1px var(--line);margin-bottom:14px;overflow:hidden}
.oc.st-Confirmee{box-shadow:0 0 0 1.5px var(--rose),0 18px 34px -24px rgba(90,25,50,.5)}.oc.test{opacity:.8}
.oc-h{display:flex;align-items:center;gap:16px;padding:16px 22px;cursor:pointer;border-bottom:1px solid transparent}.oc.open .oc-h{border-color:var(--line)}
.oc-h>div:first-child{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.oc-n{font-family:'DM Serif Display',serif;font-weight:400;font-size:20px;letter-spacing:.04em}
.pill{padding:3px 11px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#f1ecee;color:var(--mid)}
.st-Confirmee .pill{background:var(--rose);color:#fff}.st-Preparee .pill{background:#f6e6c8;color:#8a6a3a}.st-Expediee .pill{background:#e1ecfb;color:#2b5aa8}.st-Livree .pill{background:#e3f4ea;color:#2a7a4b}.st-Annulee .pill{background:#eee;color:#999}
.tag{padding:3px 9px;border-radius:999px;font-size:11px;background:#fff4d6;color:#8a6a3a;font-weight:600}
.oc-d{color:var(--mid);font-size:13px;margin-left:auto}.oc-t{font-family:'DM Serif Display',serif;font-size:22px;min-width:110px;text-align:right}
.oc-b{display:none;grid-template-columns:1.35fr 1fr;gap:26px;padding:22px}.oc.open .oc-b{display:grid}
.oc-cli{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}.oc-cli small{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a3959b;margin-bottom:4px}.oc-cli b{display:block}.oc-cli a{display:block;font-size:14px;color:var(--berry);text-decoration:none}.oc-cli p{margin:0;font-size:14px}
.oc-it{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}.oc-it li{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.oc-it img,.oc-it .ph{width:52px;height:52px;object-fit:cover;border-radius:10px;background:#f4eef0;flex:none}.oc-it div{flex:1}.oc-it b{display:block;font-weight:500;font-size:14px}.oc-it span{font-size:12.5px;color:var(--mid)}.oc-it em{font-style:normal;font-weight:600}
.oc-sum{display:grid;grid-template-columns:1fr auto;gap:4px 16px;margin-top:12px;font-size:14px;color:var(--mid)}.oc-sum b{color:var(--ink);text-align:right}.oc-sum .big{font-family:'DM Serif Display',serif;font-weight:400;font-size:22px}
.oc-hist{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}.oc-hist span{font-size:11.5px;padding:4px 10px;border-radius:999px;background:#f7f2f3;color:var(--mid)}
.oc-f{display:grid;gap:12px;align-content:start;padding:18px;border-radius:16px;background:#fbf7f8;box-shadow:0 0 0 1px var(--line)}
.oc-f label{display:grid;gap:5px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#a3959b}
.oc-f select,.oc-f input,.oc-f textarea{padding:11px 13px;border:1px solid var(--line);border-radius:10px;font:15px 'DM Sans',sans-serif;background:#fff;color:var(--ink);text-transform:none;letter-spacing:0}
.oc-f .ck{display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;color:var(--mid)}
.oc-f [hidden]{display:none}
.oc-a{display:flex;gap:8px;flex-wrap:wrap}.oc-m{margin:0;font-size:13px;color:var(--berry);min-height:18px}
.empty{padding:60px;text-align:center;color:var(--mid);background:#fff;border-radius:20px;box-shadow:0 0 0 1px var(--line)}
@media(max-width:860px){.kpi{grid-template-columns:1fr 1fr}.oc-b{grid-template-columns:1fr}.oc-h{flex-wrap:wrap}.oc-d{margin-left:0}.oc-cli{grid-template-columns:1fr}}
@media print{header,.kpi,.fl,.oc-f,h1,.eye,.oc:not(.print){display:none!important}.oc.print .oc-b{display:grid;grid-template-columns:1fr}.oc{box-shadow:none}}
</style>
${adminNav('cmd', n('Confirmée'))}
<main>
  <p class="eye">Suivi des commandes · mises à jour en direct pour vos clients</p>
  <h1>Vos <em>commandes</em></h1>
  <div class="kpi"><div><b>${n('Confirmée')}</b><span>À préparer</span></div><div><b>${n('Préparée')}</b><span>Prêtes à expédier</span></div><div><b>${n('Expédiée')}</b><span>En route</span></div><div><b>${eur(ca)}</b><span>Ventes ce mois-ci</span></div></div>
  <div class="fl"><button class="on" data-f="">Toutes</button><button data-f="Confirmée">À préparer</button><button data-f="Préparée">Préparées</button><button data-f="Expédiée">Expédiées</button><button data-f="Livrée">Livrées</button><button data-f="Annulée">Annulées</button><button data-f="test">Tests</button><input class="search" id="q" type="search" placeholder="N°, nom, e-mail, ville, suivi…"></div>
  <div id="ocs">${cards || '<div class="empty">Aucune commande pour le moment. Elles apparaîtront ici dès le premier paiement.</div>'}</div>
</main>
<script>
var f='',q='';function apply(){document.querySelectorAll('.oc').forEach(function(c){var ok=(!f||(f==='test'?c.dataset.test==='1':c.dataset.st===f))&&(!q||c.dataset.q.indexOf(q)>-1);c.style.display=ok?'':'none'})}
document.querySelectorAll('.fl button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.fl button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');f=b.dataset.f;apply()}});
document.getElementById('q').addEventListener('input',function(){q=this.value.toLowerCase().trim();apply()});
document.addEventListener('click',function(e){var h=e.target.closest('.oc-h');if(h){h.parentNode.classList.toggle('open');return}var p=e.target.closest('[data-print]');if(p){var c=p.closest('.oc');c.classList.add('print','open');window.print();c.classList.remove('print')}});
document.addEventListener('change',function(e){if(e.target.name==='carrier'){e.target.form.querySelector('.cu').hidden=e.target.value!=='Autre'}});
document.addEventListener('submit',async function(e){var fm=e.target.closest('.oc-f');if(!fm)return;e.preventDefault();var c=fm.closest('.oc'),m=fm.querySelector('.oc-m'),b=fm.querySelector('[type=submit]');b.disabled=true;m.textContent='Enregistrement…';
try{var r=await fetch('/api/admin/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({number:c.dataset.n,status:fm.status.value,carrier:fm.carrier.value,trackingNumber:fm.trackingNumber.value,trackingUrl:fm.trackingUrl.value,note:fm.note.value,test:fm.test.checked})});var j=await r.json();
if(r.ok){m.textContent='Enregistré ✓'+(j.mail==='sent'?' · e-mail d’expédition envoyé au client':j.mail==='off'?' · e-mail non envoyé (BREVO_API_KEY absente sur Railway)':'')+(j.order.status!==fm.status.value?' · statut passé à « '+j.order.status+' »':'');fm.status.value=j.order.status;c.dataset.st=j.order.status;c.className='oc open st-'+j.order.status.normalize('NFD').replace(/[^a-zA-Z]/g,'')+(fm.test.checked?' test':'');c.dataset.test=fm.test.checked?'1':'0';c.querySelector('.pill').textContent=j.order.status;var tg=c.querySelector('.tag');if(fm.test.checked&&!tg)c.querySelector('.oc-n').insertAdjacentHTML('afterend','<span class="tag">Test</span>');if(!fm.test.checked&&tg)tg.remove()}else m.textContent='Échec : '+(j.error||'réessayez')}catch(_){m.textContent='Échec, réessayez.'}b.disabled=false});
var first=document.querySelector('.oc.st-Confirmee:not(.test)');if(first)first.classList.add('open');
</script>`;
}
function shippedMail(o){
  const link = o.tracking ? `<p style="margin:26px 0"><a href="${esc(o.tracking)}" style="display:inline-block;padding:15px 28px;background:#2a0f18;color:#fff;text-decoration:none;letter-spacing:.12em;text-transform:uppercase;font:600 13px Arial,sans-serif">Suivre mon colis</a></p>` : '';
  return { subject: `Votre commande ${o.number} est en route ✦`, html: `<div style="max-width:560px;margin:auto;font:15px/1.7 Georgia,serif;color:#1a1216;padding:30px"><p style="font:600 11px Arial,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#b88a5a">Onaé Paris</p><h1 style="font-weight:400;font-size:28px;margin:6px 0 16px">Votre rituel est en route.</h1><p>Bonjour ${esc((o.name || '').split(' ')[0] || '')},</p><p>Votre commande <b>${esc(o.number)}</b> vient d'être confiée à ${esc(o.carrier || 'notre transporteur')}${o.trackingNumber ? `, avec le numéro de suivi <b>${esc(o.trackingNumber)}</b>` : ''}.</p>${link}<p>Vous retrouvez aussi son suivi dans votre espace client, rubrique Commandes.</p><p style="color:#6f5e66">À très vite,<br>L'équipe Onaé</p></div>` };
}
function orderApi(req, res){
  const send = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (!isAdmin(req)) return send(401, { error: 'not_admin' });
  let body = ''; req.on('data', c => { body += c; if (body.length > 8000) req.destroy(); });
  req.on('end', async () => {
    let d; try { d = JSON.parse(body || '{}'); } catch (_) { return send(400, { error: 'invalid_json' }); }
    let r; try { r = ORD.update(d.number, d); } catch (e) { console.error('order update', e); return send(500, { error: 'storage' }); }
    if (r.error) return send(404, r);
    let mail = '';
    if (r.shipped && r.order.email && !r.order.test) {
      const N = require('./notify');
      if (!N.canSend()) mail = 'off';
      else { const m = shippedMail(r.order); mail = (await N.sendMail({ ...m, to: r.order.email, lang: r.order.lang === 'en' ? 'en' : 'fr', cur: r.order.currency === 'usd' ? 'usd' : 'eur', keep: [(r.order.name || '').split(' ')[0], r.order.carrier] })) ? 'sent' : 'error'; }
    }
    send(200, { ok: true, mail, order: { status: r.order.status, tracking: r.order.tracking } });
  });
}

const hits = new Map();
/* routes /admin, /admin/login, /admin/logout ; renvoie true si traité */
function route(req, res, urlPath, data){
  if (urlPath === '/api/admin/order' && req.method === 'POST'){ orderApi(req, res); return true; }
  if (urlPath !== '/admin' && urlPath !== '/admin/commandes' && urlPath !== '/admin/login' && urlPath !== '/admin/logout') return false;
  const html = (code, body, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }, extra || {})); res.end(body); };
  if (urlPath === '/admin/logout'){ html(303, '', { 'Set-Cookie': 'onae_admin=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure', Location: '/admin' }); return true; }
  if (urlPath === '/admin/login' && req.method === 'POST'){
    const ip = require('./security').clientIp(req), now = Date.now();
    const h = (hits.get(ip) || []).filter(t => now - t < 15 * 60e3);
    if (h.length >= 8 || badKeyAll.blocked('*')){ html(429, loginPage('Trop de tentatives. Réessayez dans quelques minutes.')); return true; }
    let body = ''; req.on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on('end', () => {
      const key = new URLSearchParams(body).get('key');
      if (!secret()) return html(503, loginPage("La variable <b>NEWSLETTER_KEY</b> n'existe pas encore sur Railway (service onae-boutique → Variables). Ajoutez-la, attendez le redéploiement, puis réessayez."));
      if (!keyMatches(key)){ h.push(now); hits.set(ip, h); badKeyAll.hit('*'); return setTimeout(() => html(401, loginPage('Clé incorrecte. Vérifiez la valeur de NEWSLETTER_KEY sur Railway (majuscules, espaces).')), 500); }
      html(303, '', { 'Set-Cookie': 'onae_admin=' + token() + '; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure', Location: '/admin' });
    });
    return true;
  }
  if (!isAdmin(req)){ html(200, loginPage(!secret() ? "La variable <b>NEWSLETTER_KEY</b> n'existe pas encore sur Railway (service onae-boutique → Variables). Ajoutez-la, attendez le redéploiement, puis connectez-vous ici." : '')); return true; }
  if (urlPath === '/admin/commandes'){ html(200, ordersPage()); return true; }
  html(200, dashboard(data.entries(), data.stats ? data.stats() : {}, data.reviews ? data.reviews() : [], data.names ? data.names() : {}, data.wa ? data.wa() : null, data.partners ? data.partners() : [], data.contacts ? data.contacts() : []));
  return true;
}

function toPrep(){ try { return ORD.read().filter(o => (o.status || 'Confirmée') === 'Confirmée' && !isTest(o)).length; } catch (_) { return 0; } }
module.exports = { route, allowed, isAdmin, keyMatches, secret, BASE, NAV_CSS, adminNav, toPrep, _shippedMail: shippedMail };
