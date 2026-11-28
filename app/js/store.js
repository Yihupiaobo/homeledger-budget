// State store: loads the seed on first visit, persists every change to
// localStorage, and answers the questions the views ask (monthly totals,
// per-category spending, goal progress, bill status).
(function () {
  'use strict';

  var KEY = 'homeledger-v1';
  var state = null;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function seedState() {
    return {
      categories: clone(window.HLSeed.categories),
      accounts: clone(window.HLSeed.accounts),
      transactions: clone(window.HLSeed.transactions),
      goals: clone(window.HLSeed.goals),
      bills: clone(window.HLSeed.bills),
      nextId: 10000,
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        state = JSON.parse(raw);
        if (state && state.transactions && state.categories) return state;
      }
    } catch (err) { /* storage unavailable: fall through to seed */ }
    state = seedState();
    save();
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* read-only mode */ }
  }

  function get() { return state || load(); }

  function categoryById(id) {
    return get().categories.find(function (c) { return c.id === id; }) || { name: id, kind: 'expense', budget: 0 };
  }

  function inMonth(tx, month) { return tx.date.slice(0, 7) === month; }

  function monthTotals(month) {
    var income = 0, spending = 0;
    get().transactions.forEach(function (tx) {
      if (!inMonth(tx, month)) return;
      if (tx.cents >= 0) income += tx.cents; else spending += -tx.cents;
    });
    return { income: income, spending: spending, left: income - spending };
  }

  function spentByCategory(month) {
    var map = {};
    get().transactions.forEach(function (tx) {
      if (!inMonth(tx, month) || tx.cents >= 0) return;
      map[tx.category] = (map[tx.category] || 0) + (-tx.cents);
    });
    return map;
  }

  function budgetTotal() {
    return get().categories.reduce(function (sum, c) { return sum + (c.kind === 'expense' ? c.budget : 0); }, 0);
  }

  function addTransaction(tx) {
    tx.id = get().nextId++;
    get().transactions.push(tx);
    save();
    return tx;
  }

  function updateTransaction(id, patch) {
    var tx = get().transactions.find(function (t) { return t.id === id; });
    if (!tx) return;
    Object.keys(patch).forEach(function (k) { tx[k] = patch[k]; });
    save();
  }

  function deleteTransaction(id) {
    var s = get();
    s.transactions = s.transactions.filter(function (t) { return t.id !== id; });
    save();
  }

  function setBudget(categoryId, cents) {
    var cat = categoryById(categoryId);
    cat.budget = cents;
    save();
  }

  function addGoal(goal) {
    goal.id = 'g' + get().nextId++;
    get().goals.push(goal);
    save();
    return goal;
  }

  function depositToGoal(id, cents) {
    var goal = get().goals.find(function (g) { return g.id === id; });
    if (!goal) return;
    goal.saved = Math.min(goal.target, goal.saved + cents);
    save();
  }

  function toggleBill(id) {
    var bill = get().bills.find(function (b) { return b.id === id; });
    if (!bill) return;
    bill.paid = !bill.paid;
    save();
  }

  function replaceAll(data) {
    if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories)) return false;
    state = data;
    if (!state.nextId) state.nextId = 10000;
    save();
    return true;
  }

  function resetToSeed() {
    state = seedState();
    save();
  }

  window.HLStore = {
    get: get,
    load: load,
    categoryById: categoryById,
    monthTotals: monthTotals,
    spentByCategory: spentByCategory,
    budgetTotal: budgetTotal,
    addTransaction: addTransaction,
    updateTransaction: updateTransaction,
    deleteTransaction: deleteTransaction,
    setBudget: setBudget,
    addGoal: addGoal,
    depositToGoal: depositToGoal,
    toggleBill: toggleBill,
    replaceAll: replaceAll,
    resetToSeed: resetToSeed,
    storageKey: KEY,
  };
})();
