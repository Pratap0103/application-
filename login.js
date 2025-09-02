// Login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // Check if user is already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'dashboard.html';
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Simple authentication (in production, this would be server-side)
        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('currentUser', username);
            
            // Add login animation
            const loginCard = document.querySelector('.login-card');
            loginCard.style.transform = 'translateY(-10px)';
            loginCard.style.opacity = '0.8';
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 300);
        } else {
            alert('Invalid credentials. Please use admin/admin123');
        }
    });
    
    // Auto-fill demo credentials on page load
    document.getElementById('username').value = 'admin';
    document.getElementById('password').value = 'admin123';
});