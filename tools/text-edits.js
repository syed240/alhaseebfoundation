// Small wording changes, applied to every page (HTML text and Next payload strings alike).
// Each old text is also matched in its HTML-escaped form (an apostrophe is &#x27; in the HTML).
// Add more [old, new] pairs to EDITS as needed. Safe to re-run.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const EDITS = [
  // home: section eyebrow
  ['ہمارا پہلا قدم', 'پہلا قدم'],

  // vision (home + about): drop "ایسا"
  ['ایسا کراچی جہاں', 'کراچی جہاں'],

  // mission (home + about), from the handwritten note
  ['ہر باورچی خانے کی بنیادی ضروریات کو لاگت کے جتنا قریب ممکن ہو فروخت کرنا، ہر قیمت اس کی تاریخ کے ساتھ شائع کرنا، اور جو بات ابھی طے نہ ہو وہ صاف بتا دینا۔',
   'عوام کی عزتِ نفس کا خیال رکھتے ہوئے بنیادی ضروریات کی فراہمی کو یقینی بنانا، الحسیب فاؤنڈیشن کا اہم مشن ہے۔'],
  ["Sell the staples every kitchen needs as close to cost as we can, publish each price with the date it was set, and say so when something isn't settled yet.",
   'To make sure people get the basic necessities of life while respecting their dignity: this is the core mission of Al Haseeb Foundation.'],

  // "کھیت سے دسترخوان تک" box on the home page, from the handwritten note
  ['آٹے کی ہر بوری کا سفر گندم کے کھیت سے شروع ہوتا ہے۔ کراچی کے کسی گھر تک پہنچنے سے پہلے یہ چکی، تھوک فروش اور دکان سے گزرتی ہے، اور ہر مرحلہ قیمت بڑھاتا ہے۔ ہمارا نعرہ اسی پورے راستے کی بات کرتا ہے۔ ہم اس میں سے جو کم کر سکیں، کریں گے، تاکہ بنیادی اشیاء کم قیمت پر آپ کے دسترخوان تک پہنچیں۔',
   'غذائی اجناس کا سفر کھیت سے دسترخوان تک مختلف مراحل سے گزرتا ہے، اور ہر مرحلے پر قیمت میں اضافہ ہوتا جاتا ہے۔ ہماری کاوش ہے کہ بنیادی اشیاء کم قیمت پر آپ کے دسترخوان تک جا سکیں۔'],
  ['Every bag of atta starts in a wheat field. By the time it reaches a home in Karachi it has passed through mills, wholesalers and shops, and each step adds to the price. Our slogan is about that whole route. We want to cut what we can from it, so staples reach your dastarkhan for less.',
   'Food staples pass through many stages on their way from the field to the dastarkhan, and the price rises at every stage. Our effort is to bring basic goods to your dastarkhan at a lower price.'],
  // home products section: heading + description, from the handwritten note (5)
  ['آغاز کے لیے چار بنیادی چیزیں', 'بنیادی اشیاء'],
  ['قیمتیں تصدیق کے بعد یہاں آئیں گی۔ تب تک ہمیں پیغام بھیجیں، ہم آج کی قیمت بتا دیں گے۔', 'ہر چیز کی قیمت کی تصدیق کے بعد مناسب قیمت پر حاصل کریں۔'],
  ['Four staples to begin with', 'Basic essentials'],
  ["Prices appear here once they're confirmed. Until then, message us and we'll tell you today's price.", 'Confirm the price of each item, then get it at a fair price.'],

  // home "how it works" section heading, from the handwritten note (6): only the exact heading (HTML, then payload)
  ['>خریداری کیسے ہوتی ہے<', '>عملِ خریداری<'],
  ['\\"children\\":\\"خریداری کیسے ہوتی ہے\\"', '\\"children\\":\\"عملِ خریداری\\"'],
  ['>How buying works<', '>Buying process<'],
  ['\\"children\\":\\"How buying works\\"', '\\"children\\":\\"Buying process\\"'],

  // contact band heading at the bottom of most pages, from the handwritten note (7)
  ['کسی چیز یا قیمت کے بارے میں سوال ہے؟', 'چیز یا قیمت کے بارے میں سوال؟'],
  ['Questions about a product or a price?', 'Question about a product or price?'],

  // ...and that box's heading gets the full tagline (HTML, then payload)
  ['text-[22px] leading-[2] text-gold">کھیت سے دسترخوان تک<', 'text-[22px] leading-[2] text-gold">کھیت سے دسترخوان تک — معیار اور اعتماد<'],
  ['text-[22px] leading-[2] text-gold\\",\\"children\\":\\"کھیت سے دسترخوان تک\\"', 'text-[22px] leading-[2] text-gold\\",\\"children\\":\\"کھیت سے دسترخوان تک — معیار اور اعتماد\\"'],
];

// The tagline everywhere it stands on its own (footer, photo caption, slogan data) gets "— معیار اور اعتماد".
// Only when it is the whole text (followed by `<` or a closing quote, escaped or not), never inside a sentence
// such as "غذائی اجناس کا سفر کھیت سے دسترخوان تک مختلف مراحل ...". Already-extended taglines are left alone.
const REGEX_EDITS = [
  [/(کھیت سے دسترخوان تک)(?=<|\\*")/g, '$1 — معیار اور اعتماد'],
  [/(Khait se Dastrkhan tak)(?=<|\\*")/g, '$1 — Mayar aur Aitamad'],
];

const htmlEsc = s => s.replace(/'/g, '&#x27;');
let n = 0;
for (const lang of ['en', 'ur']) (function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    let h = fs.readFileSync(f, 'utf8'), o = h;
    for (const [a, b] of EDITS) {
      h = h.split(a).join(b);
      if (a.includes("'")) h = h.split(htmlEsc(a)).join(htmlEsc(b));
    }
    for (const [re, b] of REGEX_EDITS) h = h.replace(re, b);
    if (h !== o) { fs.writeFileSync(f, h); n++; }
  }
})(path.join(ROOT, lang));
console.log('text edits applied to', n, 'pages');
