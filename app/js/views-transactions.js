// Transactions view: filter, search, add, edit and delete ledger entries.
// The summary strip always reflects the current filter, not the whole month.
(function () {
  'use strict';
  var F = window.HLFormat, S = window.HLStore;

  var filter = { month: window.HLSeed.currentMonth, category: 'all', kind: 'all', query: '' };
  var editingId = null;

  function matches(tx) {
    if (F.monthKeyOf(tx.date) !== filter.month) return false;
    if (filter.category !== 'all' && tx.category !== filter.category) return false;
    if (filter.kind === 'income' && tx.cents < 0) return false;
    if (filter.kind === 'expense' && tx.cents >= 0) return false;
    if (filter.query && tx.note.toLowerCase().indexOf(filter.query.toLowerCase()) === -1) return false;
    return true;
  }

  function render(root) {
    var rows = S.get().transactions.filter(matches).sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id;
    });
    var inSum = 0, outSum = 0;
    rows.forEach(function (tx) { if (tx.cents >= 0) inSum += tx.cents; else outSum += -tx.cents; });

    var monthOptions = '';
    for (var i = 0; i < 6; i++) {
      var key = F.shiftMonth(window.HLSeed.currentMonth, -i);
      monthOptions += '<option value="' + key + '"' + (key === filter.month ? ' selected' : '') + '>' + F.monthLabel(key) + '</option>';
    }
    var catOptions = '<option value="all">All categories</option>' + S.get().categories.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === filter.category ? ' selected' : '') + '>' + F.escapeHtml(c.name) + '</option>';
    }).join('');

    root.innerHTML =
      '<h1>Transactions</h1><p class="muted">Every dollar in and out. Add, edit or remove entries — totals elsewhere update instantly.</p>' +
      '<div class="toolbar section">' +
        '<label class="field">Month<select id="f-month">' + monthOptions + '</select></label>' +
        '<label class="field">Category<select id="f-cat">' + catOptions + '</select></label>' +
        '<label class="field">Type<select id="f-kind"><option value="all"' + sel('all') + '>Income & expenses</option><option value="income"' + sel('income') + '>Income only</option><option value="expense"' + sel('expense') + '>Expenses only</option></select></label>' +
        '<label class="field">Search<input id="f-q" type="search" placeholder="e.g. groceries" value="' + F.escapeHtml(filter.query) + '"></label>' +
        '<button class="btn" id="add-btn">+ Add transaction</button>' +
      '</div>' +
      '<div class="grid grid-3">' +
        miniStat('Showing', rows.length + ' entries') +
        miniStat('Money in (filtered)', F.money(inSum)) +
        miniStat('Money out (filtered)', F.money(outSum)) +
      '</div>' +
      '<div class="card section"><div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      (rows.length ? rows.map(rowHtml).join('') : '<tr><td colspan="6" class="muted">No transactions match this filter. Try another month or clear the search.</td></tr>') +
      '</tbody></table></div></div>';

    root.querySelector('#f-month').addEventListener('change', function (e) { filter.month = e.target.value; render(root); });
    root.querySelector('#f-cat').addEventListener('change', function (e) { filter.category = e.target.value; render(root); });
    root.querySelector('#f-kind').addEventListener('change', function (e) { filter.kind = e.target.value; render(root); });
    root.querySelector('#f-q').addEventListener('input', function (e) { filter.query = e.target.value; render(root); keepFocus(root); });
    root.querySelector('#add-btn').addEventListener('click', function () { openForm(root, null); });
    root.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { openForm(root, Number(btn.getAttribute('data-edit'))); });
    });
    root.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.deleteTransaction(Number(btn.getAttribute('data-del')));
        render(root);
      });
    });
  }

  function keepFocus(root) {
    var input = root.querySelector('#f-q');
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  }

  function sel(v) { return filter.kind === v ? ' selected' : ''; }

  function miniStat(label, value) {
    return '<div class="card stat-card"><div class="stat-label">' + label + '</div><div class="stat-value" style="font-size:1.35rem">' + value + '</div></div>';
  }

  function rowHtml(tx) {
    return '<tr><td>' + F.prettyDate(tx.date) + '</td><td>' + F.escapeHtml(tx.note) + '</td>' +
      '<td><span class="tag' + (tx.cents >= 0 ? ' income' : '') + '">' + F.escapeHtml(S.categoryById(tx.category).name) + '</span></td>' +
      '<td>' + F.escapeHtml(tx.account) + '</td>' +
      '<td class="num ' + (tx.cents >= 0 ? 'money-in' : '') + '">' + (tx.cents >= 0 ? '+' : '−') + F.money(Math.abs(tx.cents)) + '</td>' +
      '<td style="white-space:nowrap"><button class="btn ghost small-btn" data-edit="' + tx.id + '">Edit</button> <button class="btn ghost small-btn" data-del="' + tx.id + '">Delete</button></td></tr>';
  }

  function openForm(root, id) {
    editingId = id;
    var tx = id ? S.get().transactions.find(function (t) { return t.id === id; }) : null;
    var modalRoot = document.getElementById('modal-root');
    var catOptions = S.get().categories.map(function (c) {
      return '<option value="' + c.id + '"' + (tx && tx.category === c.id ? ' selected' : '') + '>' + F.escapeHtml(c.name) + '</option>';
    }).join('');
    var accOptions = S.get().accounts.map(function (a) {
      return '<option' + (tx && tx.account === a ? ' selected' : '') + '>' + F.escapeHtml(a) + '</option>';
    }).join('');
    modalRoot.innerHTML =
      '<div class="modal-back"><form class="modal" id="tx-form"><h2>' + (tx ? 'Edit transaction' : 'Add transaction') + '</h2>' +
      '<label class="field">Date<input type="date" id="tx-date" required value="' + (tx ? tx.date : window.HLSeed.currentMonth + '-28') + '"></label>' +
      '<label class="field">Description<input type="text" id="tx-note" required placeholder="e.g. Groceries — GreenMart" value="' + (tx ? F.escapeHtml(tx.note) : '') + '"></label>' +
      '<label class="field">Category<select id="tx-cat">' + catOptions + '</select></label>' +
      '<label class="field">Account<select id="tx-acc">' + accOptions + '</select></label>' +
      '<label class="field">Amount in dollars (use a minus sign for spending)<input type="text" id="tx-amt" required placeholder="-42.50 or 1200" value="' + (tx ? (tx.cents / 100) : '') + '"></label>' +
      '<p class="error-text" id="tx-err"></p>' +
      '<div class="modal-actions"><button type="button" class="btn ghost" id="tx-cancel">Cancel</button><button type="submit" class="btn">' + (tx ? 'Save changes' : 'Add transaction') + '</button></div>' +
      '</form></div>';
    modalRoot.querySelector('#tx-cancel').addEventListener('click', function () { modalRoot.innerHTML = ''; });
    modalRoot.querySelector('#tx-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var cents = F.parseMoney(modalRoot.querySelector('#tx-amt').value);
      var note = modalRoot.querySelector('#tx-note').value.trim();
      var date = modalRoot.querySelector('#tx-date').value;
      var err = modalRoot.querySelector('#tx-err');
      if (cents === null || cents === 0) { err.textContent = 'Enter an amount like -42.50 for spending or 1200 for income.'; return; }
      if (!note) { err.textContent = 'Give the transaction a short description.'; return; }
      if (!date) { err.textContent = 'Pick a date.'; return; }
      var payload = { date: date, note: note, category: modalRoot.querySelector('#tx-cat').value, account: modalRoot.querySelector('#tx-acc').value, cents: cents };
      if (editingId) S.updateTransaction(editingId, payload); else S.addTransaction(payload);
      modalRoot.innerHTML = '';
      filter.month = F.monthKeyOf(date);
      render(root);
    });
  }

  window.HLViews = window.HLViews || {};
  window.HLViews.transactions = render;
})();
