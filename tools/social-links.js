// Connects the social icons (top bar, mobile menu, footer, contact page, side panel) to real accounts.
// Fill in LINKS below; an empty value leaves that icon as the dimmed "coming soon" icon.
// Works on the server-rendered HTML and on Next's inline payload, so the links survive hydration.
// Safe to run repeatedly (already-linked icons are skipped).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const LINKS = {
  facebook: '',
  instagram: 'https://www.instagram.com/alhaseebfoundation/',
  linkedin: '',
  youtube: 'https://www.youtube.com/@alhaseebfoundation_official',
  whatsapp: '',
};

// label text on the inert icons (English / Urdu) and the name shown once linked
const NAMES = {
  facebook:  { en: 'Facebook',  ur: 'فیس بک' },
  instagram: { en: 'Instagram', ur: 'انسٹاگرام' },
  linkedin:  { en: 'LinkedIn',  ur: 'لنکڈ اِن' },
  youtube:   { en: 'YouTube',   ur: 'یوٹیوب' },
  whatsapp:  { en: 'WhatsApp',  ur: 'واٹس ایپ' },
};
const SOON = { en: n => [`${n} (link coming soon)`, `${n}: link coming soon`], ur: n => [`${n} (لنک جلد)`, `${n}: لنک جلد`] };
const esc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');

function classes(cls) {
  const dark = /text-ivory\/35/.test(cls);
  return cls.replace(/\bcursor-default\b/, '').replace(/\btext-ivory\/35\b|\btext-forest\/30\b/, '').replace(/\s+/g, ' ').trim()
    + ' social-live ' + (dark ? 'social-dark' : 'social-light');
}

function patch(html, lang) {
  for (const [key, url] of Object.entries(LINKS)) {
    if (!url) continue;
    const name = NAMES[key][lang];
    const [label, title] = SOON[lang](name);
    const href = url.replace(/&/g, '&amp;');
    // server-rendered HTML
    html = html.replace(
      new RegExp(`<span role="img" aria-label="${esc(label)}" title="${esc(title)}" class="([^"]*)">(<svg[\\s\\S]*?</svg>)</span>`, 'g'),
      (m, cls, svg) => `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${name}" title="${name}" class="${classes(cls)}">${svg}</a>`);
    // Next payload (JSON inside a JS string: quotes are backslash-escaped)
    html = html.replace(
      new RegExp(String.raw`\[\\"\$\\",\\"span\\",null,\{\\"role\\":\\"img\\",\\"aria-label\\":\\"${esc(label)}\\",\\"title\\":\\"${esc(title)}\\",\\"className\\":\\"([^"\\]*)\\"`, 'g'),
      (m, cls) => String.raw`[\"$\",\"a\",null,{\"href\":\"${url}\",\"target\":\"_blank\",\"rel\":\"noopener noreferrer\",\"aria-label\":\"${name}\",\"title\":\"${name}\",\"className\":\"${classes(cls)}\"`);
  }
  return html;
}

let n = 0;
for (const lang of ['en', 'ur']) (function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    const h = fs.readFileSync(f, 'utf8'), p = patch(h, lang);
    if (p !== h) { fs.writeFileSync(f, p); n++; }
  }
})(path.join(ROOT, lang));
console.log('social links applied to', n, 'pages:', Object.entries(LINKS).filter(([, v]) => v).map(([k]) => k).join(', ') || '(none set yet)');
