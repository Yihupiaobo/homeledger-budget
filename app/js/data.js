// Seed data for the Miller household. Every figure here is a believable
// US household amount. Transactions for the last three months are built
// from the recurring patterns below plus one-off purchases across the
// last six months, so each month
// carries a full, realistic ledger (paydays, rent, groceries, fuel...).
(function () {
  'use strict';

  var CATEGORIES = [
    { id: 'salary', name: 'Salary & Wages', kind: 'income', budget: 0 },
    { id: 'other-income', name: 'Other Income', kind: 'income', budget: 0 },
    { id: 'housing', name: 'Housing', kind: 'expense', budget: 185000 },
    { id: 'groceries', name: 'Groceries', kind: 'expense', budget: 72000 },
    { id: 'dining', name: 'Dining Out', kind: 'expense', budget: 24000 },
    { id: 'transport', name: 'Transport & Fuel', kind: 'expense', budget: 26000 },
    { id: 'utilities', name: 'Utilities & Phone', kind: 'expense', budget: 31000 },
    { id: 'health', name: 'Health & Pharmacy', kind: 'expense', budget: 18000 },
    { id: 'kids', name: 'Kids & School', kind: 'expense', budget: 22000 },
    { id: 'fun', name: 'Fun & Streaming', kind: 'expense', budget: 16000 },
    { id: 'shopping', name: 'Shopping & Home', kind: 'expense', budget: 30000 },
    { id: 'insurance', name: 'Insurance', kind: 'expense', budget: 24000 },
  ];

  var ACCOUNTS = ['Joint Checking', 'Savings', 'Visa Card', 'Cash'];

  // [dayOfMonth, note, category, account, cents] — repeats every month.
  var MONTHLY = [
    [1, 'Rent — Maple Street apartment', 'housing', 'Joint Checking', -175000],
    [1, 'Streaming bundle (music + video)', 'fun', 'Visa Card', -2399],
    [2, 'Electric bill — City Power', 'utilities', 'Joint Checking', -11840],
    [3, 'Internet — Fiber 300', 'utilities', 'Joint Checking', -5999],
    [5, 'Paycheck — Dana (school district)', 'salary', 'Joint Checking', 248510],
    [5, 'Paycheck — Alex (logistics)', 'salary', 'Joint Checking', 261340],
    [7, 'Car insurance — both cars', 'insurance', 'Joint Checking', -21260],
    [9, 'Phone plan — two lines', 'utilities', 'Visa Card', -8540],
    [12, 'Water & trash — City Utilities', 'utilities', 'Joint Checking', -6725],
    [15, 'Health insurance premium', 'insurance', 'Joint Checking', -18900],
    [18, 'Gym membership — family', 'health', 'Visa Card', -4900],
    [20, 'Paycheck — Dana (school district)', 'salary', 'Joint Checking', 248510],
    [20, 'Paycheck — Alex (logistics)', 'salary', 'Joint Checking', 261340],
    [24, 'After-school club — Mia', 'kids', 'Visa Card', -12000],
  ];

  // Weekly groceries and fuel: [week, note, category, account, cents]
  var WEEKLY = [
    [0, 'Groceries — GreenMart', 'groceries', 'Visa Card', -14230],
    [0, 'Fuel — Shell station', 'transport', 'Visa Card', -5210],
    [1, 'Groceries — GreenMart', 'groceries', 'Visa Card', -15875],
    [1, 'Farmers market — vegetables & eggs', 'groceries', 'Cash', -3640],
    [2, 'Groceries — GreenMart', 'groceries', 'Visa Card', -14960],
    [2, 'Fuel — Shell station', 'transport', 'Visa Card', -4890],
    [3, 'Groceries — Costco run', 'groceries', 'Visa Card', -18620],
    [3, 'Bus passes — monthly top-up', 'transport', 'Joint Checking', -5000],
  ];

  // One-offs per month key: [date, note, category, account, cents]
  var ONE_OFFS = {
    '2026-06': [
      ['2026-06-05', 'Sushi takeout — Sakura', 'dining', 'Visa Card', -4680],
      ['2026-06-09', 'Pharmacy — allergy meds', 'health', 'Visa Card', -2415],
      ['2026-06-14', 'School trip fee — Noah', 'kids', 'Joint Checking', -7500],
      ['2026-06-20', 'Garden tools & soil', 'shopping', 'Visa Card', -8230],
      ['2026-06-24', 'Sold old stroller — marketplace', 'other-income', 'Cash', 6000],
      ['2026-06-27', 'Picnic supplies — lake day', 'fun', 'Cash', -3120],
    ],
    '2026-07': [
      ['2026-07-03', 'Ice cream & fireworks — 4th July', 'fun', 'Cash', -3540],
      ['2026-07-10', 'Dentist — checkup (Mia)', 'health', 'Joint Checking', -8800],
      ['2026-07-15', 'Freelance invoice — Dana tutoring', 'other-income', 'Joint Checking', 26000],
      ['2026-07-18', 'Road trip fuel & tolls', 'transport', 'Visa Card', -9640],
      ['2026-07-22', 'Kids swim lessons — July block', 'kids', 'Visa Card', -14000],
      ['2026-07-29', 'BBQ grill gas & charcoal', 'shopping', 'Visa Card', -4575],
    ],
    '2026-08': [
      ['2026-08-06', 'Back-to-school clothes', 'kids', 'Visa Card', -13240],
      ['2026-08-11', 'Ramen night — Menya', 'dining', 'Visa Card', -3970],
      ['2026-08-16', 'Car battery replacement', 'transport', 'Joint Checking', -16490],
      ['2026-08-19', 'Pharmacy — prescriptions', 'health', 'Visa Card', -3610],
      ['2026-08-23', 'Garage sale proceeds', 'other-income', 'Cash', 9200],
      ['2026-08-28', 'Desk lamp & shelves', 'shopping', 'Visa Card', -7185],
    ],
    '2026-09': [
      ['2026-09-06', 'Pizza night — Tony’s', 'dining', 'Visa Card', -4230],
      ['2026-09-11', 'Pharmacy — prescriptions', 'health', 'Visa Card', -3845],
      ['2026-09-13', 'School supplies — Mia & Noah', 'kids', 'Visa Card', -9650],
      ['2026-09-19', 'Dinner — Sakura Sushi (anniversary)', 'dining', 'Visa Card', -8840],
      ['2026-09-21', 'New tires — front pair', 'transport', 'Joint Checking', -31800],
      ['2026-09-26', 'Sold old bike — marketplace', 'other-income', 'Cash', 15000],
      ['2026-09-27', 'Kitchen towels & storage boxes', 'shopping', 'Visa Card', -5475],
    ],
    '2026-10': [
      ['2026-10-04', 'Burgers — Five Corners', 'dining', 'Visa Card', -3860],
      ['2026-10-08', 'Dentist — cleaning (Noah)', 'health', 'Joint Checking', -9500],
      ['2026-10-12', 'Halloween costumes — kids', 'kids', 'Visa Card', -6890],
      ['2026-10-17', 'Freelance invoice — Dana tutoring', 'other-income', 'Joint Checking', 22000],
      ['2026-10-18', 'Movie night — cinema + snacks', 'fun', 'Visa Card', -4420],
      ['2026-10-23', 'Winter coats — family', 'shopping', 'Visa Card', -17630],
      ['2026-10-29', 'Car service — oil & brakes check', 'transport', 'Joint Checking', -12950],
    ],
    '2026-11': [
      ['2026-11-02', 'Coffee & pastries — Blue Door', 'dining', 'Cash', -1875],
      ['2026-11-06', 'Pharmacy — vitamins & cold kit', 'health', 'Visa Card', -2930],
      ['2026-11-08', 'Birthday gift — Noah’s friend', 'kids', 'Cash', -2500],
      ['2026-11-10', 'Thai takeout — Basil House', 'dining', 'Visa Card', -5145],
      ['2026-11-14', 'Book fair — school library', 'kids', 'Visa Card', -3375],
      ['2026-11-16', 'Side gig — Alex weekend shift bonus', 'other-income', 'Joint Checking', 18000],
      ['2026-11-19', 'New kettle & cutting boards', 'shopping', 'Visa Card', -6240],
      ['2026-11-21', 'Family board game — Catan', 'fun', 'Visa Card', -3995],
      ['2026-11-23', 'Groceries — Thanksgiving extras', 'groceries', 'Visa Card', -9640],
      ['2026-11-25', 'Bakery — pies for Thursday', 'dining', 'Cash', -2890],
    ],
  };

  var MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

  function buildTransactions() {
    var list = [];
    var id = 1;
    MONTHS.forEach(function (month) {
      MONTHLY.forEach(function (row) {
        var day = row[0] < 10 ? '0' + row[0] : '' + row[0];
        list.push({ id: id++, date: month + '-' + day, note: row[1], category: row[2], account: row[3], cents: row[4] });
      });
      WEEKLY.forEach(function (row, idx) {
        var dayNum = 3 + row[0] * 7 + (idx % 2);
        var day = dayNum < 10 ? '0' + dayNum : '' + dayNum;
        // Small month-to-month wobble so months are not clones of each other.
        var wobble = ((idx * 37 + month.charCodeAt(6) * 13) % 9 - 4) * 35;
        list.push({ id: id++, date: month + '-' + day, note: row[1], category: row[2], account: row[3], cents: row[4] + wobble });
      });
      (ONE_OFFS[month] || []).forEach(function (row) {
        list.push({ id: id++, date: row[0], note: row[1], category: row[2], account: row[3], cents: row[4] });
      });
    });
    list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id; });
    return list;
  }

  var GOALS = [
    { id: 'g1', name: 'Emergency Fund', emoji: '🛟', target: 1200000, saved: 740000 },
    { id: 'g2', name: 'Summer Vacation — Oregon Coast', emoji: '🏖️', target: 320000, saved: 186500 },
    { id: 'g3', name: 'New Car Down Payment', emoji: '🚗', target: 600000, saved: 215000 },
  ];

  var BILLS = [
    { id: 'b1', name: 'Rent — Maple Street', cents: 175000, dueDay: 1, paid: true },
    { id: 'b2', name: 'Electric — City Power', cents: 11840, dueDay: 2, paid: true },
    { id: 'b3', name: 'Internet — Fiber 300', cents: 5999, dueDay: 3, paid: true },
    { id: 'b4', name: 'Car insurance', cents: 21260, dueDay: 7, paid: true },
    { id: 'b5', name: 'Phone — two lines', cents: 8540, dueDay: 9, paid: true },
    { id: 'b6', name: 'Water & trash', cents: 6725, dueDay: 12, paid: true },
    { id: 'b7', name: 'Health insurance premium', cents: 18900, dueDay: 15, paid: true },
    { id: 'b8', name: 'Gym — family membership', cents: 4900, dueDay: 18, paid: false },
    { id: 'b9', name: 'After-school club — Mia', cents: 12000, dueDay: 24, paid: false },
    { id: 'b10', name: 'Streaming bundle', cents: 2399, dueDay: 28, paid: false },
  ];

  window.HLSeed = {
    categories: CATEGORIES,
    accounts: ACCOUNTS,
    transactions: buildTransactions(),
    goals: GOALS,
    bills: BILLS,
    currentMonth: '2026-11',
  };
})();
