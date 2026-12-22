'use strict';

// Server-side counterpart of the storefront's English dictionary.
// It reuses the exact client dictionary, so first paint and hydrated UI stay consistent.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let translateText;
function getTranslator() {
  if (translateText) return translateText;
  const context = {
    location: { pathname: '/en/' },
    window: { fetch: function () { return Promise.reject(new Error('No network during dictionary setup')); } },
    document: { readyState: 'loading', addEventListener: function () {} },
  };
  const source = fs.readFileSync(path.join(__dirname, 'onae-i18n-en.js'), 'utf8');
  vm.runInNewContext(source, context, { timeout: 250, filename: 'onae-i18n-en.js' });
  if (!context.window.OnaeI18n || typeof context.window.OnaeI18n.translate !== 'function') {
    throw new Error('Unable to initialise the Onaé English dictionary');
  }
  translateText = context.window.OnaeI18n.translate;
  return translateText;
}

function localizeStructuredData(value, translate) {
  if (Array.isArray(value)) return value.map(item => localizeStructuredData(item, translate));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === 'inLanguage') out[key] = 'en-GB';
    else if (/^(?:url|@id|sameAs|image|logo|contentUrl|thumbnailUrl)$/i.test(key)) out[key] = item;
    else out[key] = typeof item === 'string' ? translate(item) : localizeStructuredData(item, translate);
  }
  return out;
}

function renderEnglish(html) {
  const translate = getTranslator();
  const preserved = [];
  const keep = value => {
    const token = '%%ONAE_EN_PRESERVE_' + preserved.length + '%%';
    preserved.push(value);
    return token;
  };

  // JSON-LD is localized as data; executable scripts and CSS are preserved byte-for-byte.
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (whole, attrs, body) => {
    if (/application\/ld\+json/i.test(attrs)) {
      try {
        const data = localizeStructuredData(JSON.parse(body), translate);
        return '<script' + attrs + '>' + JSON.stringify(data) + '</script>';
      } catch (_) { return keep(whole); }
    }
    return keep(whole);
  });
  html = html.replace(/<style\b[\s\S]*?<\/style>/gi, keep);

  // Translate visible text nodes without touching markup, scripts, styles or JSON-LD.
  html = html.replace(/>([^<>]+)</g, (whole, text) => '>' + translate(text) + '<');
  // Translate user-facing accessibility and form attributes as well.
  html = html.replace(/\b(placeholder|aria-label|title|alt|value)="([^"]*)"/gi,
    (whole, attr, value) => attr + '="' + translate(value) + '"');

  html = html.replace(/%%ONAE_EN_PRESERVE_(\d+)%%/g, (whole, index) => preserved[Number(index)] || whole);
  return html;
}

module.exports = renderEnglish;
module.exports.translate = function translateEnglishText(value) { return getTranslator()(String(value == null ? '' : value)); };
