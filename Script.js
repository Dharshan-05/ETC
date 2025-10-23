const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");
const filterCategory = document.getElementById("filter-category");
const filterMonth = document.getElementById("filter-month");
const clearFiltersBtn = document.getElementById("clear-filters");
const sortBy = document.getElementById("sort-by");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let pieChart, barChart;

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function renderExpenses() {
  list.innerHTML = "";
  let total = 0;

  // Apply filters
  let filtered = expenses.filter(exp => {
    let cat = filterCategory.value === "" || exp.category === filterCategory.value;
    let month = filterMonth.value === "" || exp.date.startsWith(filterMonth.value);
    return cat && month;
  });

  // Sorting
  if (sortBy.value) {
    filtered.sort((a, b) => {
      if (sortBy.value === "date-asc") return a.date.localeCompare(b.date);
      if (sortBy.value === "date-desc") return b.date.localeCompare(a.date);
      if (sortBy.value === "amount-asc") return a.amount - b.amount;
      if (sortBy.value === "amount-desc") return b.amount - a.amount;
    });
  }

  filtered.forEach((exp, index) => {
    total += exp.amount;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${exp.title}</td>
      <td>₹${exp.amount}</td>
      <td>${exp.category}</td>
      <td>${exp.date}</td>
      <td><button onclick="deleteExpense(${index})">❌</button></td>
    `;
    list.appendChild(row);
  });

  document.getElementById("total-expense").textContent = total.toFixed(2);
  updateCharts(filtered);
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveExpenses();
  renderExpenses();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const exp = {
    title: document.getElementById("title").value,
    amount: parseFloat(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };
  expenses.push(exp);
  saveExpenses();
  renderExpenses();
  form.reset();
});

filterCategory.addEventListener("change", renderExpenses);
filterMonth.addEventListener("change", renderExpenses);
sortBy.addEventListener("change", renderExpenses);
clearFiltersBtn.addEventListener("click", () => {
  filterCategory.value = "";
  filterMonth.value = "";
  sortBy.value = "";
  renderExpenses();
});

function updateCharts(filtered) {
  let categoryTotals = {};
  let monthlyTotals = {};

  filtered.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    let month = exp.date.slice(0, 7);
    monthlyTotals[month] = (monthlyTotals[month] || 0) + exp.amount;
  });

  // Pie Chart
  if (pieChart) pieChart.destroy();
  pieChart = new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: ["#3b82f6","#06b6d4","#fbbf24","#f43f5e","#a78bfa"]
      }]
    }
  });

  // Bar Chart
  if (barChart) barChart.destroy();
  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: Object.keys(monthlyTotals),
      datasets: [{
        label: "Monthly Expenses",
        data: Object.values(monthlyTotals),
        backgroundColor: "#38bdf8"
      }]
    },
    options: {
      scales: {
        x: { ticks: { color: "#e2e8f0" } },
        y: { ticks: { color: "#e2e8f0" } }
      }
    }
  });
}

// Initial load
renderExpenses();
