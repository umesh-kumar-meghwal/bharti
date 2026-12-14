/* BHARTI front-end: sirf header menu + page ke andar filter/search. Koi JSON nahi, koi fetch nahi. */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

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

  // Filter: page me jitne [data-item] cards hain unhe hide/show karta hai.
  function initListing(box) {
    var items = $$('[data-item]', box);
    var q = $('[data-f="q"]', box), st = $('[data-f="state"]', box), ct = $('[data-f="cat"]', box);
    var count = $('[data-count]', box), none = $('[data-none]', box);
    if (q && box.hasAttribute('data-from-url')) {
      var m = /[?&]q=([^&]*)/.exec(location.search);
      if (m) { try { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) {} }
    }
    function run() {
      var words = (q && q.value ? q.value : '').toLowerCase().trim().split(/\s+/).filter(Boolean);
      var s = st ? st.value : '', c = ct ? ct.value : '', shown = 0;
      items.forEach(function (el) {
        var t = el.getAttribute('data-text') || '';
        var ok = words.every(function (w) { return t.indexOf(w) !== -1; }) &&
                 (!s || el.getAttribute('data-state') === s) && (!c || el.getAttribute('data-cat') === c);
        el.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      if (count) count.textContent = shown + ' परिणाम';
      if (none) none.classList.toggle('hidden', shown !== 0);
    }
    [q, st, ct].forEach(function (el) { if (el) { el.addEventListener('input', run); el.addEventListener('change', run); } });
    run();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    $$('[data-listing]').forEach(initListing);
  });
})();

/* ===== FX: scroll reveal + counters (sirf animation, data par asar nahi) ===== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  document.addEventListener('DOMContentLoaded', function () {
    // counters
    $$('[data-count]').forEach(function (el) {
      var end = parseInt(el.getAttribute('data-count'), 10) || 0, suffix = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = end + suffix; return; }
      var t0 = null;
      function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1400, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix; if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
    if (reduce || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('fx');
    var els = $$('main .card, main section, main h2, main .infocard, main .steps li');
    var seen = 0;
    function show(el) { el.classList.add('in'); setTimeout(function () { el.classList.remove('reveal', 'in'); }, 750); } // hover effect wapas chalu
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (el) {
      if (el.closest('[data-listing]') && el.hasAttribute('data-item') && seen > 30) return; // lambi list me sirf pehle 30 animate
      el.classList.add('reveal'); seen++;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) show(el); else io.observe(el);
    });
  });
})();
