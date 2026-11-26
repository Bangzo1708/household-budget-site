/* HomeBase — Family Budget app logic.
   Hash routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/bills, #/reports.
   State lives in localStorage under "homebase-v1"; the seed in data.js is
   used only on first visit. Every control on every page really works. */
(function () {
  "use strict";

  var KEY = "homebase-v1";
  var appEl = document.getElementById("app");

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return "$" + Math.round(Number(n)).toLocaleString("en-US");
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.transactions && s.budgets && s.goals && s.bills) return s;
      }
    } catch (e) { /* fall through to seed */ }
    return clone(window.HOMEBASE_SEED);
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }

  var state = loadState();
  var filters = { category: "all", search: "" };

  /* ---- derived numbers ---- */
  function totals() {
    var income = state.income.reduce(function (s, x) { return s + x.amount; }, 0);
    var spent = state.transactions.filter(function (t) { return t.type === "expense"; })
      .reduce(function (s, t) { return s + t.amount; }, 0);
    var budgetTotal = state.budgets.reduce(function (s, b) { return s + b.limit; }, 0);
    return { income: income, spent: spent, left: income - spent, budgetTotal: budgetTotal };
  }
  function spentByCategory() {
    var map = {};
    state.transactions.forEach(function (t) {
      if (t.type !== "expense") return;
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return map;
  }
  function categoryColor(cat) {
    var b = state.budgets.find(function (x) { return x.category === cat; });
    return b ? b.color : "#6b7280";
  }
  function budgetStatus(spent, limit) {
    if (spent > limit) return { cls: "over", pill: "over", label: "Over budget" };
    if (spent / limit >= 0.8) return { cls: "warn", pill: "warn", label: "Almost there" };
    return { cls: "", pill: "ok", label: "On track" };
  }
  function fmtDate(d) {
    var parts = d.split("-");
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[parseInt(parts[1], 10) - 1] + " " + parseInt(parts[2], 10);
  }

  function toast(msg) {
    var old = document.querySelector(".toast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function setNav(route) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === route);
    });
  }

  /* ---- shared pieces ---- */
  function budgetBars(limit) {
    var spentMap = spentByCategory();
    var rows = state.budgets.slice(0, limit || 99).map(function (b) {
      var spent = spentMap[b.category] || 0;
      var pct = Math.min(100, Math.round(spent / b.limit * 100));
      var st = budgetStatus(spent, b.limit);
      return '<div class="budget-item"><div class="bar-row"><span><span class="dot" style="background:' +
        b.color + ';display:inline-block;margin-right:6px"></span><strong>' + esc(b.category) +
        '</strong></span><span><b>' + money(spent) + "</b> of " + money(b.limit) +
        ' <span class="pill ' + st.pill + '">' + st.label + '</span></span></div>' +
        '<div class="bar ' + st.cls + '" role="progressbar" aria-valuenow="' + pct +
        '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div></div>';
    }).join("");
    return rows;
  }

  function upcomingBills(limit) {
    var rows = state.bills.slice().sort(function (a, b) {
      return (a.paid === b.paid ? a.dueDay - b.dueDay : (a.paid ? 1 : -1));
    })
      .slice(0, limit || 99).map(function (bill) {
        var status = bill.paid
          ? '<span class="pill paid">Paid</span>'
          : '<span class="pill due">Due Nov ' + bill.dueDay + '</span>';
        return '<div class="bill-row"><div class="bill-info"><strong>' + esc(bill.name) +
          '</strong><span>' + esc(bill.note) + '</span></div><span class="bill-due">Due Nov ' +
          bill.dueDay + '</span><span class="bill-amt money">' + money(bill.amount) + '</span>' + status + '</div>';
      }).join("");
    return rows;
  }

  /* ---- views ---- */
  function viewDashboard() {
    var t = totals();
    var spentMap = spentByCategory();
    var segments = state.budgets.map(function (b) {
      return { label: b.category, value: spentMap[b.category] || 0, color: b.color };
    }).filter(function (s) { return s.value > 0; });
    var savingsGoal = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var savingsTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    var recent = state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var topGoals = state.goals.slice(0, 2).map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      return '<div class="budget-item"><div class="bar-row"><span><strong>' + esc(g.name) +
        '</strong></span><span><b>' + money(g.saved) + '</b> of ' + money(g.target) + ' · ' + pct +
        '%</span></div><div class="bar"><span style="width:' + pct + '%"></span></div></div>';
    }).join("");
    var recentRows = recent.map(function (tr) {
      return '<tr><td>' + fmtDate(tr.date) + '</td><td>' + esc(tr.description) +
        '</td><td><span class="cat-chip"><span class="dot" style="background:' + categoryColor(tr.category) +
        '"></span>' + esc(tr.category) + '</span></td><td class="num money ' +
        (tr.type === "income" ? "pos" : "neg") + '">' + (tr.type === "income" ? "+" : "−") +
        money(tr.amount) + '</td></tr>';
    }).join("");
    var legend = segments.map(function (s) {
      var pct = Math.round(s.value / t.spent * 100);
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + money(s.value) + '</span><span class="pct">' + pct + '%</span></li>';
    }).join("");

    return '' +
    '<div class="page-head"><div><h1>Good evening, Alvarez family</h1>' +
    '<p>Here is where November stands: what came in, what went out, and what is left for the rest of the month.</p></div>' +
    '<a class="btn" href="#/transactions">+ Add transaction</a></div>' +
    '<div class="grid kpi">' +
      '<div class="card kpi-card accent"><div class="kpi-label">Income · Nov</div><div class="kpi-value money">' + money(t.income) + '</div><div class="kpi-sub">4 payments received</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Spent · Nov</div><div class="kpi-value money">' + money(t.spent) + '</div><div class="kpi-sub">of ' + money(t.budgetTotal) + ' budgeted</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Left to spend</div><div class="kpi-value money">' + money(t.left) + '</div><div class="kpi-sub">' + (t.left >= 0 ? "On track for the month" : "Over the monthly income") + '</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Saved in goals</div><div class="kpi-value money">' + money(savingsGoal) + '</div><div class="kpi-sub">of ' + money(savingsTarget) + ' total target</div></div>' +
    '</div>' +
    '<div class="grid two" style="margin-top:16px">' +
      '<div class="card"><h2>Where the money went <a href="#/reports">See reports →</a></h2>' +
        '<div class="donut-wrap">' + window.HomeBaseCharts.donut(segments, 210, "Spent in Nov", money0(t.spent)) +
        '<ul class="legend">' + legend + '</ul></div></div>' +
      '<div class="card"><h2>Budgets this month <a href="#/budgets">Manage budgets →</a></h2>' + budgetBars(5) + '</div>' +
    '</div>' +
    '<div class="grid two" style="margin-top:16px">' +
      '<div class="card"><h2>Savings goals <a href="#/goals">All goals →</a></h2>' + topGoals + '</div>' +
      '<div class="card"><h2>Bills due <a href="#/bills">All bills →</a></h2>' +
        '<p class="small muted">' + unpaid.length + ' bills still to pay · ' + money(unpaidTotal) + ' due before month end</p>' +
        upcomingBills(3) + '</div>' +
    '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Recent transactions <a href="#/transactions">See all ' + state.transactions.length + ' →</a></h2>' +
      '<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      recentRows + '</tbody></table></div>';
  }

  function transactionRows(list) {
    if (!list.length) return '<tr><td colspan="5" class="empty">No transactions match. Try clearing the filters.</td></tr>';
    return list.map(function (tr) {
      return '<tr><td>' + fmtDate(tr.date) + '</td><td>' + esc(tr.description) +
        '</td><td><span class="cat-chip"><span class="dot" style="background:' + categoryColor(tr.category) +
        '"></span>' + esc(tr.category) + '</span></td><td class="num money ' +
        (tr.type === "income" ? "pos" : "neg") + '">' + (tr.type === "income" ? "+" : "−") +
        money(tr.amount) + '</td><td class="num"><button class="btn small danger" data-delete-tx="' + tr.id +
        '">Delete</button></td></tr>';
    }).join("");
  }

  function viewTransactions() {
    var cats = ["all"].concat(state.budgets.map(function (b) { return b.category; }), ["Income"]);
    var options = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (filters.category === c ? " selected" : "") + '>' +
        (c === "all" ? "All categories" : esc(c)) + '</option>';
    }).join("");
    var list = state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (filters.category !== "all") list = list.filter(function (t) { return t.category === filters.category; });
    if (filters.search) {
      var q = filters.search.toLowerCase();
      list = list.filter(function (t) {
        return t.description.toLowerCase().indexOf(q) !== -1 || t.category.toLowerCase().indexOf(q) !== -1;
      });
    }
    var spent = list.filter(function (t) { return t.type === "expense"; }).reduce(function (s, t) { return s + t.amount; }, 0);
    var income = list.filter(function (t) { return t.type === "income"; }).reduce(function (s, t) { return s + t.amount; }, 0);
    return '' +
    '<div class="page-head"><div><h1>Transactions</h1><p>Every dollar in and out for November 2026. Add a new one, filter by category, or search by name.</p></div></div>' +
    '<div class="card" style="margin-bottom:16px"><h2>Add a transaction</h2>' +
      '<form id="add-tx-form"><div class="form-grid">' +
        '<div><label for="tx-desc">Description</label><input id="tx-desc" required maxlength="80" placeholder="e.g. Weekly shop — FreshMart"></div>' +
        '<div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
        '<div><label for="tx-cat">Category</label><select id="tx-cat">' +
          state.budgets.map(function (b) { return '<option>' + esc(b.category) + '</option>'; }).join("") +
          '<option>Income</option></select></div>' +
        '<div><label for="tx-type">Type</label><select id="tx-type"><option value="expense">Expense</option><option value="income">Income</option></select></div>' +
      '</div><div style="margin-top:12px"><button class="btn" type="submit">Add transaction</button></div></form></div>' +
    '<div class="card"><h2>All transactions <span class="small muted">' + list.length + ' shown · spent ' + money(spent) + ' · income ' + money(income) + '</span></h2>' +
      '<div class="toolbar"><div class="field"><label for="filter-cat">Category</label><select id="filter-cat">' + options + '</select></div>' +
      '<div class="field search"><label for="filter-search">Search</label><input id="filter-search" type="search" placeholder="Search transactions…" value="' + esc(filters.search) + '"></div></div>' +
      '<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      transactionRows(list) + '</tbody></table></div>';
  }

  function viewBudgets() {
    var spentMap = spentByCategory();
    var t = totals();
    var overCount = state.budgets.filter(function (b) { return (spentMap[b.category] || 0) > b.limit; }).length;
    var cards = state.budgets.map(function (b) {
      var spent = spentMap[b.category] || 0;
      var pct = Math.min(100, Math.round(spent / b.limit * 100));
      var st = budgetStatus(spent, b.limit);
      return '<div class="card"><div class="goal-top"><strong><span class="dot" style="background:' + b.color +
        ';display:inline-block;margin-right:6px"></span>' + esc(b.category) + '</strong><span class="pill ' + st.pill + '">' +
        st.label + '</span></div>' +
        '<p class="goal-amount"><b>' + money(spent) + '</b> spent of ' + money(b.limit) + ' limit · ' + pct + '% used</p>' +
        '<div class="bar ' + st.cls + '"><span style="width:' + pct + '%"></span></div>' +
        '<div class="goal-actions"><input type="number" min="0" step="10" value="' + b.limit +
        '" data-limit-for="' + b.id + '" aria-label="Monthly limit for ' + esc(b.category) + '">' +
        '<button class="btn small" data-save-limit="' + b.id + '">Save limit</button></div></div>';
    }).join("");
    return '' +
    '<div class="page-head"><div><h1>Budgets</h1><p>Set a monthly limit for each category. HomeBase warns you when spending reaches 80% of a limit — and flags it when you go over.</p></div></div>' +
    '<div class="grid three" style="margin-bottom:16px">' +
      '<div class="card kpi-card"><div class="kpi-label">Total budgeted</div><div class="kpi-value money">' + money(t.budgetTotal) + '</div><div class="kpi-sub">across ' + state.budgets.length + ' categories</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Total spent</div><div class="kpi-value money">' + money(t.spent) + '</div><div class="kpi-sub">' + Math.round(t.spent / t.budgetTotal * 100) + '% of the plan used</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Categories over budget</div><div class="kpi-value">' + overCount + '</div><div class="kpi-sub">' + (overCount ? "Review them below" : "None — nice work") + '</div></div>' +
    '</div>' +
    '<div class="grid three">' + cards + '</div>';
  }

  function viewGoals() {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var cards = state.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      var remaining = Math.max(0, g.target - g.saved);
      return '<div class="card goal-card"><div class="goal-top"><strong>' + esc(g.name) + '</strong><span class="pill ' +
        (pct >= 100 ? "ok" : "due") + '">' + pct + '% funded</span></div>' +
        '<p class="muted small" style="margin:0">' + esc(g.note) + '</p>' +
        '<p class="goal-amount"><b>' + money(g.saved) + '</b> saved of ' + money(g.target) +
        ' · ' + money(remaining) + ' to go</p>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="goal-actions"><input type="number" min="1" step="10" placeholder="$ amount" data-add-for="' + g.id +
        '" aria-label="Amount to add to ' + esc(g.name) + '"><button class="btn small" data-add-goal="' + g.id +
        '">Add funds</button><button class="btn small danger" data-delete-goal="' + g.id + '">Remove</button></div></div>';
    }).join("");
    return '' +
    '<div class="page-head"><div><h1>Savings goals</h1><p>What the family is saving for — and how close each goal is. Add funds whenever money comes in.</p></div></div>' +
    '<div class="card" style="margin-bottom:16px"><div class="bar-row"><span><strong>All goals together</strong></span><span><b>' +
      money(totalSaved) + '</b> of ' + money(totalTarget) + ' · ' + Math.round(totalSaved / totalTarget * 100) +
      '%</span></div><div class="bar"><span style="width:' + Math.round(totalSaved / totalTarget * 100) + '%"></span></div></div>' +
    '<div class="grid two" style="margin-bottom:16px">' + cards + '</div>' +
    '<div class="card"><h2>Add a new goal</h2>' +
      '<form id="add-goal-form"><div class="form-row"><div><label for="goal-name">Goal name</label><input id="goal-name" required maxlength="60" placeholder="e.g. New washing machine"></div>' +
      '<div><label for="goal-target">Target amount ($)</label><input id="goal-target" type="number" min="1" step="10" required placeholder="1000"></div></div>' +
      '<div style="margin-top:12px"><button class="btn" type="submit">Create goal</button></div></form></div>';
  }

  function viewBills() {
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    var paidTotal = state.bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
    var rows = state.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; }).map(function (bill) {
      return '<div class="bill-row"><div class="bill-info"><strong>' + esc(bill.name) +
        '</strong><span>' + esc(bill.note) + '</span></div><span class="bill-due">Due Nov ' + bill.dueDay +
        '</span><span class="bill-amt money">' + money(bill.amount) + '</span>' +
        (bill.paid
          ? '<span class="pill paid">Paid</span><button class="btn small ghost" data-toggle-bill="' + bill.id + '">Mark unpaid</button>'
          : '<span class="pill due">Unpaid</span><button class="btn small" data-toggle-bill="' + bill.id + '">Mark paid</button>') +
        '</div>';
    }).join("");
    return '' +
    '<div class="page-head"><div><h1>Bills</h1><p>Regular household bills for November. Mark each one paid as it goes out — nothing slips through.</p></div></div>' +
    '<div class="grid three" style="margin-bottom:16px">' +
      '<div class="card kpi-card"><div class="kpi-label">Still to pay</div><div class="kpi-value money">' + money(unpaidTotal) + '</div><div class="kpi-sub">' + unpaid.length + ' bills unpaid</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Already paid</div><div class="kpi-value money">' + money(paidTotal) + '</div><div class="kpi-sub">' + (state.bills.length - unpaid.length) + ' of ' + state.bills.length + ' bills</div></div>' +
      '<div class="card kpi-card"><div class="kpi-label">Next due</div><div class="kpi-value">' + (unpaid.length ? "Nov " + Math.min.apply(null, unpaid.map(function (b) { return b.dueDay; })) : "All paid") + '</div><div class="kpi-sub">' + (unpaid.length ? esc(unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].name) : "Nothing left this month") + '</div></div>' +
    '</div>' +
    '<div class="card"><h2>November bills</h2>' + rows + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Add a recurring bill</h2>' +
      '<form id="add-bill-form"><div class="form-grid">' +
        '<div><label for="bill-name">Bill name</label><input id="bill-name" required maxlength="60" placeholder="e.g. Gym membership"></div>' +
        '<div><label for="bill-amount">Amount ($)</label><input id="bill-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
        '<div><label for="bill-day">Due day of month</label><input id="bill-day" type="number" min="1" max="31" required placeholder="15"></div>' +
        '<div><label>&nbsp;</label><button class="btn" type="submit">Add bill</button></div>' +
      '</div></form></div>';
  }

  function viewReports() {
    var t = totals();
    var spentMap = spentByCategory();
    var segments = state.budgets.map(function (b) {
      return { label: b.category, value: spentMap[b.category] || 0, color: b.color };
    }).filter(function (s) { return s.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    var top = segments[0];
    var trend = state.monthlyTrend.slice();
    trend[trend.length - 1].spent = t.spent;
    var trendIncome = state.monthlyTrend.slice();
    trendIncome[trendIncome.length - 1].income = t.income;
    var avgSpent = trend.reduce(function (s, m) { return s + m.spent; }, 0) / trend.length;
    var biggest = state.transactions.filter(function (x) { return x.type === "expense"; })
      .slice().sort(function (a, b) { return b.amount - a.amount; })[0];
    var legend = segments.map(function (s) {
      var pct = Math.round(s.value / t.spent * 100);
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + money(s.value) + '</span><span class="pct">' + pct + '%</span></li>';
    }).join("");
    return '' +
    '<div class="page-head"><div><h1>Reports</h1><p>Where November\'s money went, and how the last six months compare.</p></div></div>' +
    '<div class="grid two">' +
      '<div class="card"><h2>Spending by category</h2>' +
        '<div class="donut-wrap">' + window.HomeBaseCharts.donut(segments, 200, "Spent in Nov", money0(t.spent)) +
        '<ul class="legend">' + legend + '</ul></div></div>' +
      '<div class="card"><h2>Monthly spending — last 6 months</h2>' +
        '<div class="chart-box">' + window.HomeBaseCharts.monthlyBars(trend.map(function (m) { return { label: m.month, value: m.spent }; })) + '</div>' +
        '<p class="small muted" style="margin-top:12px">November spending so far: <b>' + money(t.spent) +
        '</b>. Six-month average: <b>' + money(avgSpent) + '</b> a month.</p></div>' +
    '</div>' +
    '<div class="card" style="margin-top:16px"><h2>What the numbers say</h2>' +
      '<p class="insight"><strong>Biggest category:</strong> ' + esc(top.label) + ' at ' + money(top.value) +
      ' — ' + Math.round(top.value / t.spent * 100) + '% of all spending. That is mostly the fixed rent; the variable part is under control.</p>' +
      '<p class="insight"><strong>Biggest single expense:</strong> ' + esc(biggest.description) + ' (' + money(biggest.amount) +
      ' on ' + fmtDate(biggest.date) + ').</p>' +
      '<p class="insight"><strong>Savings rate:</strong> ' + money(t.left) + ' of ' + money(t.income) +
      ' income is still unspent — a ' + Math.round(t.left / t.income * 100) +
      '% savings rate if it goes to a goal before month end.</p>' +
      '<p class="insight"><strong>Groceries watch:</strong> groceries are at ' +
      Math.round((spentMap["Groceries"] || 0) / 720 * 100) + '% of their $720 limit with a week left. One more weekly shop fits; two would go over.</p>' +
    '</div>';
  }

  /* ---- routing + events ---- */
  function route() {
    var hash = location.hash || "#/";
    var name = hash.replace(/^#\//, "").split("?")[0] || "dashboard";
    var views = {
      dashboard: viewDashboard,
      transactions: viewTransactions,
      budgets: viewBudgets,
      goals: viewGoals,
      bills: viewBills,
      reports: viewReports
    };
    var fn = views[name] || views.dashboard;
    setNav(views[name] ? name : "dashboard");
    appEl.innerHTML = fn();
    window.scrollTo(0, 0);
  }

  appEl.addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    if (form.id === "add-tx-form") {
      var desc = document.getElementById("tx-desc").value.trim();
      var amount = parseFloat(document.getElementById("tx-amount").value);
      var cat = document.getElementById("tx-cat").value;
      var type = document.getElementById("tx-type").value;
      if (!desc || !(amount > 0)) { toast("Please enter a description and an amount."); return; }
      state.transactions.push({
        id: uid("t"), date: "2026-11-25", description: desc, category: cat, amount: amount, type: type
      });
      if (type === "income") state.income.push({ id: uid("inc"), source: desc, amount: amount, date: "2026-11-25" });
      saveState(); route(); toast("Transaction added.");
    } else if (form.id === "add-goal-form") {
      var name = document.getElementById("goal-name").value.trim();
      var target = parseFloat(document.getElementById("goal-target").value);
      if (!name || !(target > 0)) { toast("Please enter a goal name and a target."); return; }
      state.goals.push({ id: uid("g"), name: name, target: target, saved: 0, note: "New goal — add funds to get started" });
      saveState(); route(); toast("Goal created.");
    } else if (form.id === "add-bill-form") {
      var bname = document.getElementById("bill-name").value.trim();
      var bamount = parseFloat(document.getElementById("bill-amount").value);
      var bday = parseInt(document.getElementById("bill-day").value, 10);
      if (!bname || !(bamount > 0) || !(bday >= 1 && bday <= 31)) { toast("Please check the bill details."); return; }
      state.bills.push({ id: uid("bill"), name: bname, amount: bamount, dueDay: bday, paid: false, note: "Added by the family" });
      saveState(); route(); toast("Bill added.");
    }
  });

  appEl.addEventListener("click", function (e) {
    var el = e.target.closest("[data-delete-tx],[data-save-limit],[data-add-goal],[data-delete-goal],[data-toggle-bill]");
    if (!el) return;
    if (el.hasAttribute("data-delete-tx")) {
      var txId = el.getAttribute("data-delete-tx");
      state.transactions = state.transactions.filter(function (t) { return t.id !== txId; });
      saveState(); route(); toast("Transaction deleted.");
    } else if (el.hasAttribute("data-save-limit")) {
      var bId = el.getAttribute("data-save-limit");
      var input = appEl.querySelector('[data-limit-for="' + bId + '"]');
      var val = parseFloat(input.value);
      if (!(val >= 0)) { toast("Enter a limit of $0 or more."); return; }
      var b = state.budgets.find(function (x) { return x.id === bId; });
      b.limit = val; saveState(); route(); toast("Budget limit updated.");
    } else if (el.hasAttribute("data-add-goal")) {
      var gId = el.getAttribute("data-add-goal");
      var gInput = appEl.querySelector('[data-add-for="' + gId + '"]');
      var amt = parseFloat(gInput.value);
      if (!(amt > 0)) { toast("Enter an amount to add."); return; }
      var g = state.goals.find(function (x) { return x.id === gId; });
      g.saved = Math.round((g.saved + amt) * 100) / 100;
      saveState(); route(); toast(money(amt) + " added to " + g.name + ".");
    } else if (el.hasAttribute("data-delete-goal")) {
      var dId = el.getAttribute("data-delete-goal");
      state.goals = state.goals.filter(function (x) { return x.id !== dId; });
      saveState(); route(); toast("Goal removed.");
    } else if (el.hasAttribute("data-toggle-bill")) {
      var billId = el.getAttribute("data-toggle-bill");
      var bill = state.bills.find(function (x) { return x.id === billId; });
      bill.paid = !bill.paid;
      saveState(); route(); toast(bill.paid ? bill.name + " marked paid." : bill.name + " marked unpaid.");
    }
  });

  appEl.addEventListener("change", function (e) {
    if (e.target.id === "filter-cat") { filters.category = e.target.value; route(); }
  });
  appEl.addEventListener("input", function (e) {
    if (e.target.id === "filter-search") {
      filters.search = e.target.value;
      var tbody = appEl.querySelector("tbody");
      if (tbody) {
        var list = state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
        if (filters.category !== "all") list = list.filter(function (t) { return t.category === filters.category; });
        var q = filters.search.toLowerCase();
        if (q) list = list.filter(function (t) {
          return t.description.toLowerCase().indexOf(q) !== -1 || t.category.toLowerCase().indexOf(q) !== -1;
        });
        tbody.innerHTML = transactionRows(list);
        var count = appEl.querySelector("h2 .small");
        if (count) count.textContent = list.length + " shown";
      }
    }
  });

  window.addEventListener("hashchange", route);
  route();
})();
