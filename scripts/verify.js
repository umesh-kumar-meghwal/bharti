/* Sanity checks: JSON validity, internal links/assets, unique titles & descriptions, canonical URLs, sitemap. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['node_modules', 'components', 'scripts', 'src', '.git']);
let errors = 0;
const fail = (m) => { errors++; console.error('FAIL: ' + m); };
const pages = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!SKIP.has(e.name) && e.name !== 'assets' && e.name !== 'data') walk(f); } else if (e.name.endsWith('.html')) pages.push(f); } })(ROOT);
for (const f of fs.readdirSync(path.join(ROOT, 'data'))) if (f.endsWith('.json')) { try { JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')); } catch (e) { fail('invalid JSON data/' + f); } }
try { JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')); } catch (e) { fail('manifest.json invalid'); }
const titles = new Map(), descs = new Map();
const exists = (u) => { const p = decodeURIComponent(u.split('#')[0].split('?')[0]); if (!p || p === '/') return true; const full = path.join(ROOT, p); return fs.existsSync(full) && fs.statSync(full).isFile(); };
for (const f of pages) {
  const rel = path.relative(ROOT, f), html = fs.readFileSync(f, 'utf8');
  const t = (/<title>([^<]*)<\/title>/.exec(html) || [])[1], d = (/<meta name="description" content="([^"]*)"/.exec(html) || [])[1], c = (/<link rel="canonical" href="([^"]*)"/.exec(html) || [])[1];
  if (!t) fail(rel + ' missing title'); if (!d) fail(rel + ' missing description'); if (!c || !c.startsWith('https://')) fail(rel + ' bad canonical');
  if (titles.has(t)) fail(rel + ' duplicate title with ' + titles.get(t)); titles.set(t, rel);
  if (descs.has(d)) fail(rel + ' duplicate description with ' + descs.get(d)); descs.set(d, rel);
  for (const k of ['og:title', 'og:description', 'og:image', 'twitter:card']) if (!html.includes('"' + k + '"')) fail(rel + ' missing ' + k);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(rel + ' should have exactly one h1');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!exists(m[1])) fail(rel + ' broken link ' + m[1]);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { fail(rel + ' invalid JSON-LD'); } }
  if (/href="\/bharti\//.test(html)) fail(rel + ' uses /bharti/ subfolder');
}
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) { const p = m[1].replace('https://bharti.webshakti.net.in', '') || '/'; if (p !== '/' && !exists(p)) fail('sitemap URL missing file ' + p); }
if (/404\.html|search\.html|category\.html/.test(sm)) fail('sitemap contains non-indexable page');
const css = path.join(ROOT, 'assets/css/style.css'); if (!fs.existsSync(css) || fs.statSync(css).size < 2000) fail('CSS missing');
console.log(errors ? errors + ' problem(s) found' : 'OK: ' + pages.length + ' pages verified');
process.exit(errors ? 1 : 0);
