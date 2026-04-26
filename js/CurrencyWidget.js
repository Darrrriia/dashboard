import { UIComponent } from './UIComponent.js';

const ICON = 'M12 2v20M17 6.5C17 4.567 14.761 3 12 3S7 4.567 7 6.5 9.239 9 12 9s5 1.567 5 3.5S14.761 15 12 15s-5-1.567-5-3.5M5 17h14';
const ICON_REFRESH = 'M3 12a9 9 0 0 1 15.5-6.3M21 4v5h-5M21 12a9 9 0 0 1-15.5 6.3M3 20v-5h5';

const ENDPOINT = 'https://www.cbr-xml-daily.ru/daily_json.js';
const CURRENCIES = [
  { code: 'USD', name: 'Доллар США',     symbol: '$' },
  { code: 'EUR', name: 'Евро',           symbol: '€' },
  { code: 'CNY', name: 'Китайский юань', symbol: '¥' },
];

export class CurrencyWidget extends UIComponent {
  constructor(config) {
    super(config);
  }

  _renderTitleIcon() {
    return UIComponent.makeIcon(ICON, { className: 'widget__title-icon' });
  }

  _renderBody(body) {
    this._bodyEl = body;
    this._fetchAndRender();
  }

  async _fetchAndRender() {
    this._bodyEl.replaceChildren(this._renderState('Загружаем курсы ЦБ РФ...'));

    try {
      const response = await fetch(ENDPOINT, { signal: this.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      this._renderData(data);
    } catch (error) {
      if (error.name === 'AbortError') return;
      this._renderError();
    }
  }

  _renderData(data) {
    if (!this._bodyEl) return;

    const list = document.createElement('ul');
    list.className = 'currency__list';

    for (const { code, name, symbol } of CURRENCIES) {
      const v = data.Valute?.[code];
      if (!v) continue;
      list.append(this._renderRow({ code, name, symbol, valute: v }));
    }

    const meta = document.createElement('div');
    meta.className = 'currency__meta';

    const updated = document.createElement('span');
    updated.className = 'currency__updated';
    updated.textContent = `Обновлено: ${this._formatDate(data.Date)}`;

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'btn btn--ghost';
    refreshBtn.append(UIComponent.makeIcon(ICON_REFRESH), document.createTextNode('Обновить'));
    refreshBtn.addEventListener('click', () => this._fetchAndRender(), { signal: this.signal });

    meta.append(updated, refreshBtn);

    this._bodyEl.replaceChildren(list, meta);
  }

  _renderRow({ code, name, symbol, valute }) {
    const li = document.createElement('li');
    li.className = 'currency__row';

    const left = document.createElement('div');
    left.className = 'currency__left';

    const symbolEl = document.createElement('span');
    symbolEl.className = 'currency__symbol';
    symbolEl.textContent = symbol;
    symbolEl.setAttribute('aria-hidden', 'true');

    const labels = document.createElement('div');
    const codeEl = document.createElement('div');
    codeEl.className = 'currency__code';
    codeEl.textContent = `${code}${valute.Nominal > 1 ? ` × ${valute.Nominal}` : ''}`;
    const nameEl = document.createElement('div');
    nameEl.className = 'currency__name';
    nameEl.textContent = name;
    labels.append(codeEl, nameEl);

    left.append(symbolEl, labels);

    const right = document.createElement('div');
    right.className = 'currency__right';

    const value = document.createElement('div');
    value.className = 'currency__value';
    value.textContent = `${this._formatNumber(valute.Value)} ₽`;

    const delta = valute.Value - valute.Previous;
    const trend = document.createElement('div');
    const sign = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
    trend.className = `currency__trend currency__trend--${sign}`;
    trend.textContent = sign === 'flat'
      ? '— без изменений'
      : `${sign === 'up' ? '↑' : '↓'} ${this._formatDelta(delta)}`;

    right.append(value, trend);

    li.append(left, right);
    return li;
  }

  _renderError() {
    if (!this._bodyEl) return;
    const wrap = document.createElement('div');
    wrap.className = 'widget__state widget__state--error';
    const msg = document.createElement('p');
    msg.textContent = 'Не удалось загрузить курсы';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn--ghost';
    retry.textContent = 'Повторить';
    retry.addEventListener('click', () => this._fetchAndRender(), { signal: this.signal });
    wrap.append(msg, retry);
    this._bodyEl.replaceChildren(wrap);
  }

  _formatNumber(n) {
    return n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  _formatDelta(delta) {
    const abs = Math.abs(delta);
    return abs.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  _formatDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }
}
