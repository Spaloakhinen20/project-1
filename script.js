// Business Management App JavaScript

// Global toggle function for HTML onclick handler
function toggleContent() {
    if (window.app) {
        window.app.toggleContent();
    }
}

class BusinessApp {
    constructor() {
        this.customers = [];
        this.sales = [];
        this.customerIdCounter = 1;
        this.saleIdCounter = 1;
        this.toggleState = {};
        this.apiBaseURL = 'http://localhost:3000';
        this.init();
    }

    init() {
        // Check if user is authenticated
        if (!this.checkAuthentication()) {
            window.location.href = 'login.html';
            return;
        }
        
        this.bindEvents();
        this.loadDataFromBackend();
        this.setupLogout();
        this.initializeToggleState();
    }

    // Event Handlers
    bindEvents() {
        // Customer Form
        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCustomer();
        });

        // Sales Form
        document.getElementById('salesForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addSale();
        });
    }

    // API Methods
    async loadDataFromBackend() {
        try {
            // Load customers and sales in parallel
            const [customersResponse, salesResponse] = await Promise.all([
                this.fetchAPI('/customers'),
                this.fetchAPI('/sales')
            ]);

            this.customers = customersResponse.data || [];
            this.sales = salesResponse.data || [];
            
            // Update UI
            this.renderCustomers();
            this.renderSales();
            this.updateCustomerSelect();
            this.updateStats();
            
            console.log('Data loaded from backend:', { customers: this.customers.length, sales: this.sales.length });
        } catch (error) {
            console.error('Error loading data from backend:', error);
            this.showToast('Failed to load data from server. Using local storage fallback.', 'error');
            this.loadFromLocalStorage();
        }
    }

    async fetchAPI(endpoint, options = {}) {
        const url = `${this.apiBaseURL}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
        };

        const finalOptions = { ...defaultOptions, ...options };

        try {
            const response = await fetch(url, finalOptions);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    // Customer Management
    async addCustomer() {
        const nameInput = document.getElementById('customerName');
        const phoneInput = document.getElementById('customerPhone');
        
        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();

        if (!name || !phone) {
            this.showToast('Please fill in all customer fields', 'error');
            return;
        }

        // Validate phone number format
        if (!this.validatePhone(phone)) {
            this.showToast('Please enter a valid phone number', 'error');
            return;
        }

        try {
            // Show loading state
            this.showToast('Adding customer...', 'info');
            
            const response = await this.fetchAPI('/add-customer', {
                method: 'POST',
                body: JSON.stringify({ name, phone }),
            });

            // Add new customer to local array
            this.customers.push(response.data);
            
            // Update UI
            this.renderCustomers();
            this.updateCustomerSelect();
            this.updateStats();
            
            // Clear form
            nameInput.value = '';
            phoneInput.value = '';
            nameInput.focus();
            
            this.showToast('Customer added successfully!');
            console.log('Customer added:', response.data);
            
        } catch (error) {
            console.error('Error adding customer:', error);
            this.showToast('Failed to add customer: ' + error.message, 'error');
        }
    }

    async deleteCustomer(customerId) {
        const customerIndex = this.customers.findIndex(c => c.id === customerId);
        if (customerIndex === -1) return;

        // Check if customer has sales and warn user
        const customerSales = this.sales.filter(s => s.customer_id === customerId);
        const hasSales = customerSales.length > 0;
        
        // Show confirmation dialog if customer has sales
        if (hasSales) {
            const confirmMessage = `This customer has ${customerSales.length} sale(s). Deleting this customer will also delete all associated sales. Are you sure?`;
            if (!confirm(confirmMessage)) {
                return;
            }
        }

        try {
            // Show loading state
            this.showToast('Deleting customer...', 'info');
            
            // Call backend API to delete customer
            const response = await this.fetchAPI(`/delete-customer/${customerId}`, {
                method: 'DELETE'
            });
            
            // Remove customer from local array
            this.customers.splice(customerIndex, 1);
            
            // Also remove associated sales from local array if they existed
            if (hasSales) {
                this.sales = this.sales.filter(s => s.customer_id !== customerId);
            }
            
            // Update UI
            this.renderCustomers();
            this.renderSales();
            this.updateCustomerSelect();
            this.updateStats();
            
            const deletedSalesCount = response.data?.deletedSalesCount || 0;
            const message = deletedSalesCount > 0 ? 
                `Customer and ${deletedSalesCount} associated sale(s) deleted successfully!` : 
                'Customer deleted successfully!';
            this.showToast(message);
            console.log('Customer deleted:', customerId, deletedSalesCount > 0 ? `(with ${deletedSalesCount} sales)` : '');
            
        } catch (error) {
            console.error('Error deleting customer:', error);
            this.showToast('Failed to delete customer: ' + error.message, 'error');
        }
    }

    // Sales Management
    async addSale() {
        const customerSelect = document.getElementById('customerSelect');
        const productInput = document.getElementById('product');
        const priceInput = document.getElementById('price');
        const quantityInput = document.getElementById('quantity');
        
        const customerId = parseInt(customerSelect.value);
        const product = productInput.value.trim();
        const price = parseFloat(priceInput.value);
        const quantity = parseInt(quantityInput.value);

        if (!customerId || !product || isNaN(price) || isNaN(quantity)) {
            this.showToast('Please fill in all sales fields', 'error');
            return;
        }

        if (price <= 0 || quantity <= 0) {
            this.showToast('Price and quantity must be greater than 0', 'error');
            return;
        }

        try {
            // Show loading state
            this.showToast('Adding sale...', 'info');
            
            const response = await this.fetchAPI('/add-sale', {
                method: 'POST',
                body: JSON.stringify({ 
                    product, 
                    price, 
                    quantity, 
                    customer_id: customerId 
                }),
            });

            // Add new sale to local array
            this.sales.push(response.data);
            
            // Update UI
            this.renderSales();
            this.updateStats();
            
            // Clear form
            customerSelect.value = '';
            productInput.value = '';
            priceInput.value = '';
            quantityInput.value = '';
            productInput.focus();
            
            this.showToast('Sale added successfully!');
            console.log('Sale added:', response.data);
            
        } catch (error) {
            console.error('Error adding sale:', error);
            this.showToast('Failed to add sale: ' + error.message, 'error');
        }
    }

    async deleteSale(saleId) {
        const saleIndex = this.sales.findIndex(s => s.id === saleId);
        if (saleIndex === -1) return;

        try {
            // Show loading state
            this.showToast('Deleting sale...', 'info');
            
            const response = await this.fetchAPI(`/delete-sale/${saleId}`, {
                method: 'DELETE',
            });

            // Remove sale from local array
            this.sales.splice(saleIndex, 1);
            
            // Update UI
            this.renderSales();
            this.updateStats();
            
            this.showToast('Sale deleted successfully!');
            console.log('Sale deleted:', saleId);
            
        } catch (error) {
            console.error('Error deleting sale:', error);
            this.showToast('Failed to delete sale: ' + error.message, 'error');
        }
    }

    // Rendering Functions
    renderCustomers() {
        const customerList = document.getElementById('customerList');
        const emptyState = document.getElementById('customerEmptyState');
        
        customerList.innerHTML = '';
        
        if (this.customers.length === 0) {
            emptyState.classList.add('show');
            return;
        }
        
        emptyState.classList.remove('show');
        
        this.customers.forEach(customer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${customer.id}</td>
                <td>${this.escapeHtml(customer.name)}</td>
                <td>${this.escapeHtml(customer.phone)}</td>
                <td>
                    <button class="btn btn-danger" onclick="app.deleteCustomer(${customer.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            `;
            customerList.appendChild(row);
        });
    }

    renderSales() {
        const salesList = document.getElementById('salesList');
        const emptyState = document.getElementById('salesEmptyState');
        
        salesList.innerHTML = '';
        
        if (this.sales.length === 0) {
            emptyState.classList.add('show');
            return;
        }
        
        emptyState.classList.remove('show');
        
        this.sales.forEach(sale => {
            const row = document.createElement('tr');
            // Backend returns customer_name, frontend uses customerName
            const customerName = sale.customer_name || sale.customerName;
            row.innerHTML = `
                <td>#${sale.id}</td>
                <td>${this.escapeHtml(customerName)}</td>
                <td>${this.escapeHtml(sale.product)}</td>
                <td>TSh ${sale.price.toFixed(2)}</td>
                <td>${sale.quantity}</td>
                <td>TSh ${sale.total.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger" onclick="app.deleteSale(${sale.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            `;
            salesList.appendChild(row);
        });
    }

    // Local Storage Functions
    saveToLocalStorage() {
        const data = {
            customers: this.customers,
            sales: this.sales,
            customerIdCounter: this.customerIdCounter,
            saleIdCounter: this.saleIdCounter
        };
        localStorage.setItem('businessAppData', JSON.stringify(data));
    }

    loadFromLocalStorage() {
        const storedData = localStorage.getItem('businessAppData');
        if (storedData) {
            try {
                const data = JSON.parse(storedData);
                this.customers = data.customers || [];
                this.sales = data.sales || [];
                this.customerIdCounter = data.customerIdCounter || 1;
                this.saleIdCounter = data.saleIdCounter || 1;
            } catch (error) {
                console.error('Error loading data from localStorage:', error);
                this.resetData();
            }
        }
    }

    resetData() {
        this.customers = [];
        this.sales = [];
        this.customerIdCounter = 1;
        this.saleIdCounter = 1;
        this.saveToLocalStorage();
    }

    // Export/Import Functions
    exportData() {
        const data = {
            customers: this.customers,
            sales: this.sales,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `business-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Data exported successfully!');
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.customers && data.sales) {
                    this.customers = data.customers;
                    this.sales = data.sales;
                    this.customerIdCounter = Math.max(...this.customers.map(c => c.id), 0) + 1;
                    this.saleIdCounter = Math.max(...this.sales.map(s => s.id), 0) + 1;
                    
                    this.saveToLocalStorage();
                    this.renderCustomers();
                    this.renderSales();
                    this.updateCustomerSelect();
                    this.updateStats();
                    
                    this.showToast('Data imported successfully!');
                } else {
                    this.showToast('Invalid data format', 'error');
                }
            } catch (error) {
                this.showToast('Error importing data', 'error');
                console.error('Import error:', error);
            }
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    }

    // Authentication Methods
    checkAuthentication() {
        const sessionData = this.getSessionData();
        
        if (!sessionData || !sessionData.isAuthenticated) {
            return false;
        }

        // Check if session is still valid (24 hours)
        const loginTime = new Date(sessionData.loginTime);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);

        if (hoursDiff >= 24) {
            this.clearSession();
            return false;
        }

        return true;
    }

    getSessionData() {
        // Check localStorage first
        let sessionData = localStorage.getItem('userSession');
        
        // If not in localStorage, check sessionStorage
        if (!sessionData) {
            sessionData = sessionStorage.getItem('userSession');
        }

        return sessionData ? JSON.parse(sessionData) : null;
    }

    clearSession() {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('userSession');
    }

    setupLogout() {
        // Add logout button to header if not exists
        const headerContent = document.querySelector('.header-content');
        if (headerContent && !document.querySelector('.logout-btn')) {
            const sessionData = this.getSessionData();
            if (sessionData) {
                const logoutBtn = document.createElement('button');
                logoutBtn.className = 'btn btn-danger logout-btn';
                logoutBtn.innerHTML = `<i class="fas fa-sign-out-alt"></i> Logout (${sessionData.username})`;
                logoutBtn.addEventListener('click', () => this.logout());
                headerContent.appendChild(logoutBtn);
            }
        }
    }

    logout() {
        this.clearSession();
        this.showToast('Logging out...', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }

    // Toggle Content Functionality
    toggleContent() {
        const content = document.getElementById('content');
        const toggleBtn = document.querySelector('.toggle-btn');
        const toggleText = document.getElementById('toggleText');
        const toggleIcon = toggleBtn.querySelector('i');

        if (content.style.display === 'none' || content.classList.contains('hidden')) {
            // Show content
            content.style.display = 'grid';
            content.classList.remove('hidden');
            content.classList.add('visible');
            toggleText.textContent = 'Hide Content';
            toggleIcon.className = 'fas fa-eye';
            
            // Save state to localStorage
            localStorage.setItem('contentVisible', 'true');
        } else {
            // Hide content
            content.style.display = 'none';
            content.classList.remove('visible');
            content.classList.add('hidden');
            toggleText.textContent = 'Show Content';
            toggleIcon.className = 'fas fa-eye-slash';
            
            // Save state to localStorage
            localStorage.setItem('contentVisible', 'false');
        }
    }

    // Initialize toggle state from localStorage
    initializeToggleState() {
        const contentVisible = localStorage.getItem('contentVisible');
        const content = document.getElementById('content');
        const toggleText = document.getElementById('toggleText');
        const toggleIcon = document.querySelector('.toggle-btn i');

        if (contentVisible === 'false') {
            content.style.display = 'none';
            content.classList.add('hidden');
            content.classList.remove('visible');
            toggleText.textContent = 'Show Content';
            toggleIcon.className = 'fas fa-eye-slash';
        } else {
            content.style.display = 'grid';
            content.classList.add('visible');
            content.classList.remove('hidden');
            toggleText.textContent = 'Hide Content';
            toggleIcon.className = 'fas fa-eye';
        }
    }

    validatePhone(phone) {
        // Basic phone validation - accepts numbers, spaces, dashes, parentheses
        const phoneRegex = /^[\d\s\-\(\)]+$/;
        return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const toastIcon = toast.querySelector('i');
        
        toastMessage.textContent = message;
        
        // Update icon and class based on type
        toast.className = 'toast';
        if (type === 'error') {
            toast.classList.add('error');
            toastIcon.className = 'fas fa-exclamation-circle';
        } else if (type === 'info') {
            toast.classList.add('info');
            toastIcon.className = 'fas fa-info-circle';
        } else {
            toastIcon.className = 'fas fa-check-circle';
        }
        
        // Show toast
        toast.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    updateCustomerSelect() {
        const customerSelect = document.getElementById('customerSelect');
        const currentValue = customerSelect.value;
        
        customerSelect.innerHTML = '<option value="">Select a customer</option>';
        
        this.customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = `${customer.name} - ${customer.phone}`;
            customerSelect.appendChild(option);
        });
        
        // Restore previous selection if it still exists
        if (currentValue && this.customers.find(c => c.id == currentValue)) {
            customerSelect.value = currentValue;
        }
    }

    updateStats() {
        const totalCustomers = document.getElementById('totalCustomers');
        const totalSales = document.getElementById('totalSales');
        const totalRevenue = document.getElementById('totalRevenue');
        
        totalCustomers.textContent = this.customers.length;
        totalSales.textContent = this.sales.length;
        
        const revenue = this.sales.reduce((sum, sale) => sum + sale.total, 0);
        totalRevenue.textContent = `TSh ${revenue.toFixed(2)}`;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.app = new BusinessApp();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl+E to export data
        if (e.ctrlKey && e.key === 'e') {
            e.preventDefault();
            app.exportData();
        }
        
        // Escape to close toast
        if (e.key === 'Escape') {
            const toast = document.getElementById('toast');
            toast.classList.remove('show');
        }
    });
    
    // Add some sample data for demonstration (optional)
    if (app.customers.length === 0 && app.sales.length === 0) {
        // Uncomment the following lines to add sample data
        /*
        app.customers = [
            { id: 1, name: 'John Doe', phone: '555-123-4567', createdAt: new Date().toISOString() },
            { id: 2, name: 'Jane Smith', phone: '555-987-6543', createdAt: new Date().toISOString() }
        ];
        app.sales = [
            { id: 1, customerId: 1, customerName: 'John Doe', product: 'Laptop', price: 999.99, quantity: 1, total: 999.99, createdAt: new Date().toISOString() },
            { id: 2, customerId: 2, customerName: 'Jane Smith', product: 'Mouse', price: 25.50, quantity: 2, total: 51.00, createdAt: new Date().toISOString() }
        ];
        app.customerIdCounter = 3;
        app.saleIdCounter = 3;
        app.saveToLocalStorage();
        app.renderCustomers();
        app.renderSales();
        app.updateCustomerSelect();
        app.updateStats();
        */
    }
});