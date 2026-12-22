#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const errors = [];
let checks = 0;

function assert(condition, message) {
  checks++;
  if (!condition) errors.push(message);
}
function parseJson(file) {
  try { return JSON.parse(read(file)); }
  catch (error) {
    errors.push(file + ' is not valid JSON: ' + error.message);
    return null;
  }
}
function checkScript(source, label) {
  checks++;
  try { new vm.Script(source, { filename: label }); }
  catch (error) { errors.push(label + ': ' + error.message); }
}

const jsFiles = [
  'server.js', 'seo.js', 'stripe.js', 'paypal.js', 'english-render.js', 'guide.js',
  'cart.js', 'onae-i18n-en.js', 'mailing.js', 'accounts.js', 'stats.js', 'reviewmail.js'
];
for (const file of jsFiles) checkScript(read(file), file);

for (const file of ['product.html', 'panier.html', 'paiement.html', 'checkout.html']) {
  const html = read(file);
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (let i = 0; i < scripts.length; i++) {
    const [, attrs, body] = scripts[i];
    if (!body.trim() || /\bsrc\s*=|application\/ld\+json/i.test(attrs)) continue;
    checkScript(body, file + ' inline script #' + (i + 1));
  }
}

const englishRender = require('../english-render');
const createMailing = require('../mailing');
const testMailer = createMailing(path.join('/tmp', 'onae-english-email-test'), root);
const sampleEmail = {
  subject: 'Bienvenue dans le cercle Onaé.',
  html: '<!doctype html><html lang="fr"><body><p>Merci de nous rejoindre. Vous recevrez nos conseils de soin, nos nouveautés en avant-première et nos offres exclusives, sans jamais encombrer votre boîte.</p><a href="https://www.onaeparis.fr/bar-a-routines.html">Le Bar à routines</a><a href="https://www.onaeparis.fr/desinscription?e=test%40example.com&amp;t=abc123">Se désinscrire</a></body></html>',
  text: 'Bienvenue dans le cercle Onaé.'
};
const localizedEmail = testMailer.localizeMail(sampleEmail, 'en');
assert(localizedEmail.subject === 'Welcome to the Onaé circle.', 'Automated email subject is not translated');
assert(localizedEmail.html.includes('Thank you for joining us'), 'Automated email HTML body is not translated');
assert(localizedEmail.html.includes('https://www.onaeparis.fr/en/bar-a-routines.html'), 'Automated email links do not lead to the English storefront');
assert(localizedEmail.text === 'Welcome to the Onaé circle.', 'Automated email plain-text alternative is not translated');
assert(localizedEmail.html.includes('href="https://www.onaeparis.fr/desinscription?e=test%40example.com&amp;t=abc123&amp;lang=en"'),
  'English marketing email unsubscribe link does not preserve English language');
const frenchEmail = testMailer.localizeMail(sampleEmail, 'fr');
assert(frenchEmail.subject === sampleEmail.subject && frenchEmail.html === sampleEmail.html, 'French email fallback should remain unchanged');

const renderedSample = englishRender('<html lang="fr"><body><p>Votre panier est vide</p><script type="application/ld+json">{"inLanguage":"fr-FR","name":"Accueil"}</script></body></html>');
assert(renderedSample.includes('Your bag is empty'), 'Server-side English rendering does not translate first-paint HTML');
assert(renderedSample.includes('"inLanguage":"en-GB"'), 'Server-side English rendering does not localize JSON-LD language');
assert(renderedSample.includes('"name":"Home"'), 'Server-side English rendering does not localize JSON-LD text');

