// Registration System JavaScript
class RegistrationSystem {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordToggles();
    }

    // Event Handlers
    bindEvents() {
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }

        // Real-time validation
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');

        if (usernameInput) {
            usernameInput.addEventListener('input', () => this.validateUsername());
            usernameInput.addEventListener('blur', () => this.validateUsername());
        }

        if (passwordInput) {
            passwordInput.addEventListener('input', () => this.validatePassword());
            passwordInput.addEventListener('blur', () => this.validatePassword());
        }

        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => this.validatePasswordMatch());
            confirmPasswordInput.addEventListener('blur', () => this.validatePasswordMatch());
        }
    }

    // Password Toggle Setup
    setupPasswordToggles() {
        // Password toggle
        const passwordToggle = document.getElementById('passwordToggle');
        const passwordInput = document.getElementById('password');

        if (passwordToggle && passwordInput) {
            passwordToggle.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                const icon = passwordToggle.querySelector('i');
                if (type === 'text') {
                    icon.className = 'fas fa-eye-slash';
                } else {
                    icon.className = 'fas fa-eye';
                }
            });
        }

        // Confirm password toggle
        const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');
        const confirmPasswordInput = document.getElementById('confirmPassword');

        if (confirmPasswordToggle && confirmPasswordInput) {
            confirmPasswordToggle.addEventListener('click', () => {
                const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                confirmPasswordInput.setAttribute('type', type);
                
                const icon = confirmPasswordToggle.querySelector('i');
                if (type === 'text') {
                    icon.className = 'fas fa-eye-slash';
                } else {
                    icon.className = 'fas fa-eye';
                }
            });
        }
    }

    // Validation Functions
    validateUsername() {
        const usernameInput = document.getElementById('username');
        const username = usernameInput.value.trim();
        const formGroup = usernameInput.closest('.form-group');
        let isValid = true;
        let message = '';

        // Remove existing error styling
        formGroup.classList.remove('error');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        if (username.length < 3) {
            isValid = false;
            message = 'Username must be at least 3 characters long';
        } else if (username.length > 20) {
            isValid = false;
            message = 'Username must be less than 20 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            isValid = false;
            message = 'Username can only contain letters, numbers, and underscores';
        } else if (this.usernameExists(username)) {
            isValid = false;
            message = 'Username already exists';
        }

        if (!isValid) {
            formGroup.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            formGroup.appendChild(errorDiv);
        }

        return isValid;
    }

    validatePassword() {
        const passwordInput = document.getElementById('password');
        const password = passwordInput.value;
        const formGroup = passwordInput.closest('.form-group');
        let isValid = true;
        let message = '';

        // Remove existing error styling
        formGroup.classList.remove('error');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        if (password.length < 6) {
            isValid = false;
            message = 'Password must be at least 6 characters long';
        }

        if (!isValid) {
            formGroup.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            formGroup.appendChild(errorDiv);
        }

        return isValid;
    }

    validatePasswordMatch() {
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const formGroup = confirmPasswordInput.closest('.form-group');
        let isValid = true;
        let message = '';

        // Remove existing error styling
        formGroup.classList.remove('error');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        if (confirmPassword !== password) {
            isValid = false;
            message = 'Passwords do not match';
        }

        if (!isValid) {
            formGroup.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            formGroup.appendChild(errorDiv);
        }

        return isValid;
    }

    // Check if username exists
    usernameExists(username) {
        const users = this.getUsers();
        return users.some(user => user.username.toLowerCase() === username.toLowerCase());
    }

    // Registration Handler
    async handleRegistration() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;

        // Validate all fields
        const isUsernameValid = this.validateUsername();
        const isPasswordValid = this.validatePassword();
        const isPasswordMatchValid = this.validatePasswordMatch();

        if (!isUsernameValid || !isPasswordValid || !isPasswordMatchValid) {
            this.showToast('Please fix the errors before submitting', 'error');
            this.shakeForm();
            return;
        }

        if (!agreeTerms) {
            this.showToast('You must agree to the terms and conditions', 'error');
            this.shakeForm();
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        try {
            // Simulate API call delay
            await this.simulateApiCall();

            // Create user account
            const user = {
                id: this.generateUserId(),
                username: username,
                password: this.hashPassword(password), // In real app, use proper hashing
                createdAt: new Date().toISOString(),
                isActive: true
            };

            // Save user to localStorage
            this.saveUser(user);

            // Show success message
            this.showToast('Account created successfully! Redirecting to login...', 'success');

            // Redirect to login page after delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);

        } catch (error) {
            this.showToast('Registration failed. Please try again.', 'error');
            console.error('Registration error:', error);
        } finally {
            this.setLoadingState(false);
        }
    }

    // User Management Functions
    getUsers() {
        const usersData = localStorage.getItem('users');
        return usersData ? JSON.parse(usersData) : [];
    }

    saveUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
    }

    generateUserId() {
        const users = this.getUsers();
        const maxId = users.length > 0 ? Math.max(...users.map(u => u.id)) : 0;
        return maxId + 1;
    }

    // Simple password hashing (in real app, use proper hashing like bcrypt)
    hashPassword(password) {
        // This is a simple hash for demo purposes only
        // In production, use proper password hashing
        return btoa(password + 'salt_demo'); // Not secure for production
    }

    // Verify password (for login system)
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }

    // Simulate API Call
    simulateApiCall() {
        return new Promise((resolve) => {
            setTimeout(resolve, 1000);
        });
    }

    // Loading State
    setLoadingState(isLoading) {
        const registerBtn = document.getElementById('registerBtn');
        const btnText = registerBtn.querySelector('.btn-text');
        const btnLoader = registerBtn.querySelector('.btn-loader');

        if (isLoading) {
            registerBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';
        } else {
            registerBtn.disabled = false;
            btnText.style.display = 'flex';
            btnLoader.style.display = 'none';
        }
    }

    // Form Shake Animation
    shakeForm() {
        const loginCard = document.querySelector('.login-card');
        loginCard.style.animation = 'shake 0.5s';
        
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);

        // Add shake animation to CSS if not exists
        if (!document.querySelector('#shake-animation')) {
            const style = document.createElement('style');
            style.id = 'shake-animation';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                    20%, 40%, 60%, 80% { transform: translateX(5px); }
                }
                
                .form-group.error input {
                    border-color: #ef4444;
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
                }
                
                .error-message {
                    color: #ef4444;
                    font-size: 0.8rem;
                    margin-top: 5px;
                    font-weight: 500;
                }
                
                .form-hint {
                    color: #6b7280;
                    font-size: 0.75rem;
                    margin-top: 5px;
                    display: block;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Toast Notification
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const toastIcon = toast.querySelector('i');

        if (!toast || !toastMessage || !toastIcon) return;

        toastMessage.textContent = message;
        
        // Update toast class and icon based on type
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
}

// Initialize registration system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.registrationSystem = new RegistrationSystem();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Enter key to submit form
        if (e.key === 'Enter' && !e.shiftKey) {
            const activeElement = document.activeElement;
            if (activeElement.tagName === 'INPUT') {
                const form = activeElement.closest('form');
                if (form) {
                    form.dispatchEvent(new Event('submit'));
                }
            }
        }
        
        // Escape to close toast
        if (e.key === 'Escape') {
            const toast = document.getElementById('toast');
            if (toast) {
                toast.classList.remove('show');
            }
        }
    });
});

// Export for use in other files
window.RegistrationSystem = RegistrationSystem;
