// auth.js
// Handles registration, login, and route protection for the app.

import {
  getUsers,
  saveUsers,
  getCurrentUser,
  setCurrentUser,
  clearCurrentUser,
} from './storage.js';

const showMessage = (element, text, type = 'success') => {
  element.textContent = text;
  element.className = `message ${type}`;
};

const redirect = (path) => {
  window.location.href = path;
};

const redirectIfAuthenticated = () => {
  const currentUser = getCurrentUser();
  if (currentUser) {
    redirect('dashboard.html');
  }
};

const redirectIfNotAuthenticated = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    redirect('index.html');
  }
};

const setupRegister = () => {
  const form = document.getElementById('register-form');
  const messageEl = document.getElementById('register-message');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('register-email').value.trim().toLowerCase();
    const password = document.getElementById('register-password').value.trim();

    if (!email || !password) {
      showMessage(messageEl, 'Please provide both email and password.', 'error');
      return;
    }

    const users = getUsers();
    const existingUser = users.find((user) => user.email === email);

    if (existingUser) {
      showMessage(messageEl, 'This email is already registered.', 'error');
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      email,
      password,
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    showMessage(messageEl, 'Registration successful! Redirecting...', 'success');

    setTimeout(() => {
      redirect('dashboard.html');
    }, 900);
  });
};

const setupLogin = () => {
  const form = document.getElementById('login-form');
  const messageEl = document.getElementById('login-message');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value.trim();

    if (!email || !password) {
      showMessage(messageEl, 'Both fields are required.', 'error');
      return;
    }

    const users = getUsers();
    const foundUser = users.find((user) => user.email === email && user.password === password);

    if (!foundUser) {
      showMessage(messageEl, 'Invalid credentials. Try again.', 'error');
      return;
    }

    setCurrentUser(foundUser);
    showMessage(messageEl, 'Login successful! Redirecting...', 'success');

    setTimeout(() => {
      redirect('dashboard.html');
    }, 600);
  });
};

const protectDashboard = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    redirect('index.html');
  }
};

const setupLogout = () => {
  const logoutButton = document.getElementById('logout-btn');
  if (!logoutButton) return;

  logoutButton.addEventListener('click', () => {
    clearCurrentUser();
    redirect('index.html');
  });
};

export {
  setupRegister,
  setupLogin,
  protectDashboard,
  setupLogout,
  redirectIfAuthenticated,
  redirectIfNotAuthenticated,
};
