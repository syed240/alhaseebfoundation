// Adds an "Our Team" page (/en/team, /ur/team) and links it from the About dropdown, mobile menu and footer.
// The page is cloned from the Testimonials page (same layout); its text lives in CONTENT below -
// edit it there (and re-run `node tools/team-page.js`) or tell Claude the real names/roles.
// Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://al-haseeb-foundation.vercel.app';

const CONTENT = {
  en: {
    label: 'Our Team', tLabel: 'Testimonials',
    title: 'Our Team | Al Haseeb Foundation', tTitle: 'Testimonials | Al Haseeb Foundation',
    desc: 'Meet the people behind Al Haseeb Foundation.', tDesc: 'Messages from the founder and co-founder of Al Haseeb Foundation.',
    eyebrow: 'Our team',
    h1: 'The people behind Al Haseeb Foundation', tH1: 'In their own words',
    lead: 'Meet the team working to keep everyday staples affordable for Karachi.', tLead: 'Messages from the people who started Al Haseeb Foundation.',
    body: 'Introduction coming soon.', tBody: 'Message coming soon.',
    langLink: 'اردو',
    teamEyebrow: 'Team', teamTitle: 'Team members',
    soonName: 'Team member', soonRole: 'Details coming soon',
  },
  ur: {
    label: 'ہماری ٹیم', tLabel: 'تاثرات',
    title: 'ہماری ٹیم | الحسیب فاؤنڈیشن', tTitle: 'تاثرات | الحسیب فاؤنڈیشن',
    desc: 'الحسیب فاؤنڈیشن کے پیچھے کام کرنے والے لوگوں سے ملیں۔', tDesc: 'الحسیب فاؤنڈیشن کے بانی اور شریک بانی کے پیغامات۔',
    eyebrow: 'ہماری ٹیم',
    h1: 'الحسیب فاؤنڈیشن کے پیچھے کام کرنے والے لوگ', tH1: 'ان کی اپنی زبانی',
    lead: 'کراچی کے لیے روزمرہ کی بنیادی اشیاء کو سستا رکھنے کے لیے کام کرنے والی ٹیم سے ملیں۔', tLead: 'الحسیب فاؤنڈیشن کی بنیاد رکھنے والوں کے پیغامات۔',
    body: 'مختصر تعارف جلد یہاں شامل کیا جائے گا۔', tBody: 'پیغام جلد شامل کیا جائے گا۔',
    langLink: 'English',
    teamEyebrow: 'ٹیم', teamTitle: 'ٹیم کے ارکان',
    soonName: 'ٹیم ممبر', soonRole: 'تفصیلات جلد',
  },
};

/* ===== The people on the page. Edit here, then run: node tools/team-page.js && node tools/portable.js =====
 * photo: path of an image in this folder, e.g. 'images/team/farida.jpg' (leave '' to show the initials)
 * links: any of facebook / instagram / linkedin / youtube / whatsapp / behance ('' = not shown)  */
const TEAM = {
  leaders: [      // shown side by side at the top, centred
    { name: { en: 'Farida Ishtiaq', ur: 'فریدہ اشتیاق' }, role: { en: 'Founder', ur: 'بانی' }, initials: 'FI', photo: '',
      links: {} },
    { name: { en: 'Syed Haseeb Bukhari', ur: 'سید حسیب بخاری' }, role: { en: 'Co-founder', ur: 'شریک بانی' }, initials: 'SB', photo: 'images/team/syed-haseeb-bukhari-square-2.webp',
      links: { linkedin: 'https://www.linkedin.com/in/shb1/', behance: 'https://www.behance.net/thesyedhasa30d' } },
  ],
  members: [      // grid below
    { name: { en: 'Syed Muhammad Hunain', ur: 'سید محمد حنین' }, role: { en: 'UI/UX Designer and Developer', ur: 'یو آئی/یو ایکس ڈیزائنر اور ڈویلپر' },
      initials: 'MH', photo: 'images/team/syed-muhammad-hunain-square.webp',
      links: { linkedin: 'https://www.linkedin.com/in/thesyedhuna13d/', behance: 'https://www.behance.net/thesyedhuna13d' } },
    { name: { en: 'Syed Hamza Bukhari', ur: 'سید حمزہ بخاری' }, role: { en: 'Website Manager', ur: 'ویب سائٹ مینیجر' },
      initials: 'HB', photo: 'images/team/syed-hamza-bukhari-square-2.webp',
      links: { linkedin: 'https://www.linkedin.com/in/syedhamzabukhari', behance: 'https://www.behance.net/syedhamzabukhari123' } },
    { name: { en: 'Syed Muhammad Arish', ur: 'سید محمد عارش' }, role: { en: 'Ads Manager', ur: 'ایڈز مینیجر' },
      initials: 'MA', photo: 'images/team/syed-muhammad-arish-square.webp', links: { linkedin: '', behance: '' } },   // links still to come
  ],
  placeholders: 3, // the grid is filled up to this many cards with "coming soon" cards
};

