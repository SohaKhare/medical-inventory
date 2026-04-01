const API_URL = 'http://localhost:5000/api';

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

// Common Alert Function
const showAlert = (message, type = 'error') => {
  const alertBox = document.getElementById('alert-box');
  if (alertBox) {
    alertBox.textContent = message;
    alertBox.className = `alert ${type}`;
    alertBox.style.display = 'block';
    
    setTimeout(() => {
      alertBox.style.display = 'none';
      alertBox.className = 'alert';
    }, 3000);
  } else {
    alert(message);
  }
};

// Check Auth Status explicitly for Dashboard
const checkAuth = () => {
  const token = localStorage.getItem('token');
  if (!token && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'login.html';
  }
};

// Run auth check on load if on dashboard
if (window.location.pathname.includes('dashboard.html')) {
  checkAuth();
}
