const API_URL =
    window.location.origin.startsWith("http") && window.location.port === "3000"
        ? "/expenses"
        : "http://localhost:3000/expenses";

let expenses = [];
let editingId = null;

// Get elements
const expenseForm = document.getElementById("expenseForm");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");
const emptyMessage = document.getElementById("emptyMessage");
const statusMessage = document.getElementById("statusMessage");

function showStatus(message, type = "danger") {
    if (!statusMessage) return;

    if (!message) {
        statusMessage.textContent = "";
        statusMessage.className = "alert d-none mt-3 mb-0";
        return;
    }

    statusMessage.textContent = message;
    statusMessage.className = `alert alert-${type} mt-3 mb-0`;
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

function resetFormState() {
    expenseForm.reset();
    editingId = null;
    if (formTitle) {
        formTitle.textContent = "Add Expense";
    }
    submitBtn.textContent = "Add Expense";
    submitBtn.classList.remove("btn-warning");
    submitBtn.classList.add("btn-primary");
    if (cancelEditBtn) {
        cancelEditBtn.classList.add("d-none");
    }
}

// Fetch saved expenses from backend on page load
async function loadExpenses() {
    showStatus("");
    try {
        const data = await requestJson(API_URL);
        expenses = Array.isArray(data) ? data : data.expenses || [];
        displayExpenses();
    } catch (error) {
        showStatus(error.message || "Unable to connect to backend server");
        console.error("Failed to load expenses:", error);
    }
}

// Add / Update Expense
expenseForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showStatus("");

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);

    if (name === "" || !Number.isFinite(amount) || amount <= 0) {
        showStatus("Please enter a valid expense name and positive amount.");
        return;
    }

    try {
        if (editingId !== null) {
            const data = await requestJson(`${API_URL}/${editingId}`, {
                method: "PUT",
                body: JSON.stringify({ name, amount })
            });

            const updated = data.expense;
            expenses = expenses.map((item) => (item.id === editingId ? updated : item));
            resetFormState();
            displayExpenses();
            showStatus("Expense updated successfully.", "success");
        } else {
            const data = await requestJson(API_URL, {
                method: "POST",
                body: JSON.stringify({ name, amount })
            });

            expenses.push(data.expense);
            resetFormState();
            displayExpenses();
            showStatus("Expense added successfully.", "success");
        }
    } catch (error) {
        showStatus(error.message || "Failed to save expense");
        console.error("Error saving expense:", error);
    }
});

if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", function () {
        showStatus("");
        resetFormState();
    });
}

// Display expenses
function displayExpenses() {
    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }

    expenses.forEach(function (expense, index) {
        const row = document.createElement("tr");

        const indexCell = document.createElement("td");
        indexCell.textContent = String(index + 1);

        const nameCell = document.createElement("td");
        nameCell.textContent = expense.name;

        const amountCell = document.createElement("td");
        amountCell.textContent = `₹${expense.amount}`;

        const actionsCell = document.createElement("td");

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-warning btn-sm me-2";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
            startEdit(expense);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-danger btn-sm";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", function () {
            deleteExpense(expense.id);
        });

        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);

        row.appendChild(indexCell);
        row.appendChild(nameCell);
        row.appendChild(amountCell);
        row.appendChild(actionsCell);

        expenseList.appendChild(row);
    });

    calculateTotal();
}

// Calculate total
function calculateTotal() {
    let total = 0;

    expenses.forEach(function (expense) {
        total += Number(expense.amount) || 0;
    });

    totalAmount.textContent = String(Math.round(total * 100) / 100);
}

// Populate form for editing
function startEdit(expense) {
    showStatus("");
    expenseName.value = expense.name;
    expenseAmount.value = expense.amount;
    editingId = expense.id;

    if (formTitle) {
        formTitle.textContent = "Edit Expense";
    }
    submitBtn.textContent = "Update Expense";
    submitBtn.classList.remove("btn-primary");
    submitBtn.classList.add("btn-warning");

    if (cancelEditBtn) {
        cancelEditBtn.classList.remove("d-none");
    }
}

// Delete expense
async function deleteExpense(id) {
    showStatus("");
    try {
        await requestJson(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        expenses = expenses.filter((item) => item.id !== id);
        if (editingId === id) {
            resetFormState();
        }
        displayExpenses();
        showStatus("Expense deleted successfully.", "success");
    } catch (error) {
        showStatus(error.message || "Failed to delete expense");
        console.error("Error deleting expense:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadExpenses);
