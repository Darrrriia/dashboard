import { UIComponent } from './UIComponent.js';

const ICON = 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11';
const ICON_DELETE = 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6';

export class ToDoWidget extends UIComponent {
  constructor(config) {
    super(config);
    this._storageKey = `dashboard:todo:${this.id}`;
    this.tasks = this._loadTasks();
  }

  _renderTitleIcon() {
    const icon = UIComponent.makeIcon(ICON, { className: 'widget__title-icon' });
    return icon;
  }

  _renderBody(body) {
    const form = document.createElement('form');
    form.className = 'todo__form';
    form.noValidate = true;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todo__input';
    input.placeholder = 'Новая задача...';
    input.maxLength = 120;
    input.required = true;
    input.setAttribute('aria-label', 'Текст задачи');

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn--primary';
    submitBtn.textContent = 'Добавить';

    form.append(input, submitBtn);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      this._addTask(value);
      input.value = '';
      input.focus();
    }, { signal: this.signal });

    const list = document.createElement('ul');
    list.className = 'todo__list';
    list.setAttribute('aria-label', 'Список задач');

    list.addEventListener('click', (event) => {
      const target = event.target;
      const item = target.closest('[data-task-id]');
      if (!item) return;
      const taskId = item.dataset.taskId;
      if (target.closest('[data-action="delete"]')) {
        this._deleteTask(taskId);
      }
    }, { signal: this.signal });

    list.addEventListener('change', (event) => {
      const checkbox = event.target;
      if (!checkbox.matches('.todo__check')) return;
      const item = checkbox.closest('[data-task-id]');
      if (!item) return;
      this._toggleTask(item.dataset.taskId);
    }, { signal: this.signal });

    const empty = document.createElement('p');
    empty.className = 'todo__empty';
    empty.textContent = 'Пока пусто. Добавь первую задачу.';

    const count = document.createElement('p');
    count.className = 'todo__count';

    body.append(form, empty, list, count);

    this._listEl = list;
    this._emptyEl = empty;
    this._countEl = count;

    this._renderTasks();
  }

  _addTask(text) {
    this.tasks.push({
      id: UIComponent._generateId(),
      text,
      done: false,
      createdAt: Date.now(),
    });
    this._save();
    this._renderTasks();
  }

  _deleteTask(taskId) {
    this.tasks = this.tasks.filter((t) => t.id !== taskId);
    this._save();
    this._renderTasks();
  }

  _toggleTask(taskId) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.done = !task.done;
    this._save();
    this._renderTasks();
  }

  _renderTasks() {
    if (!this._listEl) return;
    this._listEl.replaceChildren(...this.tasks.map((task) => this._createTaskItem(task)));

    const hasItems = this.tasks.length > 0;
    this._emptyEl.hidden = hasItems;
    this._listEl.hidden = !hasItems;

    if (hasItems) {
      const done = this.tasks.filter((t) => t.done).length;
      this._countEl.textContent = `Выполнено ${done} из ${this.tasks.length}`;
      this._countEl.hidden = false;
    } else {
      this._countEl.hidden = true;
    }
  }

  _createTaskItem(task) {
    const li = document.createElement('li');
    li.className = task.done ? 'todo__item is-done' : 'todo__item';
    li.dataset.taskId = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo__check';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', task.done ? 'Отменить выполнение' : 'Отметить выполненной');

    const text = document.createElement('span');
    text.className = 'todo__text';
    text.textContent = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn--icon todo__delete';
    deleteBtn.setAttribute('aria-label', 'Удалить задачу');
    deleteBtn.dataset.action = 'delete';
    deleteBtn.append(UIComponent.makeIcon(ICON_DELETE));

    li.append(checkbox, text, deleteBtn);
    return li;
  }

  _loadTasks() {
    try {
      const raw = localStorage.getItem(this._storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _save() {
    try {
      localStorage.setItem(this._storageKey, JSON.stringify(this.tasks));
    } catch {
      /* игнорируем — приватный режим/квота */
    }
  }

  destroy() {
    super.destroy();
    try {
      localStorage.removeItem(this._storageKey);
    } catch {
      /* игнорируем */
    }
  }
}
