// Behaviour for the inner pages: essentials filter, demo forms, donate widget, gallery lightbox.
const UR = document.documentElement.lang === 'ur';
const $ = (id) => document.getElementById(id);
const T = (en, ur) => UR ? ur : en;

// ---- Essentials filter
if ($('plist')) {
  const cards = [...document.querySelectorAll('#plist .prod')];
  const run = () => {
    const q = $('f-q').value.trim().toLowerCase(), s = $('f-stock').value, c = $('f-cat').value;
    let n = 0;
    cards.forEach(el => {
      const ok = (!q || el.dataset.name.includes(q)) && (!s || el.dataset.stock === s) && (!c || el.dataset.cat === c);
      el.hidden = !ok; if (ok) n++;
    });
    $('f-count').textContent = $('f-count').dataset.tpl.replace('{n}', n).replace('{t}', cards.length);
    $('f-empty').hidden = n > 0;
  };
  ['f-q', 'f-stock', 'f-cat'].forEach(i => $(i).addEventListener('input', run));
  run();
}

// ---- Contact demo form
if ($('contact-form')) {
  const pre = new URLSearchParams(location.search).get('product');
  if (pre) $('c-product').value = pre;
  $('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, bad = [...f.querySelectorAll('[required]')].filter(x => !x.value.trim());
    f.querySelectorAll('.err').forEach(x => x.classList.remove('err'));
    bad.forEach(x => x.classList.add('err'));
    $('c-msg').className = 'form-msg ' + (bad.length ? 'bad' : 'ok');
    $('c-msg').textContent = bad.length
      ? T('Please fill in the required fields.', 'براہِ کرم لازمی خانے بھریں۔')
      : T('Looks good. This demo form does not send anything yet. Please call us to enquire.', 'سب ٹھیک ہے۔ یہ آزمائشی فارم ابھی کچھ نہیں بھیجتا۔ براہِ کرم پوچھنے کے لیے ہمیں فون کریں۔');
  });
}

// ---- Donate widget
if ($('donate-form')) {
  const AMTS = { PKR: [2500, 5000, 10000, 25000], USD: [10, 25, 50, 100], GBP: [10, 20, 40, 80], EUR: [10, 25, 50, 100], AED: [50, 100, 200, 500], SAR: [50, 100, 200, 500], CAD: [15, 30, 60, 120], AUD: [15, 30, 60, 120] };
  const CUR = { PK: 'PKR', AE: 'AED', SA: 'SAR', GB: 'GBP', US: 'USD', CA: 'CAD', AU: 'AUD', DE: 'EUR', QA: 'USD', KW: 'USD', OM: 'USD', BH: 'USD', XX: 'USD' };
  let amount = 5000, type = 'once', other = false;
  const fmt = n => Number(n).toLocaleString('en-US');
  const sym = c => c === 'PKR' ? 'Rs' : c;
  const render = () => {
    const c = $('d-cur').value;
    $('d-amts').innerHTML = AMTS[c].map(a => `<button type="button" data-a="${a}" class="${!other && a === amount ? 'on' : ''}">${sym(c)} ${fmt(a)}</button>`).join('') +
      `<button type="button" data-a="other" class="${other ? 'on' : ''}">${T('Other', 'دیگر')}</button>`;
    $('d-other-wrap').hidden = !other;
    const cause = document.querySelector('[name=cause]:checked').dataset.label;
    const kind = type === 'once' ? T('one-time', 'ایک بار') : T('monthly', 'ماہانہ');
    $('d-sum').textContent = amount > 0
      ? (UR ? `${cause} کے لیے ${sym(c)} ${fmt(amount)}، ${kind}` : `${sym(c)} ${fmt(amount)} ${kind} to ${cause}`)
      : T('Enter an amount', 'رقم درج کریں');
  };
  const setCur = c => { $('d-cur').value = c; amount = AMTS[c][1]; other = false; render(); };
  $('d-country').addEventListener('change', e => setCur(CUR[e.target.value] || 'USD'));
  $('d-cur').addEventListener('change', e => setCur(e.target.value));
  $('d-type').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; type = b.dataset.v; [...$('d-type').children].forEach(x => x.classList.toggle('on', x === b)); render(); });
  $('d-amts').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'other') { other = true; amount = Number($('d-other').value) || 0; } else { other = false; amount = Number(b.dataset.a); }
    render(); if (other) $('d-other').focus();
  });
  $('d-other').addEventListener('input', e => { amount = Number(e.target.value) || 0; render(); });
  document.querySelectorAll('[name=cause]').forEach(r => r.addEventListener('change', render));
  $('donate-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, bad = ['name', 'email'].filter(n => !f.elements[n].value.trim() || (n === 'email' && !f.elements[n].checkValidity()));
    ['name', 'email'].forEach(n => f.elements[n].classList.toggle('err', bad.includes(n)));
    const m = $('d-msg');
    if (bad.length || amount <= 0) { m.className = 'form-msg bad'; m.textContent = T('Please enter a valid amount, your name and email.', 'براہِ کرم درست رقم، اپنا نام اور ای میل درج کریں۔'); return; }
    m.className = 'form-msg ok';
    m.textContent = T('Demo only: no payment is connected yet, and nothing was sent or charged.', 'صرف آزمائشی: ابھی کوئی ادائیگی منسلک نہیں، نہ کچھ بھیجا گیا نہ کوئی رقم کٹی۔');
  });
  render();
}

// ---- Gallery lightbox
const imgs = document.querySelectorAll('.gimg img');
if (imgs.length) {
  const lb = document.createElement('div'); lb.className = 'lb'; lb.hidden = true;
  lb.innerHTML = '<button aria-label="Close">✕</button><img alt="">'; document.body.appendChild(lb);
  imgs.forEach(i => { i.tabIndex = 0; const open = () => { lb.querySelector('img').src = i.dataset.full; lb.querySelector('img').alt = i.alt; lb.hidden = false; }; i.addEventListener('click', open); i.addEventListener('keydown', e => e.key === 'Enter' && open()); });
  lb.addEventListener('click', () => lb.hidden = true);
  document.addEventListener('keydown', e => e.key === 'Escape' && (lb.hidden = true));
}

document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => $('nav').classList.remove('open')));
