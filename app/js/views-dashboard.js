// Dashboard view: this month at a glance — totals, budget pace, category
// donut, six-month bars, recent activity and savings goal progress.
(function () {
  'use strict';
  var F = window.HLFormat, S = window.HLStore, C = window.HLCharts;

  function render(root) {
    var month = window.HLSeed.currentMonth;
    var totals = S.monthTotals(month);
    var spentMap = S.spentByCategory(month);
    var budget = S.budgetTotal();
    var spentTotal = Object.keys(spentMap).reduce(function (s, k) { return s + spentMap[k]; }, 0);
    var pace = budget ? Math.min(100, Math.round((spentTotal / budget) * 100)) : 0;
    var paceCls = spentTotal > budget ? 'over' : (pace > 85 ? 'warn' : '');

    var shares = Object.keys(spentMap).map(function (id) {
      return { id: id, name: S.categoryById(id).name, cents: spentMap[id] };
    }).sort(function (a, b) { return b.cents - a.cents; });
    var monthCount = S.get().transactions.filter(function (tx) { return F.monthKeyOf(tx.date) === month; }).length;

    var months = [], inc = [], spd = [];
    for (var i = 5; i >= 0; i--) {
      var key = F.shiftMonth(month, -i);
      var t = S.monthTotals(key);
      months.push(key); inc.push(t.income); spd.push(t.spending);
    }

    var recent = S.get().transactions.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id;
    }).slice(0, 8);

    var goals = S.get().goals.map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div style="margin-bottom:12px"><div class="budget-head"><span>' + g.emoji + ' ' + F.escapeHtml(g.name) + '</span>' +
        '<span class="small muted">' + F.money(g.saved) + ' of ' + F.money(g.target) + ' · ' + pct + '%</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
    }).join('');

    root.innerHTML =
      '<h1>' + F.monthLabel(month) + ' at a glance</h1>' +
      '<p class="muted">Income, spending and what is left — updated the moment you add a transaction.</p>' +
      '<div class="grid grid-3 section">' +
        stat('Income this month', F.money(totals.income), 'Two paychecks each for Dana & Alex, plus side income') +
        stat('Spent this month', F.money(totals.spending), monthCount + ' transactions recorded so far') +
        stat('Left to spend', F.money(totals.left), totals.left >= 0 ? 'On track — surplus can move to savings' : 'Over income — check the budgets page') +
      '</div>' +
      '<div class="card section"><h2>Monthly budget pace</h2>' +
        '<div class="budget-head"><span>' + F.money(spentTotal) + ' spent of ' + F.money(budget) + ' budgeted</span><span class="muted">' + pace + '% used · day 28 of 30</span></div>' +
        '<div class="bar" style="margin-top:8px"><span class="' + paceCls + '" style="width:' + pace + '%"></span></div>' +
        '<p class="small muted" style="margin-top:8px">Budgets are per category — open the <a href="#/budgets">Budgets page</a> to see which ones are close to the line.</p></div>' +
      '<div class="grid grid-2 section">' +
        '<div class="card"><h2>Where the money went</h2><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' + C.donut(shares) + '<div style="flex:1;min-width:170px">' + C.legendFor(shares) + '</div></div></div>' +
        '<div class="card"><h2>Savings goals</h2>' + goals + '<p class="small"><a href="#/goals">Open savings goals →</a></p></div>' +
      '</div>' +
      '<div class="card section"><h2>Income vs spending — last 6 months</h2>' + C.groupedBars(months, inc, spd) +
        '<div class="legend"><span><i style="background:#2e7d52"></i>Income</span><span><i style="background:#c07f24"></i>Spending</span></div></div>' +
      '<div class="card section"><h2>Recent activity</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
        recent.map(function (tx) {
          return '<tr><td>' + F.prettyDate(tx.date) + '</td><td>' + F.escapeHtml(tx.note) + '</td><td><span class="tag' + (tx.cents >= 0 ? ' income' : '') + '">' + F.escapeHtml(S.categoryById(tx.category).name) + '</span></td>' +
            '<td class="num ' + (tx.cents >= 0 ? 'money-in' : '') + '">' + (tx.cents >= 0 ? '+' : '−') + F.money(Math.abs(tx.cents)) + '</td></tr>';
        }).join('') +
      '</tbody></table></div><p class="small" style="margin-top:10px"><a href="#/transactions">See all transactions →</a></p></div>';
  }

  function stat(label, value, note) {
    return '<div class="card stat-card"><div class="stat-label">' + label + '</div><div class="stat-value">' + value + '</div><div class="stat-note">' + note + '</div></div>';
  }

  window.HLViews = window.HLViews || {};
  window.HLViews.dashboard = render;
})();
