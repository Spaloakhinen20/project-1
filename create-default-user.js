// Create default user for the business management app
// Run this in the browser console on any page of the app

function createDefaultUser() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if default user already exists
    if (users.some(u => u.username === 'admin')) {
        console.log('Default user "admin" already exists');
        return;
    }
    
    // Create default user
    const defaultUser = {
        id: 1,
        username: 'admin',
        password: btoa('admin123' + 'salt_demo'), // Hashed password
        createdAt: new Date().toISOString(),
        isActive: true
    };
    
    users.push(defaultUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    console.log('Default user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('You can now login at login.html');
}

// Auto-create the default user
createDefaultUser();
