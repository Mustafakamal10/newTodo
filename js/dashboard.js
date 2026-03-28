// dashboard.js
// Manages task CRUD operations for the logged-in user.

import {
  getTodos,
  saveTodos,
  getCurrentUser,
  createId,
} from './storage.js';
import { setupLogout } from './auth.js';

const getCurrentUserTasks = () => {
  const currentUser = getCurrentUser();
  const allTodos = getTodos();
  return allTodos.filter((task) => task.userId === currentUser.id);
};

const saveTaskList = (tasks) => {
  const allTodos = getTodos();
  const currentUser = getCurrentUser();
  const otherTasks = allTodos.filter((todo) => todo.userId !== currentUser.id);
  saveTodos([...otherTasks, ...tasks]);
};

const getElement = (id) => document.getElementById(id);

const mountUserEmail = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;
  getElement('user-email').textContent = currentUser.email;
};

const displayMessage = (text, type = 'success') => {
  const messageEl = getElement('todo-message');
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => {
    messageEl.textContent = '';
    messageEl.className = 'message';
  }, 2000);
};

const createTaskCard = (task) => {
  const card = document.createElement('article');
  card.className = `task-card ${task.isCompleted ? 'completed' : ''}`;

  const statusText = task.isCompleted ? 'Completed' : 'Pending';
  const statusClass = task.isCompleted ? 'status-completed' : 'status-pending';

  card.innerHTML = `
    <div class="task-meta">
      <h3 class="task-title">${task.title}</h3>
      <p class="task-text">${task.description || 'No description provided.'}</p>
    </div>
    <div class="task-footer">
      <div class="task-checkbox">
        <input type="checkbox" id="toggle-${task.id}" ${task.isCompleted ? 'checked' : ''} />
        <label for="toggle-${task.id}">Mark as done</label>
      </div>
      <span class="status-badge ${statusClass}">${statusText}</span>
      <div class="task-actions">
        <button class="btn btn-secondary" data-action="edit" data-id="${task.id}">Edit</button>
        <button class="btn btn-secondary" data-action="delete" data-id="${task.id}">Delete</button>
      </div>
    </div>
  `;

  const checkbox = card.querySelector('input[type="checkbox"]');
  checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

  const editButton = card.querySelector('[data-action="edit"]');
  const deleteButton = card.querySelector('[data-action="delete"]');

  editButton.addEventListener('click', () => openEditModal(task));
  deleteButton.addEventListener('click', () => removeTask(task.id));

  return card;
};

const updateStats = (tasks) => {
  getElement('stat-total').textContent = tasks.length;
  getElement('stat-completed').textContent = tasks.filter((task) => task.isCompleted).length;
  getElement('stat-pending').textContent = tasks.filter((task) => !task.isCompleted).length;
};

const renderTasks = () => {
  const list = getElement('todo-list');
  list.innerHTML = '';

  const tasks = getCurrentUserTasks();
  updateStats(tasks);

  if (tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No tasks yet. Add your first task to get started.';
    list.appendChild(empty);
    return;
  }

  const sortedTasks = tasks.sort((a, b) => (a.isCompleted === b.isCompleted ? 0 : a.isCompleted ? 1 : -1));
  sortedTasks.forEach((task) => {
    list.appendChild(createTaskCard(task));
  });
};

const resetForm = () => {
  getElement('todo-title').value = '';
  getElement('todo-description').value = '';
};

const addTask = (event) => {
  event.preventDefault();

  const title = getElement('todo-title').value.trim();
  const description = getElement('todo-description').value.trim();

  if (!title) {
    displayMessage('Task title is required.', 'error');
    return;
  }

  const currentUser = getCurrentUser();
  const tasks = getCurrentUserTasks();

  const newTask = {
    id: createId(),
    title,
    description,
    isCompleted: false,
    userId: currentUser.id,
  };

  saveTaskList([...tasks, newTask]);
  displayMessage('Task created successfully.', 'success');
  resetForm();
  renderTasks();
};

const toggleTaskCompletion = (taskId) => {
  const tasks = getCurrentUserTasks().map((task) => {
    if (task.id === taskId) {
      return { ...task, isCompleted: !task.isCompleted };
    }
    return task;
  });

  saveTaskList(tasks);
  renderTasks();
};

const removeTask = (taskId) => {
  if (!window.confirm('Are you sure you want to delete this task?')) {
    return;
  }

  const tasks = getCurrentUserTasks().filter((task) => task.id !== taskId);
  saveTaskList(tasks);
  displayMessage('Task deleted successfully.', 'success');
  renderTasks();
};

const openEditModal = (task) => {
  const modal = getElement('modal');
  const editTitle = getElement('edit-title');
  const editDescription = getElement('edit-description');

  editTitle.value = task.title;
  editDescription.value = task.description;

  modal.classList.remove('hidden');
  modal.dataset.editId = task.id;
};

const closeModal = () => {
  const modal = getElement('modal');
  modal.classList.add('hidden');
  modal.dataset.editId = '';
};

const saveTaskEdit = (event) => {
  event.preventDefault();
  const modal = getElement('modal');
  const taskId = modal.dataset.editId;
  const title = getElement('edit-title').value.trim();
  const description = getElement('edit-description').value.trim();

  if (!title) {
    displayMessage('Task title cannot be empty.', 'error');
    return;
  }

  const tasks = getCurrentUserTasks().map((task) => {
    if (task.id === taskId) {
      return { ...task, title, description };
    }
    return task;
  });

  saveTaskList(tasks);
  displayMessage('Task updated successfully.', 'success');
  closeModal();
  renderTasks();
};

const setupDashboard = () => {
  mountUserEmail();

  const form = getElement('todo-form');
  form.addEventListener('submit', addTask);

  const cancelButton = getElement('cancel-edit');
  cancelButton.addEventListener('click', closeModal);

  const editForm = getElement('edit-form');
  editForm.addEventListener('submit', saveTaskEdit);

  setupLogout();
  renderTasks();
};

export { setupDashboard };
