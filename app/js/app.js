// Router and boot: hash routes map to views, the nav highlights the
// current page, and unknown routes fall back to the dashboard.
(function () {
  'use strict';

  var ROUTES = {
    dashboard: window.HLViews.dashboard,
    transactions: window.HLViews.transactions,
    budgets: window.HLViews.budgets,
    charts: window.HLViews.charts,
    goals: window.HLViews.goals,
    bills: window.HLViews.bills,
    data: window.HLViews.data,
  };

  function currentRoute() {
    var hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
    return ROUTES[hash] ? hash : 'dashboard';
  }

  function render() {
    var route = currentRoute();
    var root = document.getElementById('view');
    document.querySelectorAll('.mainnav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === route);
    });
    ROUTES[route](root);
    window.scrollTo(0, 0);
  }

  window.HLStore.load();
  window.addEventListener('hashchange', render);
  window.HLApp = { render: render };
  render();
})();
