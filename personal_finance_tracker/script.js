const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const transactionForm = document.getElementById('transaction-form');
const descInput = document.getElementById('desc');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const transactionsList = document.getElementById('transactions');
const filterInput = document.getElementById('filter');
const themeToggle = document.getElementById('theme-toggle');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Add transaction
transactionForm.addEventListener('submit', e => {
    e.preventDefault();
    const transaction = {
        id: Date.now(),
        desc: descInput.value,
        amount: parseFloat(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value
    };
    transactions.push(transaction);
    saveAndRender();
    transactionForm.reset();
});

// Render transactions
function renderTransactions(filter = '') {
    transactionsList.innerHTML = '';
    let filteredTransactions = transactions.filter(t => 
        t.category.toLowerCase().includes(filter.toLowerCase())
    );
    filteredTransactions.forEach(t => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${t.desc} (${t.category}) - ₹${t.amount} 
            <button onclick="deleteTransaction(${t.id})">❌</button>
        `;
        transactionsList.appendChild(li);
    });
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveAndRender();
}

// Update summary
function updateSummary() {
    let income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    let expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    let balance = income - expense;

    balanceEl.textContent = balance;
    incomeEl.textContent = income;
    expenseEl.textContent = expense;
}

// Chart
let chart;
function renderChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const expenseData = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            expenseData[t.category] = (expenseData[t.category] || 0) + t.amount;
        });
    const labels = Object.keys(expenseData);
    const data = Object.values(expenseData);

    if (chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Spending by Category',
                data: data,
                backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#8bc34a', '#e91e63']
            }]
        }
    });
}

// Save to localStorage
function saveAndRender() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    renderTransactions(filterInput.value);
    updateSummary();
    renderChart();
}

// Filter
filterInput.addEventListener('input', () => {
    renderTransactions(filterInput.value);
});

// Theme toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
});

// Init
saveAndRender();
