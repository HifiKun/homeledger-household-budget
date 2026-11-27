// HomeLedger views: one render function per page, plus the household state.
//
// State: the shipped figures live in data.js and never change. Anything the
// household edits on the site — planned budget amounts, extra transactions,
// bills ticked paid, goal contributions — is kept in localStorage under
// "homeledger-v1" and merged on top. A fresh visitor always sees the shipped
// November figures; the screenshots are taken that way.

import { BILLS, CATEGORIES, GOALS, HOUSEHOLD, INCOME, MONTHS, RULE_503020, TRANSACTIONS } from "./data.js";
import { barChart, donutChart, fmtMoney, fmtMoney0, progressBar } from "./charts.js";

const STORE_KEY = "homeledger-v1";

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { planned: {}, extraTx: [], billsPaid: {}, goalsAdded: {} };
    const s = JSON.parse(raw);
    return {
      planned: s.planned || {},
      extraTx: s.extraTx || [],
      billsPaid: s.billsPaid || {},
      goalsAdded: s.goalsAdded || {},
    };
  } catch {
    return { planned: {}, extraTx: [], billsPaid: {}, goalsAdded: {} };
  }
}

export function saveStore(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    // Private mode or storage full: edits still work for this visit.
  }
}

export const store = loadStore();

export function totalIncome() {
  return INCOME.reduce((a, b) => a + b.amount, 0);
}

export function allTransactions() {
  return [...TRANSACTIONS, ...store.extraTx].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function actualByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of allTransactions()) {
    if (out[t.category] !== undefined) out[t.category] += t.amount;
  }
  return out;
}

export function plannedOf(cat) {
  return store.planned[cat.id] ?? cat.planned;
}

export function totalSpent() {
  return allTransactions().reduce((a, t) => a + t.amount, 0);
}

export function totalPlanned() {
  return CATEGORIES.reduce((a, c) => a + plannedOf(c), 0);
}

function catName(id) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

function catColor(id) {
  return CATEGORIES.find((c) => c.id === id)?.color ?? "#64748b";
}

function niceDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function statCard(label, value, sub) {
  return `<div class="stat"><p class="stat-label">${label}</p><p class="stat-value">${value}</p><p class="stat-sub">${sub}</p></div>`;
}

// ---- Overview: the month at a glance ------------------------------------

export function viewOverview() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const saved = actualByCategory().savings;
  const rate = Math.round((saved / income) * 100);
  const actual = actualByCategory();
  const slices = CATEGORIES.filter((c) => c.id !== "savings").map((c) => ({
    label: c.name,
    value: actual[c.id],
    color: c.color,
  }));
  const spendNoSavings = spent - saved;
  const unpaid = BILLS.filter((b) => !(store.billsPaid[b.name] ?? b.paid) && b.amount < 500);
  const nextBill = BILLS.filter((b) => !(store.billsPaid[b.name] ?? b.paid)).sort((a, b) => (a.due < b.due ? -1 : 1))[0];
  const topGoal = [...GOALS].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const topGoalSaved = topGoal.saved + (store.goalsAdded[topGoal.id] || 0);
  return `
  <section class="hero">
    <h1>November, under control.</h1>
    <p class="lede">${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Income ${fmtMoney(income)} this month,
    spending ${fmtMoney(spent)}, and ${fmtMoney(left)} left to decide about. Every number below comes
    from the household's real November transactions.</p>
  </section>
  <section class="stats">
    ${statCard("Income — November", fmtMoney(income), "3 sources · Ana, Ben, freelance")}
    ${statCard("Spent so far", fmtMoney(spent), fmtMoney(left) + " still unspent")}
    ${statCard("Saved this month", fmtMoney(saved), rate + "% of income · target 20%")}
    ${statCard("Biggest cost", "Housing " + fmtMoney0(actual.housing), "33% of all spending")}
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Where the money went</h2>
      <p class="muted">Spending by category, excluding the savings transfer.</p>
      ${donutChart(slices, spendNoSavings)}
    </article>
    <article class="card">
      <h2>Coming up</h2>
      <ul class="next-list">
        <li><strong>Next bill:</strong> ${nextBill ? `${nextBill.name} — ${fmtMoney(nextBill.amount)} due ${niceDate(nextBill.due)}` : "All November bills are paid."}</li>
        <li><strong>Unpaid bills:</strong> ${unpaid.length} small bills still open — see the <a href="#/bills">Bills page</a> to tick them off.</li>
        <li><strong>Closest goal:</strong> ${topGoal.name} is ${Math.round((topGoalSaved / topGoal.target) * 100)}% funded (${fmtMoney(topGoalSaved)} of ${fmtMoney(topGoal.target)}).</li>
        <li><strong>Watch out:</strong> Dining out is ${fmtMoney(actual.dining - plannedOf(CATEGORIES.find((c) => c.id === "dining")))} over its ${fmtMoney0(plannedOf(CATEGORIES.find((c) => c.id === "dining")))} budget — the Sunday roast did it.</li>
      </ul>
      <h3>Six-month spending</h3>
      ${barChart(MONTHS.map((m) => ({ label: m.month.split(" ")[0], value: m.spending })), 5)}
      <p class="muted">November is the second-cheapest month since June. See <a href="#/reports">Reports</a> for the full picture.</p>
      <p><a class="btn" href="#/budget">Review the budget →</a></p>
    </article>
  </section>`;
}

