// Business Management App - Database Initialization
// SQLite database setup with customers and sales tables

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, 'business_management.db');

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    } else {
        console.log('✅ Connected to SQLite database');
        console.log(`📁 Database file: ${DB_PATH}`);
    }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Create tables function
const createTables = () => {
    return new Promise((resolve, reject) => {
        // Create customers table
        const createCustomersTable = `
            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT,
                address TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        // Create sales table
        const createSalesTable = `
            CREATE TABLE IF NOT EXISTS sales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product TEXT NOT NULL,
                price REAL NOT NULL,
                quantity INTEGER NOT NULL,
                total REAL NOT NULL,
                customer_id INTEGER NOT NULL,
                sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
            )
        `;

        // Create indexes for better performance
        const createIndexes = [
            'CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name)',
            'CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)',
            'CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id)',
            'CREATE INDEX IF NOT EXISTS idx_sales_product ON sales(product)',
            'CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date)'
        ];

        // Execute table creation
        db.serialize(() => {
            // Create customers table
            db.run(createCustomersTable, (err) => {
                if (err) {
                    console.error('Error creating customers table:', err.message);
                    reject(err);
                    return;
                }
                console.log('✅ Customers table created or already exists');
            });

            // Create sales table
            db.run(createSalesTable, (err) => {
                if (err) {
                    console.error('Error creating sales table:', err.message);
                    reject(err);
                    return;
                }
                console.log('✅ Sales table created or already exists');
            });

            // Create indexes
            createIndexes.forEach((indexSql, i) => {
                db.run(indexSql, (err) => {
                    if (err) {
                        console.error(`Error creating index ${i + 1}:`, err.message);
                    } else {
                        console.log(`✅ Index ${i + 1} created or already exists`);
                    }
                });
            });

            // Insert sample data (optional)
            setTimeout(() => {
                insertSampleData().then(() => {
                    resolve();
                }).catch(reject);
            }, 1000);
        });
    });
};

// Insert sample data function
const insertSampleData = () => {
    return new Promise((resolve, reject) => {
        // Check if there's any data already
        db.get('SELECT COUNT(*) as count FROM customers', (err, row) => {
            if (err) {
                reject(err);
                return;
            }

            if (row.count > 0) {
                console.log('📊 Database already contains data');
                resolve();
                return;
            }

            // Insert sample customers
            const sampleCustomers = [
                ['John Doe', '123-456-7890', 'john.doe@email.com', '123 Main St, City, State'],
                ['Jane Smith', '098-765-4321', 'jane.smith@email.com', '456 Oak Ave, Town, State'],
                ['Bob Johnson', '555-123-4567', 'bob.johnson@email.com', '789 Pine Rd, Village, State']
            ];

            const insertCustomer = db.prepare('INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)');
            
            sampleCustomers.forEach((customer, index) => {
                insertCustomer.run(customer, function(err) {
                    if (err) {
                        console.error(`Error inserting sample customer ${index + 1}:`, err.message);
                    } else {
                        console.log(`👤 Sample customer ${index + 1} inserted (ID: ${this.lastID})`);
                    }
                });
            });

            insertCustomer.finalize((err) => {
                if (err) {
                    reject(err);
                    return;
                }

                // Insert sample sales
                const sampleSales = [
                    ['Laptop', 999.99, 1, 1, 'High-performance laptop'],
                    ['Mouse', 29.99, 2, 1, 'Wireless optical mouse'],
                    ['Keyboard', 79.99, 1, 2, 'Mechanical keyboard'],
                    ['Monitor', 299.99, 2, 2, '24-inch LED monitor'],
                    ['Headphones', 149.99, 1, 3, 'Noise-cancelling headphones']
                ];

                const insertSale = db.prepare('INSERT INTO sales (product, price, quantity, customer_id, total, notes) VALUES (?, ?, ?, ?, ?, ?)');
                
                sampleSales.forEach((sale, index) => {
                    const [product, price, quantity, customerId, notes] = sale;
                    const total = price * quantity;
                    insertSale.run([product, price, quantity, customerId, total, notes], function(err) {
                        if (err) {
                            console.error(`Error inserting sample sale ${index + 1}:`, err.message);
                        } else {
                            console.log(`💰 Sample sale ${index + 1} inserted (ID: ${this.lastID})`);
                        }
                    });
                });

                insertSale.finalize((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        console.log('🎉 Sample data inserted successfully');
                        resolve();
                    }
                });
            });
        });
    });
};

// Database utility functions
const DatabaseUtils = {
    // Get database instance
    getDB: () => db,

    // Close database connection
    close: () => {
        db.close((err) => {
            if (err) {
                console.error('Error closing database:', err.message);
            } else {
                console.log('🔒 Database connection closed');
            }
        });
    },

    // Run query with promise
    run: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    },

    // Get single row with promise
    get: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    },

    // Get all rows with promise
    all: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
};

// Initialize database
const initializeDatabase = async () => {
    try {
        console.log('🚀 Initializing database...');
        await createTables();
        console.log('✅ Database initialization complete');
        return DatabaseUtils;
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        throw error;
    }
};

// Export for use in other files
module.exports = {
    initializeDatabase,
    DatabaseUtils,
    DB_PATH,
    db
};

// Run initialization if this file is executed directly
if (require.main === module) {
    initializeDatabase()
        .then(() => {
            console.log('🎉 Database setup complete!');
            console.log('\n📋 Database schema:');
            console.log('├── customers (id, name, phone, email, address, created_at, updated_at)');
            console.log('└── sales (id, product, price, quantity, total, customer_id, sale_date, notes, created_at, updated_at)');
            console.log('\n💡 You can now start the server with: node server.js');
            DatabaseUtils.close();
        })
        .catch((error) => {
            console.error('❌ Database setup failed:', error);
            process.exit(1);
        });
}
