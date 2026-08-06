const incomeInput = document.getElementById("income");
const expenseInput = document.getElementById("expense");

const incomeView = document.getElementById("income-view");
const expenseView = document.getElementById("expense-view");

const balance = document.getElementById("balance");

function updateAccount() {

    const income = Number(incomeInput.value) || 0;
    const expense = Number(expenseInput.value) || 0;

    incomeView.textContent = income.toLocaleString() + "원";
    expenseView.textContent = expense.toLocaleString() + "원";

    const result = income - expense;

    balance.textContent = result.toLocaleString() + "원";

}

incomeInput.addEventListener("input", updateAccount);
expenseInput.addEventListener("input", updateAccount);