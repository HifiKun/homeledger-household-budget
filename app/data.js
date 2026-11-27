// HomeLedger data: the Marlowe household, November 2026.
//
// Every figure on the site comes from this file. Category totals are never
// typed by hand: they are summed from the transaction list below, so the
// budget page, the expense table and the overview can never disagree.
// Currency is US dollars. The Marlowe household is fictional; the numbers
// are a realistic example month, not any real family's accounts.

export const HOUSEHOLD = {
  name: "The Marlowe Household",
  members: "Ana & Ben Marlowe, with Maya (9) and Leo (6)",
  month: "November 2026",
  monthShort: "Nov 2026",
  currency: "USD",
};

export const INCOME = [
  { source: "Ana — teaching salary", amount: 4200 },
  { source: "Ben — warehouse supervisor salary", amount: 3150 },
  { source: "Ben — weekend freelance repairs", amount: 480 },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", planned: 1850, color: "#2563eb", note: "Rent, paid on the 1st" },
  { id: "groceries", name: "Groceries", planned: 720, color: "#16a34a", note: "Weekly shop at GreenMart" },
  { id: "dining", name: "Dining out", planned: 240, color: "#ea580c", note: "Takeaway + family meals out" },
  { id: "transport", name: "Transport", planned: 380, color: "#0891b2", note: "Fuel, bus passes, parking" },
  { id: "utilities", name: "Utilities", planned: 310, color: "#7c3aed", note: "Electric, water, internet, phones" },
  { id: "childcare", name: "Childcare & school", planned: 650, color: "#db2777", note: "After-school club, lunches, supplies" },
  { id: "health", name: "Health", planned: 220, color: "#dc2626", note: "Pharmacy, dentist, vitamins" },
  { id: "entertainment", name: "Entertainment", planned: 180, color: "#ca8a04", note: "Streaming, movie night, games" },
  { id: "clothing", name: "Clothing", planned: 120, color: "#475569", note: "Kids growing fast — shoes first" },
  { id: "savings", name: "Savings", planned: 1200, color: "#059669", note: "Auto-transfer on payday" },
  { id: "misc", name: "Everything else", planned: 160, color: "#94a33b", note: "Gifts, pet food, household bits" },
];

// November 2026 transactions, newest last in the file; the site sorts them.
// Amounts are what the household actually spent, so each category's "actual"
// is the sum of its rows here.
export const TRANSACTIONS = [
  { date: "2026-11-01", desc: "Monthly rent — 14 Oak Street", category: "housing", amount: 1850 },
  { date: "2026-11-01", desc: "Auto-transfer to emergency fund", category: "savings", amount: 1200 },
  { date: "2026-11-02", desc: "GreenMart weekly shop", category: "groceries", amount: 86.40 },
  { date: "2026-11-02", desc: "Fuel — Shell, 38 litres", category: "transport", amount: 45 },
  { date: "2026-11-03", desc: "School lunch money — Maya & Leo", category: "childcare", amount: 86 },
  { date: "2026-11-04", desc: "Pizza night takeaway", category: "dining", amount: 42.50 },
  { date: "2026-11-05", desc: "Pharmacy — Leo's cough syrup", category: "health", amount: 32.80 },
  { date: "2026-11-06", desc: "GreenMart weekly shop", category: "groceries", amount: 112.75 },
  { date: "2026-11-07", desc: "Cinema — family movie night", category: "entertainment", amount: 38 },
  { date: "2026-11-08", desc: "Fuel — Shell, 41 litres", category: "transport", amount: 52 },
  { date: "2026-11-09", desc: "After-school club — November", category: "childcare", amount: 420 },
  { date: "2026-11-10", desc: "GreenMart weekly shop", category: "groceries", amount: 64.20 },
  { date: "2026-11-11", desc: "Birthday gift for Grandma", category: "misc", amount: 45 },
  { date: "2026-11-12", desc: "Electric bill — City Power", category: "utilities", amount: 128.40 },
  { date: "2026-11-12", desc: "Lunch out with coworkers", category: "dining", amount: 28.90 },
  { date: "2026-11-13", desc: "Kids' shoes — Maya", category: "clothing", amount: 58 },
  { date: "2026-11-14", desc: "GreenMart weekly shop", category: "groceries", amount: 98.50 },
  { date: "2026-11-15", desc: "Internet — FiberHome monthly", category: "utilities", amount: 59 },
  { date: "2026-11-15", desc: "Family dinner — Riverside Bistro", category: "dining", amount: 68 },
  { date: "2026-11-16", desc: "Dentist copay — Ben check-up", category: "health", amount: 85 },
  { date: "2026-11-17", desc: "Bus passes — Ana & Ben", category: "transport", amount: 96 },
  { date: "2026-11-18", desc: "Phone bills — two lines", category: "utilities", amount: 62 },
  { date: "2026-11-19", desc: "GreenMart weekly shop", category: "groceries", amount: 74.30 },
  { date: "2026-11-19", desc: "Takeaway burgers", category: "dining", amount: 35.75 },
  { date: "2026-11-20", desc: "Water bill — City Water", category: "utilities", amount: 46.20 },
  { date: "2026-11-20", desc: "Vitamins & plasters", category: "health", amount: 24.50 },
  { date: "2026-11-21", desc: "Streaming — FilmBox + MusicStream", category: "entertainment", amount: 28.98 },
  { date: "2026-11-22", desc: "GreenMart weekly shop", category: "groceries", amount: 121.60 },
  { date: "2026-11-22", desc: "Fuel — Shell, 36 litres", category: "transport", amount: 48 },
  { date: "2026-11-23", desc: "School supplies — notebooks & pens", category: "childcare", amount: 54.25 },
  { date: "2026-11-23", desc: "Sunday roast takeaway", category: "dining", amount: 54.20 },
  { date: "2026-11-24", desc: "Winter jacket — Leo", category: "clothing", amount: 74 },
  { date: "2026-11-24", desc: "Parking — city centre", category: "transport", amount: 18.50 },
  { date: "2026-11-25", desc: "GreenMart weekly shop", category: "groceries", amount: 58.90 },
  { date: "2026-11-25", desc: "Pet food — Biscuit the dog", category: "misc", amount: 28.75 },
  { date: "2026-11-26", desc: "GreenMart top-up shop", category: "groceries", amount: 92.15 },
  { date: "2026-11-26", desc: "Board game — family night", category: "entertainment", amount: 27.50 },
  { date: "2026-11-26", desc: "Car wash", category: "transport", amount: 15 },
  { date: "2026-11-26", desc: "Takeaway noodles", category: "dining", amount: 47.60 },
  { date: "2026-11-26", desc: "Replacement kettle", category: "misc", amount: 32.40 },
];

