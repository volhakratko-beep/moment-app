// Builds artifact/ from site/: the case in both languages on one page, plus the demo as one file.
// Run after "npm run site".
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const at = p => new URL('../' + p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
rmSync(at('artifact'), { recursive:true, force:true });
mkdirSync(at('artifact'));
cpSync(at('site/case/img'), at('artifact/img'), { recursive:true });
cpSync(at('site/icon-192.png'), at('artifact/icon-192.png'));

const app = read('site/index.html');
const js = read('site/' + app.match(/src="\.\/(assets\/[^"]+\.js)"/)[1]).replaceAll('</script', '<\\/script');
const css = read('site/' + app.match(/href="\.\/(assets\/[^"]+\.css)"/)[1]);
writeFileSync(at('artifact/demo.html'), `<!DOCTYPE html>
<html lang="en" data-demo><head><meta charset="utf-8"><title>Moment demo</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head>
<body><div class="screen"><div id="app"></div></div><script type="module">${js}</script></body></html>
`);

const en = read('site/case/index.html'), ru = read('site/case/ru.html');
const body = h => h.match(/<body>([^]*)<\/body>/)[1]
  .replace(/<a href="(ru|index)\.html" lang="(\w+)">([^<]+)<\/a>/, '<button type="button" data-lang="$2" lang="$2">$3</button>')
  .replace('href="../?demo"', 'href="#phone"').replace('src="../?demo"', 'src="demo.html"').replace(' loading="lazy"></iframe>', '></iframe>')
  .replace(/<div class="still">[^]*?<\/div>/, '').replace('class="phone"', 'class="phone" id="phone"');
// one live phone, shared by both languages: only the shown language is in the page
writeFileSync(at('artifact/index.html'), en
  .replace(/<title>.*<\/title>/, '<title>Moment case study</title>\n<meta name="claude:search" content="Portfolio case study for Moment, a mobile app prototype with a 30-second daily check-in for people on GLP-1 medication. Has a working phone demo with sample data, screenshots, product decisions and a test plan. Dark green and cream, in English and Russian.">')
  .replace('../icon-192.png', 'icon-192.png')
  .replace('</style>', `nav button{font:inherit;font-weight:500;color:#fff;background:none;border:0;min-height:44px;text-decoration:underline;cursor:pointer}
@media(max-width:820px){.phone{display:block;width:300px;height:633px;margin:auto}.phone iframe{transform:scale(.718)}.live{display:inline}}@media(min-width:821px){header .btn{display:none}}</style>`)
  .replace(/<body>[^]*<\/body>/, () => `<body><div id="case">${body(en)}</div><template id="ru">${body(ru)}</template><template id="en">${body(en)}</template>
<script>{
const box = document.getElementById('case');
box.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (b) { const l = b.dataset.lang; document.documentElement.lang = l; box.replaceChildren(document.getElementById(l).content.cloneNode(true)); box.querySelector('[data-lang]').focus(); return; }
  if (e.target.closest('header .btn')) { e.preventDefault(); document.getElementById('phone').scrollIntoView({ block:'center' }); }
});
}</script></body>`));
