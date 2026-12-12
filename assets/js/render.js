/* Shared renderer: works in the browser (window.BhartiRender) and in Node (build script). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BhartiRender = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var NA = 'आधिकारिक सूचना उपलब्ध होने पर अपडेट किया जाएगा।';
  var MONTHS = ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
  var FOLDERS = { 'jobs': 'jobs', 'results': 'results', 'admit-cards': 'admit-cards', 'answer-keys': 'answer-keys', 'admissions': 'admissions', 'scholarships': 'scholarships', 'syllabus': 'syllabus' };
  var STATUS = {
    'Upcoming': ['जल्द आ रहा', 'badge-upcoming'], 'Active': ['सक्रिय', 'badge-active'], 'Closed': ['समाप्त', 'badge-closed'],
    'Result Declared': ['परिणाम घोषित', 'badge-declared'], 'Updated': ['अपडेट किया गया', 'badge-updated']
  };
  var icons = {};
  function setIcons(map) { icons = map || {}; }
  function icon(name, cls) { return '<span class="icon ' + (cls || '') + '" aria-hidden="true">' + (icons[name] || '') + '</span>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function formatDate(iso) {
    if (!iso) return NA;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return esc(iso);
    return parseInt(m[3], 10) + ' ' + MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1];
  }
  function val(v) { return v == null || v === '' ? NA : esc(v); }
  function url(item) { return '/' + FOLDERS[item.type] + '/' + item.slug + '.html'; }
  function statusBadge(status) { var s = STATUS[status] || [status, 'badge-closed']; return '<span class="badge ' + s[1] + '">' + esc(s[0]) + '</span>'; }
  function categoryName(cats, slug) { var c = (cats || []).filter(function (x) { return x.slug === slug; })[0]; return c ? c.name : ''; }
  function card(item, cats) {
    var d = item.importantDates || {};
    var rows = [['building-2', 'विभाग', item.department], ['graduation-cap', 'योग्यता', item.qualification], ['calendar', 'अंतिम तिथि', d.lastDate ? formatDate(d.lastDate) : null], ['clock', 'अधिसूचना तिथि', d.notification ? formatDate(d.notification) : null]];
    if (item.type !== 'jobs') rows = rows.slice(0, 2).concat([['calendar', 'प्रकाशित', formatDate(item.publishedDate)]]);
    var html = '<article class="card p-4 flex flex-col gap-3 h-full">' +
      '<div class="flex flex-wrap items-center gap-2">' + statusBadge(item.status) + (item.demo ? '<span class="badge badge-demo">डेमो</span>' : '') +
      (item.state ? '<span class="text-xs text-slate-500">' + esc(item.state) + '</span>' : '') + '</div>' +
      '<h3 class="text-base md:text-lg"><a class="hover:text-brand" href="' + url(item) + '">' + esc(item.title) + '</a></h3>' +
      '<p class="text-sm text-slate-600">' + esc(item.organization || '') + '</p>' +
      '<dl class="text-sm grid gap-1.5">';
    rows.forEach(function (r) {
      html += '<div class="flex gap-2 items-start text-slate-700">' + icon(r[0], 'text-brand mt-0.5') + '<div><dt class="sr-only">' + r[1] + '</dt><dd><span class="text-slate-500">' + r[1] + ':</span> ' + (r[2] ? esc(r[2]) : '<span class="text-slate-500">' + NA + '</span>') + '</dd></div></div>';
    });
    if (item.type === 'jobs') html += '<div class="flex gap-2 items-start text-slate-700">' + icon('users', 'text-brand mt-0.5') + '<div><dt class="sr-only">कुल पद</dt><dd><span class="text-slate-500">कुल पद:</span> ' + (item.vacancies ? esc(item.vacancies) : '<span class="text-slate-500">' + NA + '</span>') + '</dd></div></div>';
    html += '</dl><div class="mt-auto pt-1"><a class="btn btn-outline w-full" href="' + url(item) + '">विवरण देखें ' + icon('chevron-right') + '</a></div></article>';
    return html;
  }
  function sortByDate(list) { return list.slice().sort(function (a, b) { return (b.publishedDate || '').localeCompare(a.publishedDate || ''); }); }
  function related(item, all, n) {
    var same = all.filter(function (x) { return x.type === item.type && x.id !== item.id; });
    same.sort(function (a, b) { return (b.category === item.category) - (a.category === item.category) || (b.publishedDate || '').localeCompare(a.publishedDate || ''); });
    return same.slice(0, n || 3);
  }
  return { NA: NA, setIcons: setIcons, icon: icon, esc: esc, formatDate: formatDate, val: val, url: url, statusBadge: statusBadge, card: card, sortByDate: sortByDate, related: related, categoryName: categoryName, STATUS: STATUS, FOLDERS: FOLDERS };
});