const rd = f => fs.readFileSync(f, 'utf8');
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const esc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');

// the inactive (not-current-page) look of a nav link
function inactive(a) {
  return a.replace(/ aria-current="page"/, '')
    .replace(/class="flex min-h-11 [^"]*"/, 'class="flex min-h-11 items-center px-4 text-[15px] text-ink hover:bg-ivory hover:text-forest"')
    .replace(/class="flex min-h-12 [^"]*"/, 'class="flex min-h-12 items-center gap-3 text-[17px] text-ink"')
    .replace(/<span aria-hidden="true" class="h-5 w-0\.5 bg-gold"><\/span>/, '');
}

// add the "Our Team" entry after every Testimonials entry (HTML + Next payload)
function addNav(html, lang) {
  const c = CONTENT[lang];
  if (html.includes(`href="/${lang}/team"`)) return html;                       // already done

  // server-rendered <li><a href=".../testimonials">...</a></li> (dropdown, mobile menu, footer)
  const liRe = new RegExp(`<li><a [^>]*href="/${lang}/testimonials"[^>]*>[\\s\\S]*?</a></li>`, 'g');
  html = html.replace(liRe, t => {
    const mk = x => x.replace(`/${lang}/testimonials`, `/${lang}/team`).replace(new RegExp(`${esc(c.tLabel)}</a>`), `${c.label}</a>`);
    return t + mk(inactive(t));
  });

  // header nav data: entries:[{label:About,children:[About Us, Testimonials]}]
  const entry = `{\\"href\\":\\"/${lang}/testimonials\\",\\"label\\":\\"${c.tLabel}\\"}`;
  html = html.split(entry).join(entry + `,{\\"href\\":\\"/${lang}/team\\",\\"label\\":\\"${c.label}\\"}`);

  // footer quick links in the payload
  const fRe = new RegExp(String.raw`\[\\"\$\\",\\"li\\",\\"/${lang}/testimonials\\",\{\\"children\\":\[\\"\$\\",\\"(\$L\d+)\\",null,\{\\"href\\":\\"/${lang}/testimonials\\",\\"className\\":\\"([^"\\]*)\\",\\"children\\":\\"${esc(c.tLabel)}\\"\}\]\}\]`, 'g');
  html = html.replace(fRe, (m, ref, cls) =>
    m + `,[\\"$\\",\\"li\\",\\"/${lang}/team\\",{\\"children\\":[\\"$\\",\\"${ref}\\",null,{\\"href\\":\\"/${lang}/team\\",\\"className\\":\\"${cls}\\",\\"children\\":\\"${c.label}\\"}]}]`);
  return html;
}

