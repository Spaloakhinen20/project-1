// Login System JavaScript
class LoginSystem {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkExistingSession();
        this.setupPasswordToggle();
    }

    // Event Handlers
    bindEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Forgot password link
        const forgotPasswordLink = document.querySelector('.forgot-password');
        if (forgotPasswordLink) {
            forgotPasswordLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleForgotPassword();
            });
        }
    }

    // Password Toggle
    setupPasswordToggle() {
        const passwordToggle = document.getElementById('passwordToggle');
        const passwordInput = document.getElementById('password');

        if (passwordToggle && passwordInput) {
            passwordToggle.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                // Update icon
                const icon = passwordToggle.querySelector('i');
                if (type === 'text') {
                    icon.className = 'fas fa-eye-slash';
                } else {
                    icon.className = 'fas fa-eye';
                }
            });
        }
    }

    // Login Handler
    async handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const rememberMe = document.getElementById('rememberMe').checked;

        // Basic validation
        if (!username || !password) {
            this.showToast('Please enter both username and password', 'error');
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        try {
            // Simulate API call delay
            await this.simulateApiCall();

            // Validate credentials
            const isValid = this.validateCredentials(username, password);

            if (isValid) {
                // Create session
                const sessionData = {
                    username: username,
                    loginTime: new Date().toISOString(),
                    rememberMe: rememberMe
                };

                // Store session
                this.createSession(sessionData, rememberMe);

                // Show success message
                this.showToast('Login successful! Redirecting...', 'success');

                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);

            } else {
                this.showToast('Invalid username or password', 'error');
                this.shakeForm();
            }

        } catch (error) {
            this.showToast('Login failed. Please try again.', 'error');
            console.error('Login error:', error);
        } finally {
            this.setLoadingState(false);
        }
    }

    // Credential Validation
    validateCredentials(username, password) {
        const users = this.getUsers();
        
        const user = users.find(u => 
            u.username.toLowerCase() === username.toLowerCase() && 
            u.isActive === true
        );

        if (!user) {
            return false;
        }

        // Verify password using the same hashing method as registration
        return this.verifyPassword(password, user.password);
    }

    // Get Users from localStorage
    getUsers() {
        const usersData = localStorage.getItem('users');
        return usersData ? JSON.parse(usersData) : [];
    }

    // Verify password (same method as registration)
    verifyPassword(password, hashedPassword) {
        // This matches the hashing method in register.js
        return btoa(password + 'salt_demo') === hashedPassword;
    }

    // Session Management
    createSession(sessionData, rememberMe) {
        const session = {
            ...sessionData,
            isAuthenticated: true,
            sessionId: this.generateSessionId()
        };

        if (rememberMe) {
            // Store in localStorage for persistent session
            localStorage.setItem('userSession', JSON.stringify(session));
        } else {
            // Store in sessionStorage for session-only storage
            sessionStorage.setItem('userSession', JSON.stringify(session));
        }
    }

    // Check Existing Session
    checkExistingSession() {
        const sessionData = this.getSessionData();
        
        if (sessionData && sessionData.isAuthenticated) {
            // Check if session is still valid (24 hours)
            const loginTime = new Date(sessionData.loginTime);
            const now = new Date();
            const hoursDiff = (now - loginTime) / (1000 * 60 * 60);

            if (hoursDiff < 24) {
                // Session is valid, redirect to dashboard
                this.showToast('Session found. Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                // Session expired, clean up
                this.clearSession();
            }
        }
    }

    // Get Session Data
    getSessionData() {
        // Check localStorage first (remember me)
        let sessionData = localStorage.getItem('userSession');
        
        // If not in localStorage, check sessionStorage
        if (!sessionData) {
            sessionData = sessionStorage.getItem('userSession');
        }

        return sessionData ? JSON.parse(sessionData) : null;
    }

    // Clear Session
    clearSession() {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('userSession');
    }

    // Generate Session ID
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Simulate API Call
    simulateApiCall() {
        return new Promise((resolve) => {
            setTimeout(resolve, 1000); // 1 second delay to simulate network request
        });
    }

    // Loading State
    setLoadingState(isLoading) {
        const loginBtn = document.getElementById('loginBtn');
        const btnText = loginBtn.querySelector('.btn-text');
        const btnLoader = loginBtn.querySelector('.btn-loader');

        if (isLoading) {
            loginBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';
        } else {
            loginBtn.disabled = false;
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
            `;
            document.head.appendChild(style);
        }
    }

    // Forgot Password Handler
    handleForgotPassword() {
        this.showToast('Please contact your administrator to reset your password', 'info');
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

    // Logout Method (can be called from dashboard)
    static logout() {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('userSession');
        window.location.href = 'login.html';
    }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.loginSystem = new LoginSystem();
    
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

    // Add input focus effects
    const inputs = document.querySelectorAll('input[type="text"], input[type="password"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });
    });
});

// Export for use in other files
window.LoginSystem = LoginSystem;
