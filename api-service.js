// Business Management App - Frontend API Service
// This file shows how to connect the frontend to the backend using fetch()

// API base URL - change this if your backend runs on a different port or domain
const API_BASE_URL = 'http://localhost:3000';

// API Service Class
class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    // Helper method for making API requests
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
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

    // CUSTOMER API METHODS

    // Get all customers
    async getCustomers() {
        try {
            const response = await this.request('/customers');
            console.log('Customers fetched:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching customers:', error);
            throw error;
        }
    }

    // Add a new customer
    async addCustomer(customerData) {
        try {
            const { name, phone } = customerData;
            
            if (!name || !phone) {
                throw new Error('Name and phone are required');
            }

            const response = await this.request('/add-customer', {
                method: 'POST',
                body: JSON.stringify({ name, phone }),
            });

            console.log('Customer added:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error adding customer:', error);
            throw error;
        }
    }

    // SALES API METHODS

    // Get all sales
    async getSales() {
        try {
            const response = await this.request('/sales');
            console.log('Sales fetched:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching sales:', error);
            throw error;
        }
    }

    // Add a new sale
    async addSale(saleData) {
        try {
            const { product, price, quantity, customer } = saleData;
            
            if (!product || !price || !quantity || !customer) {
                throw new Error('Product, price, quantity, and customer are required');
            }

            if (isNaN(price) || isNaN(quantity)) {
                throw new Error('Price and quantity must be numbers');
            }

            const response = await this.request('/add-sale', {
                method: 'POST',
                body: JSON.stringify({ 
                    product: product.trim(),
                    price: parseFloat(price),
                    quantity: parseInt(quantity),
                    customer: customer.trim()
                }),
            });

            console.log('Sale added:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error adding sale:', error);
            throw error;
        }
    }

    // UTILITY API METHODS

    // Get dashboard statistics
    async getStats() {
        try {
            const response = await this.request('/stats');
            console.log('Stats fetched:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching stats:', error);
            throw error;
        }
    }
}

// Create a singleton instance
const apiService = new ApiService();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiService;
} else {
    window.ApiService = ApiService;
    window.apiService = apiService;
}

// EXAMPLE USAGE FUNCTIONS
// These functions demonstrate how to use the API service in your frontend

// Example: Add a customer from a form
async function exampleAddCustomer() {
    const customerForm = {
        name: 'John Doe',
        phone: '123-456-7890'
    };

    try {
        const newCustomer = await apiService.addCustomer(customerForm);
        console.log('Customer added successfully:', newCustomer);
        
        // Update UI with new customer
        // updateCustomerList(newCustomer);
        
        // Show success message
        // showToast('Customer added successfully!', 'success');
        
    } catch (error) {
        console.error('Failed to add customer:', error);
        // Show error message
        // showToast('Failed to add customer: ' + error.message, 'error');
    }
}

// Example: Get all customers and display them
async function exampleGetCustomers() {
    try {
        const customers = await apiService.getCustomers();
        console.log('All customers:', customers);
        
        // Update UI with customer list
        // displayCustomers(customers);
        
    } catch (error) {
        console.error('Failed to get customers:', error);
        // Show error message
        // showToast('Failed to load customers: ' + error.message, 'error');
    }
}

// Example: Add a sale from a form
async function exampleAddSale() {
    const saleForm = {
        product: 'Laptop',
        price: 999.99,
        quantity: 2,
        customer: 'John Doe'
    };

    try {
        const newSale = await apiService.addSale(saleForm);
        console.log('Sale added successfully:', newSale);
        
        // Update UI with new sale
        // updateSalesList(newSale);
        
        // Show success message
        // showToast('Sale added successfully!', 'success');
        
    } catch (error) {
        console.error('Failed to add sale:', error);
        // Show error message
        // showToast('Failed to add sale: ' + error.message, 'error');
    }
}

// Example: Get all sales and display them
async function exampleGetSales() {
    try {
        const sales = await apiService.getSales();
        console.log('All sales:', sales);
        
        // Update UI with sales list
        // displaySales(sales);
        
    } catch (error) {
        console.error('Failed to get sales:', error);
        // Show error message
        // showToast('Failed to load sales: ' + error.message, 'error');
    }
}

// Example: Get dashboard statistics
async function exampleGetStats() {
    try {
        const stats = await apiService.getStats();
        console.log('Dashboard stats:', stats);
        
        // Update UI with statistics
        // updateDashboard(stats);
        
    } catch (error) {
        console.error('Failed to get stats:', error);
        // Show error message
        // showToast('Failed to load statistics: ' + error.message, 'error');
    }
}

// Example usage in HTML form submission
document.addEventListener('DOMContentLoaded', function() {
    // Example: Customer form submission
    const customerForm = document.getElementById('customerForm');
    if (customerForm) {
        customerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(customerForm);
            const customerData = {
                name: formData.get('name'),
                phone: formData.get('phone')
            };
            
            try {
                const newCustomer = await apiService.addCustomer(customerData);
                console.log('Customer added:', newCustomer);
                
                // Reset form
                customerForm.reset();
                
                // Show success message
                alert('Customer added successfully!');
                
                // Refresh customer list
                exampleGetCustomers();
                
            } catch (error) {
                alert('Error adding customer: ' + error.message);
            }
        });
    }

    // Example: Sale form submission
    const saleForm = document.getElementById('saleForm');
    if (saleForm) {
        saleForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(saleForm);
            const saleData = {
                product: formData.get('product'),
                price: formData.get('price'),
                quantity: formData.get('quantity'),
                customer: formData.get('customer')
            };
            
            try {
                const newSale = await apiService.addSale(saleData);
                console.log('Sale added:', newSale);
                
                // Reset form
                saleForm.reset();
                
                // Show success message
                alert('Sale added successfully!');
                
                // Refresh sales list
                exampleGetSales();
                
            } catch (error) {
                alert('Error adding sale: ' + error.message);
            }
        });
    }
});

// Console log the examples for demonstration
console.log('API Service loaded. Available methods:');
console.log('- apiService.getCustomers()');
console.log('- apiService.addCustomer({name, phone})');
console.log('- apiService.getSales()');
console.log('- apiService.addSale({product, price, quantity, customer})');
console.log('- apiService.getStats()');
