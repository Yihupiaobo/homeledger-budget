// Savings goals + bills + data views (three small pages in one file would
// blur responsibilities, so goals live here and bills/data in app.js extras
// is avoided — bills and data each get their own view functions below).
(function () {
  'use strict';
  var F = window.HLFormat, S = window.HLStore;

  function monthsToGoal(goal, monthlySurplus) {
    var remaining = goal.target - goal.saved;
    if (remaining <= 0) return 'Fully funded 🎉';
    if (!monthlySurplus || monthlySurplus <= 0) return 'Add a monthly surplus to project a date';
    var months = Math.ceil(remaining / monthlySurplus);
    var key = F.shiftMonth(window.HLSeed.currentMonth, months);
    return 'About ' + months + ' month' + (months === 1 ? '' : 's') + ' at this pace · around ' + F.monthLabel(key);
  }

  function renderGoals(root) {
    var totals = S.monthTotals(window.HLSeed.currentMonth);
    var surplus = Math.max(0, totals.left);
    var cards = S.get().goals.map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="card"><div class="budget-head"><h3><span class="goal-emoji">' + g.emoji + '</span> ' + F.escapeHtml(g.name) + '</h3><span class="pos">' + pct + '%</span></div>' +
        '<p class="muted small">' + F.money(g.saved) + ' saved of ' + F.money(g.target) + ' · ' + F.money(g.target - g.saved) + ' to go</p>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
        '<p class="small muted" style="margin-top:8px">' + monthsToGoal(g, surplus) + '</p>' +
        '<div style="display:flex;gap:8px;align-items:end"><label class="field" style="flex:1">Deposit $<input type="text" data-dep-input="' + g.id + '" placeholder="50"></label>' +
        '<button class="btn small-btn" data-dep="' + g.id + '">Add money</button></div></div>';
    }).join('');

    root.innerHTML =
      '<h1>Savings goals</h1>' +
      '<p class="muted">This month’s surplus is ' + F.money(surplus) + '. Moving it into a goal the day it appears is what makes the projection dates below real.</p>' +
      '<div class="grid grid-2 section">' + cards + '</div>' +
      '<div class="card section"><h2>Start a new goal</h2>' +
      '<div class="toolbar" style="margin-bottom:0">' +
      '<label class="field">Goal name<input type="text" id="goal-name" placeholder="e.g. Home deposit"></label>' +
      '<label class="field">Target $<input type="text" id="goal-target" placeholder="5000"></label>' +
      '<label class="field">Already saved $<input type="text" id="goal-saved" placeholder="0"></label>' +
      '<button class="btn" id="goal-add">Create goal</button></div>' +
      '<p class="error-text" id="goal-err"></p></div>';

    root.querySelectorAll('[data-dep]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-dep');
        var input = root.querySelector('[data-dep-input="' + id + '"]');
        var cents = F.parseMoney(input.value);
        if (cents === null || cents <= 0) { input.focus(); return; }
        S.depositToGoal(id, cents);
        renderGoals(root);
      });
    });
    root.querySelector('#goal-add').addEventListener('click', function () {
      var name = root.querySelector('#goal-name').value.trim();
      var target = F.parseMoney(root.querySelector('#goal-target').value);
      var saved = F.parseMoney(root.querySelector('#goal-saved').value || '0');
      var err = root.querySelector('#goal-err');
      if (!name) { err.textContent = 'Name the goal — a name is what keeps it funded.'; return; }
      if (target === null || target <= 0) { err.textContent = 'Enter a target amount in dollars.'; return; }
      if (saved === null || saved < 0) { err.textContent = 'Already-saved must be zero or more.'; return; }
      S.addGoal({ name: name, emoji: '🎯', target: target, saved: Math.min(saved, target) });
      renderGoals(root);
    });
  }

  function renderBills(root) {
    var bills = S.get().bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; });
    var dueTotal = bills.filter(function (b) { return !b.paid; }).reduce(function (s, b) { return s + b.cents; }, 0);
    var paidTotal = bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.cents; }, 0);
    root.innerHTML =
      '<h1>Monthly bills — ' + F.monthLabel(window.HLSeed.currentMonth) + '</h1>' +
      '<p class="muted">Fixed costs land on the same days every month. Mark them paid as they clear so the dashboard never double-counts your breathing room.</p>' +
      '<div class="grid grid-2 section">' +
      '<div class="card stat-card"><div class="stat-label">Already paid</div><div class="stat-value">' + F.money(paidTotal) + '</div></div>' +
      '<div class="card stat-card"><div class="stat-label">Still due this month</div><div class="stat-value">' + F.money(dueTotal) + '</div></div></div>' +
      '<div class="card section">' + bills.map(function (b) {
        return '<div class="bill-row"><div><strong>' + F.escapeHtml(b.name) + '</strong><br><span class="small muted">Due on the ' + b.dueDay + ordinal(b.dueDay) + ' · ' + F.money(b.cents) + '</span></div>' +
          (b.paid ? '<span class="paid-chip">Paid ✓</span>' : '<span class="due-chip">Due</span>') +
          '<button class="btn ghost small-btn" data-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></div>';
      }).join('') + '</div>' +
      '<p class="small muted section">Fixed bills total ' + F.money(paidTotal + dueTotal) + ' a month — about ' + Math.round(((paidTotal + dueTotal) / S.monthTotals(window.HLSeed.currentMonth).income) * 100) + '% of household income. Keeping fixed costs under half of income leaves room for everything else.</p>';
    root.querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () { S.toggleBill(btn.getAttribute('data-bill')); renderBills(root); });
    });
  }

  function ordinal(n) { return n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'; }

  function renderData(root) {
    root.innerHTML =
      '<h1>Your data</h1><p class="muted">HomeLedger stores everything in this browser’s local storage — nothing is uploaded anywhere. Back it up, move it, or start over here.</p>' +
      '<div class="grid grid-2 section">' +
      '<div class="card"><h2>Export backup</h2><p class="small muted">Downloads a JSON file with every transaction, budget, goal and bill.</p><button class="btn" id="d-export">Download backup JSON</button></div>' +
      '<div class="card"><h2>Import backup</h2><p class="small muted">Replaces the current data with a backup file you exported earlier.</p><input type="file" id="d-file" accept=".json,application/json"><p class="error-text" id="d-err"></p></div>' +
      '<div class="card"><h2>Restore sample data</h2><p class="small muted">Brings back the Miller household’s six months of sample figures.</p><button class="btn ghost" id="d-reset">Restore samples</button></div>' +
      '<div class="card"><h2>Start empty</h2><p class="small muted">Deletes every transaction and goal. Budgets stay so you can start logging against them.</p><button class="btn danger" id="d-clear">Clear my entries</button></div>' +
      '</div>';
    root.querySelector('#d-export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(S.get(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'homeledger-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    root.querySelector('#d-file').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result));
          if (!S.replaceAll(data)) throw new Error('shape');
          window.location.hash = '#/dashboard';
          window.HLApp.render();
        } catch (err) {
          root.querySelector('#d-err').textContent = 'That file is not a HomeLedger backup — nothing was changed.';
        }
      };
      reader.readAsText(file);
    });
    root.querySelector('#d-reset').addEventListener('click', function () { S.resetToSeed(); window.HLApp.render(); });
    root.querySelector('#d-clear').addEventListener('click', function () {
      var s = S.get();
      s.transactions = []; s.goals = [];
      S.replaceAll(s);
      window.HLApp.render();
    });
  }

  window.HLViews = window.HLViews || {};
  window.HLViews.goals = renderGoals;
  window.HLViews.bills = renderBills;
  window.HLViews.data = renderData;
})();
