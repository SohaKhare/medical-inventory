document.addEventListener('DOMContentLoaded', () => {
  // If user is already logged in, redirect to dashboard
  if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
  }

  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      try {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await res.json();
        
        if (!res.ok) throw new Error(data.msg || 'Login failed');

        // Success logs user in
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1000);

      } catch (err) {
        showAlert(err.message, 'error');
      }
    });
  }

  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      try {
        const res = await fetch(`${API_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await res.json();
        
        if (!res.ok) throw new Error(data.msg || 'Signup failed');

        // Success log user in immediately
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showAlert('Account created! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1000);

      } catch (err) {
        showAlert(err.message, 'error');
      }
    });
  }
});
