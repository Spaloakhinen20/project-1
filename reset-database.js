// Complete database reset script - removes all customers and sales data
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'business_management.db');
const db = new sqlite3.Database(dbPath);

async function resetDatabase() {
    try {
        console.log('🔄 Resetting database completely...');
        
        // Get current data before reset
        const customers = await new Promise((resolve, reject) => {
            db.all('SELECT * FROM customers ORDER BY id', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        const sales = await new Promise((resolve, reject) => {
            db.all('SELECT * FROM sales ORDER BY id', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        console.log(`Current state: ${customers.length} customers, ${sales.length} sales`);
        
        // Delete all sales first (due to foreign key constraints)
        const salesResult = await new Promise((resolve, reject) => {
            db.run('DELETE FROM sales', [], function(err) {
                if (err) reject(err);
                else resolve({ changes: this.changes });
            });
        });
        
        console.log(`✅ Removed ${salesResult.changes} sales records`);
        
        // Delete all customers
        const customersResult = await new Promise((resolve, reject) => {
            db.run('DELETE FROM customers', [], function(err) {
                if (err) reject(err);
                else resolve({ changes: this.changes });
            });
        });
        
        console.log(`✅ Removed ${customersResult.changes} customer records`);
        
        // Reset auto-increment counters
        await new Promise((resolve, reject) => {
            db.run('DELETE FROM sqlite_sequence WHERE name IN ("customers", "sales")', [], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        
        console.log('✅ Reset auto-increment counters');
        
        // Verify the reset
        const remainingCustomers = await new Promise((resolve, reject) => {
            db.all('SELECT COUNT(*) as count FROM customers', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows[0].count);
            });
        });
        
        const remainingSales = await new Promise((resolve, reject) => {
            db.all('SELECT COUNT(*) as count FROM sales', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows[0].count);
            });
        });
        
        console.log(`\n📊 Final state: ${remainingCustomers} customers, ${remainingSales} sales`);
        
        if (remainingCustomers === 0 && remainingSales === 0) {
            console.log('✨ Database reset successfully! All data has been cleared.');
        } else {
            console.log('⚠️  Database reset may not be complete.');
        }
        
    } catch (error) {
        console.error('❌ Error during database reset:', error);
    } finally {
        db.close();
    }
}

resetDatabase();