// clone the (nav-updated) testimonials page into the team page
function makeTeam(t, lang) {
  const c = CONTENT[lang];
  // nav: on the team page "Our Team" is the current page, "Testimonials" is not
  const pairRe = new RegExp(`(<li><a [^>]*href="/${lang}/testimonials"[^>]*>[\\s\\S]*?</a></li>)(<li><a [^>]*href="/${lang}/team"[^>]*>[\\s\\S]*?</a></li>)`, 'g');
  t = t.replace(pairRe, (m, tt) =>
    inactive(tt) + tt.replace(`/${lang}/testimonials`, `/${lang}/team`).replace(new RegExp(`${esc(c.tLabel)}</a>`), `${c.label}</a>`));

  const all = (a, b) => { t = t.split(a).join(b); };
  all(c.tTitle, c.title);
  all(c.tDesc, c.desc);
  all(`content="${c.tLabel}"`, `content="${c.label}"`);                              // og:title, twitter:title
  all(`\\"content\\":\\"${c.tLabel}\\"`, `\\"content\\":\\"${c.label}\\"`);
  all(c.tH1, c.h1);
  all(c.tLead, c.lead);
  all(c.tBody, c.body);
  all(`</span>${c.tLabel}</p>`, `</span>${c.eyebrow}</p>`);                          // eyebrow (HTML)
  t = t.replace(new RegExp(String.raw`(bg-gold\\"\}\],\\")${esc(c.tLabel)}(\\"\])`), `$1${c.eyebrow}$2`); // eyebrow (payload)
  all('text-gold/30">”</span>', 'text-gold/30"></span>');                           // no quote mark on team cards
  all('\\"children\\":\\"”\\"', '\\"children\\":\\"\\"');
  // canonical / alternate / og:url
  for (const l of ['en', 'ur']) all(`${SITE}/${l}/testimonials`, `${SITE}/${l}/team`);
  // language switcher link
  t = t.replace(/href="\/(en|ur)\/testimonials">(اردو|English)/g, 'href="/$1/team">$2');
  // route segment in the Next payload
  all('\\"testimonials\\"', '\\"team\\"');

  // replace the two testimonial cards with the team layout (leaders on top, members grid below)
  return replaceCards(t, teamTree(lang));
}

/* ---------- tiny element builder: one tree -> server HTML and the matching Next payload ---------- */
const h = (tag, props, ...kids) => ({ tag, props: props || {}, kids: kids.flat().filter(k => k !== null && k !== undefined && k !== false) });
const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const VOID = new Set(['img', 'path', 'circle', 'rect', 'br']);
function toHTML(n) {
  if (typeof n === 'string') return escText(n);
  const attrs = Object.entries(n.props).map(([k, v]) => ` ${k === 'className' ? 'class' : k === 'strokeWidth' ? 'stroke-width' : k === 'strokeLinecap' ? 'stroke-linecap' : k === 'strokeLinejoin' ? 'stroke-linejoin' : k === 'fillRule' ? 'fill-rule' : k === 'clipRule' ? 'clip-rule' : k}="${escText(v)}"`).join('');
  if (VOID.has(n.tag) && !n.kids.length) return n.tag === 'img' ? `<img${attrs}/>` : `<${n.tag}${attrs}></${n.tag}>`;
  return `<${n.tag}${attrs}>${n.kids.map(toHTML).join('')}</${n.tag}>`;
}
function toRSC(n) {
  if (typeof n === 'string') return n;
  const props = { ...n.props };
  if (n.kids.length === 1) props.children = toRSC(n.kids[0]);
  else if (n.kids.length > 1) props.children = n.kids.map(toRSC);
  return ['$', n.tag, null, props];
}

