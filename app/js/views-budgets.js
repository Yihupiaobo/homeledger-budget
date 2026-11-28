// Budgets view: one card per spending category with this month's spend,
// the limit, what's left, and an inline editor for the limit itself.
(function () {
  'use strict';
  var F = window.HLFormat, S = window.HLStore, C = window.HLCharts;

  function render(root) {
    var month = window.HLSeed.currentMonth;
    var spentMap = S.spentByCategory(month);
    var totals = S.monthTotals(month);
    var cats = S.get().categories.filter(function (c) { return c.kind === 'expense'; });

    var cards = cats.map(function (cat) {
      var spent = spentMap[cat.id] || 0;
      var left = cat.budget - spent;
      var pct = cat.budget ? Math.min(100, Math.round((spent / cat.budget) * 100)) : 0;
      var cls = spent > cat.budget ? 'over' : (pct > 85 ? 'warn' : '');
      var status = spent > cat.budget
        ? '<span class="neg">Over by ' + F.money(-left) + '</span>'
        : '<span class="pos">' + F.money(left) + ' left</span>';
      return '<div class="card"><div class="budget-head"><h3>' + F.escapeHtml(cat.name) + '</h3><span>' + status + '</span></div>' +
        '<p class="muted small">' + F.money(spent) + ' spent of ' + F.money(cat.budget) + ' budget · ' + pct + '%</p>' +
        '<div class="bar"><span class="' + cls + '" style="width:' + pct + '%"></span></div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;align-items:end"><label class="field" style="flex:1">Monthly limit $<input type="text" data-budget-input="' + cat.id + '" value="' + (cat.budget / 100) + '"></label>' +
        '<button class="btn small-btn" data-budget-save="' + cat.id + '">Save limit</button></div></div>';
    }).join('');

    var over = cats.filter(function (c) { return (spentMap[c.id] || 0) > c.budget; });
    var tip = over.length
      ? 'Heads up: ' + over.map(function (c) { return c.name; }).join(', ') + (over.length > 1 ? ' are' : ' is') + ' over budget this month. Trim next month’s limit only if the overspend was one-off — otherwise raise it honestly and cut elsewhere.'
      : 'Every category is inside its limit. If that keeps happening, move the spare room into a savings goal instead of letting it drift into spending.';

    root.innerHTML =
      '<h1>Category budgets — ' + F.monthLabel(month) + '</h1>' +
      '<p class="muted">Total planned spending ' + F.money(S.budgetTotal()) + ' against income of ' + F.money(totals.income) + '. Limits save instantly and the dashboard pace bar follows.</p>' +
      '<div class="card section" style="background:var(--amber-soft);border-color:#ecd9ae"><strong>Budget coach:</strong> ' + F.escapeHtml(tip) + '</div>' +
      '<div class="grid grid-2 section">' + cards + '</div>' +
      '<div class="card section"><h2>Spending vs limit, side by side</h2>' +
      C.hBars(cats.map(function (c) { return { name: c.name, cents: spentMap[c.id] || 0, budget: c.budget }; }), Math.max.apply(null, cats.map(function (c) { return c.budget; }))) +
      '</div>';

    root.querySelectorAll('[data-budget-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-budget-save');
        var input = root.querySelector('[data-budget-input="' + id + '"]');
        var cents = F.parseMoney(input.value);
        if (cents === null || cents < 0) { input.focus(); input.select(); return; }
        S.setBudget(id, cents);
        render(root);
      });
    });
  }

  window.HLViews = window.HLViews || {};
  window.HLViews.budgets = render;
})();
