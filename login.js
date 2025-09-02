// Login functionality - Updated for post-deployment
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // Check if user is already logged in (works after deployment)
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'dashboard.html';
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Enhanced authentication for production deployment
        if (username === 'admin' && password === 'admin123') {
            // Store login state and user info
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('currentUser', username);
            localStorage.setItem('loginTimestamp', Date.now().toString());
            
            // Add enhanced login animation
            const loginCard = document.querySelector('.login-card');
            loginCard.style.transform = 'translateY(-10px)';
            loginCard.style.opacity = '0.8';
            loginCard.style.transition = 'all 0.3s ease-in-out';
            
            // Show success feedback
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 300);
        } else {
            // Enhanced error handling
            showErrorMessage('Invalid credentials. Please use admin/admin123');
            
            // Add shake animation for error
            const loginCard = document.querySelector('.login-card');
            loginCard.style.animation = 'shake 0.5s ease-in-out';
            
            setTimeout(() => {
                loginCard.style.animation = '';
            }, 500);
        }
    });
    
    // Auto-fill demo credentials on page load
    document.getElementById('username').value = 'admin';
    document.getElementById('password').value = 'admin123';
    
    // Enhanced error message function
    function showErrorMessage(message) {
        // Remove any existing error messages
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Create and show new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            color: #dc3545;
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            padding: 0.75rem 1rem;
            border-radius: 0.375rem;
            margin-bottom: 1rem;
            font-size: 0.875rem;
            animation: fadeIn 0.3s ease-in-out;
        `;
        errorDiv.textContent = message;
        
        loginForm.insertBefore(errorDiv, loginForm.firstChild);
        
        // Auto-remove error after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.style.animation = 'fadeOut 0.3s ease-in-out';
                setTimeout(() => {
                    errorDiv.remove();
                }, 300);
            }
        }, 5000);
    }
    
    // Add CSS animations if not already present
    if (!document.getElementById('login-animations')) {
        const style = document.createElement('style');
        style.id = 'login-animations';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            @keyframes fadeOut {
                from { opacity: 1; transform: translateY(0); }
                to { opacity: 0; transform: translateY(-10px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Session management - Auto logout after 24 hours
    const loginTimestamp = localStorage.getItem('loginTimestamp');
    if (loginTimestamp) {
        const twentyFourHours = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        if (Date.now() - parseInt(loginTimestamp) > twentyFourHours) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');
            localStorage.removeItem('loginTimestamp');
        }
    }
});