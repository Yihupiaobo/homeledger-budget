// Money and date formatting helpers. Amounts are stored as integer cents
// everywhere in HomeLedger so totals never drift with float rounding.
(function () {
  'use strict';

  function money(cents) {
    var sign = cents < 0 ? '-' : '';
    var abs = Math.abs(cents);
    var dollars = Math.floor(abs / 100);
    var rest = abs % 100;
    var grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return sign + '$' + grouped + '.' + (rest < 10 ? '0' : '') + rest;
  }

  function moneyShort(cents) {
    var abs = Math.abs(cents);
    if (abs >= 100000) return (cents < 0 ? '-$' : '$') + (abs / 100000).toFixed(abs >= 1000000 ? 0 : 1).replace(/\.0$/, '') + 'k';
    return money(cents);
  }

  function parseMoney(text) {
    if (typeof text !== 'string') return null;
    var cleaned = text.replace(/[$,\s]/g, '');
    if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return null;
    var value = Math.round(parseFloat(cleaned) * 100);
    return isNaN(value) ? null : value;
  }

  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function monthKeyOf(dateText) { return dateText.slice(0, 7); }

  function monthLabel(key) {
    var year = Number(key.slice(0, 4));
    var month = Number(key.slice(5, 7));
    return MONTH_NAMES[month - 1] + ' ' + year;
  }

  function monthShort(key) { return MONTH_SHORT[Number(key.slice(5, 7)) - 1]; }

  function prettyDate(dateText) {
    var month = Number(dateText.slice(5, 7));
    var day = Number(dateText.slice(8, 10));
    return MONTH_SHORT[month - 1] + ' ' + day;
  }

  function shiftMonth(key, delta) {
    var year = Number(key.slice(0, 4));
    var month = Number(key.slice(5, 7)) - 1 + delta;
    var y = year + Math.floor(month / 12);
    var m = ((month % 12) + 12) % 12 + 1;
    return y + '-' + (m < 10 ? '0' : '') + m;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  window.HLFormat = {
    money: money,
    moneyShort: moneyShort,
    parseMoney: parseMoney,
    monthKeyOf: monthKeyOf,
    monthLabel: monthLabel,
    monthShort: monthShort,
    prettyDate: prettyDate,
    shiftMonth: shiftMonth,
    escapeHtml: escapeHtml,
  };
})();
