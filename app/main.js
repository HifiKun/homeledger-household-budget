// HomeLedger router and page wiring.
//
// Hash routes only — the site is static files, so every page is `#/…`.
// After each render, wirePage() attaches the controls that page offers:
// saving a budget plan, adding an expense, ticking bills paid, funding a
// goal, switching the report chart. Nothing here fetches anything.

import {
  renderTxRows,
  reportChartFor,
  saveStore,
  store,
  viewBills,
  viewBudget,
  viewExpenses,
  viewGoals,
  viewOverview,
  viewReports,
} from "./views.js";
import { CATEGORIES } from "./data.js";

const NAV = [
  ["#/", "Overview"],
  ["#/budget", "Budget"],
  ["#/expenses", "Expenses"],
  ["#/bills", "Bills"],
  ["#/goals", "Goals"],
  ["#/reports", "Reports"],
];

const PAGES = {
  "/": viewOverview,
  "/budget": viewBudget,
  "/expenses": viewExpenses,
  "/bills": viewBills,
  "/goals": viewGoals,
  "/reports": viewReports,
};

function renderNav(current) {
  document.getElementById("nav").innerHTML = NAV.map(
    ([href, label]) =>
      `<a href="${href}"${href === "#" + current ? ' aria-current="page"' : ""}>${label}</a>`,
  ).join("");
}

function route() {
  const path = location.hash.replace(/^#/, "") || "/";
  return PAGES[path] ? path : "/";
}

function render() {
  const path = route();
  renderNav(path);
  const view = document.getElementById("view");
  view.innerHTML = PAGES[path]();
  wirePage(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wirePage(path) {
  if (path === "/budget") wireBudget();
  if (path === "/expenses") wireExpenses();
  if (path === "/bills") wireBills();
  if (path === "/goals") wireGoals();
  if (path === "/reports") wireReports();
}

function wireBudget() {
  const saveBtn = document.getElementById("save-plan");
  const resetBtn = document.getElementById("reset-plan");
  const msg = document.getElementById("plan-msg");
  saveBtn?.addEventListener("click", () => {
    let changed = 0;
    document.querySelectorAll("[data-plan]").forEach((input) => {
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      const cat = CATEGORIES.find((c) => c.id === input.dataset.plan);
      if (cat && v !== cat.planned) {
        store.planned[cat.id] = v;
        changed++;
      }
    });
    saveStore(store);
    render();
    const newMsg = document.getElementById("plan-msg");
    if (newMsg) newMsg.textContent = changed ? `Plan saved — ${changed} categor${changed === 1 ? "y" : "ies"} updated.` : "Plan saved — nothing changed.";
  });
  resetBtn?.addEventListener("click", () => {
    store.planned = {};
    saveStore(store);
    render();
  });
}

function wireExpenses() {
  renderTxRows();
  for (const id of ["tx-search", "tx-filter", "tx-sort"]) {
    document.getElementById(id)?.addEventListener("input", renderTxRows);
    document.getElementById(id)?.addEventListener("change", renderTxRows);
  }
  document.getElementById("add-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const desc = form.desc.value.trim();
    const amount = Number(form.amount.value);
    const date = form.date.value;
    const category = form.category.value;
    if (!desc || !(amount > 0) || !date) return;
    store.extraTx.push({ date, desc, category, amount });
    saveStore(store);
    form.reset();
    form.date.value = "2026-11-27";
    const msg = document.getElementById("add-msg");
    if (msg) msg.textContent = `Added “${desc}” — $${amount.toFixed(2)} to ${category}.`;
    render();
  });
}

function wireBills() {
  document.querySelectorAll("[data-bill]").forEach((box) => {
    box.addEventListener("change", () => {
      store.billsPaid[box.dataset.bill] = box.checked;
      saveStore(store);
      render();
    });
  });
}

function wireGoals() {
  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.goal;
      store.goalsAdded[id] = (store.goalsAdded[id] || 0) + Number(btn.dataset.add);
      saveStore(store);
      render();
    });
  });
}

function wireReports() {
  document.querySelectorAll("[data-metric]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-metric]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const chart = document.getElementById("report-chart");
      if (chart) chart.innerHTML = reportChartFor(btn.dataset.metric);
      const note = document.getElementById("report-note");
      if (note) {
        note.textContent =
          btn.dataset.metric === "income"
            ? "Income is steady — Ana and Ben are both salaried, plus Ben's weekend repairs."
            : btn.dataset.metric === "saved"
              ? "Saved is income minus spending. July was the thinnest month — the summer holiday."
              : "November is the second-cheapest month since June — groceries came in $11 under plan.";
      }
    });
  });
}

window.addEventListener("hashchange", render);
document.getElementById("year").textContent = "November 2026";
render();