// Recurring bills for November. `paid` is the starting state; the Bills page
// lets the household tick each one off as it is paid.
export const BILLS = [
  { name: "Rent — 14 Oak Street", amount: 1850, due: "2026-11-01", paid: true },
  { name: "Auto-transfer to emergency fund", amount: 1200, due: "2026-11-01", paid: true },
  { name: "Electric — City Power", amount: 128.40, due: "2026-11-12", paid: true },
  { name: "Internet — FiberHome", amount: 59, due: "2026-11-15", paid: true },
  { name: "Phones — two lines", amount: 62, due: "2026-11-18", paid: true },
  { name: "Water — City Water", amount: 46.20, due: "2026-11-20", paid: true },
  { name: "Home insurance — SafeCover", amount: 142, due: "2026-11-25", paid: false },
  { name: "Gym — Riverside Fitness", amount: 39, due: "2026-11-28", paid: false },
  { name: "Streaming — FilmBox + MusicStream", amount: 28.98, due: "2026-11-30", paid: false },
];

// Savings goals. `saved` moves when the household contributes on the Goals page.
export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 9000, saved: 6450, note: "Six months of essentials — the safety net first." },
  { id: "holiday", name: "Family holiday — beach trip", target: 2400, saved: 1180, note: "Five days by the sea next summer." },
  { id: "car", name: "Next car — down payment", target: 6000, saved: 2350, note: "Replace the 2011 hatchback before it gives up." },
  { id: "repairs", name: "Home repairs — roof & gutters", target: 1500, saved: 620, note: "Fix the leak above Leo's room before winter." },
];

// Six months of totals for the Reports page (income is steady; spending varies).
export const MONTHS = [
  { month: "Jun 2026", income: 7830, spending: 5402 },
  { month: "Jul 2026", income: 7830, spending: 6108 },
  { month: "Aug 2026", income: 7980, spending: 5964 },
  { month: "Sep 2026", income: 7830, spending: 5577 },
  { month: "Oct 2026", income: 7830, spending: 5912 },
  { month: "Nov 2026", income: 7830, spending: 5641.03 },
];

// The 50/30/20 rule, explained with this household's own numbers.
export const RULE_503020 = {
  needs: "Housing, groceries, transport, utilities, childcare, health",
  wants: "Dining out, entertainment, clothing, everything else",
  savings: "Savings transfer plus anything left over",
};
