// Home page hero: "کھیت سے دسترخوان تک" -> "کھیت سے دسترخوان تک — معیار اور اعتماد"
//                 "Khait se Dastrkhan tak" -> "Khait se Dastrkhan tak — Mayar aur Aitamad"
// Only the big hero lines change (HTML + Next payload). Title, footer and other sections keep the old tagline.
// Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const NB = ' '; // non-breaking spaces keep each phrase together, so a narrow screen only breaks at the dash
const UR_OLD = 'کھیت سے دسترخوان تک';
const UR_PREV = 'کھیت سے دسترخوان تک — معیار اور اعتماد'; // earlier version of this change (plain spaces)
const UR_NEW = `کھیت${NB}سے${NB}دسترخوان${NB}تک — معیار${NB}اور${NB}اعتماد`;
const EN_OLD = 'Khait se Dastrkhan tak', EN_NEW = 'Khait se Dastrkhan tak — Mayar aur Aitamad';

// hero Urdu line (30px / md:40px) and the italic English line under it (20px / md:22px)
const HERO_UR_CLASS = 'rise rise-3 mt-3 w-fit font-nastaliq text-[30px] leading-[2] text-gold md:text-[40px]';
const HERO_EN_CLASS = 'rise rise-3 font-serif text-[20px] italic text-ivory/80 md:text-[22px]';

const esc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
let n = 0;
for (const lang of ['en', 'ur']) {
  const f = path.join(ROOT, lang, 'index.html');
  let h = fs.readFileSync(f, 'utf8'), o = h;
  const swap = (a, b) => { h = h.split(a).join(b); };
  // server-rendered HTML
  swap(`${HERO_UR_CLASS}">${UR_OLD}</p>`, `${HERO_UR_CLASS}">${UR_NEW}</p>`);
  swap(`${HERO_UR_CLASS}">${UR_PREV}</p>`, `${HERO_UR_CLASS}">${UR_NEW}</p>`);
  swap(`${HERO_UR_CLASS}\\",\\"children\\":\\"${UR_PREV}\\"`, `${HERO_UR_CLASS}\\",\\"children\\":\\"${UR_NEW}\\"`);
  swap(`${HERO_EN_CLASS}">${EN_OLD}</p>`, `${HERO_EN_CLASS}">${EN_NEW}</p>`);
  // Next payload (JSON in a JS string: quotes are backslash-escaped)
  swap(`${HERO_UR_CLASS}\\",\\"children\\":\\"${UR_OLD}\\"`, `${HERO_UR_CLASS}\\",\\"children\\":\\"${UR_NEW}\\"`);
  swap(`${HERO_EN_CLASS}\\",\\"children\\":\\"${EN_OLD}\\"`, `${HERO_EN_CLASS}\\",\\"children\\":\\"${EN_NEW}\\"`);
  // page title (+ og:title / twitter:title), in the HTML and in the payload; the lookahead keeps re-runs from adding it twice
  const titleEn = 'Al Haseeb Foundation | Khait se Dastrkhan tak', titleUr = 'الحسیب فاؤنڈیشن | کھیت سے دسترخوان تک';
  h = h.replace(new RegExp(esc(titleEn) + '(?! — )', 'g'), `${titleEn} — Mayar aur Aitamad`);
  h = h.replace(new RegExp(esc(titleUr) + '(?! — )', 'g'), `${titleUr} — معیار اور اعتماد`);
  if (h !== o) { fs.writeFileSync(f, h); n++; }
}
console.log('hero tagline updated on', n, 'home pages');
