document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const currentPath = window.location.pathname.split('/').pop();

  // Determine if we show navbar (don't show on login/signup)
  if (currentPath === 'login.html' || currentPath === 'signup.html') {
    return;
  }

  // Create Navbar HTML
  const navHTML = `
    <nav class="navbar">
      <a href="dashboard.html" class="navbar-brand">MedInventory</a>
      <ul class="navbar-nav">
        <li><a href="dashboard.html" class="${currentPath === 'dashboard.html' || currentPath === '' ? 'active' : ''}">Overview</a></li>
        <li><a href="medicines.html" class="${currentPath === 'medicines.html' ? 'active' : ''}">Medicines & Stock</a></li>
        <li><a href="suppliers.html" class="${currentPath === 'suppliers.html' ? 'active' : ''}">Suppliers</a></li>
        <li><a href="purchases.html" class="${currentPath === 'purchases.html' ? 'active' : ''}">Purchases</a></li>
        <li><a href="usage.html" class="${currentPath === 'usage.html' ? 'active' : ''}">Usage</a></li>
      </ul>
      <div style="display: flex; align-items: center;">
        <span id="nav-user-display" style="margin-right: 15px; font-weight: 600; color: var(--secondary-color);"></span>
        <button id="nav-logout-btn" class="btn btn-secondary" style="padding: 0.5rem 1rem;">Logout</button>
      </div>
    </nav>
  `;

  // Prepend to body
  const appContainer = document.querySelector('.app-container');
  if (appContainer) {
    const navWrapper = document.createElement('div');
    navWrapper.innerHTML = navHTML;
    appContainer.parentNode.insertBefore(navWrapper.firstElementChild, appContainer);
  } else {
    // Fallback if app-container not present
    document.body.insertAdjacentHTML('afterbegin', navHTML);
  }

  // Handle Logout
  const navLogoutBtn = document.getElementById('nav-logout-btn');
  if (navLogoutBtn) {
    navLogoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'login.html';
    });
  }

  // Set User Details
  const navUserDisplay = document.getElementById('nav-user-display');
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && navUserDisplay) {
    navUserDisplay.textContent = user.username;
  }
});
