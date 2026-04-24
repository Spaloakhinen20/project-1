// Business Management App Backend Server
// Node.js and Express server with SQLite database

const express = require('express');
const cors = require('cors');
const { initializeDatabase, DatabaseUtils } = require('./database');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware setup
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Database connection
let db;

// Initialize database before starting server
const startServer = async () => {
    try {
        const database = await initializeDatabase();
        db = DatabaseUtils.getDB();
        console.log('📊 Database connected successfully');
        
        // Start the Express server
        app.listen(PORT, () => {
            console.log(`🚀 Business Management App Server running on port ${PORT}`);
            console.log(`📡 API available at: http://localhost:${PORT}`);
            console.log('📊 Available endpoints:');
            console.log('   GET  /              - API information');
            console.log('   GET  /customers      - Get all customers');
            console.log('   POST /add-customer    - Add new customer');
            console.log('   GET  /sales          - Get all sales');
            console.log('   POST /add-sale       - Add new sale');
            console.log('   GET  /stats          - Get dashboard statistics');
        });
    } catch (error) {
        console.error('❌ Failed to initialize database:', error);
        process.exit(1);
    }
};

// Helper function to generate unique IDs
const generateId = (counter) => {
    return counter++;
};

// API ENDPOINTS

// Welcome endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Business Management App API',
        version: '1.0.0',
        endpoints: {
            customers: {
                'GET /customers': 'Get all customers',
                'POST /add-customer': 'Add a new customer'
            },
            sales: {
                'GET /sales': 'Get all sales',
                'POST /add-sale': 'Add a new sale'
            }
        }
    });
});

// CUSTOMER ENDPOINTS

// GET /customers - Return all customers
app.get('/customers', async (req, res) => {
    try {
        const sql = 'SELECT * FROM customers ORDER BY created_at DESC';
        const customers = await DatabaseUtils.all(sql);
        
        res.json({
            success: true,
            data: customers,
            count: customers.length
        });
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching customers',
            error: error.message
        });
    }
});

// POST /add-customer - Add a new customer
app.post('/add-customer', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;

        // Validation
        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Name and phone are required'
            });
        }

        // Insert customer into database
        const sql = `
            INSERT INTO customers (name, phone, email, address) 
            VALUES (?, ?, ?, ?)
        `;
        
        const result = await DatabaseUtils.run(sql, [
            name.trim(),
            phone.trim(),
            email ? email.trim() : null,
            address ? address.trim() : null
        ]);

        // Get the newly created customer
        const newCustomer = await DatabaseUtils.get(
            'SELECT * FROM customers WHERE id = ?', 
            [result.id]
        );

        console.log('New customer added:', newCustomer);

        res.status(201).json({
            success: true,
            message: 'Customer added successfully',
            data: newCustomer
        });

    } catch (error) {
        console.error('Error adding customer:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding customer',
            error: error.message
        });
    }
});

// DELETE /delete-customer/:id - Delete a customer (and associated sales via CASCADE)
app.delete('/delete-customer/:id', async (req, res) => {
    try {
        const customerId = parseInt(req.params.id);
        
        if (isNaN(customerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }
        
        // Check if customer exists
        const customer = await DatabaseUtils.get('SELECT * FROM customers WHERE id = ?', [customerId]);
        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }
        
        // Count associated sales before deletion
        const salesCount = await DatabaseUtils.get(
            'SELECT COUNT(*) as count FROM sales WHERE customer_id = ?', 
            [customerId]
        );
        
        // Delete customer (associated sales will be deleted automatically due to ON DELETE CASCADE)
        const result = await DatabaseUtils.run('DELETE FROM customers WHERE id = ?', [customerId]);
        
        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Customer deleted successfully',
            data: {
                customerId: customerId,
                deletedSalesCount: salesCount.count
            }
        });
        
    } catch (error) {
        console.error('Error deleting customer:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting customer',
            error: error.message
        });
    }
});

// SALES ENDPOINTS

// GET /sales - Return all sales
app.get('/sales', async (req, res) => {
    try {
        const sql = `
            SELECT s.*, c.name as customer_name, c.phone as customer_phone 
            FROM sales s 
            LEFT JOIN customers c ON s.customer_id = c.id 
            ORDER BY s.created_at DESC
        `;
        const sales = await DatabaseUtils.all(sql);
        
        res.json({
            success: true,
            data: sales,
            count: sales.length
        });
    } catch (error) {
        console.error('Error fetching sales:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching sales',
            error: error.message
        });
    }
});

// POST /add-sale - Add a new sale
app.post('/add-sale', async (req, res) => {
    try {
        const { product, price, quantity, customer_id, notes } = req.body;

        // Validation
        if (!product || !price || !quantity || !customer_id) {
            return res.status(400).json({
                success: false,
                message: 'Product, price, quantity, and customer_id are required'
            });
        }

        // Validate price and quantity are numbers
        if (isNaN(price) || isNaN(quantity)) {
            return res.status(400).json({
                success: false,
                message: 'Price and quantity must be numbers'
            });
        }

        // Validate customer exists
        const customer = await DatabaseUtils.get(
            'SELECT id, name FROM customers WHERE id = ?', 
            [customer_id]
        );

        if (!customer) {
            return res.status(400).json({
                success: false,
                message: 'Customer not found'
            });
        }

        const total = parseFloat(price) * parseInt(quantity);

        // Insert sale into database
        const sql = `
            INSERT INTO sales (product, price, quantity, total, customer_id, notes) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        const result = await DatabaseUtils.run(sql, [
            product.trim(),
            parseFloat(price),
            parseInt(quantity),
            total,
            customer_id,
            notes ? notes.trim() : null
        ]);

        // Get the newly created sale with customer info
        const newSale = await DatabaseUtils.get(`
            SELECT s.*, c.name as customer_name, c.phone as customer_phone 
            FROM sales s 
            LEFT JOIN customers c ON s.customer_id = c.id 
            WHERE s.id = ?
        `, [result.id]);

        console.log('New sale added:', newSale);

        res.status(201).json({
            success: true,
            message: 'Sale added successfully',
            data: newSale
        });

    } catch (error) {
        console.error('Error adding sale:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding sale',
            error: error.message
        });
    }
});

// Utility endpoint to get dashboard statistics
app.get('/stats', async (req, res) => {
    try {
        const customerCount = await DatabaseUtils.get('SELECT COUNT(*) as count FROM customers');
        const salesCount = await DatabaseUtils.get('SELECT COUNT(*) as count FROM sales');
        const revenueResult = await DatabaseUtils.get('SELECT SUM(total) as total FROM sales');
        
        const totalCustomers = customerCount.count;
        const totalSales = salesCount.count;
        const totalRevenue = revenueResult.total || 0;
        const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;

        res.json({
            success: true,
            data: {
                totalCustomers,
                totalSales,
                totalRevenue,
                averageSaleValue
            }
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: err.message
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Start the server
startServer();

// Export for testing (optional)
module.exports = app;
