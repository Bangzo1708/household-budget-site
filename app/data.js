/* HomeBase seed data — the Alvarez household, November 2026.
   Realistic example figures for one family of four. Loaded only when
   the browser has no saved budget yet; every edit is kept in localStorage. */
window.HOMEBASE_SEED = {
  household: "The Alvarez Family",
  month: "November 2026",
  income: [
    { id: "inc1", source: "Salary — Maria (teacher)", amount: 4200, date: "2026-11-01" },
    { id: "inc2", source: "Salary — Carlos (warehouse lead)", amount: 3800, date: "2026-11-01" },
    { id: "inc3", source: "Weekend tutoring — Maria", amount: 420, date: "2026-11-14" },
    { id: "inc4", source: "Sold kids' outgrown bikes", amount: 180, date: "2026-11-18" }
  ],
  budgets: [
    { id: "b1", category: "Housing", limit: 1850, color: "#1b7a4d" },
    { id: "b2", category: "Groceries", limit: 720, color: "#d97706" },
    { id: "b3", category: "Utilities", limit: 310, color: "#2563eb" },
    { id: "b4", category: "Transport", limit: 420, color: "#0d9488" },
    { id: "b5", category: "Dining Out", limit: 280, color: "#dc5a3c" },
    { id: "b6", category: "Kids & School", limit: 350, color: "#7c3aed" },
    { id: "b7", category: "Health", limit: 240, color: "#db2777" },
    { id: "b8", category: "Entertainment", limit: 180, color: "#0891b2" },
    { id: "b9", category: "Savings", limit: 800, color: "#65a30d" },
    { id: "b10", category: "Other", limit: 200, color: "#6b7280" }
  ],
  transactions: [
    { id: "t1", date: "2026-11-01", description: "Monthly rent — 2-bed apartment", category: "Housing", amount: 1850, type: "expense" },
    { id: "t2", date: "2026-11-01", description: "Salary — Maria (teacher)", category: "Income", amount: 4200, type: "income" },
    { id: "t3", date: "2026-11-01", description: "Salary — Carlos (warehouse lead)", category: "Income", amount: 3800, type: "income" },
    { id: "t4", date: "2026-11-03", description: "Weekly shop — FreshMart", category: "Groceries", amount: 164.20, type: "expense" },
    { id: "t5", date: "2026-11-04", description: "Electricity bill — City Power", category: "Utilities", amount: 128.40, type: "expense" },
    { id: "t6", date: "2026-11-05", description: "Fuel — Shell station", category: "Transport", amount: 52.00, type: "expense" },
    { id: "t7", date: "2026-11-06", description: "School lunches — Sofia & Leo", category: "Kids & School", amount: 86.50, type: "expense" },
    { id: "t8", date: "2026-11-07", description: "Family pizza night", category: "Dining Out", amount: 48.75, type: "expense" },
    { id: "t9", date: "2026-11-08", description: "Pharmacy — Leo's inhaler", category: "Health", amount: 32.90, type: "expense" },
    { id: "t10", date: "2026-11-10", description: "Weekly shop — FreshMart", category: "Groceries", amount: 178.55, type: "expense" },
    { id: "t11", date: "2026-11-11", description: "Internet + TV — FiberNet", category: "Utilities", amount: 89.00, type: "expense" },
    { id: "t12", date: "2026-11-12", description: "Bus passes — monthly", category: "Transport", amount: 96.00, type: "expense" },
    { id: "t13", date: "2026-11-14", description: "Weekend tutoring — Maria", category: "Income", amount: 420, type: "income" },
    { id: "t14", date: "2026-11-15", description: "Transfer to emergency fund", category: "Savings", amount: 500, type: "expense" },
    { id: "t15", date: "2026-11-16", description: "Cinema — family movie night", category: "Entertainment", amount: 54.00, type: "expense" },
    { id: "t16", date: "2026-11-17", description: "Weekly shop — FreshMart", category: "Groceries", amount: 152.30, type: "expense" },
    { id: "t17", date: "2026-11-18", description: "Sold kids' outgrown bikes", category: "Income", amount: 180, type: "income" },
    { id: "t18", date: "2026-11-19", description: "Dentist check-up — Sofia", category: "Health", amount: 75.00, type: "expense" },
    { id: "t19", date: "2026-11-20", description: "Water bill — City Water", category: "Utilities", amount: 64.20, type: "expense" },
    { id: "t20", date: "2026-11-21", description: "Birthday gift — Grandma Rosa", category: "Other", amount: 45.00, type: "expense" },
    { id: "t21", date: "2026-11-22", description: "Takeaway — Thai food", category: "Dining Out", amount: 36.40, type: "expense" },
    { id: "t22", date: "2026-11-23", description: "School supplies — art class", category: "Kids & School", amount: 42.75, type: "expense" },
    { id: "t23", date: "2026-11-24", description: "Fuel — Shell station", category: "Transport", amount: 48.50, type: "expense" },
    { id: "t24", date: "2026-11-25", description: "Transfer to vacation fund", category: "Savings", amount: 300, type: "expense" }
  ],
  goals: [
    { id: "g1", name: "Emergency fund", target: 10000, saved: 6400, note: "6 months of essentials, for peace of mind" },
    { id: "g2", name: "Summer vacation — beach trip", target: 2400, saved: 1150, note: "Flights + a week by the sea in July" },
    { id: "g3", name: "Replace the family car", target: 8000, saved: 2300, note: "The old sedan is on its last legs" },
    { id: "g4", name: "Sofia's laptop for school", target: 650, saved: 410, note: "Needed for the new school year" }
  ],
  bills: [
    { id: "bill1", name: "Rent — 2-bed apartment", amount: 1850, dueDay: 1, paid: true, note: "Auto-debit on the 1st" },
    { id: "bill2", name: "Electricity — City Power", amount: 128.40, dueDay: 4, paid: true, note: "Varies with the season" },
    { id: "bill3", name: "Internet + TV — FiberNet", amount: 89, dueDay: 11, paid: true, note: "200 Mbps fibre" },
    { id: "bill4", name: "Water — City Water", amount: 64.20, dueDay: 20, paid: true, note: "Quarterly meter reading" },
    { id: "bill5", name: "Mobile phones — 2 lines", amount: 72, dueDay: 26, paid: false, note: "Maria + Carlos" },
    { id: "bill6", name: "Home insurance", amount: 58.50, dueDay: 28, paid: false, note: "Contents + liability" },
    { id: "bill7", name: "Streaming — movies & music", amount: 24.98, dueDay: 29, paid: false, note: "One family plan" }
  ],
  monthlyTrend: [
    { month: "Jun", income: 8120, spent: 4980 },
    { month: "Jul", income: 8240, spent: 5210 },
    { month: "Aug", income: 8060, spent: 5640 },
    { month: "Sep", income: 8310, spent: 4890 },
    { month: "Oct", income: 8450, spent: 5120 },
    { month: "Nov", income: 8600, spent: 0 }
  ]
};
