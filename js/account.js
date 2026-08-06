const transactionForm = document.getElementById("transaction-form");
const dateInput = document.getElementById("transaction-date");
const typeInput = document.getElementById("transaction-type");
const descriptionInput = document.getElementById("transaction-description");
const amountInput = document.getElementById("transaction-amount");

const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");

const incomeTotal = document.getElementById("income-total");
const expenseTotal = document.getElementById("expense-total");
const balanceTotal = document.getElementById("balance-total");

const clearTransactionsBtn = document.getElementById(
  "clear-transactions-btn"
);

const STORAGE_KEY = "lulu-account-transactions";

let transactions =
  JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function setToday() {
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  );

  dateInput.value = localDate.toISOString().split("T")[0];
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatMoney(amount) {
  return Number(amount).toLocaleString("ko-KR") + "원";
}

function updateSummary() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expense;

  incomeTotal.textContent = formatMoney(income);
  expenseTotal.textContent = formatMoney(expense);
  balanceTotal.textContent = formatMoney(balance);

  if (balance > 0) {
    balanceTotal.style.color = "#2e9d59";
  } else if (balance < 0) {
    balanceTotal.style.color = "#e74c3c";
  } else {
    balanceTotal.style.color = "#222";
  }
}

function renderTransactions() {
  transactionList.innerHTML = "";

  emptyMessage.style.display =
    transactions.length === 0 ? "block" : "none";

  const sortedTransactions = [...transactions].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  sortedTransactions.forEach((transaction) => {
    const row = document.createElement("tr");

    const typeText =
      transaction.type === "income" ? "수입" : "지출";

    const amountSign =
      transaction.type === "income" ? "+" : "-";

    row.innerHTML = `
      <td>${transaction.date}</td>
      <td>${transaction.description}</td>
      <td class="${transaction.type}">
        ${typeText}
      </td>
      <td class="${transaction.type}">
        ${amountSign}${formatMoney(transaction.amount)}
      </td>
      <td>
        <button
          type="button"
          class="delete-transaction-btn"
          data-id="${transaction.id}"
        >
          삭제
        </button>
      </td>
    `;

    transactionList.appendChild(row);
  });

  updateSummary();
}

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(amountInput.value);

  if (!dateInput.value || !descriptionInput.value.trim() || amount <= 0) {
    alert("날짜, 내용, 금액을 확인해 주세요.");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    date: dateInput.value,
    type: typeInput.value,
    description: descriptionInput.value.trim(),
    amount
  };

  transactions.push(newTransaction);

  saveTransactions();
  renderTransactions();

  descriptionInput.value = "";
  amountInput.value = "";
  descriptionInput.focus();
});

transactionList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("delete-transaction-btn")) {
    return;
  }

  const id = Number(event.target.dataset.id);

  transactions = transactions.filter(
    (transaction) => transaction.id !== id
  );

  saveTransactions();
  renderTransactions();
});

clearTransactionsBtn.addEventListener("click", () => {
  if (transactions.length === 0) {
    return;
  }

  const confirmed = confirm(
    "가계부 거래내역을 전부 삭제할까요?"
  );

  if (!confirmed) {
    return;
  }

  transactions = [];
  saveTransactions();
  renderTransactions();
});

setToday();
renderTransactions();