/* BHARTI front-end: header UI, JSON loading, listing/search/filter, category pages, suggestions. */
(function () {
  'use strict';
  var R = window.BhartiRender;
  var TYPES = ['jobs', 'results', 'admit-cards', 'answer-keys', 'admissions', 'scholarships', 'syllabus'];
  var cache = {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // ---------- data loading ----------
  function loadJSON(name) {
    if (!cache[name]) {
      cache[name] = fetch('/data/' + name + '.json').then(function (r) {
        if (!r.ok) throw new Error(name + ' ' + r.status);
        return r.json();
      });
    }
    return cache[name];
  }
  function loadContent(types) {
    var list = types === 'all' || !types ? TYPES : types.split(',');
    return Promise.all(list.map(function (t) {
      return loadJSON(t).then(function (arr) { return arr.map(function (x) { x.type = t; return x; }); });
    })).then(function (parts) { return [].concat.apply([], parts); });
  }

  // ---------- header behaviour ----------
  function toggle(btn, panel, extra) {
    if (!btn || !panel) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('hidden') === false;
      btn.setAttribute('aria-expanded', String(open));
      if (extra) extra(open);
    });
  }
  function initHeader() {
    toggle($('#menu-open'), $('#mobile-menu'));
    toggle($('#search-open'), $('#search-panel'), function (open) { if (open) setTimeout(function () { var i = $('#header-q'); if (i) i.focus(); }, 0); });
    toggle($('#more-btn'), $('#more-menu'));
    document.addEventListener('click', function (e) {
      var m = $('#more-menu'), b = $('#more-btn');
      if (m && !m.classList.contains('hidden') && !m.contains(e.target)) { m.classList.add('hidden'); b.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      ['#more-menu', '#search-panel', '#mobile-menu'].forEach(function (s) { var el = $(s); if (el) el.classList.add('hidden'); });
      ['#more-btn', '#search-open', '#menu-open'].forEach(function (s) { var el = $(s); if (el) el.setAttribute('aria-expanded', 'false'); });
    });
    var top = $('#to-top');
    if (top) {
      window.addEventListener('scroll', function () { top.classList.toggle('hidden', window.scrollY < 500); }, { passive: true });
      top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
  }

  // ---------- search / filter logic ----------
  function norm(s) { return String(s || '').toLowerCase().trim(); }
  function haystack(item, cats) {
    return norm([item.title, item.department, item.organization, R.categoryName(cats, item.category), item.qualification, item.state, item.jobType, item.shortDescription].join(' '));
  }
  function matches(item, q, cats) {
    if (!q) return true;
    var h = haystack(item, cats);
    return norm(q).split(/\s+/).every(function (w) { return h.indexOf(w) !== -1; });
  }
  function uniq(items, key) {
    var seen = {};
    items.forEach(function (i) { if (i[key] && i[key] !== '—' && !/^आधिकारिक सूचना/.test(i[key])) seen[i[key]] = 1; });
    return Object.keys(seen).sort();
  }
  var FILTER_DEFS = {
    state: { label: 'राज्य', key: 'state' }, department: { label: 'विभाग', key: 'department' },
    qualification: { label: 'योग्यता', key: 'qualification' }, jobType: { label: 'नौकरी का प्रकार', key: 'jobType' },
    status: { label: 'आवेदन स्थिति', key: 'status' },
    date: { label: 'प्रकाशन तिथि', options: [['7', 'पिछले 7 दिन'], ['30', 'पिछले 30 दिन'], ['90', 'पिछले 90 दिन']] }
  };
  function daysAgo(iso) {
    var d = new Date(iso + 'T00:00:00'); return (Date.now() - d.getTime()) / 86400000;
  }

  function renderListing(root, items, cats) {
    var filters = (root.getAttribute('data-filters') || '').split(',').filter(Boolean);
    var scope = root.getAttribute('data-scope');
    var catAttr = root.getAttribute('data-category');
    var useQuery = root.getAttribute('data-use-query');
    var base = items.filter(function (i) {
      return (!scope || i.scope === scope) && (!catAttr || catAttr.split(',').indexOf(i.category) !== -1);
    });
    if (!base.length) {
      root.innerHTML = '<div class="card p-8 text-center"><p class="font-semibold text-navy">इस सूची में अभी कोई सत्यापित प्रविष्टि नहीं है।</p><p class="text-sm text-slate-600 mt-1">आधिकारिक सूचना मिलते ही यहाँ जोड़ी जाएगी।</p></div>';
      return;
    }
    var params = new URLSearchParams(location.search);
    var state = { q: useQuery ? (params.get('q') || '') : '', sort: 'new' };
    filters.forEach(function (f) { state[f] = ''; });

    var ctl = '<form class="card p-4 mb-5 grid gap-3" role="search" aria-label="सूची खोजें और छाँटें" onsubmit="return false">' +
      (useQuery ? '' : '<div><label class="text-sm font-medium" for="lf-q">इस सूची में खोजें</label><input id="lf-q" class="field mt-1" type="search" placeholder="नौकरी, विभाग या परीक्षा खोजें..."></div>') +
      '<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">';
    filters.forEach(function (f) {
      var def = FILTER_DEFS[f], opts;
      if (def.options) opts = def.options;
      else if (f === 'status') opts = uniq(base, 'status').map(function (s) { return [s, (R.STATUS[s] || [s])[0]]; });
      else opts = uniq(base, def.key).map(function (v) { return [v, v]; });
      if (!opts.length) return;
      ctl += '<div><label class="text-sm font-medium" for="lf-' + f + '">' + def.label + '</label><select id="lf-' + f + '" data-f="' + f + '" class="field mt-1"><option value="">सभी</option>' +
        opts.map(function (o) { return '<option value="' + R.esc(o[0]) + '">' + R.esc(o[1]) + '</option>'; }).join('') + '</select></div>';
    });
    ctl += '<div><label class="text-sm font-medium" for="lf-sort">क्रम</label><select id="lf-sort" class="field mt-1"><option value="new">नवीनतम पहले</option><option value="old">पुराने पहले</option></select></div></div>' +
      '<div class="flex items-center justify-between gap-3 flex-wrap"><p class="text-sm text-slate-600" data-count aria-live="polite"></p><button type="button" class="btn btn-outline" data-clear>फ़िल्टर हटाएँ</button></div></form>' +
      '<div data-results></div>';
    root.innerHTML = ctl;
    var out = $('[data-results]', root), count = $('[data-count]', root), qIn = $('#lf-q', root);

    function apply() {
      var list = base.filter(function (i) {
        if (!matches(i, state.q, cats)) return false;
        for (var k = 0; k < filters.length; k++) {
          var f = filters[k], v = state[f];
          if (!v) continue;
          if (f === 'date') { if (!(daysAgo(i.publishedDate) <= Number(v))) return false; }
          else if (i[FILTER_DEFS[f].key] !== v) return false;
        }
        return true;
      });
      list = R.sortByDate(list);
      if (state.sort === 'old') list.reverse();
      count.textContent = list.length + ' परिणाम मिले';
      out.innerHTML = list.length
        ? '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + list.map(function (i) { return '<div>' + R.card(i, cats) + '</div>'; }).join('') + '</div>'
        : '<div class="card p-8 text-center"><p class="font-semibold text-navy">कोई परिणाम नहीं मिला</p><p class="text-sm text-slate-600 mt-1">कृपया दूसरा शब्द खोजें या फ़िल्टर हटाकर फिर प्रयास करें।</p></div>';
    }
    if (qIn) qIn.addEventListener('input', function () { state.q = qIn.value; apply(); });
    $$('select[data-f]', root).forEach(function (s) { s.addEventListener('change', function () { state[s.getAttribute('data-f')] = s.value; apply(); }); });
    $('#lf-sort', root).addEventListener('change', function (e) { state.sort = e.target.value; apply(); });
    $('[data-clear]', root).addEventListener('click', function () {
      filters.forEach(function (f) { state[f] = ''; }); state.sort = 'new';
      if (!useQuery) state.q = '';
      if (qIn) qIn.value = '';
      $$('select', root).forEach(function (s) { s.selectedIndex = 0; });
      apply();
    });
    apply();
  }

  // ---------- home sections (refresh static markup from JSON) ----------
  function hydrateSections(cats) {
    $$('[data-section]').forEach(function (el) {
      loadContent(el.getAttribute('data-source')).then(function (items) {
        var scope = el.getAttribute('data-scope');
        var list = R.sortByDate(items.filter(function (i) { return !scope || i.scope === scope; })).slice(0, Number(el.getAttribute('data-limit')) || 6);
        if (!list.length) return;
        el.innerHTML = '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + list.map(function (i) { return '<div>' + R.card(i, cats) + '</div>'; }).join('') + '</div>';
      }).catch(function () { /* keep static fallback */ });
    });
    var hc = $('#home-cats');
    if (hc) {
      var tpl = function (c) { return '<a href="/categories/' + R.esc(c.slug) + '.html" class="card p-4 flex items-center gap-3 hover:border-brand transition-colors"><span class="rounded-lg bg-blue-50 text-brand p-2.5">' + R.icon(c.icon || 'file-text') + '</span><span><span class="block font-semibold text-navy">' + R.esc(c.name) + '</span><span class="block text-xs text-slate-500">' + R.esc(c.description) + '</span></span></a>'; };
      hc.innerHTML = cats.filter(function (c) { return c.active !== false; }).map(tpl).join('');
    }
  }

  // ---------- suggestions ----------
  function initSuggest(allItems, cats) {
    var terms = {};
    allItems.forEach(function (i) { [i.title, i.department, i.organization, i.state].forEach(function (t) { if (t && t !== '—') terms[t] = 1; }); });
    cats.forEach(function (c) { terms[c.name] = 1; });
    var list = Object.keys(terms);
    $$('input[data-suggest]').forEach(function (input) {
      var box = input.parentNode.querySelector('[data-suggest-list]');
      if (!box) return;
      function hide() { box.classList.add('hidden'); box.innerHTML = ''; }
      input.addEventListener('input', function () {
        var q = norm(input.value);
        if (q.length < 1) return hide();
        var hits = list.filter(function (t) { return norm(t).indexOf(q) !== -1; }).slice(0, 6);
        if (!hits.length) return hide();
        box.innerHTML = hits.map(function (t) { return '<li role="option"><button type="button" class="block w-full text-left px-3 py-2 hover:bg-slate-100" data-term="' + R.esc(t) + '">' + R.esc(t) + '</button></li>'; }).join('');
        box.classList.remove('hidden');
      });
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-term]'); if (!b) return;
        input.value = b.getAttribute('data-term'); hide(); input.form.submit();
      });
      document.addEventListener('click', function (e) { if (!input.parentNode.contains(e.target)) hide(); });
    });
  }

  // ---------- init ----------
  function init() {
    initHeader();
    if (window.BHARTI_ICONS) R.setIcons(window.BHARTI_ICONS);
    var needsData = $('[data-listing]') || $('[data-section]') || $('[data-suggest]') || $('[data-category-page]');
    if (!needsData) return;
    Promise.all([loadJSON('categories'), loadContent('all')]).then(function (res) {
      var cats = res[0], items = res[1];
      var cp = $('[data-category-page]');
      var slugs = null;
      if (cp) {
        var slug = new URLSearchParams(location.search).get('slug');
        var cat = cats.filter(function (c) { return c.slug === slug && c.active !== false; })[0];
        if (!cat) {
          cp.innerHTML = '<div class="card p-8 text-center"><p class="font-semibold text-navy">यह श्रेणी नहीं मिली।</p><a class="btn btn-primary mt-4" href="/">मुखपृष्ठ पर जाएँ</a></div>';
          $('#cat-title').textContent = 'श्रेणी नहीं मिली';
        } else {
          document.title = cat.seoTitle || cat.name; $('#cat-title').textContent = cat.name; $('#cat-desc').textContent = cat.description;
          slugs = [cat.slug].concat(cats.filter(function (c) { return c.parent === cat.slug; }).map(function (c) { return c.slug; }));
          $('[data-listing]', cp).setAttribute('data-category', slugs.join(','));
        }
      }
      $$('[data-listing]').forEach(function (root) {
        if (cp && !slugs) return;
        var src = root.getAttribute('data-source');
        renderListing(root, src === 'all' ? items : items.filter(function (i) { return i.type === src; }), cats);
      });
      hydrateSections(cats);
      initSuggest(items, cats);
    }).catch(function () {
      $$('[data-listing]').forEach(function (r) { if (!r.querySelector('article')) r.innerHTML = '<p class="card p-4">डेटा लोड नहीं हो सका। कृपया पेज दोबारा खोलें।</p>'; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
