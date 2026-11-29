// Replaces the X (Twitter) social icon with YouTube in every mirrored page (HTML + Next inline payload).
// Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const X_PATH = 'M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z';
const YT_PATH = 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z';

const swaps = [
  [X_PATH, YT_PATH],
  ['X (Twitter)', 'YouTube'],
  ['ایکس (ٹوئٹر)', 'یوٹیوب'],
];

let files = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    let h = fs.readFileSync(f, 'utf8'), o = h;
    for (const [a, b] of swaps) h = h.split(a).join(b);
    if (h !== o) { fs.writeFileSync(f, h); files++; }
  }
})(ROOT === path.join(__dirname, '..') ? path.join(ROOT, 'en') : ROOT);
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    let h = fs.readFileSync(f, 'utf8'), o = h;
    for (const [a, b] of swaps) h = h.split(a).join(b);
    if (h !== o) { fs.writeFileSync(f, h); files++; }
  }
})(path.join(ROOT, 'ur'));
console.log('youtube icon applied to', files, 'pages');
