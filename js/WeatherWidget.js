import { UIComponent } from './UIComponent.js';

const ICON = 'M17 18a4 4 0 0 0 0-8 6 6 0 0 0-11.5-2A4.5 4.5 0 0 0 6 18z';
const ICON_REFRESH = 'M3 12a9 9 0 0 1 15.5-6.3M21 4v5h-5M21 12a9 9 0 0 1-15.5 6.3M3 20v-5h5';

const SPB_COORDS = { latitude: 59.94, longitude: 30.31 };
const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

/** WMO weather codes → текстовое описание + emoji-иконка. Источник: open-meteo.com */
const WEATHER_CODES = {
  0:  { label: 'Ясно',                emoji: '☀️' },
  1:  { label: 'В основном ясно',     emoji: '🌤️' },
  2:  { label: 'Переменная облачность', emoji: '⛅' },
  3:  { label: 'Облачно',             emoji: '☁️' },
  45: { label: 'Туман',               emoji: '🌫️' },
  48: { label: 'Изморозь',            emoji: '🌫️' },
  51: { label: 'Лёгкая морось',       emoji: '🌦️' },
  53: { label: 'Морось',              emoji: '🌦️' },
  55: { label: 'Сильная морось',      emoji: '🌦️' },
  61: { label: 'Небольшой дождь',     emoji: '🌧️' },
  63: { label: 'Дождь',               emoji: '🌧️' },
  65: { label: 'Сильный дождь',       emoji: '🌧️' },
  71: { label: 'Небольшой снег',      emoji: '🌨️' },
  73: { label: 'Снег',                emoji: '🌨️' },
  75: { label: 'Сильный снег',        emoji: '❄️' },
  77: { label: 'Снежная крупа',       emoji: '🌨️' },
  80: { label: 'Ливень',              emoji: '🌧️' },
  81: { label: 'Сильный ливень',      emoji: '⛈️' },
  82: { label: 'Очень сильный ливень', emoji: '⛈️' },
  85: { label: 'Снегопад',            emoji: '🌨️' },
  86: { label: 'Сильный снегопад',    emoji: '❄️' },
  95: { label: 'Гроза',               emoji: '⛈️' },
  96: { label: 'Гроза с градом',      emoji: '⛈️' },
  99: { label: 'Сильная гроза',       emoji: '⛈️' },
};

export class WeatherWidget extends UIComponent {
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
    this._bodyEl.replaceChildren(this._renderState('Загружаем погоду...'));

    const url = new URL(ENDPOINT);
    url.searchParams.set('latitude', SPB_COORDS.latitude);
    url.searchParams.set('longitude', SPB_COORDS.longitude);
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code');
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('wind_speed_unit', 'ms');

    try {
      const response = await fetch(url, { signal: this.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      this._renderData(data.current);
    } catch (error) {
      if (error.name === 'AbortError') return;
      this._renderError();
    }
  }

  _renderData(current) {
    if (!this._bodyEl) return;

    const code = WEATHER_CODES[current.weather_code] ?? { label: 'Неизвестно', emoji: '❓' };

    const main = document.createElement('div');
    main.className = 'weather__main';

    const emoji = document.createElement('div');
    emoji.className = 'weather__icon';
    emoji.style.fontSize = '3rem';
    emoji.style.lineHeight = '1';
    emoji.textContent = code.emoji;
    emoji.setAttribute('aria-hidden', 'true');

    const block = document.createElement('div');
    const temp = document.createElement('div');
    temp.className = 'weather__temp';
    temp.textContent = `${Math.round(current.temperature_2m)}°`;
    const condition = document.createElement('div');
    condition.className = 'weather__condition';
    condition.textContent = code.label;
    block.append(temp, condition);

    main.append(emoji, block);

    const details = document.createElement('div');
    details.className = 'weather__details';
    details.append(
      this._renderDetail('Влажность', `${current.relative_humidity_2m}%`),
      this._renderDetail('Ветер', `${current.wind_speed_10m.toFixed(1)} м/с`),
    );

    const city = document.createElement('div');
    city.className = 'weather__city';
    city.textContent = 'Санкт-Петербург';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'btn btn--ghost';
    refreshBtn.append(UIComponent.makeIcon(ICON_REFRESH), document.createTextNode('Обновить'));
    refreshBtn.style.alignSelf = 'flex-start';
    refreshBtn.addEventListener('click', () => this._fetchAndRender(), { signal: this.signal });

    this._bodyEl.replaceChildren(main, details, city, refreshBtn);
  }

  _renderDetail(label, value) {
    const wrap = document.createElement('div');
    wrap.className = 'weather__detail';
    const labelEl = document.createElement('span');
    labelEl.className = 'weather__detail-label';
    labelEl.textContent = label;
    const valueEl = document.createElement('span');
    valueEl.className = 'weather__detail-value';
    valueEl.textContent = value;
    wrap.append(labelEl, valueEl);
    return wrap;
  }

  _renderError() {
    if (!this._bodyEl) return;
    const wrap = document.createElement('div');
    wrap.className = 'widget__state widget__state--error';
    const msg = document.createElement('p');
    msg.textContent = 'Не удалось загрузить погоду';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn--ghost';
    retry.textContent = 'Повторить';
    retry.addEventListener('click', () => this._fetchAndRender(), { signal: this.signal });
    wrap.append(msg, retry);
    this._bodyEl.replaceChildren(wrap);
  }
}