// ---- Budget: planned vs actual per category, editable --------------------

export function viewBudget() {
  const income = totalIncome();
  const actual = actualByCategory();
  const rows = CATEGORIES.map(
    (c) => `
    <div class="budget-row">
      <div class="budget-name"><span class="dot" style="background:${c.color}"></span><div><strong>${c.name}</strong><p class="muted">${c.note}</p></div></div>
      <label class="budget-edit">Planned $<input type="number" min="0" step="1" value="${plannedOf(c)}" data-plan="${c.id}" aria-label="Planned budget for ${c.name}"></label>
      ${progressBar(c.name + " spent", actual[c.id], plannedOf(c), c.color, "")}
    </div>`,
  ).join("");
  const needsIds = ["housing", "groceries", "transport", "utilities", "childcare", "health"];
  const wantsIds = ["dining", "entertainment", "clothing", "misc"];
  const needs = needsIds.reduce((a, id) => a + actual[id], 0);
  const wants = wantsIds.reduce((a, id) => a + actual[id], 0);
  const saved = actual.savings;
  const leftover = income - needs - wants - saved;
  return `
  <h1>The November budget</h1>
  <p class="lede">Planned ${fmtMoney(totalPlanned())} against income of ${fmtMoney(income)}.
  Edit any planned amount and press “Save plan” — the bars and totals update at once.
  Dining out and clothing are the only categories over budget so far.</p>
  <section class="stats">
    ${statCard("Needs (50/30/20 target)", fmtMoney(needs), Math.round((needs / income) * 100) + "% of income · target 50%")}
    ${statCard("Wants", fmtMoney(wants), Math.round((wants / income) * 100) + "% of income · target 30%")}
    ${statCard("Savings", fmtMoney(saved), Math.round((saved / income) * 100) + "% of income · target 20%")}
    ${statCard("Left to budget", fmtMoney(leftover), "Unassigned income — send it to a goal")}
  </section>
  <article class="card">
    <h2>50 / 30 / 20, with this household's numbers</h2>
    <p class="muted">Needs: ${RULE_503020.needs}.<br>Wants: ${RULE_503020.wants}.<br>Savings: ${RULE_503020.savings}.</p>
    ${progressBar("Needs", needs, income * 0.5, "#2563eb", "")}
    ${progressBar("Wants", wants, income * 0.3, "#ea580c", "")}
    ${progressBar("Savings", saved, income * 0.2, "#059669", "")}
  </article>
  <article class="card">
    <h2>Every category</h2>
    ${rows}
    <p class="actions"><button class="btn" id="save-plan" type="button">Save plan</button>
    <button class="btn ghost" id="reset-plan" type="button">Reset to shipped plan</button>
    <span id="plan-msg" class="muted" role="status"></span></p>
  </article>`;
}

// ---- Expenses: searchable, sortable transaction table + add form ----------

