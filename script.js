// Finance Dashboard - Complete Vanilla JS Implementation
class FinanceDashboard {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('financeTransactions')) || [
            { id: 1, date: '2024-01-15', amount: 2500, category: 'Salary', type: 'income', description: 'Monthly salary payment' },
            { id: 2, date: '2024-01-16', amount: 120, category: 'Groceries', type: 'expense', description: 'Weekly grocery shopping' },
            { id: 3, date: '2024-01-18', amount: 89, category: 'Transport', type: 'expense', description: 'Uber rides to work' },
            { id: 4, date: '2024-01-20', amount: 300, category: 'Freelance', type: 'income', description: 'Web design project' },
            { id: 5, date: '2024-01-22', amount: 45, category: 'Coffee', type: 'expense', description: 'Morning coffee run' },
            { id: 6, date: '2024-01-25', amount: 150, category: 'Entertainment', type: 'expense', description: 'Movie night with friends' },
            { id: 7, date: '2024-01-28', amount: 75, category: 'Transport', type: 'expense', description: 'Bus pass monthly' },
            { id: 8, date: '2024-01-30', amount: 200, category: 'Bills', type: 'expense', description: 'Internet and utilities' }
        ];
        
        this.filters = { search: '', type: 'all', category: 'all' };
        this.role = 'viewer';
        this.isDarkMode = false;
        this.editingId = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateStats();
        this.renderTransactions();
        this.initCharts();
        this.saveData();
    }

    bindEvents() {
        // Role switching
        document.getElementById('role-select').addEventListener('change', (e) => {
            this.role = e.target.value;
            this.toggleRoleUI();
            this.saveData();
        });

        // Filters
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.filters.search = e.target.value;
            this.renderTransactions();
        });

        document.getElementById('type-filter').addEventListener('change', (e) => {
            this.filters.type = e.target.value;
            this.renderTransactions();
        });

        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.filters.category = e.target.value;
            this.renderTransactions();
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Add transaction
        document.getElementById('add-transaction-btn')?.addEventListener('click', () => {
            this.showModal(null);
        });

        // Modal events
        document.getElementById('close-modal').addEventListener('click', () => this.hideModal());
        document.getElementById('cancel-btn').addEventListener('click', () => this.hideModal());
        document.getElementById('transaction-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    toggleRoleUI() {
        const isAdmin = this.role === 'admin';
        document.querySelectorAll('.admin-only').forEach(el => {
            el.style.display = isAdmin ? 'flex' : 'none';
        });
        document.getElementById('role-badge').classList.toggle('hidden', !isAdmin);
    }

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        document.body.classList.toggle('dark-mode', this.isDarkMode);
        const icon = document.getElementById('theme-toggle').querySelector('i');
        icon.className = this.isDarkMode ? 'fas fa-sun' : 'fas fa-moon';
    }

    filterTransactions() {
        return this.transactions.filter(t => {
            const matchesSearch = t.description.toLowerCase().includes(this.filters.search.toLowerCase());
            const matchesType = this.filters.type === 'all' || t.type === this.filters.type;
            const matchesCategory = this.filters.category === 'all' || t.category === this.filters.category;
            return matchesSearch && matchesType && matchesCategory;
        });
    }

    updateStats() {
        const filtered = this.filterTransactions();
        const income = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expenses = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const balance = income - expenses;

        document.querySelector('[data-stat="balance"]').textContent = `$${balance.toLocaleString()}`;
        document.querySelector('[data-stat="income"]').textContent = `+$${income.toLocaleString()}`;
        document.querySelector('[data-stat="expenses"]').textContent = `$${expenses.toLocaleString()}`;
        document.querySelector('[data-stat="count"]').textContent = filtered.length;
        document.getElementById('transactions-count').textContent = `${filtered.length} total transactions`;

        this.updateCharts(filtered);
    }

