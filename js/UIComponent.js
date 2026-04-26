/**
 * Абстрактный базовый класс для всех виджетов дашборда.
 * Конкретные виджеты наследуются и переопределяют _renderBody().
 */
export class UIComponent {
  constructor({ title, id, type }) {
    this.id = id ?? UIComponent._generateId();
    this.title = title;
    this.type = type;
    this.element = null;
    this.body = null;
    this.onClose = null;
    this.controller = new AbortController();
  }

  static _generateId() {
    return globalThis.crypto?.randomUUID?.() ?? `w-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  get signal() {
    return this.controller.signal;
  }

  render() {
    if (this.element) return this.element;

    const article = document.createElement('article');
    article.className = 'widget';
    article.dataset.widgetId = this.id;
    article.dataset.widgetType = this.type;

    const header = document.createElement('header');
    header.className = 'widget__header';

    const titleEl = document.createElement('h2');
    titleEl.className = 'widget__title';
    titleEl.append(this._renderTitleIcon(), document.createTextNode(this.title));

    const actions = document.createElement('div');
    actions.className = 'widget__actions';

    const minimizeBtn = this._createIconButton('Свернуть', 'M3 10h14');
    minimizeBtn.addEventListener('click', () => this.minimize(), { signal: this.signal });

    const closeBtn = this._createIconButton('Закрыть', 'M5 5l10 10M15 5L5 15');
    closeBtn.addEventListener('click', () => this.close(), { signal: this.signal });

    actions.append(minimizeBtn, closeBtn);
    header.append(titleEl, actions);

    const body = document.createElement('div');
    body.className = 'widget__body';

    article.append(header, body);

    this.element = article;
    this.body = body;

    this._renderBody(body);

    return article;
  }

  /** Переопределяется наследниками. */
  _renderBody(_body) {
    throw new Error(`${this.constructor.name}._renderBody() must be implemented`);
  }

  /** Переопределяется наследниками для иконки в шапке (по умолчанию пустая). */
  _renderTitleIcon() {
    return document.createDocumentFragment();
  }

  destroy() {
    this.controller.abort();
    this.element?.remove();
    this.element = null;
    this.body = null;
  }

  minimize() {
    if (!this.element) return;
    const collapsed = this.element.classList.toggle('is-collapsed');
    this.element.querySelector('[data-action="minimize"]')?.setAttribute('aria-expanded', String(!collapsed));
  }

  close() {
    this.onClose?.(this.id);
  }

  _createIconButton(label, pathD) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--icon';
    btn.setAttribute('aria-label', label);
    btn.dataset.action = label === 'Закрыть' ? 'close' : 'minimize';
    btn.innerHTML = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${pathD}"/></svg>`;
    return btn;
  }

  /** Утилита для подклассов: создаёт SVG-иконку из path data. */
  static makeIcon(pathD, { className = '', strokeWidth = 1.6 } = {}) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    if (className) svg.setAttribute('class', className);
    svg.innerHTML = `<path d="${pathD}"/>`;
    return svg;
  }

  /** Утилита для подклассов: рендер состояния (loading/error). */
  _renderState(message, { variant = 'loading' } = {}) {
    const el = document.createElement('div');
    el.className = variant === 'error' ? 'widget__state widget__state--error' : 'widget__state';
    el.textContent = message;
    return el;
  }
}