export function viewExpenses() {
  const cats = CATEGORIES.filter((c) => c.id !== "savings");
  return `
  <h1>Expenses — every transaction</h1>
  <p class="lede">${allTransactions().length} transactions in November, totalling ${fmtMoney(totalSpent())}.
  Add one below and it joins the table, the budget bars and the overview at once.</p>
  <article class="card">
    <h2>Add an expense</h2>
    <form id="add-form" class="add-form">
      <label>Description <input name="desc" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
      <label>Date <input name="date" type="date" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></label>
      <button class="btn" type="submit">Add expense</button>
    </form>
    <p id="add-msg" class="muted" role="status"></p>
  </article>
  <article class="card">
    <h2>November transactions</h2>
    <div class="filters">
      <label>Search <input id="tx-search" type="search" placeholder="Search descriptions…"></label>
      <label>Category <select id="tx-filter"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label>
      <label>Sort <select id="tx-sort"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Largest first</option><option value="amount-asc">Smallest first</option></select></label>
    </div>
    <p id="tx-count" class="muted"></p>
    <div class="table-wrap"><table id="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table></div>
  </article>`;
}

export function renderTxRows() {
  const q = (document.getElementById("tx-search")?.value || "").toLowerCase();
  const cat = document.getElementById("tx-filter")?.value || "";
  const sort = document.getElementById("tx-sort")?.value || "date-desc";
  let rows = allTransactions().filter(
    (t) => (!cat || t.category === cat) && (!q || t.desc.toLowerCase().includes(q)),
  );
  const by = {
    "date-desc": (a, b) => (a.date < b.date ? 1 : -1),
    "date-asc": (a, b) => (a.date < b.date ? -1 : 1),
    "amount-desc": (a, b) => b.amount - a.amount,
    "amount-asc": (a, b) => a.amount - b.amount,
  };
  rows = rows.sort(by[sort]);
  const body = document.getElementById("tx-body");
  if (!body) return;
  body.innerHTML = rows
    .map(
      (t) =>
        `<tr><td>${niceDate(t.date)}</td><td>${t.desc.replace(/</g, "&lt;")}</td><td><span class="dot" style="background:${catColor(t.category)}"></span>${catName(t.category)}</td><td class="num">${fmtMoney(t.amount)}</td></tr>`,
    )
    .join("");
  const count = document.getElementById("tx-count");
  if (count) {
    const sum = rows.reduce((a, t) => a + t.amount, 0);
    count.textContent = `${rows.length} transaction${rows.length === 1 ? "" : "s"} · ${fmtMoney(sum)}`;
  }
}

// ---- Bills: recurring bills with paid toggles ------------------------------

export function viewBills() {
  const rows = BILLS.map((b) => {
    const paid = store.billsPaid[b.name] ?? b.paid;
    const dueSoon = !paid && new Date(b.due) <= new Date("2026-11-28T12:00:00");
    return `<tr class="${paid ? "paid" : ""}"><td><input type="checkbox" data-bill="${b.name.replace(/"/g, "&quot;")}" ${paid ? "checked" : ""} aria-label="Mark ${b.name.replace(/"/g, "")} paid"></td><td>${b.name}</td><td>${niceDate(b.due)}</td><td class="num">${fmtMoney(b.amount)}</td><td>${paid ? "Paid ✓" : dueSoon ? "Due soon" : "Open"}</td></tr>`;
  }).join("");
  const totalDue = BILLS.filter((b) => !(store.billsPaid[b.name] ?? b.paid)).reduce((a, b) => a + b.amount, 0);
  const totalPaid = BILLS.filter((b) => store.billsPaid[b.name] ?? b.paid).reduce((a, b) => a + b.amount, 0);
  return `
  <h1>Bills — nothing missed</h1>
  <p class="lede">Nine recurring bills in November. Tick one off when it is paid and the totals below move.
  Rent and the savings transfer go out on the 1st, before anything else can eat them.</p>
  <section class="stats">
    ${statCard("Still to pay", fmtMoney(totalDue), BILLS.filter((b) => !(store.billsPaid[b.name] ?? b.paid)).length + " bills open")}
    ${statCard("Already paid", fmtMoney(totalPaid), BILLS.filter((b) => store.billsPaid[b.name] ?? b.paid).length + " bills settled")}
    ${statCard("Biggest bill", "Rent " + fmtMoney0(1850), "Due the 1st · 24% of income")}
  </section>
  <article class="card">
    <h2>November bills</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Paid</th><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="muted">Tip: pay the fixed bills the day income lands. What is left after the 1st is the real spending money — this month, ${fmtMoney(totalIncome() - 1850 - 1200)}.</p>
  </article>`;
}

// ---- Goals: savings goals with contributions --------------------------------

