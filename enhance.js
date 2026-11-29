/* Al Haseeb Foundation - site-wide scroll animations.
 * Content below the first screen fades/slides in as it scrolls into view, staggered inside grids.
 * Uses the Web Animations API only: it never changes the page's HTML attributes, so React
 * hydration is not affected. Blocks the site already animates itself are left alone.
 * Does nothing when the visitor prefers reduced motion.
 */
/* ---- Fast page links: open internal pages directly.
 * Next.js would first try to fetch page data from a server (which this static copy does not have),
 * wait for that to fail and only then load the page. Going straight there is quicker and lets the
 * browser's page transition (see overrides.css) play. */
(function () {
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    var url; try { url = new URL(a.href, location.href); } catch (_) { return; }
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (url.pathname === location.pathname && url.search === location.search) return;  // same page / #anchor
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = url.href;
  }, true);
})();

/* ---- Smooth mouse-wheel scrolling (desktop mouse wheels only; trackpads, touch, keyboard stay native) ---- */
(function () {
  if (window.matchMedia && (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches)) return;
  var target = scrollY, current = scrollY, running = false;
  function maxY() { return document.documentElement.scrollHeight - innerHeight; }
  function innerScroller(el, dy) {          // let scrollable boxes (menus, text areas) scroll themselves
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
    }
    return false;
  }
  function locked() {
    var h = getComputedStyle(document.documentElement).overflowY, b = getComputedStyle(document.body).overflowY;
    return h === 'hidden' || b === 'hidden';
  }
  function loop() {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.5) { current = target; running = false; }
    window.scrollTo({ top: current, behavior: 'instant' });
    if (running) requestAnimationFrame(loop);
  }
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (Math.abs(dy) < 40 || dy % 1 !== 0) return;        // small / fractional deltas = trackpad: keep native
    if (locked() || innerScroller(e.target, dy)) return;
    e.preventDefault();
    if (!running) { current = scrollY; target = scrollY; }
    target = Math.max(0, Math.min(maxY(), target + dy));
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: false });
  addEventListener('scroll', function () { if (!running) { target = current = scrollY; } }, { passive: true });
})();

(function () {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var LEAF = /^(P|H1|H2|H3|H4|H5|H6|IMG|PICTURE|FIGURE|ARTICLE|FORM|BLOCKQUOTE|A|BUTTON|VIDEO|IFRAME|TABLE|LABEL|SVG)$/;
  var done = new WeakSet();

  // the site's own reveal component drives these with inline opacity/transition styles
  function managed(el) { var s = el.getAttribute && el.getAttribute('style'); return !!s && /opacity|transition/.test(s); }
  function hasManaged(el) { var all = el.querySelectorAll('[style]'); for (var i = 0; i < all.length; i++) if (managed(all[i])) return true; return false; }
  function skip(el) {
    if (el.nodeType !== 1 || el.getAttribute('aria-hidden') === 'true') return true;
    if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|BR)$/.test(el.tagName)) return true;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.99) return true;
    if (cs.position === 'fixed' || cs.position === 'absolute') return true;
    var r = el.getBoundingClientRect();
    return r.width < 2 || r.height < 2;
  }
  function isGrid(el) {
    var c = String(el.className || '');
    return el.children.length > 1 && (/\bgrid\b|flex-wrap|\bspace-y-/.test(c) || ((el.tagName === 'UL' || el.tagName === 'OL') && el.children.length > 1));
  }
  function isCard(el) { return /\brounded-(lg|xl|2xl)\b/.test(String(el.className || '')); }

  var units = [];
  function add(el, kind) { if (!done.has(el)) { done.add(el); units.push({ el: el, kind: kind }); } }

  function collect(el, depth) {
    if (skip(el) || managed(el)) return;
    var kids = Array.prototype.filter.call(el.children, function (c) { return !skip(c); });
    if (hasManaged(el)) { kids.forEach(function (c) { collect(c, depth + 1); }); return; }
    if (isGrid(el)) {
      kids.forEach(function (c) { add(c, /aspect-(square|video|\[)/.test(String(c.className || '')) ? 'zoom' : 'card'); });
      return;
    }
    if (LEAF.test(el.tagName.toUpperCase()) || isCard(el) || !kids.length || depth >= 4) { add(el, el.tagName === 'IMG' ? 'zoom' : 'up'); return; }
    if (kids.length === 1 || /container-site|max-w-/.test(String(el.className || ''))) { kids.forEach(function (c) { collect(c, depth + 1); }); return; }
    kids.forEach(function (c) { collect(c, depth + 1); });
  }

  function frames(kind) {
    if (kind === 'zoom') return [{ opacity: 0, scale: '0.94' }, { opacity: 1, scale: '1' }];
    if (kind === 'card') return [{ opacity: 0, translate: '0 32px', scale: '0.98' }, { opacity: 1, translate: '0 0', scale: '1' }];
    return [{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }];
  }

  function play(list) {
    var perParent = new Map();
    list.forEach(function (u) {
      var p = u.el.parentElement, i = perParent.get(p) || 0;
      perParent.set(p, i + 1);
      var delay = Math.min(i * 90, 540);
      u.el.animate(frames(u.kind), { duration: u.kind === 'up' ? 650 : 750, delay: delay, easing: EASE, fill: 'backwards' });
      // gold eyebrow lines draw themselves
      var lines = u.el.querySelectorAll ? u.el.querySelectorAll('.eyebrow > span[aria-hidden="true"]') : [];
      for (var k = 0; k < lines.length; k++) {
        lines[k].animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 700, delay: delay + 250, easing: EASE, fill: 'backwards' });
      }
    });
  }

  function start() {
    var roots = [];
    document.querySelectorAll('main > section, main > div').forEach(function (s) {
      if (s.querySelector('.rise')) return;               // home hero already has its own entrance
      roots.push(s);
    });
    roots.forEach(function (s) { Array.prototype.forEach.call(s.children, function (c) { collect(c, 0); }); });
    var foot = document.querySelector('footer');
    if (foot) Array.prototype.forEach.call(foot.children, function (c) { collect(c, 0); });

    var fold = window.innerHeight * 0.92;
    var io = new IntersectionObserver(function (entries) {
      var hits = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { io.unobserve(e.target); return e.target; });
      if (!hits.length) return;
      hits.sort(function (a, b) { return a.compareDocumentPosition(b) & 2 ? 1 : -1; });
      play(hits.map(function (el) { return units.find(function (u) { return u.el === el; }); }).filter(Boolean));
    }, { rootMargin: '0px 0px 12% 0px', threshold: 0 });

    units.forEach(function (u) {
      if (u.el.getBoundingClientRect().top < fold) return;  // already on screen: leave it as is
      io.observe(u.el);
    });
  }

  // wait until React has hydrated the page (touching it earlier is not needed and keeps things simple)
  var tries = 0, t = setInterval(function () {
    var b = document.querySelector('button');
    var ok = b && Object.keys(b).some(function (k) { return k.indexOf('__reactProps') === 0; });
    if (ok || ++tries > 60) { clearInterval(t); requestAnimationFrame(start); }
  }, 100);
})();
