// Mirrors the published site into ./site keeping the exact URL structure.
// Usage: node tools/mirror.js [origin]
const fs = require('fs'), path = require('path');
const ORIGIN = (process.argv[2] || 'https://al-haseeb-foundation.vercel.app').replace(/\/$/, '');
const OUT = path.join(__dirname, '..'); // project root = the deployable site
const UA = { 'user-agent': 'site-mirror/1.0' };

const saved = new Set(), missing = new Set();
const ensure = f => fs.mkdirSync(path.dirname(f), { recursive: true });
async function get(url) {
  const r = await fetch(ORIGIN + url, { headers: UA, redirect: 'follow' });
  if (!r.ok) return null;
  return Buffer.from(await r.arrayBuffer());
}
function saveAsset(url, buf) {
  const f = path.join(OUT, decodeURIComponent(url.split('?')[0]));
  ensure(f); fs.writeFileSync(f, buf); saved.add(url);
}
const decode = s => s.replace(/&amp;/g, '&');

async function main() {
  // only remove what this script generates, never the project's own files
  for (const d of ['en', 'ur', '_next', 'images', 'brand', 'videos']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
  // 1. crawl routes
  const routes = new Set(['/en', '/ur']), queue = ['/en', '/ur'], pages = {};
  while (queue.length) {
    const r = queue.shift();
    const buf = await get(r);
    if (!buf) { missing.add(r); continue; }
    const html = buf.toString('utf8'); pages[r] = html;
    const f = path.join(OUT, r, 'index.html'); ensure(f); fs.writeFileSync(f, html);
    for (const m of html.matchAll(/href="(\/(?:en|ur)[^"#?]*)/g)) {
      const link = m[1].replace(/\/$/, '');
      if (!routes.has(link)) { routes.add(link); queue.push(link); }
    }
  }
  console.log('routes:', [...routes].sort().join(' '));

  // 2. collect asset URLs from all html
  const assets = new Set();
  const scan = text => {
    for (const m of text.matchAll(/\/_next\/static\/[\w/.\-~%]+\.[a-z0-9]+/g)) assets.add(m[0]);
    for (const m of text.matchAll(/static\/immutable\/[\w/.\-~%]+\.(?:js|css|woff2?|png|jpe?g|svg|webp|avif)/g)) assets.add('/_next/' + m[0]);
    for (const m of text.matchAll(/(?:\.\.\/|\/)media\/([\w.\-~%]+\.(?:woff2?|ttf|otf|png|jpe?g|svg|webp|avif))/g)) assets.add('/_next/static/immutable/media/' + m[1]);
    for (const m of text.matchAll(/\/(?:images|brand|videos|fonts)\/[\w/.\-%]+\.[a-z0-9]+/g)) assets.add(m[0]);
    for (const m of text.matchAll(/\/_next\/image\?url=([^&"')\s]+)/g)) assets.add(decodeURIComponent(decode(m[1])));
    for (const m of text.matchAll(/\/(?:icon|apple-icon|favicon)[\w.\-]*\.(?:png|ico|svg)/g)) assets.add(m[0]);
  };
  Object.values(pages).forEach(scan);
  for (const u of ['/favicon.ico', '/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/icon.png', '/apple-icon.png']) assets.add(u);

  // 3. fetch assets, scanning js/css for more
  const todo = [...assets], done = new Set();
  while (todo.length) {
    const u = todo.shift(); if (done.has(u)) continue; done.add(u);
    const buf = await get(u);
    if (!buf) { missing.add(u); continue; }
    saveAsset(u, buf);
    if (/\.(js|css)$/.test(u)) {
      const before = new Set(assets); scan(buf.toString('utf8'));
      for (const a of assets) if (!before.has(a) && !done.has(a)) todo.push(a);
    }
  }
  console.log('saved', saved.size, 'assets');
  console.log('not found (ok if icons/sitemap):', [...missing].join(' '));
  fs.writeFileSync(path.join(OUT, '_routes.json'), JSON.stringify([...routes].sort(), null, 2));
}
main().then(() => { require('./patch.js'); require('./youtube.js'); require('./team-page.js'); require('./hero-tagline.js'); require('./footer.js'); require('./social-links.js'); require('./remove-daal.js'); require('./founder-message.js'); require('./hero-text.js'); require('./text-edits.js'); require('./rename-immutable.js'); require('./portable.js'); }).catch(e => { console.error(e); process.exit(1); });
