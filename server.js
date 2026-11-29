// Serves ./site with the same URL structure as the original (Next.js) site.
//   node server.js   ->  http://localhost:5173   (/ redirects to /en)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname;
const PRIVATE = ['/tools', '/v1-handmade', '/.claude', '/server.js', '/start.bat', '/vercel.json', '/node_modules'];
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json',
};
const send = (res, code, body, headers = {}) => { res.writeHead(code, headers); res.end(body); };
const safe = p => { const f = path.join(ROOT, p); return f.startsWith(ROOT) ? f : null; };

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  if (p === '/') return send(res, 307, '', { Location: '/en' });
  // Next.js client-side navigation asks for RSC payloads; answer 404 so it falls back to a normal page load.
  if (u.searchParams.has('_rsc') || req.headers['rsc']) return send(res, 404, 'Not found');
  // image optimiser: serve the original file
  if (p === '/_next/image') p = decodeURIComponent(u.searchParams.get('url') || '');
  p = p.replace(/\/$/, '');
  if (PRIVATE.some(x => p === x || p.startsWith(x + '/'))) return send(res, 404, 'Not found');
  const candidates = [p, path.join(p, 'index.html')];
  for (const c of candidates) {
    const f = safe(c);
    if (f && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const ext = path.extname(f).toLowerCase();
      return send(res, 200, fs.readFileSync(f), { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    }
  }
  const nf = safe('/en/404.html');
  send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
}).listen(process.env.PORT || 5173, () => console.log('http://localhost:' + (process.env.PORT || 5173)));
