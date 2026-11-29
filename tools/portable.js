// Builds ./offline : copies of every page that open by double-click (file://).
// - <script>/<link> URLs are rewritten statically (so the JS/CSS load from disk)
// - everything else (links, images, srcset, video) is fixed at runtime by a tiny script, because
//   React re-renders the DOM after loading and would otherwise bring back absolute "/..." paths.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'offline');
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, '_routes.json'), 'utf8'));

fs.rmSync(OUT, { recursive: true, force: true });

// P = relative path from the page back to the project root, e.g. "../../"
const runtime = (P, route) => `<script>
window.TURBOPACK_CHUNK_BASE_PATH=${JSON.stringify(P + '_next/')};
// On file:// Chrome throws SecurityError when Next calls history.replaceState/pushState with "/en/..." URLs,
// which makes Next show "This page couldn't load". Make those calls harmless.
['replaceState','pushState'].forEach(function(n){var o=history[n];history[n]=function(){try{return o.apply(this,arguments)}catch(e){}}});
window.addEventListener('error',function(e){if(e&&e.error&&e.error.name==='SecurityError')e.preventDefault()});
(function(P){
  var ASSET=/^\\/(_next|images|brand|videos|icon|apple-icon|overrides|enhance|favicon|robots|sitemap)/;
  function one(u){
    if(!u||u[0]!=='/'||u[1]==='/')return u;
    var m=u.match(/^\\/_next\\/image\\?url=([^&]+)/);
    if(m)return P+decodeURIComponent(m[1]).replace(/^\\//,'');
    if(ASSET.test(u))return P+u.slice(1);
    // language switcher: Next builds it from location.pathname, which on file:// is the disk path
    var sw=u.match(/^\\/(en|ur)\\/.*offline\\//);
    if(sw)return P+'offline/'+sw[1]+ROUTE.replace(/^\\/(en|ur)/,'')+'/index.html';
    if(u==='/')return P+'offline/en/index.html';
    var q='',i=u.indexOf('?'),h='',j=u.indexOf('#');
    if(j>-1){h=u.slice(j);u=u.slice(0,j)}
    i=u.indexOf('?');if(i>-1){q=u.slice(i);u=u.slice(0,i)}
    if(/^\\/(en|ur)(\\/|$)/.test(u))return P+'offline'+u.replace(/\\/$/,'')+'/index.html'+q+h;
    return u+q+h;
  }
  function list(v){return v.split(',').map(function(p){var t=p.trim().split(/\\s+/);return one(t[0])+(t[1]?' '+t[1]:'')}).join(', ')}
  var ATTRS=['href','src','srcset','poster'];
  // Rewrite at the moment an attribute is set, so no request ever goes to the filesystem root
  var setAttr=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(n,v){
    if(typeof v==='string'){
      var ln=String(n).toLowerCase();
      if(ln==='srcset'||ln==='imagesrcset')v=list(v);
      else if((ln==='src'||ln==='href'||ln==='poster')&&v[0]==='/'&&!/^(mailto|tel):/.test(v))v=one(v);
    }
    return setAttr.call(this,n,v);
  };
  [[HTMLImageElement,'src'],[HTMLSourceElement,'src'],[HTMLMediaElement,'src']].forEach(function(p){
    var d=Object.getOwnPropertyDescriptor(p[0].prototype,p[1]);
    if(d&&d.set)Object.defineProperty(p[0].prototype,p[1],{get:d.get,set:function(v){d.set.call(this,typeof v==='string'&&v[0]==='/'?one(v):v)},configurable:true});
  });
  function fixEl(el){
    if(!el.getAttribute)return;
    ATTRS.forEach(function(a){
      var v=el.getAttribute(a);if(!v||v[0]!=='/'&&a!=='srcset')return;
      if(a==='srcset'){var n=list(v);if(n!==v)el.setAttribute(a,n);return}
      if(el.tagName==='A'&&/^(mailto|tel):/.test(v))return;
      var f=one(v);if(f!==v){el.setAttribute(a,f);
        if(el.tagName==='SOURCE'&&el.parentNode&&el.parentNode.tagName==='VIDEO'){try{el.parentNode.load()}catch(e){}}}
    });
  }
  function fixTree(root){fixEl(root);if(root.querySelectorAll)root.querySelectorAll('[href],[src],[srcset],[poster]').forEach(fixEl)}
  // Active menu item. On file:// Next can't know the current page (its path is "C:/..."), so the
  // highlight it renders disappears. We mark the item for this page ourselves (styled in overrides.css).
  var ROUTE=${JSON.stringify(route)};
  function routeOf(h){var m=h&&h.match(/offline(\\/(?:en|ur)[^?#]*?)\\/index\\.html/);return m&&m[1]}
  function matches(r){return !!r&&(ROUTE===r||(r.split('/').length>2&&ROUTE.indexOf(r+'/')===0))}
  function markActive(){
    document.querySelectorAll('header nav a[href]').forEach(function(a){
      if(!matches(routeOf(a.getAttribute('href'))))return;
      a.setAttribute('data-offline-active','');
      a.setAttribute('aria-current','page');
      var li=a.closest('nav > ul > li'),b=li&&li.querySelector(':scope > button');
      if(b)b.setAttribute('data-offline-active','');
    });
  }
  function start(){
    fixTree(document.documentElement);
    markActive();
    new MutationObserver(function(ms){var nodes=false;ms.forEach(function(m){
      if(m.type==='attributes')fixEl(m.target);
      else{nodes=true;m.addedNodes.forEach(function(n){if(n.nodeType===1)fixTree(n)})}
    });if(nodes)markActive()}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:ATTRS});
  }
  // Wait until React has hydrated (touching the DOM earlier would break hydration)
  var tries=0,t=setInterval(function(){
    var b=document.querySelector('button'),
        done=b&&Object.keys(b).some(function(k){return k.indexOf('__reactProps')===0});
    if(done||++tries>150){clearInterval(t);setTimeout(start,300)}
  },100);
  // plain navigation instead of Next's client router (which needs a server)
  addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var h=a.getAttribute('href');
    if(!h||h[0]==='#'||/^(mailto:|tel:|https?:|javascript:)/i.test(h)||a.target==='_blank'||a.hasAttribute('download'))return;
    fixEl(a);e.preventDefault();e.stopImmediatePropagation();location.href=a.href;
  },true);
})(${JSON.stringify(P)});
</script>`;

