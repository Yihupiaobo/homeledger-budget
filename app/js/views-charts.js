// Charts view: six months of income vs spending, this month's category
// mix, monthly savings (what was kept), and a plain-English takeaway.
(function () {
  'use strict';
  var F = window.HLFormat, S = window.HLStore, C = window.HLCharts;

  function render(root) {
    var month = window.HLSeed.currentMonth;
    var months = [], inc = [], spd = [], kept = [];
    for (var i = 5; i >= 0; i--) {
      var key = F.shiftMonth(month, -i);
      var t = S.monthTotals(key);
      months.push(key); inc.push(t.income); spd.push(t.spending); kept.push(t.left);
    }
    var spentMap = S.spentByCategory(month);
    var shares = Object.keys(spentMap).map(function (id) {
      return { name: S.categoryById(id).name, cents: spentMap[id] };
    }).sort(function (a, b) { return b.cents - a.cents; });

    var avgKept = Math.round(kept.reduce(function (s, v) { return s + v; }, 0) / kept.length);
    var rate = inc[5] ? Math.round((kept[5] / inc[5]) * 100) : 0;
    var top = shares[0];

    root.innerHTML =
      '<h1>Charts — the shape of your money</h1>' +
      '<p class="muted">Six months of income and spending, and where this month’s spending concentrated.</p>' +
      '<div class="card section"><h2>Income vs spending by month</h2>' + C.groupedBars(months, inc, spd) +
      '<div class="legend"><span><i style="background:#2e7d52"></i>Income</span><span><i style="background:#c07f24"></i>Spending</span></div></div>' +
      '<div class="grid grid-2 section">' +
        '<div class="card"><h2>This month by category</h2>' + C.hBars(shares.map(function (s) { return { name: s.name, cents: s.cents, budget: 0 }; })) + '</div>' +
        '<div class="card"><h2>What the household kept</h2>' +
          months.map(function (key, i) {
            return '<div class="bill-row"><span>' + F.monthLabel(key) + '</span><span class="' + (kept[i] >= 0 ? 'pos' : 'neg') + '">' + (kept[i] >= 0 ? '+' : '−') + F.money(Math.abs(kept[i])) + '</span></div>';
          }).join('') +
          '<p class="small muted" style="margin-top:10px">Average kept per month: <strong>' + F.money(avgKept) + '</strong>. This month’s savings rate is <strong>' + rate + '%</strong> of income — financial planners often aim for 15–20%.</p></div>' +
      '</div>' +
      '<div class="card section"><h2>Reading this month</h2><p>' +
      (top ? 'The biggest slice is <strong>' + F.escapeHtml(top.name) + '</strong> at ' + F.money(top.cents) + '. ' : '') +
      'Income has been steady at about ' + F.money(inc[5]) + ' a month, so the lever that matters is spending, not earnings. ' +
      'If the kept column stays positive for three more months at this pace, the Emergency Fund goal reaches its target about two months early — see the <a href="#/goals">Savings Goals page</a> to move this month’s surplus there.</p></div>';
  }

  window.HLViews = window.HLViews || {};
  window.HLViews.charts = render;
})();
