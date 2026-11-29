// Vercel reserves "_next/static/immutable/" for framework builds and rejects static uploads that use it.
// Rename that folder to "_next/static/assets/" and update every reference. Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const OLD = 'static/immutable', NEW = 'static/assets';

const dir = path.join(ROOT, '_next', 'static', 'immutable');
if (fs.existsSync(dir)) {
  const target = path.join(ROOT, '_next', 'static', 'assets');
  fs.rmSync(target, { recursive: true, force: true });
  fs.renameSync(dir, target);
}

let files = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (!/\.(html|js|css|json|txt|xml)$/.test(e.name)) continue;
    const h = fs.readFileSync(f, 'utf8');
    if (!h.includes(OLD)) continue;
    fs.writeFileSync(f, h.split(OLD).join(NEW)); files++;
  }
}
for (const d of ['en', 'ur', '_next']) walk(path.join(ROOT, d));
console.log('renamed _next/static/immutable -> assets; updated references in', files, 'files');