for (const [file, expected, untranslated] of [
  ['livraison-retours.html', 'Your products are carefully prepared', 'Vos soins sont préparés avec attention'],
  ['serum-peptides.html', 'Our bestselling serum', 'Notre sérum bestseller'],
  ['cgv.html', 'Terms and Conditions of Sale', 'Conditions Générales de Vente'],
  ['mentions-legales.html', 'This website and its data are hosted by Railway', 'Le site et ses données sont hébergés par Railway']
]) {
  const page = englishRender(read(file));
  assert(page.includes(expected), file + ' is missing expected English first-paint content');
  assert(!page.includes(untranslated), file + ' still contains a key French passage in English first-paint HTML');
}


const catalogue = parseJson('products.json');
const englishProducts = parseJson('en-products.json');
const pageMeta = parseJson('en-page-meta.json');

if (catalogue && englishProducts) {
  const products = Array.isArray(catalogue.products) ? catalogue.products : [];
  assert(products.length > 0, 'products.json contains no products');
  const missing = products.filter(p => !p.virtual && !englishProducts[p.id]);
  assert(missing.length === 0, 'Missing English translations for: ' + missing.map(p => p.id).join(', '));
  const invalid = Object.entries(englishProducts).filter(([, p]) =>
    !p || typeof p.name !== 'string' || !p.name.trim() ||
    typeof p.description !== 'string' || !p.description.trim()
  );
  assert(invalid.length === 0, 'Incomplete English product translations: ' + invalid.map(([id]) => id).join(', '));
  const orphaned = Object.keys(englishProducts).filter(id => !products.some(p => p.id === id));
  assert(orphaned.length === 0, 'Orphan English product translations: ' + orphaned.join(', '));

  const reviewProduct = products.find(p => p.id === 'serum-anti-age-peptides');
  if (reviewProduct && englishProducts[reviewProduct.id]) {
    const reviewMailer = require('../reviewmail')(path.join('/tmp', 'onae-english-review-test'), root);
    const englishReview = reviewMailer.mail({
      number: 'ONTEST03', name: 'Alex Martin', email: 'alex@example.com', lang: 'en'
    }, [reviewProduct]);
    const frenchReview = reviewMailer.mail({
      number: 'ONTEST04', name: 'Alex Martin', email: 'alex@example.com', lang: 'fr'
    }, [reviewProduct]);
    assert(englishReview.html.includes('<html lang="en">') &&
      englishReview.html.includes('Your feedback matters') &&
      englishReview.html.includes('Onaé Rewards points'),
      'English review request email is not fully localized');
    assert(englishReview.subject.includes(englishProducts[reviewProduct.id].name) &&
      englishReview.html.includes('https://www.onaeparis.fr/en/produits/' + reviewProduct.id + '?note=') &&
      englishReview.text.includes('https://www.onaeparis.fr/en/produits/' + reviewProduct.id + '#avis'),
      'English review request email does not use translated product names and English review links');
    assert(englishReview.html.includes('&amp;lang=en') &&
      englishReview.headers['List-Unsubscribe'].includes('&lang=en'),
      'English review request email unsubscribe links do not preserve the language');
    assert(frenchReview.html.includes('<html lang="fr">') &&
      frenchReview.subject.includes('vous plaît') &&
      frenchReview.html.includes('https://www.onaeparis.fr/produits/' + reviewProduct.id + '?note=') &&
      !frenchReview.html.includes('/en/produits/'),
      'French review request email fallback was changed');
  }
}