initCharts() {
    // Wait for DOM to be ready
    setTimeout(() => {
        // TIME BASED - Balance Trend
        const balanceCtx = document.getElementById('balanceChart');
        if (balanceCtx) {
            new Chart(balanceCtx, {
                type: 'line',
                data: {
                    labels: ['Jan 1', 'Jan 8', 'Jan 15', 'Jan 22', 'Jan 29'],
                    datasets: [{
                        label: 'Balance',
                        data: [12000, 14500, 13200, 16800, 15400],
                        borderColor: '#3B82F6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } }
                }
            });
        }

        // CATEGORY BASED - Spending Breakdown
        const spendingCtx = document.getElementById('spendingChart');
        if (spendingCtx) {
            new Chart(spendingCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Groceries', 'Salary', 'Transport', 'Coffee', 'Entertainment'],
                    datasets: [{
                        data: [350, 2800, 164, 89, 150],
                        backgroundColor: ['#EF4444', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6']
                    }]
                },
                options: {
                    responsive: true,
                    cutout: '70%'
                }
            });
        }
    }, 100);


    // CATEGORY-BASED Spending Chart
    const spendingCtx = document.getElementById('spendingChart').getContext('2d');
    this.spendingChart = new Chart(spendingCtx, {
        type: 'doughnut',
        data: {
            labels: ['Groceries', 'Transport', 'Coffee', 'Entertainment', 'Salary'],
            datasets: [{
                data: [120, 89, 45, 150, 2800],
                backgroundColor: ['#ef4444','#f59e0b','#10b981','#3b82f6','#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            cutout: '65%'
        }
    });

    // Period buttons
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const periods = {
                '30': { labels: ['D1','D7','D14','D21','D30'], data: [11500,12800,14200,13500,12456] },
                '90': { labels: ['M1','M2','M3'], data: [10800,13500,12456] },
                '365': { labels: ['Q1','Q2','Q3','Q4'], data: [9500,14200,11800,12456] }
            };
            
            const data = periods[e.target.dataset.period];
            this.balanceChart.data.labels = data.labels;
            this.balanceChart.data.datasets[0].data = data.data;
            this.balanceChart.update();
        });
    });
}

    updateCharts(filtered) {
        // Update spending chart based on filtered data
        const expensesByCategory = {};
        filtered.filter(t => t.type === 'expense').forEach(t => {
            expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        });

        this.spendingChart.data.labels = Object.keys(expensesByCategory);
        this.spendingChart.data.datasets[0].data = Object.values(expensesByCategory);
        this.spendingChart.update('none');
    }

    renderTransactions() {
        const filtered = this.filterTransactions();
        const container = document.getElementById('transactions-list');
        const emptyState = document.getElementById('no-transactions');

        if (filtered.length === 0) {
            container.style.display = 'none';
            emptyState.classList.remove('hidden');
            return;
        }

        container.style.display = 'block';
        emptyState.classList.add('hidden');

        container.innerHTML = filtered.map(t => `
            <div class="transaction-item" data-id="${t.id}">
                <div class="transaction-main">
                    <div class="transaction-icon ${t.type}">${t.category.charAt(0)}</div>
                    <div class="transaction-details">
                        <div class="transaction-desc">${t.description}</div>
                        <div class="transaction-meta">
                            <span class="category">${t.category}</span>
                            <span class="date">${new Date(t.date).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <div class="transaction-amount ${t.type}">${t.type === 'income' ? '+' : '-'}$${t.amount.toLocaleString()}</div>
                ${this.role === 'admin' ? `
                    <div class="transaction-actions">
                        <button class="action-btn edit" data-id="${t.id}" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" data-id="${t.id}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');

        // Bind action events
        if (this.role === 'admin') {
            container.querySelectorAll('.edit').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.currentTarget.dataset.id);
                    const transaction = this.transactions.find(t => t.id === id);
                    this.showModal(transaction);
                });
            });

            container.querySelectorAll('.delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    if (confirm('Delete this transaction?')) {
                        const id = parseInt(e.currentTarget.dataset.id);
                        this.deleteTransaction(id);
                    }
                });
            });
        }

        this.updateStats();
    }

    showModal(transaction = null) {
        this.editingId = transaction ? transaction.id : null;
        document.getElementById('modal-title').textContent = this.editingId ? 'Edit Transaction' : 'Add Transaction';
        
        if (transaction) {
            document.getElementById('trans-date').value = transaction.date;
            document.getElementById('trans-amount').value = transaction.amount;
            document.getElementById('trans-type').value = transaction.type;
            document.getElementById('trans-category').value = transaction.category;
            document.getElementById('trans-description').value = transaction.description;
        } else {
            this.clearForm();
        }

        document.getElementById('transaction-modal').classList.remove('hidden');
    }

    hideModal() {
        document.getElementById('transaction-modal').classList.add('hidden');
        this.clearForm();
    }

    clearForm() {
        document.getElementById('trans-date').value = '';
        document.getElementById('trans-amount').value = '';
        document.getElementById('trans-type').value = 'expense';
        document.getElementById('trans-category').value = 'Salary';
        document.getElementById('trans-description').value = '';
    }

    handleFormSubmit() {
        const transaction = {
            date: document.getElementById('trans-date').value,
            amount: parseFloat(document.getElementById('trans-amount').value),
            type: document.getElementById('trans-type').value,
            category: document.getElementById('trans-category').value,
            description: document.getElementById('trans-description').value
        };

        if (this.editingId) {
            const index = this.transactions.findIndex(t => t.id === this.editingId);
            this.transactions[index] = { ...this.transactions[index], ...transaction };
        } else {
            transaction.id = Date.now();
            this.transactions.unshift(transaction);
        }

        this.saveData();
        this.renderTransactions();
        this.hideModal();
    }

    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveData();
        this.renderTransactions();
    }

    saveData() {
        localStorage.setItem('financeTransactions', JSON.stringify(this.transactions));
        localStorage.setItem('financeRole', this.role);
        localStorage.setItem('financeTheme', this.isDarkMode ? 'dark' : 'light');
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FinanceDashboard();
});