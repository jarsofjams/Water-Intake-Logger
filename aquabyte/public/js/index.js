document.addEventListener('DOMContentLoaded', () => {
    // Simple redirect logic - check if user is logged in
    const sessionUser = sessionStorage.getItem('aquabyte_user');
    
    if (sessionUser) {
        window.location.href = 'dashboard.html';
    }
});
