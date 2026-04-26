const STORAGE_KEY = 'dashboard:layout';

/**
 * Управляющий класс. Хранит коллекцию виджетов, отвечает за сетку,
 * добавление, удаление, восстановление между сессиями.
 */
export class Dashboard {
  constructor({ root, registry, defaults = [] }) {
    this.root = root;
    this.registry = registry;
    this.defaults = defaults;
    this.widgets = new Map();
    this._emptyEl = root.querySelector('[data-empty]');

    this._restore();
  }

  /**
   * Создаёт виджет указанного типа.
   * @param {string} type — ключ из registry
   * @param {object} [options] — { id, title } для восстановления
   * @returns {string} id созданного виджета
   */
  addWidget(type, options = {}) {
    const WidgetClass = this.registry[type];
    if (!WidgetClass) {
      throw new Error(`Unknown widget type: ${type}`);
    }

    const widget = new WidgetClass({
      title: options.title ?? this._defaultTitleFor(type),
      id: options.id,
      type,
    });
    widget.onClose = (id) => this.removeWidget(id);

    const element = widget.render();
    this.widgets.set(widget.id, widget);
    this.root.appendChild(element);

    this._updateEmptyState();
    if (!options._restoring) this._persist();

    return widget.id;
  }

  removeWidget(id) {
    const widget = this.widgets.get(id);
    if (!widget) return;
    widget.destroy();
    this.widgets.delete(id);
    this._updateEmptyState();
    this._persist();
  }

  _persist() {
    const layout = Array.from(this.widgets.values()).map((w) => ({
      id: w.id,
      type: w.type,
    }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    } catch {
      /* localStorage может быть недоступен — терпимо игнорируем */
    }
  }

  _restore() {
    let layout = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) layout = JSON.parse(raw);
    } catch {
      layout = null;
    }

    const isFirstVisit = !Array.isArray(layout);
    const list = isFirstVisit
      ? this.defaults.map((type) => ({ type }))
      : layout;

    list.forEach(({ id, type }) => {
      if (this.registry[type]) {
        this.addWidget(type, { id, _restoring: true });
      }
    });

    if (isFirstVisit && this.widgets.size > 0) {
      this._persist();
    }
  }

  _updateEmptyState() {
    if (!this._emptyEl) return;
    this._emptyEl.hidden = this.widgets.size > 0;
  }

  _defaultTitleFor(type) {
    return {
      todo: 'Задачи',
      quote: 'Цитата дня',
      weather: 'Погода',
      currency: 'Курсы валют',
    }[type] ?? type;
  }
}