if (pageMeta) {
  const keys = Object.keys(pageMeta);
  assert(keys.length > 0, 'en-page-meta.json contains no page metadata');
  const missingFiles = keys.map(key => key === '/' ? 'index.html' : key.replace(/^\//, ''))
    .filter(file => !fs.existsSync(path.join(root, file)));
  assert(missingFiles.length === 0, 'English page metadata points to missing files: ' + missingFiles.join(', '));
  const incomplete = keys.filter(key => !pageMeta[key] ||
    typeof pageMeta[key].title !== 'string' || !pageMeta[key].title.trim() ||
    typeof pageMeta[key].description !== 'string' || !pageMeta[key].description.trim()
  );
  assert(incomplete.length === 0, 'Incomplete English page metadata: ' + incomplete.join(', '));

  // Every public top-level HTML page must be localized. Exclude banner previews/assets,
  // the dynamic product template (routed separately), and archived contest pages.
  const excludedHtml = new Set([
    'product.html',
    'concours.html',
    'mentions-legales-concours.html',
    'reglement-concours.html'
  ]);
  const publicHtml = fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\\.html$/i.test(entry.name) &&
      !entry.name.startsWith('banniere-') &&
      !entry.name.startsWith('apercu-banniere-') &&
      !excludedHtml.has(entry.name))
    .map(entry => entry.name);
  const metadataFiles = new Set(keys.map(key => key === '/' ? 'index.html' : key.replace(/^\\//, '')));
  const publicPagesMissingMetadata = publicHtml.filter(file => !metadataFiles.has(file));
  const metadataWithoutPublicPage = [...metadataFiles].filter(file => !publicHtml.includes(file));
  assert(publicPagesMissingMetadata.length === 0,
    'Public HTML pages missing English metadata: ' + publicPagesMissingMetadata.join(', '));
  assert(metadataWithoutPublicPage.length === 0,
    'English metadata does not map to a public page: ' + metadataWithoutPublicPage.join(', '));
}

const server = read('server.js');
const accountsSource = read('accounts.js');
const mailingSource = read('mailing.js');
const statsSource = read('stats.js');
const seo = read('seo.js');
const basket = read('panier.html');
const stripe = read('stripe.js');
const paypal = read('paypal.js');
const guide = read('guide.js');
const productPage = read('product.html');
const i18n = read('onae-i18n-en.js');

assert(server.includes("urlPath === '/en'") && server.includes("sourcePath, 'en'"),
  'server.js does not register the English storefront routes');
assert(server.includes("onae-i18n-en.js?v=3") && seo.includes("onae-i18n-en.js?v=3"),
  'English translation script cache version is inconsistent');
assert(server.includes("supportedMeta") && server.includes("Location: sourcePath + query"),
  'Unsupported English pages are not redirected to their French equivalent');
assert(seo.includes("SITE + '/en/produits/'") && seo.includes("hreflang=\"en\""),
  'English product canonicals or hreflang alternates are missing');
assert(seo.includes("SITE + '/en' + (key === '/' ? '/' : key)"),
  'English static pages are not included in the sitemap logic');
assert(i18n.includes("'/cgv.html'") && i18n.includes("'/mentions-legales.html'"), 'English navigation does not include the legal pages');
assert(i18n.includes("'/serum-peptides.html'"), 'English navigation does not include the peptide serum landing page');
assert(i18n.includes('function localizeCatalog') && i18n.includes("'/en' +"),
  'English catalog localization or URL rewriting is missing');
assert(productPage.includes('location.pathname.match') && productPage.includes('localizeCatalog'),
  'Product pages do not load products from the English catalogue layer');
assert(basket.includes("lang: langPrefix ? 'en' : 'fr'") &&
       basket.includes("langPrefix + '/checkout.html?success=1"),
  'Basket does not preserve the English locale through checkout');
assert(stripe.includes("lang === 'en' ? 'en' : 'fr'") &&
       stripe.includes("langPrefix + '/checkout.html?success=1"),
  'Stripe checkout does not preserve the selected language');
assert(paypal.includes("o.lang === 'en' ? 'en-GB' : 'fr-FR'"),
  'PayPal locale is not configured from the selected language');
assert(stripe.includes("const meta = { source: 'onae_boutique', lang, gift:") &&
       paypal.includes('meta: o.meta,') && paypal.includes('metadata: p.meta || {}'),
  'PayPal capture does not retain the selected storefront language');
assert(paypal.includes("md.type !== 'shipping'") && paypal.includes("Onaé shipping|International shipping"),
  'PayPal must exclude localized shipping lines from merchandise items');
assert(stripe.includes("metadata: { type: 'shipping' }"),
  'Stripe checkout must mark shipping lines explicitly for PayPal reconciliation');


assert(stripe.includes("const m = giftcardMail(card, session.metadata && session.metadata.lang)"), 'Gift card emails do not retain the checkout language');
assert(stripe.includes("lineMetadata(li).type === 'shipping'") && stripe.includes("description.startsWith('livraison')") && stripe.includes("description === 'onaé shipping'"),
  'Order storage does not reliably exclude localized shipping lines');
assert(stripe.includes("lang: session.metadata && session.metadata.lang === 'en' ? 'en' : 'fr'"),
  'Saved orders do not retain the checkout language');
assert(guide.includes("const en = o.lang === 'en'"), 'Order confirmation email does not support English');
const orderMail = require('../guide').orderMail;
const enReceipt = orderMail({ number: 'ONTEST01', name: 'Alex Martin', email: 'alex@example.com', lang: 'en', items: [{name:'Peptide Serum', qty:1, price:39}], shipping:0, total:39 });
const frReceipt = orderMail({ number: 'ONTEST02', name: 'Alex Martin', lang: 'fr', items: [], shipping:0, total:0 });
assert(enReceipt.html.includes('<html lang="en">') && enReceipt.subject.includes('confirmed') && enReceipt.html.includes('Your ritual is being prepared'), 'English confirmation email is incomplete');
assert(frReceipt.html.includes('Votre rituel se prépare') && frReceipt.subject.includes('confirmée'), 'French confirmation email fallback was changed');
assert(enReceipt.html.includes('French edition') && enReceipt.html.includes('currently available in French') && enReceipt.text.includes('currently available in French'), 'English order email must disclose that the attached guide is still in French');


assert(server.includes("const CC_CLOSED_AT = Date.parse('2026-11-16T18:00:00+01:00')") && server.includes('Date.now() >= CC_CLOSED_AT') && server.includes("error: 'closed'"), 'Expired contest API still accepts entries after the published deadline');
assert(server.includes("requestLanguage(req)") && server.includes("mailing.autoMail(auto, email, data.name, vars, requestLanguage(req))"),
  'Server signup handlers do not pass the originating storefront language to automated emails');
assert(accountsSource.includes("mails.welcome(u.email, u.firstName, link, language)") &&
       accountsSource.includes("Confirm my email address"),
  'Account verification emails do not retain the originating storefront language');
assert(mailingSource.includes("localizeMail(m, language)") && mailingSource.includes("renderEnglish.translate(mail.subject || '')"),
  'Automated email templates are not localized through the shared English dictionary');

assert(statsSource.includes("lang: info.lang === 'en' ? 'en' : 'fr'") && statsSource.includes("replace(/^\\/en(?=\\/|$)/, '')"), 'Analytics do not normalize English routes and retain checkout language');
assert(statsSource.includes('data-lang=') && statsSource.includes('mailer.cartReminder(em, d.nm, lines, lang)'), 'Abandoned-cart follow-ups do not preserve the visitor language');
assert(mailingSource.includes('function cartReminderMail(email, name, lines, tpl, w, language)') && mailingSource.includes('cartReminderMail(x.em, x.nm || \'\', l, x.tpl || REL_DEF, x.w, x.lang)'), 'Abandoned-cart emails and previews do not use the saved locale');

assert(mailingSource.includes("function unsubPage(e, t, done, language)") &&
       mailingSource.includes("'Unsubscribe'") &&
       mailingSource.includes("q.get('lang') === 'en' ? 'en' : 'fr'"),
  'Unsubscribe confirmation page does not preserve English on display and form submission');

if (errors.length) {
  console.error('English storefront validation failed (' + errors.length + ' issue(s), ' + checks + ' checks):');
  for (const error of errors) console.error(' - ' + error);
  process.exitCode = 1;
} else {
  console.log('English storefront validation passed: ' + checks + ' checks.');
}
