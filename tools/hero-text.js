// Home hero: the two lines under the heading (from the handwritten note).
//   UR: "ضروریاتِ زندگی۔ مناسب قیمت۔ مضبوط کمیونٹی۔" + "ہمارا آغاز بنیادی ضروریات سے ..."
// Changes the first two `rise rise-4` paragraphs of the hero, in the HTML and in the Next payload.
// Safe to re-run.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const NEW = {
  en: {
    lead: 'Essentials of life. Fair prices. A strong community.',
    para: 'We are starting with the basics every home needs: atta, rice, ghee, sugar and oil. Our effort is to look after the needs of families on low incomes.',
  },
  ur: {
    lead: 'ضروریاتِ زندگی۔ مناسب قیمت۔ مضبوط کمیونٹی۔',
    para: 'ہمارا آغاز بنیادی ضروریات سے: آٹا، چاول، گھی، چینی اور تیل، جو ہر گھر کی ضرورت ہیں۔ ہماری کاوش ہے کہ غریب عوام کی ضروریات کا خیال رکھا جائے۔',
  },
};

const enc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const dec = s => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
function withStream(html, fn) {
  const chunks = [...html.matchAll(PUSH)];
  if (!chunks.length) return html;
  const stream = chunks.map(c => JSON.parse(c[1])).join(''), fixed = fn(stream);
  if (fixed === stream) return html;
  const LS = new RegExp(String.fromCharCode(0x2028), 'g'), PS = new RegExp(String.fromCharCode(0x2029), 'g');
  let first = true;
  return html.replace(PUSH, () => {
    if (!first) return 'self.__next_f.push([1,""])';
    first = false;
    return `self.__next_f.push([1,${JSON.stringify(fixed).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029')}])`;
  });
}

let n = 0;
for (const lang of ['en', 'ur']) {
  const f = path.join(ROOT, lang, 'index.html');
  let h = fs.readFileSync(f, 'utf8'), h0 = h;
  const scripts = [...h.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => [m.index, m.index + m[0].length]);
  const found = [...h.matchAll(/<p class="(rise rise-4[^"]*)">([^<]*)<\/p>/g)]
    .filter(m => !scripts.some(([a, b]) => m.index >= a && m.index < b)).slice(0, 2);
  if (found.length < 2) { console.log(lang, ': hero lines not found'); continue; }
  const want = [NEW[lang].lead, NEW[lang].para];
  const edits = [];
  found.forEach((m, k) => {
    const [all, cls, oldText] = m;
    if (dec(oldText) === want[k]) return;                      // already done
    console.log(`${lang} ${k ? 'para' : 'lead'}: "${dec(oldText).slice(0, 80)}" -> new`);
    edits.push({ index: m.index, len: all.length, html: `<p class="${cls}">${enc(want[k])}</p>`, cls, oldText: dec(oldText), newText: want[k] });
  });
  // apply HTML edits from the back so indexes stay valid
  for (const e of [...edits].reverse()) h = h.slice(0, e.index) + e.html + h.slice(e.index + e.len);
  h = withStream(h, s => {
    for (const e of edits) {
      const key = `"className":${JSON.stringify(e.cls)},"children":${JSON.stringify(e.oldText)}`;
      if (!s.includes(key)) throw new Error(`${lang}: payload text not found for ${e.cls}`);
      s = s.replace(key, `"className":${JSON.stringify(e.cls)},"children":${JSON.stringify(e.newText)}`);
    }
    return s;
  });
  if (h !== h0) { fs.writeFileSync(f, h); n++; }
}
console.log('hero text updated on', n, 'home pages');
