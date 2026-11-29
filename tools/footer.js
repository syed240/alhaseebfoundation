// Footer: adds a "Back to top" link to the bottom bar (HTML + Next payload) on every page.
// The rest of the footer polish is CSS (tools/overrides.css). Safe to run repeatedly.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const LABEL = { en: 'Back to top', ur: 'اوپر جائیں' };
const BAR = '<div class="container-site flex flex-col gap-1 py-4 text-[13px] leading-5 text-ivory/60 md:flex-row md:justify-between">';

function patch(html, lang) {
  if (html.includes('class="footer-top"')) return html;                        // already done
  const label = LABEL[lang];
  // server-rendered bottom bar: add the link as the last item
  const i = html.indexOf(BAR);
  if (i < 0) return html;
  const end = html.indexOf('</div></div></footer>', i);
  if (end < 0) return html;
  html = html.slice(0, end) + `<a class="footer-top" href="#">${label} <span aria-hidden="true">↑</span></a>` + html.slice(end);

  // Next payload: children of the same bar
  const link = `[\\"$\\",\\"a\\",null,{\\"className\\":\\"footer-top\\",\\"href\\":\\"#\\",\\"children\\":[\\"${label} \\",[\\"$\\",\\"span\\",null,{\\"aria-hidden\\":true,\\"children\\":\\"↑\\"}]]}]`;
  const barKey = '\\"className\\":\\"container-site flex flex-col gap-1 py-4 text-[13px] leading-5 text-ivory/60 md:flex-row md:justify-between\\",\\"children\\":[';
  const j = html.indexOf(barKey);
  if (j >= 0) {
    const start = j + barKey.length;
    const close = html.indexOf(']}]}]', start);                                // end of children array of the bar
    if (close > 0) {
      let kids = html.slice(start, close);
      kids = kids.replace(/,\\"\\"$/, '');                                      // English had an empty 2nd child
      html = html.slice(0, start) + kids + ',' + link + html.slice(close);
    }
  }
  return html;
}

let n = 0;
for (const lang of ['en', 'ur']) (function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name !== 'index.html') continue;
    const h = fs.readFileSync(f, 'utf8'), p = patch(h, lang);
    if (p !== h) { fs.writeFileSync(f, p); n++; }
  }
})(path.join(ROOT, lang));
console.log('footer back-to-top added to', n, 'pages');
