// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const todoList = document.getElementById('todo-list');
const taskCounter = document.getElementById('task-counter');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const emptyState = document.getElementById('empty-state');

// Application State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Initialize App
function init() {
    renderTasks();
}

// Save to LocalStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Add New Task
function addTask(e) {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now(),
        text: text,
        priority: prioritySelect.value,
        completed: false
    };

    tasks.unshift(newTask);
    saveTasks();
    todoInput.value = '';
    renderTasks();
}

// Toggle Task Completion
function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

// Delete Single Task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// Clear All Completed Tasks
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
}

// Update Remaining Task Counter
function updateCounter() {
    const remaining = tasks.filter(task => !task.completed).length;
    taskCounter.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} remaining`;
}

// Render Tasks Based on Active Filter
function renderTasks() {
    todoList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        emptyState.classList.add('visible');
    } else {
        emptyState.classList.remove('visible');
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `todo-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;

        const label = document.createElement('label');
        label.className = 'todo-content';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = task.text; // Uses textContent to prevent XSS

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        label.appendChild(checkbox);
        label.appendChild(span);
        li.appendChild(label);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
    });

    updateCounter();
}

// Event Listeners
todoForm.addEventListener('submit', addTask);
clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Start
init();
