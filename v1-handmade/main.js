const BASE = 'https://al-haseeb-foundation.vercel.app';
const ur = document.documentElement.lang === 'ur';
const T = ur
  ? { stock: 'اسٹاک کی تصدیق باقی ہے', pack: 'پیک سائز', price: 'موجودہ قیمت کے لیے رابطہ کریں', ask: 'پوچھیں' }
  : { stock: 'Stock to be confirmed', pack: 'Pack sizes', price: 'Contact for current price', ask: 'Enquire' };
const products = [
  { name: 'Atta', ur: 'آٹا', img: 'atta', sizes: [5, 10, 20], unit: 'kg' },
  { name: 'Ghee', ur: 'گھی', img: 'ghee', sizes: [1, 2.5, 5], unit: 'kg' },
  { name: 'Cooking oil', ur: 'کوکنگ آئل', img: 'oil', sizes: [1, 3, 5], unit: 'l' },
  { name: 'Daal', ur: 'دال', img: 'daal', sizes: [1, 5], unit: 'kg' },
  { name: 'Rice', ur: 'چاول', img: 'rice', sizes: [1, 5, 10], unit: 'kg' },
];
const unit = (n, u) => ur ? `${n} ${u === 'kg' ? 'کلو' : 'لیٹر'}`
  : u === 'kg' ? `${n} kg` : `${n} ${n === 1 ? 'litre' : 'litres'}`;
document.getElementById('products').innerHTML = products.map(p => `
  <article class="prod">
    <img src="${BASE}/images/products/${p.img}.jpg" alt="${ur ? p.ur : p.name}" loading="lazy">
    <div class="b">
      <span class="st">${T.stock}</span>
      <h3>${ur ? p.ur : p.name}</h3>
      <span class="ur urdu" lang="${ur ? 'en' : 'ur'}" ${ur ? 'dir="ltr"' : ''}>${ur ? p.name : p.ur}</span>
      <small>${T.pack}</small>
      <div class="chips">${p.sizes.map(s => `<span>${unit(s, p.unit)}</span>`).join('')}</div>
      <span class="price">${T.price}</span>
      <a class="btn" href="tel:+923333461751">${T.ask}</a>
    </div>
  </article>`).join('');
document.getElementById('gal').innerHTML = ['atta', 'rice', 'daal']
  .map(i => `<img src="${BASE}/images/products/${i}.jpg" alt="" loading="lazy">`).join('');
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => document.getElementById('nav').classList.remove('open')));
