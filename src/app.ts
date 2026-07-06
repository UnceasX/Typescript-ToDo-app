import { Task } from './types';

const STORAGE_KEY = 'ts-todo-app.tasks';

type Filter = 'all' | 'active' | 'completed';

interface State {
  tasks: Task[];
  filter: Filter;
}

const state: State = {
  tasks: [],
  filter: 'all',
};

const taskInput = document.getElementById('taskInput') as HTMLInputElement;
const addButton = document.getElementById('addButton') as HTMLButtonElement;
const taskList = document.getElementById('taskList') as HTMLUListElement;
const emptyState = document.getElementById('emptyState') as HTMLElement;
const filterButtons = document.querySelectorAll<HTMLButtonElement>('.filter-btn');

function loadTasks(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '[]';
    const parsed = JSON.parse(raw);
    state.tasks = Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch (error) {
    state.tasks = [];
    // eslint-disable-next-line no-console
    console.error('Unable to load tasks:', error);
  }
}

function saveTasks(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function createTask(text: string): Task {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    completed: false,
  };
}

function addTask(): void {
  const text = taskInput.value.trim();

  if (!text) {
    taskInput.focus();
    return;
  }

  state.tasks.unshift(createTask(text));
  saveTasks();
  taskInput.value = '';
  render();
}

function toggleTask(id: string): void {
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function deleteTask(id: string): void {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

function getVisibleTasks(): Task[] {
  if (state.filter === 'completed') {
    return state.tasks.filter((task) => task.completed);
  }

  if (state.filter === 'active') {
    return state.tasks.filter((task) => !task.completed);
  }

  return state.tasks;
}

function render(): void {
  const visibleTasks = getVisibleTasks();

  if (!visibleTasks.length) {
    taskList.innerHTML = '';
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  taskList.innerHTML = visibleTasks
    .map(
      (task) => `
        <li class="task-item ${task.completed ? 'completed' : ''}">
          <label class="task-main">
            <input type="checkbox" ${task.completed ? 'checked' : ''} data-action="toggle" data-id="${task.id}" />
            <span class="task-text">${task.text}</span>
          </label>
          <button class="delete-btn" type="button" data-action="delete" data-id="${task.id}">
            Delete
          </button>
        </li>
      `
    )
    .join('');
}

addButton.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addTask();
  }
});

taskList.addEventListener('click', (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  const button = target.closest('button[data-action]') as HTMLButtonElement | null;
  const checkbox = target.closest('input[data-action]') as HTMLInputElement | null;

  if (button) {
    const { action, id } = button.dataset;
    if (action === 'delete' && id) {
      deleteTask(id);
    }
  }

  if (checkbox) {
    const { action, id } = checkbox.dataset;
    if (action === 'toggle' && id) {
      toggleTask(id);
    }
  }
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.dataset.filter as Filter;
    filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
    render();
  });
});

loadTasks();
render();
