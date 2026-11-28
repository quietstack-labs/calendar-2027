(function (root) {
  'use strict';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
  function dow(y, m, d) { return new Date(Date.UTC(y, m, d)).getUTCDay(); }
  function daysIn(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

  // nth weekday (n>=1) of a month, or last when n === -1
  function nthWeekday(y, m, weekday, n) {
    if (n === -1) {
      var last = daysIn(y, m);
      return last - ((dow(y, m, last) - weekday + 7) % 7);
    }
    return 1 + ((weekday - dow(y, m, 1) + 7) % 7) + (n - 1) * 7;
  }

  // Anonymous Gregorian computus
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return { m: month, d: day };
  }

  function holidays(y) {
    var h = {};
    function add(m, d, name, fed) { h[key(y, m, d)] = { name: name, federal: !!fed }; }
    add(0, 1, "New Year's Day", true);
    add(0, nthWeekday(y, 0, 1, 3), 'Martin Luther King Jr. Day', true);
    add(1, 14, "Valentine's Day");
    add(1, nthWeekday(y, 1, 1, 3), "Presidents' Day", true);
    add(2, 17, "St. Patrick's Day");
    var e = easter(y); add(e.m, e.d, 'Easter Sunday');
    add(4, nthWeekday(y, 4, 0, 2), "Mother's Day");
    add(4, nthWeekday(y, 4, 1, -1), 'Memorial Day', true);
    add(5, 19, 'Juneteenth', true);
    add(5, nthWeekday(y, 5, 0, 3), "Father's Day");
    add(6, 4, 'Independence Day', true);
    add(8, nthWeekday(y, 8, 1, 1), 'Labor Day', true);
    add(9, nthWeekday(y, 9, 1, 2), "Columbus / Indigenous Peoples' Day", true);
    add(9, 31, 'Halloween');
    add(10, 11, 'Veterans Day', true);
    add(10, nthWeekday(y, 10, 4, 4), 'Thanksgiving', true);
    add(11, 24, 'Christmas Eve');
    add(11, 25, 'Christmas Day', true);
    add(11, 31, "New Year's Eve");
    return h;
  }

  // Weeks of a month: arrays of 7 cells (day number or null). weekStart 0=Sun, 1=Mon
  function monthGrid(y, m, weekStart) {
    var offset = (dow(y, m, 1) - weekStart + 7) % 7, n = daysIn(y, m), cells = [], weeks = [];
    for (var i = 0; i < offset; i++) cells.push(null);
    for (var d = 1; d <= n; d++) cells.push(d);
    while (cells.length % 7) cells.push(null);
    for (var j = 0; j < cells.length; j += 7) weeks.push(cells.slice(j, j + 7));
    return weeks;
  }

  function isoWeek(y, m, d) {
    var t = new Date(Date.UTC(y, m, d)), wd = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - wd);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
  }

  function dayHeaders(weekStart) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(DAYS[(i + weekStart) % 7]);
    return out;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderMonth(y, m, opt) {
    var hol = opt.holidays ? holidays(y) : {}, list = [];
    var html = '<div class="month' + (opt.layout === 'monthly' ? ' page' : '') + '"><h3>' + MONTHS[m] + ' ' + y + '</h3><table><thead><tr>';
    if (opt.weeks) html += '<th class="wk">Wk</th>';
    dayHeaders(opt.weekStart).forEach(function (h) { html += '<th>' + h + '</th>'; });
    html += '</tr></thead><tbody>';
    monthGrid(y, m, opt.weekStart).forEach(function (wk) {
      html += '<tr>';
      if (opt.weeks) { var first = wk.filter(Boolean)[0]; html += '<td class="wk">' + isoWeek(y, m, first) + '</td>'; }
      wk.forEach(function (d) {
        if (!d) { html += '<td></td>'; return; }
        var k = key(y, m, d), hh = hol[k], wd = dow(y, m, d), cls = [];
        if (wd === 0 || wd === 6) cls.push('we');
        if (hh) { cls.push(hh.federal ? 'fed' : 'obs'); list.push(d + ' ' + hh.name); }
        html += '<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + (hh ? ' title="' + esc(hh.name) + '"' : '') + '><span>' + d + '</span>' +
          (hh && opt.layout === 'monthly' ? '<small>' + esc(hh.name) + '</small>' : '') + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    if (list.length && opt.layout === 'year') html += '<p class="hl">' + list.map(esc).join(' · ') + '</p>';
    if (opt.layout === 'monthly') html += '<div class="notes">Notes</div>';
    return html + '</div>';
  }

  function render(opt) {
    var html = '';
    for (var m = 0; m < 12; m++) html += renderMonth(opt.year, m, opt);
    return html;
  }

  var api = { MONTHS: MONTHS, holidays: holidays, easter: easter, nthWeekday: nthWeekday, monthGrid: monthGrid, isoWeek: isoWeek, dayHeaders: dayHeaders, render: render };

  api.initUI = function (doc) {
    var f = doc.getElementById('cfg'), out = doc.getElementById('cal');
    var qs = new URLSearchParams(root.location ? root.location.search : '');
    if (qs.get('year')) f.year.value = qs.get('year');
    if (qs.get('start')) f.weekStart.value = qs.get('start');
    if (qs.get('layout')) f.layout.value = qs.get('layout');
    function opts() {
      return { year: +f.year.value, weekStart: +f.weekStart.value, layout: f.layout.value, holidays: f.holidays.checked, weeks: f.weeks.checked };
    }
    function draw() {
      var o = opts();
      out.className = 'cal ' + o.layout;
      out.innerHTML = render(o);
      doc.getElementById('ttl').textContent = o.year + ' Calendar';
    }
    f.addEventListener('change', draw);
    doc.getElementById('print').addEventListener('click', function () { draw(); root.print(); });
    draw();
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cal = api;
})(typeof window !== 'undefined' ? window : globalThis);
