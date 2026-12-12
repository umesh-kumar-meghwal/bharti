# BHARTI – सरकारी नौकरी, भर्ती एवं परीक्षा सूचना पोर्टल

Static Hindi portal for https://bharti.webshakti.net.in/ (HTML + Tailwind CSS + vanilla JS + JSON, GitHub Pages ready).
Powered by Web Shakti. BHARTI is an independent information portal, not affiliated with any government department.

> All entries currently in `data/*.json` are **demonstration content** (`"demo": true`, shown with a "डेमो" badge). They contain no real notifications, dates or vacancy numbers. Replace them with verified information from official sources.

## Setup

```bash
npm install          # installs Tailwind, Lucide icons, Noto Sans Devanagari
npm run build        # pages + CSS + sitemap.xml + verification
python3 -m http.server 8000   # preview at http://localhost:8000 (must be served from the project root)
```

`npm run build` runs, in order: `scripts/build.js` (generates HTML pages), Tailwind (compiles `assets/css/style.css`), `scripts/generate-sitemap.js`, `scripts/verify.js` (checks JSON, internal links, titles/descriptions, canonicals, JSON-LD, sitemap).
Commit the generated files (HTML, CSS, sitemap) – GitHub Pages serves them as-is; `node_modules/` is git-ignored. Tailwind is compiled locally, no CDN is used.

## Deploying to GitHub Pages
1. Push the project root to a repository and enable Pages (branch root).
2. `CNAME` (bharti.webshakti.net.in) and `.nojekyll` are already included; point the DNS CNAME record to `<username>.github.io`.
3. All internal links are root-relative (`/jobs/...`) and work on the custom domain. They will **not** work on a `username.github.io/repo/` URL.

## Structure
- `data/` – content (`jobs`, `results`, `admit-cards`, `answer-keys`, `admissions`, `scholarships`, `syllabus`, `announcements`, `faq`, `categories`) and `site.json` (URL, contact email).
- `scripts/build.js` + `scripts/templates.js` – page generator; `components/` – header, footer, category card templates.
- `assets/js/render.js` (shared card renderer, also used at build time), `app.js` (search, filters, category pages, suggestions), `icons.js` (generated).
- Generated folders: `jobs/ results/ admit-cards/ answer-keys/ admissions/ scholarships/ syllabus/ categories/`.
- `category.html?slug=...` is a dynamic, non-indexed category template that works for a new category even before the next build.

## Add a new category
1. Add an object to `data/categories.json`:
```json
{"name":"वन विभाग भर्ती","slug":"forest-bharti","description":"…","seoTitle":"…","metaDescription":"…","parent":null,"icon":"landmark","active":true}
```
   `parent` = slug of a parent category (for subcategories) or `null`; `active:false` hides it. `icon` is a [Lucide](https://lucide.dev/icons) name; to use a new icon add its name to `ICON_NAMES` in `scripts/templates.js`.
2. Use the slug as `"category"` in content items.
3. `npm run build` – creates `categories/forest-bharti.html`, adds it to the sitemap. (Without a build it is already reachable at `/category.html?slug=forest-bharti`.)

## Add or update a post (job, result, admit card, …)
1. Open the right file in `data/` (e.g. `jobs.json`) on GitHub and add an object, copying an existing one. Fields: `id` (unique), `title`, `slug` (English, lowercase, hyphens – becomes the URL), `category`, `department`, `organization`, `state`, `qualification`, `jobType`, `scope` (`state`/`central`/`university`), `shortDescription`, `content[]`, `publishedDate`, `updatedDate` (`YYYY-MM-DD`), `importantDates`, `officialWebsite`, `officialNotificationUrl`, `officialApplyUrl`, `status` (`Upcoming`, `Active`, `Closed`, `Result Declared`, `Updated`), `seoTitle`, `seoDescription`, `featured`, `demo`.
2. Fill only verified facts. Leave unknown fields as `null` – the page then shows "आधिकारिक सूचना उपलब्ध होने पर अपडेट किया जाएगा।". Set `"demo": false` for real entries and always give the official source URL.
3. Run `npm run build`, commit and push. Update `updatedDate` when you change an entry.

JSON editing on GitHub is a manual workflow, not a secure admin panel. Anyone with repository write access can change content.

## Regenerate the sitemap
`npm run sitemap` (or `node scripts/generate-sitemap.js`). It scans the HTML files, skips `noindex` pages and `404.html`, uses absolute HTTPS URLs and takes `lastmod` from each page's modified date (never in the future). `npm run build` does this automatically. Submit `https://bharti.webshakti.net.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## SEO notes
Every page has a unique title/description, canonical, robots, Open Graph and Twitter tags, breadcrumbs and JSON-LD (Organization, WebSite+SearchAction, BreadcrumbList, Article; FAQPage on the homepage where FAQs are visible). No JobPosting markup is used on purpose.
`assets/images/og-default.png` is a simple default share image – replace it with your own artwork (1200×630) if you like.

## Contact page
No contact email was provided, so none is published. Set `"contactEmail"` in `data/site.json` and rebuild to show it (and a mail form) on the contact page.
