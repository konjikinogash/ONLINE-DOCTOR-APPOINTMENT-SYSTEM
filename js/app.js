// Main app router
document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  
  if (!app) return;

  if (auth.isLoggedIn()) {
    const user = auth.getCurrentUser();
    if (user.role === 'doctor') {
      window.location.href = './pages/doctor-dashboard.html';
    } else {
      window.location.href = './pages/patient-dashboard.html';
    }
  } else {
    window.location.href = './pages/login.html';
  }
});