// social icons: take the exact icons the site already uses (from the English home page)
function socialIcons() {
  const src = rd(path.join(ROOT, 'en', 'index.html'));
  const out = {};
  for (const [key, label] of [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['whatsapp', 'WhatsApp']]) {
    const m = src.match(new RegExp(`aria-label="${label}[^"]*"[^>]*>(<svg[\\s\\S]*?</svg>)`));
    if (m) out[key] = parseSvg(m[1]);
  }
  // Behance is not used elsewhere on the site, so its icon is defined here
  out.behance = parseSvg('<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M7.8 11.3c.9-.4 1.6-1.2 1.6-2.4 0-2.2-1.6-3-3.6-3H0v12.2h6.1c2.3 0 4.3-1.1 4.3-3.6 0-1.6-.9-2.8-2.6-3.2zM2.7 8h2.6c1 0 1.7.3 1.7 1.3 0 1-.7 1.4-1.6 1.4H2.7V8zm2.9 8H2.7v-3.2h3c1.2 0 1.9.5 1.9 1.7 0 1.2-.9 1.5-2 1.5zM21.5 7.3h-6V8.8h6V7.3zM18.6 10c-2.9 0-4.8 2-4.8 4.7 0 2.8 1.8 4.7 4.8 4.7 2.3 0 3.8-1 4.5-3.2h-2.3c-.3.8-1.2 1.3-2.1 1.3-1.5 0-2.3-.9-2.3-2.4H23.3c.2-2.9-1.4-5.1-4.7-5.1zm-2.2 4c.1-1.2.9-2 2.1-2 1.3 0 1.9.8 2 2h-4.1z"></path></svg>');
  return out;
}
function parseSvg(s) {                    // small parser for the site's simple <svg><path/>...</svg> icons
  const camel = k => k.startsWith('aria-') || k.startsWith('data-') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const stack = [{ kids: [] }];
  const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g; let m;
  while ((m = re.exec(s))) {
    if (m[1]) {                            // closing tag: only pops if it closes the open element (</path> after a void <path> is ignored)
      if (stack.length > 1 && stack[stack.length - 1].tag === m[2]) { const node = stack.pop(); stack[stack.length - 1].kids.push(node); }
      continue;
    }
    const props = {}; m[3].replace(/([\w:-]+)="([^"]*)"/g, (_, k, v) => { props[k === 'class' ? 'className' : camel(k)] = v; });
    const node = { tag: m[2], props, kids: [] };
    if (m[4] || VOID.has(m[2])) stack[stack.length - 1].kids.push(node); else stack.push(node);
  }
  const svg = stack[0].kids[0];
  svg.props.width = '16'; svg.props.height = '16';
  return svg;
}

