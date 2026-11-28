// Hand-drawn SVG charts: grouped bars for income vs spending, a donut for
// category share, and horizontal bars for per-category spending.
// No chart library — every shape below is computed from the numbers.
(function () {
  'use strict';
  var F = window.HLFormat;

  var PALETTE = ['#2e7d52', '#c07f24', '#38618c', '#8a5ba6', '#b3402e', '#4d908e', '#bc6c25', '#577590', '#90be6d', '#f28482', '#6a994e', '#277da1'];

  function groupedBars(months, income, spending) {
    var w = 640, h = 250, base = 205, top = 18;
    var max = Math.max.apply(null, income.concat(spending).concat([1]));
    var slot = (w - 40) / months.length;
    var barW = Math.min(38, slot / 3);
    var out = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Income versus spending by month">'];
    out.push('<line x1="30" y1="' + base + '" x2="' + (w - 10) + '" y2="' + base + '" stroke="#d8d2bf" stroke-width="1.5"/>');
    months.forEach(function (month, i) {
      var cx = 40 + i * slot + slot / 2;
      var ih = Math.round((income[i] / max) * (base - top));
      var sh = Math.round((spending[i] / max) * (base - top));
      out.push('<rect x="' + (cx - barW - 3) + '" y="' + (base - ih) + '" width="' + barW + '" height="' + ih + '" rx="4" fill="#2e7d52"/>');
      out.push('<rect x="' + (cx + 3) + '" y="' + (base - sh) + '" width="' + barW + '" height="' + sh + '" rx="4" fill="#c07f24"/>');
      out.push('<text x="' + cx + '" y="' + (base + 20) + '" text-anchor="middle" font-size="13" fill="#5a6b62">' + F.monthShort(month) + '</text>');
      out.push('<text x="' + (cx - barW / 2 - 3) + '" y="' + (base - ih - 6) + '" text-anchor="middle" font-size="11.5" fill="#1f5c3a">' + F.moneyShort(income[i]) + '</text>');
      out.push('<text x="' + (cx + barW / 2 + 3) + '" y="' + (base - sh - 6) + '" text-anchor="middle" font-size="11.5" fill="#7c5514">' + F.moneyShort(spending[i]) + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  function donut(shares) {
    // shares: [{name, cents}] — drawn as stroke arcs on one circle.
    var total = shares.reduce(function (s, x) { return s + x.cents; }, 0);
    if (!total) return '<p class="muted">No spending recorded this month yet.</p>';
    var r = 74, c = 2 * Math.PI * r, used = 0;
    var out = ['<svg viewBox="0 0 200 200" width="190" role="img" aria-label="Spending share by category">'];
    shares.forEach(function (share, i) {
      var frac = share.cents / total;
      var len = Math.max(0, frac * c - 2);
      out.push('<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + PALETTE[i % PALETTE.length] + '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + ' ' + (c - len).toFixed(1) + '" stroke-dashoffset="' + (-used * c).toFixed(1) + '" transform="rotate(-90 100 100)"/>');
      used += frac;
    });
    out.push('<text x="100" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#22302a">' + F.moneyShort(total) + '</text>');
    out.push('<text x="100" y="116" text-anchor="middle" font-size="11.5" fill="#5a6b62">spent</text>');
    out.push('</svg>');
    return out.join('');
  }

  function legendFor(shares) {
    var total = shares.reduce(function (s, x) { return s + x.cents; }, 0) || 1;
    return '<div class="legend">' + shares.map(function (share, i) {
      var pct = Math.round((share.cents / total) * 100);
      return '<span><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + F.escapeHtml(share.name) + ' · ' + pct + '%</span>';
    }).join('') + '</div>';
  }

  function hBars(rows, maxCents) {
    // rows: [{name, cents, budget}]
    var max = maxCents || Math.max.apply(null, rows.map(function (r) { return r.cents; }).concat([1]));
    return rows.map(function (row) {
      var pct = Math.min(100, Math.round((row.cents / max) * 100));
      var cls = row.budget && row.cents > row.budget ? 'over' : (row.budget && row.cents > row.budget * 0.85 ? 'warn' : '');
      return '<div style="margin-bottom:12px"><div class="budget-head"><span>' + F.escapeHtml(row.name) + '</span>' +
        '<span class="small muted">' + F.money(row.cents) + (row.budget ? ' of ' + F.money(row.budget) : '') + '</span></div>' +
        '<div class="bar"><span class="' + cls + '" style="width:' + pct + '%"></span></div></div>';
    }).join('');
  }

  window.HLCharts = { groupedBars: groupedBars, donut: donut, legendFor: legendFor, hBars: hBars, palette: PALETTE };
})();