let n = 0;
for (const route of routes) {
  const src = path.join(ROOT, route, 'index.html');
  if (!fs.existsSync(src)) continue;
  let html = fs.readFileSync(src, 'utf8');
  const P = '../'.repeat(route.split('/').filter(Boolean).length + 1);

  // static pass: every URL attribute gets a relative path so the first paint works without JS
  const ASSET = /^\/(_next|images|brand|videos|icon|apple-icon|overrides|enhance|favicon|robots|sitemap)/;
  const one = (u) => {
    u = u.replace(/&amp;/g, '&');
    const mm = u.match(/^\/_next\/image\?url=([^&]+)/);
    if (mm) return P + decodeURIComponent(mm[1]).replace(/^\//, '');
    if (ASSET.test(u)) return P + u.slice(1);
    if (u === '/') return P + 'offline/en/index.html';
    const [p, q] = u.split('?'); const c = p.replace(/\/$/, '');
    if (/^\/(en|ur)(\/|$)/.test(c)) return P + 'offline' + c + '/index.html' + (q ? '?' + q : '');
    return null;
  };
  html = html.replace(/(\s)(href|src|srcSet|srcset|imageSrcSet|poster)="([^"]*)"/g, (m, sp, attr, val) => {
    if (/srcset/i.test(attr)) {
      return `${sp}${attr}="${val.split(',').map(x => { const t = x.trim().split(/\s+/); return (one(t[0]) ?? t[0]) + (t[1] ? ' ' + t[1] : ''); }).join(', ')}"`;
    }
    const f = val[0] === '/' && val[1] !== '/' ? one(val) : null;
    return f ? `${sp}${attr}="${f}"` : m;
  });

  // chunk paths inside Next's inline payload must start with the chunk base path, or Turbopack
  // can't strip it and requests "/_next/..." from the filesystem root
  html = html.split('\\"/_next/static/').join('\\"' + P + '_next/static/');

  html = html.replace(/<head>/, '<head>' + runtime(P, route));
  const dest = path.join(OUT, route, 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
  n++;
}
console.log('offline pages:', n);
