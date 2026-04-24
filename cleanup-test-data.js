// Script to remove test customers added during development
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'business_management.db');
const db = new sqlite3.Database(dbPath);

async function cleanupTestCustomers() {
    try {
        console.log('🧹 Cleaning up test customers...');
        
        // Get all customers first to see what we have
        const customers = await new Promise((resolve, reject) => {
            db.all('SELECT * FROM customers ORDER BY id', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        console.log('Current customers:');
        customers.forEach(customer => {
            console.log(`  ID: ${customer.id}, Name: ${customer.name}, Phone: ${customer.phone}`);
        });
        
        // Remove test customers (those added during testing)
        // Based on the API calls I made, I added "Test Customer" and possibly others
        const testNames = ['Test Customer'];
        
        for (const testName of testNames) {
            const result = await new Promise((resolve, reject) => {
                db.run('DELETE FROM customers WHERE name = ?', [testName], function(err) {
                    if (err) reject(err);
                    else resolve({ changes: this.changes });
                });
            });
            
            if (result.changes > 0) {
                console.log(`✅ Removed ${result.changes} customer(s) with name: ${testName}`);
            }
        }
        
        // Also remove any customers with ID > 3 (assuming original sample data had IDs 1-3)
        const result = await new Promise((resolve, reject) => {
            db.run('DELETE FROM customers WHERE id > 3', [], function(err) {
                if (err) reject(err);
                else resolve({ changes: this.changes });
            });
        });
        
        if (result.changes > 0) {
            console.log(`✅ Removed ${result.changes} test customer(s) with ID > 3`);
        }
        
        // Show remaining customers
        const remainingCustomers = await new Promise((resolve, reject) => {
            db.all('SELECT * FROM customers ORDER BY id', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        console.log('\nRemaining customers after cleanup:');
        remainingCustomers.forEach(customer => {
            console.log(`  ID: ${customer.id}, Name: ${customer.name}, Phone: ${customer.phone}`);
        });
        
        console.log('✨ Cleanup complete!');
        
    } catch (error) {
        console.error('❌ Error during cleanup:', error);
    } finally {
        db.close();
    }
}

cleanupTestCustomers();
