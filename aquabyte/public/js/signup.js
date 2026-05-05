document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const errorMessage = document.getElementById('errorMessage');
    
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(signupForm);
            const userData = {
                username: formData.get('username'),
                password: formData.get('password'),
                birthday: formData.get('birthday')
                // Gender and DailyGoal removed
            };
            
            if (!userData.username || !userData.password || !userData.birthday) {
                showError('Please fill in all required fields');
                return;
            }
            
            try {
                const response = await fetch('http://localhost:3000/api/auth/signup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                });

                if (!response.ok) throw new Error('Server unreachable');
                
                const result = await response.json();
                
                if (result.success) {
                    sessionStorage.setItem('aquabyte_user', JSON.stringify(result.data));
                    window.location.href = 'login.html';
                } else {
                    showError(result.message || 'Signup failed');
                }
                
            } catch (error) {
                showError('Network error. Check if your backend is running.');
            }
        });
    }
    
    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.classList.add('show');
            setTimeout(() => errorMessage.classList.remove('show'), 5000);
        }
    }
});