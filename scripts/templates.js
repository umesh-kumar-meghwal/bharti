/* Page chrome shared by the build script: <head> SEO block, breadcrumbs, layout. */
const fs = require('fs');
const path = require('path');
const R = require('../assets/js/render.js');
const ROOT = path.join(__dirname, '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const ICON_NAMES = ['search','menu','x','briefcase','file-check','id-card','key-round','book-open','graduation-cap','landmark','shield','train-front','banknote','school','flag','award','building-2','map-pin','chevron-down','chevron-right','chevron-left','arrow-up','external-link','calendar','info','alert-triangle','file-text','users','mail','clock','newspaper','swords','trophy'];
const ICONS = {};
for (const n of ICON_NAMES) {
  const f = path.join(ROOT, 'node_modules/lucide-static/icons', n + '.svg');
  if (fs.existsSync(f)) ICONS[n] = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s(width|height|class)="[^"]*"/g, '').trim();
}
R.setIcons(ICONS);
const ico = (n, c) => R.icon(n, c);

function jsonld(objs) {
  return objs.map((o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>').join('\n');
}
function breadcrumbs(items) {
  // items: [{name, path}] — last item has no link
  const nav = '<nav aria-label="ब्रेडक्रंब" class="text-sm text-slate-600 mb-4"><ol class="flex flex-wrap items-center gap-1">' +
    items.map((it, i) => (i < items.length - 1
      ? '<li class="flex items-center gap-1"><a class="hover:text-brand underline-offset-2 hover:underline" href="' + it.path + '">' + R.esc(it.name) + '</a>' + ico('chevron-right', 'text-slate-400') + '</li>'
      : '<li aria-current="page" class="text-slate-800 font-medium">' + R.esc(it.name) + '</li>')).join('') + '</ol></nav>';
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: site.url + (it.path || items.__self) })) };
  return { html: nav, ld };
}

function chrome(slot, curPath, ann) {
  let h = read('components/header.html').replace('{{ANN_URL}}', ann.url).replace('{{ANN_TITLE}}', R.esc(ann.title));
  h = h.replace(/\{\{cur:([^}]+)\}\}/g, (_, p) => (p === curPath ? ' aria-current="page"' : '')).replace(/\{\{icon:([^}]+)\}\}/g, (_, n) => ico(n));
  let f = read('components/footer.html').replace('{{YEAR}}', new Date().getFullYear()).replace(/\{\{icon:([^}]+)\}\}/g, (_, n) => ico(n));
  return { header: h, footer: f };
}

/**
 * Build a full HTML document.
 * opts: { path, title, description, robots, ogType, modified, published, lds[], body, crumbs, ann, cssV }
 */
function layout(o) {
  const canonical = site.url + o.path;
  const robots = o.robots || 'index,follow';
  const { header, footer } = chrome(null, o.path, o.ann);
  const og = site.url + site.ogImage;
  const lds = [...(o.lds || [])];
  let crumbHtml = '';
  if (o.crumbs) { o.crumbs.__self = o.path; const b = breadcrumbs(o.crumbs); crumbHtml = b.html; lds.push(b.ld); }
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${R.esc(o.title)}</title>
<meta name="description" content="${R.esc(o.description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#142B4F">
<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:site_name" content="BHARTI">
<meta property="og:locale" content="hi_IN">
<meta property="og:title" content="${R.esc(o.title)}">
<meta property="og:description" content="${R.esc(o.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${R.esc(o.title)}">
<meta name="twitter:description" content="${R.esc(o.description)}">
<meta name="twitter:image" content="${og}">
${o.published ? `<meta property="article:published_time" content="${o.published}">\n` : ''}${o.modified ? `<meta property="article:modified_time" content="${o.modified}">\n` : ''}<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<link rel="preload" href="/assets/fonts/noto-sans-devanagari-devanagari-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">
${jsonld(lds)}
</head>
<body>
${header}
<main id="main" class="container-x py-6">
${crumbHtml}${o.body}
</main>
${footer}
<script src="/assets/js/icons.js" defer></script>
<script src="/assets/js/render.js" defer></script>
<script src="/assets/js/app.js" defer></script>
</body>
</html>
`;
}

module.exports = { site, ICONS, ico, layout, jsonld, breadcrumbs, read, ROOT, R };
