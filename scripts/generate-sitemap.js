/* Regenerates sitemap.xml from the HTML files on disk.
   Run: node scripts/generate-sitemap.js
   - includes only indexable pages (skips noindex pages and 404.html)
   - lastmod = article:modified_time meta if present, otherwise the file's modified date (never in the future) */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
const SKIP_DIRS = new Set(['node_modules', 'components', 'scripts', 'src', 'assets', 'data', '.git']);
const today = new Date().toISOString().slice(0, 10);
const urls = new Map();

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(full); continue; }
    if (!e.name.endsWith('.html') || e.name === '404.html') continue;
    const html = fs.readFileSync(full, 'utf8');
    if (/<meta name="robots" content="[^"]*noindex/i.test(html)) continue;
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    const loc = site.url + (rel === 'index.html' ? '/' : '/' + rel);
    const m = /property="article:modified_time" content="(\d{4}-\d{2}-\d{2})"/.exec(html);
    let lastmod = m ? m[1] : fs.statSync(full).mtime.toISOString().slice(0, 10);
    if (lastmod > today) lastmod = today;
    urls.set(loc, lastmod); // Map keeps URLs unique
  }
}
walk(ROOT);
const sorted = [...urls.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sorted.map(([loc, lm]) => '  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + lm + '</lastmod>\n  </url>').join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
console.log('sitemap.xml written with ' + sorted.length + ' URLs');
