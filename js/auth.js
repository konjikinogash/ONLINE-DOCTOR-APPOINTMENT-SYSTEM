class Auth {
  constructor() {
    this.users = JSON.parse(localStorage.getItem('users')) || [
      { id: 1, name: 'Dr. Sarah Johnson', email: 'doctor@test.com', password: 'password1!', role: 'doctor', specialization: 'Cardiology', experience: 12, fees: 500 },
      { id: 2, name: 'Patient User', email: 'patient@test.com', password: 'password1!', role: 'patient' }
    ];
    this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
  }

  login(email, password) {
    const user = this.users.find(u => u.email === email && u.password === password);
    if (user) {
      this.currentUser = { ...user };
      delete this.currentUser.password;
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
      return { success: true, user: this.currentUser };
    }
    return { success: false, error: 'Invalid email or password' };
  }

  register(name, email, password) {
    if (this.users.some(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }
    const newUser = { id: Date.now(), name, email, password, role: 'patient' };
    this.users.push(newUser);
    localStorage.setItem('users', JSON.stringify(this.users));
    return this.login(email, password);
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  isLoggedIn() {
    return this.currentUser !== null;
  }

  getCurrentUser() {
    return this.currentUser;
  }
}

const auth = new Auth();

function isInPagesFolder() {
  return location.pathname.includes('/pages/') || location.pathname.includes('\\pages\\') || location.pathname.endsWith('/pages') || location.pathname.endsWith('\\pages');
}

function goToLogin() {
  if (isInPagesFolder()) window.location.href = './login.html';
  else window.location.href = './pages/login.html';
}

function goToDashboardFor(user) {
  if (!user) { goToLogin(); return; }
  if (isInPagesFolder()) {
    window.location.href = user.role === 'doctor' ? './doctor-dashboard.html' : './patient-dashboard.html';
  } else {
    window.location.href = user.role === 'doctor' ? './pages/doctor-dashboard.html' : './pages/patient-dashboard.html';
  }
}

function logout() {
  auth.logout();
  goToLogin();
}

// Auto-run login logic when auth.js included on login page
document.addEventListener('DOMContentLoaded', () => {
  const authForm = document.getElementById('authForm');

  if (auth.isLoggedIn()) {
    goToDashboardFor(auth.getCurrentUser());
    return;
  }

  if (!authForm) return;

  let isLogin = true;
  const toggleBtn = document.getElementById('toggleBtn');
  const nameGroup = document.getElementById('nameGroup');
  const passwordHint = document.getElementById('passwordHint');
  const errorMsg = document.getElementById('errorMsg');
  const submitBtn = document.getElementById('submitBtn');
  const formTitle = document.getElementById('formTitle');
  const buttonText = document.getElementById('buttonText');
  const toggleText = document.getElementById('toggleText');

  toggleBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    formTitle.textContent = isLogin ? 'Welcome Back' : 'Create Account';
    buttonText.textContent = isLogin ? 'Login' : 'Register';
    toggleText.textContent = isLogin ? "Don't have an account?" : 'Already have an account?';
    toggleBtn.textContent = isLogin ? 'Sign up' : 'Log in';
    passwordHint.classList.toggle('hidden');
    nameGroup.classList.toggle('hidden');
    errorMsg.classList.add('hidden');
  });

  authForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.classList.add('hidden');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const name = document.getElementById('name') ? document.getElementById('name').value.trim() : '';

    if (!isLogin) {
      if (!name) { errorMsg.textContent = 'Please enter your full name.'; errorMsg.classList.remove('hidden'); return; }
      const emailRegex = /\S+@\S+\.\S+/;
      if (!emailRegex.test(email)) { errorMsg.textContent = 'Please enter a valid email address.'; errorMsg.classList.remove('hidden'); return; }
      if (password.length < 8) { errorMsg.textContent = 'Password must be at least 8 characters long.'; errorMsg.classList.remove('hidden'); return; }
      const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
      if (!specialCharRegex.test(password)) { errorMsg.textContent = 'Password must include at least one special character.'; errorMsg.classList.remove('hidden'); return; }
    }

    submitBtn.disabled = true;
    const originalText = buttonText.textContent;
    buttonText.textContent = '';
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    submitBtn.appendChild(spinner);

    setTimeout(() => {
      let result;
      if (isLogin) result = auth.login(email, password);
      else result = auth.register(name, email, password);

      if (result.success) {
        goToDashboardFor(result.user);
      } else {
        errorMsg.textContent = result.error;
        errorMsg.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span id="buttonText">${originalText}</span>`;
      }
    }, 700);
  });
});