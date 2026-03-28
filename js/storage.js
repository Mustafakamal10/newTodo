// storage.js
// A small storage helper to keep LocalStorage access centralized.

const STORAGE_KEYS = {
  users: 'users',
  todos: 'todos',
  currentUser: 'currentUser'
};

const getStorage = (key) => {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : [];
};

const setStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getUsers = () => getStorage(STORAGE_KEYS.users);

const saveUsers = (users) => setStorage(STORAGE_KEYS.users, users);

const getTodos = () => getStorage(STORAGE_KEYS.todos);

const saveTodos = (todos) => setStorage(STORAGE_KEYS.todos, todos);

const getCurrentUser = () => {
  const value = localStorage.getItem(STORAGE_KEYS.currentUser);
  return value ? JSON.parse(value) : null;
};

const setCurrentUser = (user) => {
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
};

const clearCurrentUser = () => {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
};

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export {
  getUsers,
  saveUsers,
  getTodos,
  saveTodos,
  getCurrentUser,
  setCurrentUser,
  clearCurrentUser,
  createId,
};