function teamTree(lang) {
  const c = CONTENT[lang], icons = socialIcons();
  const NET = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', whatsapp: 'WhatsApp', behance: 'Behance' };
  const url = (k, v) => k === 'whatsapp' && !/^https?:/.test(v) ? 'https://wa.me/' + v.replace(/\D/g, '') : (/^https?:\/\//.test(v) ? v : 'https://' + v.replace(/^\/+/, ''));
  const photo = (p, cls) => p.photo
    ? h('img', { src: '/' + p.photo.replace(/^\//, ''), alt: p.name ? p.name[lang] : '', width: '160', height: '160', loading: 'lazy', decoding: 'async', className: cls })
    : h('span', { className: cls + ' tm-initials', 'aria-hidden': 'true' }, p.initials || '');
  const socials = (p, demo) => {
    // every key listed in links gets an icon: a real link when filled in, a "link coming soon" icon when ''
    const keys = Object.keys(p.links || {}).filter(k => icons[k]);
    if (demo) return h('div', { className: 'tm-social tm-social-soon', 'aria-hidden': 'true' },
      ['facebook', 'instagram', 'linkedin'].filter(k => icons[k]).map(k => h('span', {}, icons[k])));
    if (!keys.length) return null;
    const soon = lang === 'ur' ? 'لنک جلد' : 'link coming soon';
    return h('div', { className: 'tm-social' }, keys.map(k => p.links[k]
      ? h('a', { href: url(k, p.links[k]), target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${p.name[lang]}: ${NET[k]}`, title: NET[k] }, icons[k])
      : h('span', { className: 'tm-link-soon', role: 'img', 'aria-label': `${NET[k]} (${soon})`, title: `${NET[k]}: ${soon}` }, icons[k])));
  };
  const card = (p, kind, demo) => h('div', { className: `tm-card tm-${kind} rounded-2xl` },
    photo(p, `tm-photo tm-photo-${kind}`),
    h('p', { className: 'tm-name' }, demo ? c.soonName : p.name[lang]),
    h('p', { className: 'tm-role' }, demo ? c.soonRole : p.role[lang]),
    socials(p, demo));

  const members = TEAM.members.map(p => card(p, 'member'))
    .concat(Array.from({ length: Math.max(0, TEAM.placeholders - TEAM.members.length) }, () => card({ initials: '' }, 'member', true)));

  return h('div', { className: 'tm' },
    h('div', { className: 'tm-leaders tm-grid' }, TEAM.leaders.map(p => card(p, 'lead'))),
    h('div', { className: 'tm-head' },
      h('p', { className: 'eyebrow flex items-center gap-3 tm-eyebrow' }, h('span', { 'aria-hidden': 'true', className: 'h-px w-8 bg-gold' }), c.teamEyebrow),
      h('h2', { className: 'h2 mt-2' }, c.teamTitle)),
    h('div', { className: 'tm-members tm-grid' }, members));
}

// swap the testimonial cards list (<ul class="grid gap-5 md:grid-cols-2">) in the HTML and in the payload
function replaceCards(html, tree) {
  const OPEN = '<ul class="grid gap-5 md:grid-cols-2">';
  const a = html.indexOf(OPEN);
  if (a < 0) throw new Error('team: card list not found in HTML');
  const b = html.indexOf('</ul>', a) + 5;
  html = html.slice(0, a) + toHTML(tree) + html.slice(b);

  // payload chunks: self.__next_f.push([1,"<json-escaped text>"])
  let done = false;
  html = html.replace(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g, (m, lit) => {
    if (done || !lit.includes('grid gap-5 md:grid-cols-2')) return m;
    const raw = JSON.parse(lit);
    const key = '["$","ul",null,{"className":"grid gap-5 md:grid-cols-2"';
    const s = raw.indexOf(key);
    if (s < 0) return m;
    // find the end of this JSON array (string-aware bracket matching)
    let depth = 0, i = s, inStr = false;
    for (; i < raw.length; i++) {
      const ch = raw[i];
      if (inStr) { if (ch === '\\') i++; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true; else if (ch === '[') depth++; else if (ch === ']') { depth--; if (depth === 0) break; }
    }
    const out = raw.slice(0, s) + JSON.stringify(toRSC(tree)) + raw.slice(i + 1);
    done = true;
    return `self.__next_f.push([1,${JSON.stringify(out).replace(/</g, '\\u003c')}])`;
  });
  if (!done) throw new Error('team: card list not found in payload');
  return html;
}

for (const lang of ['en', 'ur']) {
  // 1) nav entry on every page
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      if (e.name !== 'index.html') continue;
      const h = rd(f), n = addNav(h, lang);
      if (n !== h) wr(f, n);
    }
  })(path.join(ROOT, lang));
  // 2) the page itself
  wr(path.join(ROOT, lang, 'team', 'index.html'), makeTeam(rd(path.join(ROOT, lang, 'testimonials', 'index.html')), lang));
}

// routes list (used by the offline build) and sitemap
const rf = path.join(ROOT, '_routes.json');
if (fs.existsSync(rf)) {
  const r = new Set(JSON.parse(rd(rf))); r.add('/en/team'); r.add('/ur/team');
  wr(rf, JSON.stringify([...r].sort(), null, 2));
}
const sf = path.join(ROOT, 'sitemap.xml');
if (fs.existsSync(sf)) {
  let s = rd(sf);
  if (!s.includes('/en/team')) {
    const blocks = s.match(/<url>[\s\S]*?<\/url>/g) || [];
    const add = blocks.filter(b => /<loc>[^<]*\/(en|ur)\/testimonials<\/loc>/.test(b))
      .map(b => b.split('/testimonials').join('/team')).join('\n');
    s = s.replace('</urlset>', add + '\n</urlset>');
    wr(sf, s);
  }
}
console.log('team page ready: /en/team and /ur/team');
