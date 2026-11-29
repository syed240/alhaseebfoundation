// Generates all inner pages (EN + UR) and wires the homepages' links to them.
// Run: node build.js
const fs = require('fs'), path = require('path');
const BASE = 'https://al-haseeb-foundation.vercel.app';
const BADGE = BASE + '/brand/al-haseeb-badge.png';
const PHONE1 = '+92 333 3461751', PHONE2 = '+92 312 0368465';

const NAV = [
  ['home', 'Home', 'ہوم'], ['about', 'About Us', 'ہمارے بارے میں'], ['testimonials', 'Testimonials', 'تاثرات'],
  ['essentials', 'Our Essentials', 'ہماری اشیاء'], ['how-it-works', 'How It Works', 'طریقۂ کار'], ['news', 'News', 'خبریں'],
  ['media', 'Media Updates', 'میڈیا'], ['gallery', 'Gallery', 'گیلری'], ['contact', 'Contact', 'رابطہ'],
];
const file = (lang, key) => key === 'home' ? (lang === 'ur' ? 'ur.html' : 'index.html') : (lang === 'ur' ? 'ur-' : '') + key + '.html';

const PRODUCTS = [
  { id: 'atta', cat: 'atta', img: 'atta', en: 'Atta', ur: 'آٹا', catEn: 'Atta (wheat flour)', catUr: 'آٹا', sizes: [5, 10, 20], unit: 'kg',
    dEn: "Wheat flour for roti and paratha. We'll list the grade and the mill once they're confirmed.",
    dUr: 'روٹی اور پراٹھے کے لیے گندم کا آٹا۔ معیار اور چکی کا نام تصدیق کے بعد درج کیا جائے گا۔' },
  { id: 'ghee', cat: 'ghee', img: 'ghee', en: 'Ghee', ur: 'گھی', catEn: 'Ghee', catUr: 'گھی', sizes: [1, 2.5, 5], unit: 'kg',
    dEn: 'Ghee for daily cooking. Type and brand to be listed once confirmed.', dUr: 'روزمرہ کھانا پکانے کے لیے گھی۔ قسم اور برانڈ تصدیق کے بعد درج ہوں گے۔' },
  { id: 'oil', cat: 'oil', img: 'oil', en: 'Cooking oil', ur: 'کوکنگ آئل', catEn: 'Cooking oil', catUr: 'کوکنگ آئل', sizes: [1, 3, 5], unit: 'l',
    dEn: 'For frying and everyday cooking. Type and brand to be listed once confirmed.', dUr: 'تلنے اور روزمرہ کھانا پکانے کے لیے۔ قسم اور برانڈ تصدیق کے بعد درج ہوں گے۔' },
  { id: 'daal', cat: 'daal', img: 'daal', en: 'Daal', ur: 'دال', catEn: 'Daal (lentils and pulses)', catUr: 'دالیں', sizes: [1, 5], unit: 'kg',
    dEn: "Lentils and pulses. We'll list which varieties we carry (masoor, moong, chana and so on) once confirmed.",
    dUr: 'دالیں۔ کون سی اقسام دستیاب ہوں گی (مسور، مونگ، چنا وغیرہ)، یہ تصدیق کے بعد بتایا جائے گا۔' },
  { id: 'rice', cat: 'rice', img: 'rice', en: 'Rice', ur: 'چاول', catEn: 'Rice', catUr: 'چاول', sizes: [1, 5, 10], unit: 'kg',
    dEn: 'Rice for everyday meals. Variety and grade to be listed once confirmed.', dUr: 'روزمرہ کھانوں کے لیے چاول۔ قسم اور معیار کی تفصیل تصدیق کے بعد درج کی جائے گی۔' },
];