export function viewGoals() {
  const cards = GOALS.map((g) => {
    const saved = g.saved + (store.goalsAdded[g.id] || 0);
    const pct = Math.round((saved / g.target) * 100);
    const left = g.target - saved;
    return `<article class="card goal-card">
      <h2>${g.name}</h2>
      <p class="muted">${g.note}</p>
      ${progressBar("Saved", saved, g.target, "#059669", "")}
      <p><strong>${fmtMoney(saved)}</strong> of ${fmtMoney(g.target)} · ${pct}% · ${left > 0 ? fmtMoney(left) + " to go" : "Funded! 🎉"}</p>
      <p class="actions"><button class="btn small" type="button" data-goal="${g.id}" data-add="50">+ $50</button>
      <button class="btn small" type="button" data-goal="${g.id}" data-add="100">+ $100</button>
      <button class="btn small ghost" type="button" data-goal="${g.id}" data-add="250">+ $250</button></p>
    </article>`;
  }).join("");
  const totalSaved = GOALS.reduce((a, g) => a + g.saved + (store.goalsAdded[g.id] || 0), 0);
  const totalTarget = GOALS.reduce((a, g) => a + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${fmtMoney(totalSaved)} saved toward ${fmtMoney(totalTarget)} of goals.
  The emergency fund comes first — six months of essentials before holidays and cars.
  Add a contribution and watch the bar move.</p>
  <section class="grid-2">${cards}</section>`;
}

// ---- Reports: six-month trends and what to change ----------------------------

export function viewReports() {
  const months = MONTHS;
  const avgSpend = months.reduce((a, m) => a + m.spending, 0) / months.length;
  const best = [...months].sort((a, b) => a.spending - b.spending)[0];
  const worst = [...months].sort((a, b) => b.spending - a.spending)[0];
  return `
  <h1>Reports — six months of truth</h1>
  <p class="lede">Income is steady at ${fmtMoney0(7830)} a month. Spending moves between
  ${fmtMoney(best.spending)} (${best.month}) and ${fmtMoney(worst.spending)} (${worst.month}).
  Average spending: ${fmtMoney(avgSpend)} a month.</p>
  <article class="card">
    <h2>Monthly spending — June to November</h2>
    <div class="seg" role="group" aria-label="Chart metric">
      <button type="button" data-metric="spending" class="seg-btn active">Spending</button>
      <button type="button" data-metric="income" class="seg-btn">Income</button>
      <button type="button" data-metric="saved" class="seg-btn">Saved</button>
    </div>
    <div id="report-chart">${barChart(months.map((m) => ({ label: m.month.split(" ")[0], value: m.spending })), 5)}</div>
    <p class="muted" id="report-note">November is the second-cheapest month since June — groceries came in $11 under plan.</p>
  </article>
  <section class="grid-2">
    <article class="card">
      <h2>What changed this month</h2>
      <ul class="tips">
        <li><strong>Dining out ran over</strong> — ${fmtMoney(276.95)} against a ${fmtMoney0(240)} plan. Two takeaways a month, not three, fixes it.</li>
        <li><strong>Groceries beat the plan</strong> — ${fmtMoney(708.8)} against ${fmtMoney0(720)}. The weekly list is working; keep it.</li>
        <li><strong>Transport is under</strong> — ${fmtMoney(274.5)} against ${fmtMoney0(380)}. Ben cycled twice a week; the bus pass paid for itself.</li>
        <li><strong>November is $271 cheaper than October</strong> — mostly fewer takeaways and no school trip.</li>
      </ul>
    </article>
    <article class="card">
      <h2>Three moves for December</h2>
      <ol class="tips">
        <li>Move the ${fmtMoney(2188.97)} left over in November straight to the emergency fund — it is 71% funded and one good month from done.</li>
        <li>Cap dining out at two meals out: that alone saves about ${fmtMoney0(50)} a month.</li>
        <li>Set the grocery list on Sunday night. The unplanned top-up shop cost ${fmtMoney(92.15)} this month.</li>
      </ol>
      <p><a class="btn" href="#/goals">Fund the emergency goal →</a></p>
    </article>
  </section>`;
}

export function reportChartFor(metric) {
  if (metric === "income") {
    return barChart(MONTHS.map((m) => ({ label: m.month.split(" ")[0], value: m.income })), 5);
  }
  if (metric === "saved") {
    return barChart(
      MONTHS.map((m) => ({ label: m.month.split(" ")[0], value: m.income - m.spending })),
      5,
    );
  }
  return barChart(MONTHS.map((m) => ({ label: m.month.split(" ")[0], value: m.spending })), 5);
}
