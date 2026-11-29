// Removes Daal (دال) from the whole site: product cards, filter chip, contact option, gallery photo,
// and every sentence that listed it ("atta, ghee, cooking oil, daal and rice", "five staples" -> "four").
// Works on the server-rendered HTML and on Next's inline payload, so nothing comes back after hydration.
// Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

// 1) wording (applied to the whole file: HTML text, meta tags and payload strings alike)
const TEXT = [
  ['atta, ghee, cooking oil, daal and rice', 'atta, ghee, cooking oil and rice'],
  ['Atta, ghee, cooking oil, daal and rice', 'Atta, ghee, cooking oil and rice'],
  ['Atta, ghee, oil, daal and rice', 'Atta, ghee, oil and rice'],
  ['atta, ghee, oil, daal and rice', 'atta, ghee, oil and rice'],
  ['atta, daal and rice', 'atta and rice'],
  ['five staples', 'four staples'],
  ['Five staples', 'Four staples'],
  ['Try atta, rice or daal', 'Try atta, rice or ghee'],
  ['5 of 5 products', '4 of 4 products'],
  ['آٹا، گھی، کوکنگ آئل، دال اور چاول', 'آٹا، گھی، کوکنگ آئل اور چاول'],
  ['آٹا، گھی، تیل، دال اور چاول', 'آٹا، گھی، تیل اور چاول'],
  ['آٹا، دال اور چاول', 'آٹا اور چاول'],
  ['پانچ بنیادی', 'چار بنیادی'],
  ['5 میں سے 5 اشیاء', '4 میں سے 4 اشیاء'],
  ['مثلاً آٹا، چاول یا دال', 'مثلاً آٹا، چاول یا گھی'],
];

// string-aware matching of the JSON value that starts at s ('[' or '{'); returns index after it
function jsonEnd(t, s) {
  let depth = 0, inStr = false;
  for (let i = s; i < t.length; i++) {
    const ch = t[i];
    if (inStr) { if (ch === '\\') i++; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') { depth--; if (depth === 0) return i + 1; }
  }
  return -1;
}

// 2) the Next payload: drop data items {"id":"daal",...} and blank out elements keyed "daal"
function fixPayload(stream) {
  let changed = true;
  while (changed) {
    changed = false;
    let s = stream.indexOf('{"id":"daal"');
    if (s >= 0) {
      let e = jsonEnd(stream, s);
      if (stream[s - 1] === ',') s--; else if (stream[e] === ',') e++;
      stream = stream.slice(0, s) + stream.slice(e); changed = true; continue;
    }
    const m = /\["\$","[^"]*","daal",\{/.exec(stream);
    if (m) { const e = jsonEnd(stream, m.index); stream = stream.slice(0, m.index) + 'null' + stream.slice(e); changed = true; }
  }
  return stream;
}

// 3) the HTML: remove the smallest <li> (or other tag) that contains a marker, ignoring <script> content
function scriptRanges(h) { const r = []; for (const m of h.matchAll(/<script[\s\S]*?<\/script>/g)) r.push([m.index, m.index + m[0].length]); return r; }
function outsideScripts(h, needle) {
  const ranges = scriptRanges(h); let i = -1;
  while ((i = h.indexOf(needle, i + 1)) >= 0) if (!ranges.some(([a, b]) => i >= a && i < b)) return i;
  return -1;
}
function enclosing(h, idx, tag) {
  const openRe = new RegExp(`<${tag}[\\s>]`, 'g');
  const starts = []; let m;
  while ((m = openRe.exec(h)) && m.index < idx) starts.push(m.index);
  for (let k = starts.length - 1; k >= 0; k--) {
    const s = starts[k];
    const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, 'g'); re.lastIndex = s;
    let depth = 0, x;
    while ((x = re.exec(h))) {
      if (x[0].startsWith('</')) { depth--; if (depth === 0) { const e = x.index + x[0].length; if (e > idx) return [s, e]; break; } }
      else depth++;
    }
  }
  return null;
}
function fixHTML(h) {
  for (const needle of ['product=daal', 'products/daal.jpg', 'products%2Fdaal.jpg']) {
    for (let guard = 0; guard < 20; guard++) {
      const i = outsideScripts(h, needle);
      if (i < 0 || i < h.indexOf('<body')) break;            // head handled below
      const r = enclosing(h, i, 'li');
      if (!r) break;
      h = h.slice(0, r[0]) + h.slice(r[1]);
    }
  }
  h = h.replace(/<link[^>]*daal\.jpg[^>]*\/?>/g, '');                                   // image preload hints
  h = h.replace(/<button[^>]*>(Daal \(lentils and pulses\)|دالیں)<\/button>/g, '');      // filter chip
  h = h.replace(/<option value="daal">[^<]*<\/option>/g, '');                           // contact form
  return h;
}

// payload chunks <-> one decoded stream
const PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
function fixFile(h) {
  for (const [a, b] of TEXT) h = h.split(a).join(b);
  const chunks = [...h.matchAll(PUSH)];
  if (chunks.length) {
    const stream = chunks.map(c => JSON.parse(c[1])).join('');
    const fixed = fixPayload(stream);
    if (fixed !== stream) {
      let first = true;
      h = h.replace(PUSH, () => {
        if (!first) return 'self.__next_f.push([1,""])';
        first = false;
        const LS = new RegExp(String.fromCharCode(0x2028), 'g'), PS = new RegExp(String.fromCharCode(0x2029), 'g');
        return `self.__next_f.push([1,${JSON.stringify(fixed).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029')}])`;
      });
    }
  }
  return fixHTML(h);
}

let n = 0;
for (const lang of ['en', 'ur']) (function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    const h = fs.readFileSync(f, 'utf8'), x = fixFile(h);
    if (x !== h) { fs.writeFileSync(f, x); n++; }
  }
})(path.join(ROOT, lang));
console.log('daal removed / wording updated on', n, 'pages');

// the photo itself is no longer used anywhere
const img = path.join(ROOT, 'images', 'products', 'daal.jpg');
if (fs.existsSync(img)) { fs.unlinkSync(img); console.log('deleted images/products/daal.jpg'); }