function build(lang) {
  const ur = lang === 'ur';
  const L = (en, u) => ur ? u : en;
  const sizeTxt = (n, u) => ur ? `${n} ${u === 'kg' ? 'کلو' : 'لیٹر'}` : (u === 'kg' ? `${n} kg` : `${n} ${n === 1 ? 'litre' : 'litres'}`);
  const arrow = ur ? '←' : '→';
  const other = lang === 'ur' ? 'en' : 'ur';

  const shell = (key, title, bodyHtml, opts = {}) => {
    const nav = NAV.map(([k, en, u]) => `<a href="${file(lang, k)}"${k === key ? ' class="active" aria-current="page"' : ''}>${L(en, u)}</a>`).join('\n      ');
    const links = NAV.map(([k, en, u]) => `<li><a href="${file(lang, k)}">${L(en, u)}</a></li>`).join('');
    return `<!doctype html>
<html lang="${lang}"${ur ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | ${L('Al Haseeb Foundation', 'الحسیب فاؤنڈیشن')}</title>
<link rel="stylesheet" href="styles.css">
</head>
<body${ur ? ' class="rtl"' : ''}>
<a class="skip" href="#main">${L('Skip to main content', 'مرکزی مواد پر جائیں')}</a>
<div class="topbar"><div class="wrap topbar-in">
  <span dir="ltr">${PHONE1}</span><span dir="ltr">${PHONE2}</span>
  <span class="addr">${L('House No. 36/E/27, Korangi No. 6, Karachi, Pakistan', 'مکان نمبر 36/E/27، کورنگی نمبر 6، کراچی، پاکستان')}</span>
  <a href="${file(other, key)}" class="lang">${ur ? 'English' : 'اردو'}</a>
</div></div>
<header class="site-header"><div class="wrap header-in">
  <a href="${file(lang, 'home')}" class="brand"><img src="${BADGE}" alt="" width="40" height="40"><span>${L('Al Haseeb Foundation', 'الحسیب فاؤنڈیشن')}</span></a>
  <nav id="nav" class="nav">
      ${nav}
  </nav>
  <a href="${file(lang, 'donate')}" class="btn btn-gold">${L('Donate Now', 'عطیہ دیں')}</a>
  <button class="menu" aria-label="${L('Menu', 'مینو')}" onclick="document.getElementById('nav').classList.toggle('open')">☰</button>
</div></header>
<main id="main">
${bodyHtml}
${opts.noCta ? '' : cta(opts.ctaTitle)}
</main>
<footer class="dark footer">
  <div class="wrap fgrid">
    <div>
      <h3>${L('Al Haseeb Foundation', 'الحسیب فاؤنڈیشن')}</h3>
      <p class="urdu gold">کھیت سے دسترخوان تک</p>
      <p>${L('A Karachi community organisation, starting with everyday food staples at fair prices.', 'کراچی کی ایک کمیونٹی تنظیم، جو روزمرہ کی خوراکی اشیاء مناسب قیمت پر فراہم کرنے سے آغاز کر رہی ہے۔')}</p>
    </div>
    <div><p class="eyebrow gold small">${L('Quick links', 'فوری لنکس')}</p><ul>${links}</ul></div>
    <div>
      <p class="eyebrow gold small">${L('Contact', 'رابطہ')}</p>
      <p>${L('Head office', 'مرکزی دفتر')}<br>${L('House No. 36/E/27, Korangi No. 6, Karachi, Pakistan', 'مکان نمبر 36/E/27، کورنگی نمبر 6، کراچی، پاکستان')}</p>
      <p dir="ltr" class="num">${PHONE1}<br>${PHONE2}</p>
      <a href="${file(lang, 'donate')}" class="btn btn-gold">${L('Donate Now', 'عطیہ دیں')}</a>
    </div>
  </div>
  <div class="wrap copy">© 2026 ${L('Al Haseeb Foundation.', 'الحسیب فاؤنڈیشن۔')}</div>
</footer>
<script src="page.js"></script>
</body>
</html>
`;
  };

  const cta = (t) => `<section class="dark cta-band"><div class="wrap narrow center">
  <h2>${t || L('Questions about a product or a price?', 'کسی چیز یا قیمت کے بارے میں سوال ہے؟')}</h2>
  <p>${L("Tell us what you need and how much. We're based in Karachi and reply to every enquiry.", 'بتائیں آپ کو کیا اور کتنا چاہیے۔ ہم کراچی میں ہیں اور ہر پیغام کا جواب دیتے ہیں۔')}</p>
  <p class="muted-l">${L('Working across different areas of Karachi', 'کراچی کے مختلف علاقوں میں سرگرم')}</p>
  <div class="cta center"><a href="${file(lang, 'contact')}" class="btn btn-gold">${L('Contact Us', 'ہم سے رابطہ کریں')}</a>
  <a href="${file(lang, 'essentials')}" class="btn btn-ghost">${L('Explore Essentials', 'اشیاء دیکھیں')}</a></div></div></section>`;

  const hero = (eyebrow, h1, lead) => `<section class="page-hero dark"><div class="wrap narrow">
  <p class="eyebrow gold">${eyebrow}</p><h1>${h1}</h1>${lead ? `<p class="lead2">${lead}</p>` : ''}</div></section>`;
  const sec = (inner, cls = '') => `<section class="section ${cls}"><div class="wrap">${inner}</div></section>`;

  const pages = {};

  // ---------- About
  pages.about = shell('about', L('About Us', 'ہمارے بارے میں'),
    hero(L('About us', 'ہمارے بارے میں'), L('About Al Haseeb Foundation', 'الحسیب فاؤنڈیشن کا تعارف'),
      L("Al Haseeb Foundation is a community organisation based in Karachi. We're starting with one thing: selling everyday food staples at prices families can manage, and telling people upfront what's confirmed and what isn't.",
        'الحسیب فاؤنڈیشن کراچی میں قائم ایک کمیونٹی ادارہ ہے۔ ہم ایک کام سے آغاز کر رہے ہیں: روزمرہ کی بنیادی اشیائے خورونوش ایسی قیمت پر فروخت کرنا جو گھرانوں کی پہنچ میں ہو، اور صاف بتانا کہ کیا طے ہو چکا ہے اور کیا ابھی باقی ہے۔')) +
    sec(`<div class="grid2">
      <div class="card"><p class="eyebrow">${L('Our vision', 'ہمارا وژن')}</p><p class="big2">${L("A Karachi where every household can put atta, daal and rice on the dastarkhan without stretching the month's budget.", 'ایسا کراچی جہاں ہر گھر مہینے کا بجٹ کھینچے بغیر آٹا، دال اور چاول اپنے دسترخوان پر رکھ سکے۔')}</p></div>
      <div class="card"><p class="eyebrow">${L('Our mission', 'ہمارا مشن')}</p><p>${L("Sell the staples every kitchen needs as close to cost as we can, publish each price with the date it was set, and say so when something isn't settled yet.", 'ہر باورچی خانے کی بنیادی ضروریات کو لاگت کے جتنا قریب ممکن ہو فروخت کرنا، ہر قیمت اس کی تاریخ کے ساتھ شائع کرنا، اور جو بات ابھی طے نہ ہو وہ صاف بتا دینا۔')}</p></div>
    </div>`) +
    sec(`<h2>${L('How we work', 'ہمارا طریقۂ کار')}</h2><div class="grid4">
      <div class="card"><h3>${L('Pricing', 'قیمت')}</h3><p>${L("We aim to sell below the going wholesale rate wherever our costs allow. Any comparison we publish will be dated and like for like.", 'جہاں ہمارے اخراجات اجازت دیں، ہماری کوشش ہے کہ رائج تھوک نرخ سے کم پر فروخت کریں۔ جو بھی موازنہ ہم شائع کریں گے وہ تاریخ کے ساتھ اور ایک جیسی چیزوں کا ہوگا۔')}</p></div>
      <div class="card"><h3>${L('Information', 'معلومات')}</h3><p>${L("Prices, pack sizes and stock go on this website with dates. If we don't know something yet, the page says so.", 'قیمتیں، پیک سائز اور اسٹاک تاریخ کے ساتھ اسی ویب سائٹ پر آتے ہیں۔ جو بات ہمیں ابھی معلوم نہیں، صفحے پر وہی لکھا ہوتا ہے۔')}</p></div>
      <div class="card"><h3>${L('How we treat customers', 'خریداروں کے ساتھ رویہ')}</h3><p>${L("Anyone can buy from us. We don't ask people to explain their circumstances.", 'کوئی بھی ہم سے خرید سکتا ہے۔ ہم کسی سے اس کے حالات کی وضاحت نہیں مانگتے۔')}</p></div>
      <div class="card"><h3>${L("Where we're starting", 'آغاز کہاں سے')}</h3><p>${L("Food staples come first. If we take on other programmes later, they'll be announced here once they're running.", 'پہلے خوراک کی بنیادی اشیاء۔ اگر آگے چل کر ہم کوئی اور پروگرام شروع کریں تو وہ چالو ہونے کے بعد یہاں بتایا جائے گا۔')}</p></div>
    </div>`, 'white') +
    sec(`<h2>${L('Operations', 'انتظامات')}</h2><div class="grid3">
      <div class="card"><h3>${L('Location', 'مقام')}</h3><p>${L('Working across different areas of Karachi', 'کراچی کے مختلف علاقوں میں سرگرم')}</p><p class="muted">${L('Hours and collection points will be added once confirmed.', 'اوقات اور وصولی کے مقامات تصدیق کے بعد شامل کیے جائیں گے۔')}</p></div>
      <div class="card"><h3>${L('Team', 'ٹیم')}</h3><p>${L("We'll introduce the team here soon.", 'ٹیم کا تعارف جلد یہاں دیا جائے گا۔')}</p></div>
      <div class="card"><h3>${L('Registration', 'رجسٹریشن')}</h3><p>${L('Registration details will be added here once available.', 'رجسٹریشن کی تفصیلات دستیاب ہونے پر یہاں دی جائیں گی۔')}</p></div>
    </div>`));

  // ---------- Testimonials
  pages.testimonials = shell('testimonials', L('Testimonials', 'تاثرات'),
    hero(L('Testimonials', 'تاثرات'), L('In their own words', 'ان کی اپنی زبانی'), L('Messages from the people who started Al Haseeb Foundation.', 'الحسیب فاؤنڈیشن کی بنیاد رکھنے والوں کے پیغامات۔')) +
    sec(`<div class="grid2">
      <blockquote class="card"><span class="q">”</span><p>${L('Message coming soon.', 'پیغام جلد شامل کیا جائے گا۔')}</p><cite>${L('Founder, Al Haseeb Foundation', 'بانی، الحسیب فاؤنڈیشن')}</cite></blockquote>
      <blockquote class="card"><span class="q">”</span><p>${L('Message coming soon.', 'پیغام جلد شامل کیا جائے گا۔')}</p><cite>${L('Co-founder, Al Haseeb Foundation', 'شریک بانی، الحسیب فاؤنڈیشن')}</cite></blockquote>
    </div>`));

  // ---------- Essentials
  const prodCards = PRODUCTS.map(p => `<article class="prod" data-name="${(p.en + ' ' + p.ur).toLowerCase()}" data-cat="${p.cat}" data-stock="tbc">
    <img src="${BASE}/images/products/${p.img}.jpg" alt="${L(p.en, p.ur)}" loading="lazy">
    <div class="b">
      <span class="st">${L('Stock to be confirmed', 'اسٹاک کی تصدیق باقی ہے')}</span>
      <h3>${L(p.en, p.ur)}</h3>
      <span class="ur urdu"${ur ? ' dir="ltr"' : ''}>${L(p.ur, p.en)}</span>
      <p class="pd">${L(p.dEn, p.dUr)}</p>
      <small>${L('Pack sizes', 'پیک سائز')}</small>
      <div class="chips">${p.sizes.map(s => `<span>${sizeTxt(s, p.unit)}</span>`).join('')}</div>
      <small class="note">${L('Proposed pack sizes, to be confirmed', 'مجوزہ پیک سائز، ابھی طے ہونا باقی ہے')}</small>
      <span class="price">${L('Contact for current price', 'موجودہ قیمت کے لیے رابطہ کریں')}</span>
      <a class="btn" href="${file(lang, 'contact')}?product=${p.id}">${L('Enquire About This Product', 'اس چیز کے بارے میں پوچھیں')}</a>
    </div></article>`).join('');
  pages.essentials = shell('essentials', L('Our Essentials', 'ہماری اشیاء'),
    hero(L('Our essentials', 'ہماری اشیاء'), L('Everyday food essentials', 'روزمرہ اشیائے خورونوش'),
      L("Everything we plan to sell, with pack sizes and stock status. If a price isn't shown, it hasn't been confirmed yet. Ask us for the current one.", 'وہ تمام چیزیں جو ہم فروخت کرنے کا ارادہ رکھتے ہیں، پیک سائز اور اسٹاک کی صورتحال کے ساتھ۔ جس چیز کی قیمت نظر نہ آئے، وہ ابھی طے نہیں ہوئی۔ موجودہ قیمت کے لیے ہم سے پوچھیں۔')) +
    sec(`<form class="filters" onsubmit="return false">
      <label>${L('Search', 'تلاش')}<input type="search" id="f-q" placeholder="${L('Atta, rice…', 'آٹا، چاول…')}"></label>
      <label>${L('Stock', 'اسٹاک')}<select id="f-stock"><option value="">${L('Any', 'کوئی بھی')}</option><option value="tbc">${L('Stock to be confirmed', 'اسٹاک کی تصدیق باقی ہے')}</option></select></label>
      <label>${L('Category', 'زمرہ')}<select id="f-cat"><option value="">${L('All', 'سب')}</option>${PRODUCTS.map(p => `<option value="${p.cat}">${L(p.catEn, p.catUr)}</option>`).join('')}</select></label>
    </form>
    <p class="muted" id="f-count" data-tpl="${L('{n} of {t} products', '{t} میں سے {n} اشیاء')}"></p>
    <div class="grid5" id="plist">${prodCards}</div>
    <p class="empty" id="f-empty" hidden>${L('No products match.', 'کوئی چیز نہیں ملی۔')}</p>`, 'alt') +
    sec(`<div class="card narrow"><h3>${L('About our prices', 'ہماری قیمتوں کے بارے میں')}</h3><ul class="list">
      <li>${L('Each price shows the date it was set.', 'ہر قیمت کے ساتھ وہ تاریخ لکھی ہوتی ہے جب وہ طے ہوئی۔')}</li>
      <li>${L('Market prices move, so please confirm before you buy.', 'بازار کے نرخ بدلتے رہتے ہیں، اس لیے خریدنے سے پہلے تصدیق کر لیں۔')}</li>
      <li>${L("We'll only compare our price with wholesale when the comparison is dated and like for like: same grade, brand, pack size, area and quantity.", 'تھوک نرخ سے موازنہ صرف تب دکھائیں گے جب وہ تاریخ کے ساتھ اور ایک جیسی چیز کا ہو: وہی معیار، برانڈ، پیک سائز، علاقہ اور مقدار۔')}</li>
      <li>${L("There's no online checkout yet. To buy, send an enquiry.", 'ابھی آن لائن خریداری کی سہولت نہیں۔ خریدنے کے لیے پیغام بھیجیں۔')}</li></ul></div>`));

  // ---------- How it works
  const steps = [
    ['Look through the essentials', 'اشیاء دیکھیں', "See what we stock, the pack sizes and what's available right now.", 'دیکھیں ہمارے پاس کیا ہے، کون سے پیک سائز ہیں اور اس وقت کیا دستیاب ہے۔'],
    ["Check today's price", 'آج کی قیمت معلوم کریں', 'Prices move with the market, so each one carries the date it was set. Ask if you\'re unsure.', 'قیمتیں بازار کے ساتھ بدلتی ہیں، اس لیے ہر قیمت کے ساتھ اس کی تاریخ درج ہے۔ شک ہو تو پوچھ لیں۔'],
    ['Send us an enquiry', 'پیغام بھیجیں', "Tell us what you need and how much. We'll reply with what we can supply.", 'بتائیں آپ کو کیا اور کتنا چاہیے۔ ہم بتائیں گے کہ ہم کیا فراہم کر سکتے ہیں۔'],
    ['Collect or receive your order', 'آرڈر وصول کریں', "We'll confirm where to collect it, or whether delivery is possible to your area.", 'ہم بتائیں گے کہ آرڈر کہاں سے لینا ہے، یا آپ کے علاقے میں ترسیل ممکن ہے یا نہیں۔'],
  ];
  pages['how-it-works'] = shell('how-it-works', L('How It Works', 'طریقۂ کار'),
    hero(L('How it works', 'طریقۂ کار'), L('How buying from us works', 'ہم سے خریداری کیسے ہوتی ہے'),
      L("This is the process we're planning. It may change before launch, and we'll update this page when it's final.", 'یہ ہمارا مجوزہ طریقہ ہے۔ آغاز سے پہلے اس میں تبدیلی ہو سکتی ہے، اور حتمی ہونے پر یہ صفحہ اپ ڈیٹ کر دیا جائے گا۔')) +
    sec(`<p class="eyebrow small">${L('Proposed process, still being finalised', 'مجوزہ طریقہ، ابھی طے ہو رہا ہے')}</p><ol class="steps">${steps.map((s, i) => `<li><span>${i + 1}</span><h3>${L(s[0], s[1])}</h3><p>${L(s[2], s[3])}</p></li>`).join('')}</ol>`) +
    sec(`<div class="card narrow"><h3>${L('Not confirmed yet', 'ابھی طے نہیں ہوا')}</h3><p>${L("We won't promise these until they're settled:", 'جب تک یہ باتیں طے نہ ہوں، ہم ان کا وعدہ نہیں کرتے:')}</p><ul class="list">
      <li>${L('Which areas of Karachi we deliver to', 'کراچی کے کن علاقوں میں ترسیل ہوگی')}</li><li>${L('Delivery charges', 'ترسیل کے اخراجات')}</li>
      <li>${L('Collection points and timings', 'وصولی کے مقامات اور اوقات')}</li><li>${L('Payment methods', 'ادائیگی کے طریقے')}</li>
      <li>${L('Minimum or maximum order sizes', 'آرڈر کی کم سے کم یا زیادہ سے زیادہ مقدار')}</li></ul></div>`, 'white'),
    { ctaTitle: L('Want to ask about something?', 'کچھ پوچھنا چاہتے ہیں؟') });

  // ---------- News
  pages.news = shell('news', L('Latest News', 'تازہ خبریں'),
    hero(L('Latest news', 'تازہ خبریں'), L('News and stories', 'خبریں اور کہانیاں'), L('Announcements, stock news and stories from the foundation.', 'فاؤنڈیشن کے اعلانات، اسٹاک کی خبریں اور کہانیاں۔')) +
    sec(`<article class="card news"><p class="tag">${L('News · Sample', 'خبر · نمونہ')}</p><time>${L('16 November 2026', '16 نومبر، 2026')}</time>
      <h3>${L("Al Haseeb Foundation's website is live", 'الحسیب فاؤنڈیشن کی ویب سائٹ لائیو ہو گئی')}</h3>
      <p>${L("Our new website shows the five staples we're starting with, how buying will work, and how to reach our office in Korangi.", 'ہماری نئی ویب سائٹ پر وہ پانچ بنیادی اشیاء، خریداری کا طریقہ اور کورنگی میں ہمارے دفتر سے رابطے کی تفصیل موجود ہے۔')}</p>
      <a href="${file(lang, 'news')}" class="link">${L('Read more', 'مزید پڑھیں')} ${arrow}</a></article>`));

  // ---------- Media & Gallery
  const GAL = [['site/banner', 'Khait se Dastrkhan tak', 'کھیت سے دسترخوان تک'], ['products/atta', 'Atta', 'آٹا'], ['products/rice', 'Rice', 'چاول'], ['products/daal', 'Daal', 'دال'], ['products/ghee', 'Ghee', 'گھی'], ['products/oil', 'Cooking oil', 'کوکنگ آئل']];
  const galHtml = `<div class="grid3 gal">${GAL.map(g => `<figure class="gimg"><img src="${BASE}/images/${g[0]}.jpg" alt="${L(g[1], g[2])}" loading="lazy" data-full="${BASE}/images/${g[0]}.jpg"><figcaption>${L('Sample image', 'نمونے کی تصویر')}: ${L(g[1], g[2])}</figcaption></figure>`).join('')}</div>`;
  pages.media = shell('media', L('Media', 'میڈیا'),
    hero(L('Media', 'میڈیا'), L('Media centre', 'میڈیا سینٹر'), L('Press coverage, announcements, videos and photos.', 'اخبارات میں کوریج، اعلانات، ویڈیوز اور تصاویر۔')) +
    sec(`<h2>${L('Media updates', 'میڈیا اپ ڈیٹس')}</h2><p class="muted">${L('Press coverage and announcements will be listed here.', 'اخبارات کی کوریج اور اعلانات یہاں درج کیے جائیں گے۔')}</p>`) +
    sec(`<h2>${L('Videos', 'ویڈیوز')}</h2><div class="grid3">${[1, 2, 3].map(() => `<div class="video">${L('Video coming soon', 'ویڈیو جلد آ رہی ہے')}</div>`).join('')}</div>`, 'white') +
    sec(`<h2>${L('Photo gallery', 'تصویری گیلری')}</h2>${galHtml}<p><a class="link" href="${file(lang, 'gallery')}">${L('Open the gallery', 'گیلری کھولیں')} ${arrow}</a></p>`));
  pages.gallery = shell('gallery', L('Gallery', 'گیلری'),
    hero(L('Media', 'میڈیا'), L('Photo gallery', 'تصویری گیلری'), L('Photos from the foundation. Tap a photo to see it larger.', 'فاؤنڈیشن کی تصاویر۔ بڑی تصویر دیکھنے کے لیے اس پر ٹیپ کریں۔')) + sec(galHtml));

  // ---------- Contact
  pages.contact = shell('contact', L('Contact', 'رابطہ'),
    hero(L('Contact', 'رابطہ'), L('Get in touch', 'ہم سے رابطہ کریں'), L("Ask about a product, a quantity, stock or how to buy. We're based in Karachi.", 'کسی چیز، مقدار، اسٹاک یا خریداری کے طریقے کے بارے میں پوچھیں۔ ہم کراچی میں ہیں۔')) +
    sec(`<div class="two top">
      <form class="card form" id="contact-form" novalidate>
        <h2>${L('Send an enquiry', 'پیغام بھیجیں')}</h2>
        <p class="tag">${L('Demo form', 'آزمائشی فارم')}</p>
        <p class="muted">${L("This form isn't connected yet. It checks your details but doesn't send anything.", 'یہ فارم ابھی منسلک نہیں ہے۔ یہ آپ کی تفصیلات جانچتا ہے لیکن کچھ بھیجتا نہیں۔')}</p>
        <p class="muted small">${L('Fields marked * are required.', '* والے خانے لازمی ہیں۔')}</p>
        <label>${L('Name *', 'نام *')}<input name="name" required></label>
        <label>${L('Phone or email *', 'فون یا ای میل *')}<input name="contact" required><small>${L('So we can reply to you.', 'تاکہ ہم آپ کو جواب دے سکیں۔')}</small></label>
        <label>${L('Product *', 'چیز *')}<select name="product" id="c-product" required><option value="">${L('Choose a product', 'چیز منتخب کریں')}</option>
          ${PRODUCTS.map(p => `<option value="${p.id}">${L(p.en, p.ur)}</option>`).join('')}
          <option value="several">${L('Several products', 'ایک سے زیادہ اشیاء')}</option><option value="general">${L('General question', 'عمومی سوال')}</option></select></label>
        <label>${L('Quantity (optional)', 'مقدار (اختیاری)')}<input name="qty" placeholder="${L('For example: 2 × 10 kg atta', 'مثلاً: 2 × 10 کلو آٹا')}"></label>
        <label>${L('Message *', 'پیغام *')}<textarea name="msg" rows="4" required></textarea></label>
        <button class="btn btn-gold" type="submit">${L('Check enquiry (demo)', 'پیغام جانچیں (آزمائشی)')}</button>
        <p class="form-msg" id="c-msg" role="status"></p>
        <p class="muted small">${L('We only use your details to reply to you.', 'ہم آپ کی تفصیلات صرف جواب دینے کے لیے استعمال کرتے ہیں۔')}</p>
      </form>
      <aside class="card">
        <h2>${L('Contact details', 'رابطے کی تفصیلات')}</h2>
        <h3>${L('Head office', 'مرکزی دفتر')}</h3><p>${L('House No. 36/E/27, Korangi No. 6, Karachi, Pakistan', 'مکان نمبر 36/E/27، کورنگی نمبر 6، کراچی، پاکستان')}</p>
        <p><a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Korangi+No.+6+Karachi">Google Maps</a></p>
        <h3>${L('Phone', 'فون')}</h3><p dir="ltr" class="num"><a href="tel:+923333461751">${PHONE1}</a><br><a href="tel:+923120368465">${PHONE2}</a></p>
        <h3>${L('Follow us', 'ہمیں فالو کریں')}</h3>
        <p><a href="${file(lang, 'donate')}" class="btn btn-gold">${L('Donate Now', 'عطیہ دیں')}</a></p>
        <p class="muted small">${L('We never ask for card or bank details by phone or message. To donate, use our Donate page.', 'ہم فون یا پیغام پر کبھی کارڈ یا بینک کی تفصیلات نہیں مانگتے۔ عطیہ دینے کے لیے ہمارا عطیہ صفحہ استعمال کریں۔')}</p>
      </aside></div>`), { noCta: true });

  // ---------- Donate
  const causes = [['need', 'Where it\'s needed most', 'جہاں سب سے زیادہ ضرورت ہو', 'Lets the foundation put your gift where it does the most good.', 'فاؤنڈیشن آپ کا عطیہ وہاں لگائے گی جہاں اس کا سب سے زیادہ فائدہ ہو۔'],
    ['food', 'Food essentials', 'اشیائے خورونوش', 'Helps keep atta, ghee, oil, daal and rice affordable for families in Karachi.', 'کراچی کے گھرانوں کے لیے آٹا، گھی، تیل، دال اور چاول کو سستا رکھنے میں مدد۔'],
    ['zakat', 'Zakat', 'زکوٰۃ', 'Kept separate and spent only on Zakat-eligible support.', 'الگ رکھی جاتی ہے اور صرف زکوٰۃ کے مستحق کاموں پر خرچ ہوتی ہے۔'],
    ['sadaqah', 'Sadaqah', 'صدقہ', "General charity for the foundation's community work.", 'فاؤنڈیشن کے کمیونٹی کاموں کے لیے عمومی صدقہ۔']];
  const countries = [['PK', 'Pakistan', 'پاکستان'], ['AE', 'United Arab Emirates', 'متحدہ عرب امارات'], ['SA', 'Saudi Arabia', 'سعودی عرب'], ['GB', 'United Kingdom', 'برطانیہ'], ['US', 'United States', 'امریکہ'], ['CA', 'Canada', 'کینیڈا'], ['AU', 'Australia', 'آسٹریلیا'], ['QA', 'Qatar', 'قطر'], ['KW', 'Kuwait', 'کویت'], ['OM', 'Oman', 'عمان'], ['BH', 'Bahrain', 'بحرین'], ['DE', 'Germany', 'جرمنی'], ['XX', 'Other country', 'کوئی اور ملک']];
  pages.donate = shell('donate', L('Donate', 'عطیہ'),
    hero(L('Donate', 'عطیہ'), L('Support Al Haseeb Foundation', 'الحسیب فاؤنڈیشن کا ساتھ دیں'), L("Choose what you'd like to support, where you're giving from, and how much. It takes about a minute.", 'منتخب کریں کہ آپ کس کام میں مدد کرنا چاہتے ہیں، کہاں سے عطیہ دے رہے ہیں اور کتنا۔ اس میں تقریباً ایک منٹ لگتا ہے۔')) +
    sec(`<div class="two top"><form class="card form" id="donate-form" novalidate>
      <h2><span class="n">1</span>${L("Choose what you'd like to support", 'منتخب کریں آپ کس چیز میں مدد کرنا چاہتے ہیں')}</h2>
      <div class="opts">${causes.map((c, i) => `<label class="opt"><input type="radio" name="cause" value="${c[0]}" data-label="${L(c[1], c[2])}"${i === 0 ? ' checked' : ''}><span><b>${L(c[1], c[2])}</b><small>${L(c[3], c[4])}</small></span></label>`).join('')}</div>
      <h2><span class="n">2</span>${L('Donation', 'عطیہ')}</h2>
      <div class="row3">
        <label>${L('Select your country', 'اپنا ملک منتخب کریں')}<select id="d-country">${countries.map(c => `<option value="${c[0]}">${L(c[1], c[2])}</option>`).join('')}</select></label>
        <label>${L('Currency', 'کرنسی')}<select id="d-cur">${['PKR', 'USD', 'GBP', 'EUR', 'AED', 'SAR', 'CAD', 'AUD'].map(c => `<option>${c}</option>`).join('')}</select></label>
      </div>
      <p class="lbl">${L('Donation type', 'عطیے کی قسم')}</p>
      <div class="seg" id="d-type"><button type="button" class="on" data-v="once">${L('One-time', 'ایک بار')}</button><button type="button" data-v="monthly">${L('Monthly', 'ماہانہ')}</button></div>
      <p class="lbl">${L('Select an amount', 'رقم منتخب کریں')}</p>
      <div class="seg amts" id="d-amts"></div>
      <label id="d-other-wrap" hidden>${L('Other amount', 'دیگر رقم')}<input type="number" min="1" id="d-other" inputmode="numeric"></label>
      <h2><span class="n">3</span>${L('Your details', 'آپ کی تفصیلات')}</h2>
      <label>${L('Full name *', 'پورا نام *')}<input name="name" required></label>
      <label>${L('Email *', 'ای میل *')}<input name="email" type="email" required></label>
      <label>${L('Phone (optional)', 'فون (اختیاری)')}<input name="phone" type="tel"></label>
      <label class="chk"><input type="checkbox" name="anon"> ${L('Keep my donation anonymous', 'میرا عطیہ گمنام رکھیں')}</label>
      <p class="summary" id="d-sum"></p>
      <button class="btn btn-gold" type="submit">${L('Continue to payment', 'ادائیگی کی طرف بڑھیں')}</button>
      <p class="form-msg" id="d-msg" role="status"></p>
      <p class="muted small">${L("We never ask for card or bank details on this page. Payment happens on the payment provider's secure page.", 'اس صفحے پر ہم کبھی کارڈ یا بینک کی تفصیلات نہیں مانگتے۔ ادائیگی پیمنٹ فراہم کنندہ کے محفوظ صفحے پر ہوتی ہے۔')}</p>
    </form>
    <aside class="stack">
      <div class="card"><h3>${L('Where your gift goes', 'آپ کا عطیہ کہاں جاتا ہے')}</h3>
        <p>${L("Donations support the foundation's community work in Karachi, starting with keeping everyday food staples affordable.", 'عطیات کراچی میں فاؤنڈیشن کے کمیونٹی کاموں میں لگتے ہیں، جن کا آغاز روزمرہ اشیائے خورونوش کو سستا رکھنے سے ہو رہا ہے۔')}</p>
        <p>${L('Zakat is kept separate from other donations and spent only on Zakat-eligible support.', 'زکوٰۃ دیگر عطیات سے الگ رکھی جاتی ہے اور صرف زکوٰۃ کے مستحق کاموں پر خرچ ہوتی ہے۔')}</p></div>
      <div class="card"><h3>${L('Prefer to give in person?', 'خود آ کر عطیہ دینا چاہتے ہیں؟')}</h3>
        <p>${L('Call', 'فون کریں')} <span dir="ltr">${PHONE1}</span> ${L('or visit our head office.', 'یا ہمارے مرکزی دفتر تشریف لائیں۔')}</p>
        <p dir="ltr" class="num">${PHONE1}<br>${PHONE2}</p>
        <p>${L('House No. 36/E/27, Korangi No. 6, Karachi, Pakistan', 'مکان نمبر 36/E/27، کورنگی نمبر 6، کراچی، پاکستان')}</p></div>
    </aside></div>`), { noCta: true });

  return pages;
}

const out = __dirname;
let count = 0;
for (const lang of ['en', 'ur']) {
  const pages = build(lang);
  for (const [key, html] of Object.entries(pages)) { fs.writeFileSync(path.join(out, file(lang, key)), html, 'utf8'); count++; }
}

// Wire homepage anchors to the new pages
const map = { about: 'about', testimonials: 'testimonials', essentials: 'essentials', how: 'how-it-works', news: 'news', media: 'media', gallery: 'gallery', contact: 'contact', donate: 'donate' };
for (const lang of ['en', 'ur']) {
  const f = path.join(out, file(lang, 'home'));
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/href="#(about|testimonials|essentials|how|news|media|gallery|contact|donate)"/g, (_, k) => `href="${file(lang, map[k])}"`);
  fs.writeFileSync(f, h, 'utf8');
}
console.log('Generated', count, 'pages');
