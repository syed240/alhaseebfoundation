// Adds tools/overrides.css and tools/enhance.js (scroll animations) to every mirrored page.
// Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const SITE = path.join(__dirname, '..');
fs.copyFileSync(path.join(__dirname, 'overrides.css'), path.join(SITE, 'overrides.css'));
fs.copyFileSync(path.join(__dirname, 'enhance.js'), path.join(SITE, 'enhance.js'));
const LINK = '<link rel="stylesheet" href="/overrides.css"/>';
const SCRIPT = '<script src="/enhance.js" defer=""></script>';
let n = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    let h = fs.readFileSync(f, 'utf8'), o = h;
    if (!h.includes('/overrides.css')) h = h.replace('</head>', LINK + '</head>');
    if (!h.includes('/enhance.js')) h = h.replace('</head>', SCRIPT + '</head>');
    if (h !== o) { fs.writeFileSync(f, h); n++; }
  }
}
['en', 'ur'].forEach(l => walk(path.join(SITE, l)));
console.log('patched', n, 'pages');
