// Founder's message (from the handwritten note "مقاصدِ عمل") on the Testimonials page,
// and its opening line on the home page "From our founders" card. HTML + Next payload. Safe to re-run.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const MSG = {
  en: {
    soon: 'Message coming soon.',
    intro: 'Al Haseeb Foundation was set up to help poor and deprived people. Its aim is to make sure that people in need can get the basic necessities of life.',
    head: 'Our aims',
    points: [
      'In the first stage, provide good-quality goods to people on low incomes at a fair price, below the wholesale rate.',
      'Make sure food staples are available to them.',
      'Take an important step against the social problems that hunger and poverty create.',
      'Good thinking, meaningful action.',
    ],
  },
  ur: {
    soon: 'پیغام جلد شامل کیا جائے گا۔',
    intro: 'غریب اور نادار لوگوں کی مدد کے لیے الحسیب فاؤنڈیشن کا قیام عمل میں لایا گیا، جس کا مقصد غریب عوام کو ضروریاتِ زندگی کی فراہمی یقینی بنانا ہے۔',
    head: 'مقاصدِ عمل',
    points: [
      'ابتدائی مراحل میں غریب عوام کو معیاری اشیاء ہول سیل سے کم اور مناسب ریٹ پر فراہم کرنا۔',
      'غذائی اجناس کی فراہمی کو یقینی بنانا۔',
      'بھوک اور افلاس سے پیدا ہونے والی معاشرتی برائیوں کے خلاف ایک اہم قدم۔',
      'بہترین سوچ، اہم اقدام۔',
    ],
  },
};

/* element builder: one tree -> HTML and matching payload */
const h = (tag, props, ...kids) => ({ tag, props: props || {}, kids: kids.flat() });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const toHTML = n => typeof n === 'string' ? esc(n)
  : `<${n.tag}${Object.entries(n.props).map(([k, v]) => ` ${k === 'className' ? 'class' : k}="${esc(v)}"`).join('')}>${n.kids.map(toHTML).join('')}</${n.tag}>`;
const toRSC = n => {
  if (typeof n === 'string') return n;
  const p = { ...n.props };
  if (n.kids.length === 1) p.children = toRSC(n.kids[0]); else if (n.kids.length > 1) p.children = n.kids.map(toRSC);
  return ['$', n.tag, null, p];
};
const P_CLASS = 'font-serif text-[18px] italic leading-8 text-muted';

function messageTree(lang) {
  const m = MSG[lang];
  return h('blockquote', { className: 'relative flex-1 fm' },
    h('p', { className: P_CLASS }, m.intro),
    h('p', { className: 'fm-head' }, m.head),
    h('ul', { className: 'fm-list' }, m.points.map(t => h('li', {}, t))));
}

// payload helpers (same approach as remove-daal.js: work on the decoded stream, write it back as one chunk)
const PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
function withStream(html, fn) {
  const chunks = [...html.matchAll(PUSH)];
  if (!chunks.length) return html;
  const stream = chunks.map(c => JSON.parse(c[1])).join('');
  const fixed = fn(stream);
  if (fixed === stream) return html;
  const LS = new RegExp(String.fromCharCode(0x2028), 'g'), PS = new RegExp(String.fromCharCode(0x2029), 'g');
  let first = true;
  return html.replace(PUSH, () => {
    if (!first) return 'self.__next_f.push([1,""])';
    first = false;
    return `self.__next_f.push([1,${JSON.stringify(fixed).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029')}])`;
  });
}
function jsonEnd(t, s) {
  let depth = 0, inStr = false;
  for (let i = s; i < t.length; i++) {
    const ch = t[i];
    if (inStr) { if (ch === '\\') i++; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true; else if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') { depth--; if (depth === 0) return i + 1; }
  }
  return -1;
}
// first occurrence outside <script> tags
function firstOutsideScripts(html, needle) {
  const ranges = [...html.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => [m.index, m.index + m[0].length]);
  let i = -1;
  while ((i = html.indexOf(needle, i + 1)) >= 0) if (!ranges.some(([a, b]) => i >= a && i < b)) return i;
  return -1;
}

let n = 0;
for (const lang of ['en', 'ur']) {
  const m = MSG[lang];

  // 1) Testimonials page: the founder's card (first card) gets the full message
  const tf = path.join(ROOT, lang, 'testimonials', 'index.html');
  let t = fs.readFileSync(tf, 'utf8'), t0 = t;
  if (!t.includes('class="relative flex-1 fm"')) {
    const oldHTML = `<blockquote class="relative flex-1"><p class="${P_CLASS}">${esc(m.soon)}</p></blockquote>`;
    const i = firstOutsideScripts(t, oldHTML);
    if (i < 0) throw new Error(`${lang}: founder card not found in testimonials HTML`);
    t = t.slice(0, i) + toHTML(messageTree(lang)) + t.slice(i + oldHTML.length);
    t = withStream(t, s => {
      const key = `["$","blockquote",null,{"className":"relative flex-1","children":["$","p",null,{"className":"${P_CLASS}","children":${JSON.stringify(m.soon)}}]}]`;
      const k = s.indexOf(key);
      if (k < 0) throw new Error(`${lang}: founder card not found in testimonials payload`);
      return s.slice(0, k) + JSON.stringify(toRSC(messageTree(lang))) + s.slice(k + key.length);
    });
  }
  if (t !== t0) { fs.writeFileSync(tf, t); n++; }

  // 2) Home page preview: the founder card (first "coming soon" message) shows the opening line
  const hf = path.join(ROOT, lang, 'index.html');
  let hh = fs.readFileSync(hf, 'utf8'), h0 = hh;
  const i = firstOutsideScripts(hh, `>${esc(m.soon)}<`);
  if (i >= 0 && !hh.includes(esc(m.intro))) {
    hh = hh.slice(0, i + 1) + esc(m.intro) + hh.slice(i + 1 + esc(m.soon).length);
    hh = withStream(hh, s => {
      const key = `"children":${JSON.stringify(m.soon)}`;
      const k = s.indexOf(key);
      return k < 0 ? s : s.slice(0, k) + `"children":${JSON.stringify(m.intro)}` + s.slice(k + key.length);
    });
  }
  if (hh !== h0) { fs.writeFileSync(hf, hh); n++; }
}
console.log('founder message applied to', n, 'pages');
