import { Dashboard } from './js/Dashboard.js';
import { ToDoWidget } from './js/ToDoWidget.js';
import { QuoteWidget } from './js/QuoteWidget.js';
import { WeatherWidget } from './js/WeatherWidget.js';
import { CurrencyWidget } from './js/CurrencyWidget.js';

const THEME_STORAGE_KEY = 'dashboard:theme';

function setupTheme() {
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  let current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  toggle.setAttribute('aria-pressed', String(current === 'light'));

  toggle.addEventListener('click', () => {
    current = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = current;
    toggle.setAttribute('aria-pressed', String(current === 'light'));
    try {
      localStorage.setItem(THEME_STORAGE_KEY, current);
    } catch {
      /* приватный режим — игнорируем */
    }
  });
}

function setupDashboard() {
  const root = document.querySelector('[data-dashboard-root]');
  if (!root) return;

  const dashboard = new Dashboard({
    root,
    registry: {
      todo: ToDoWidget,
      quote: QuoteWidget,
      weather: WeatherWidget,
      currency: CurrencyWidget,
    },
    defaults: ['todo', 'quote', 'weather', 'currency'],
  });

  document.querySelectorAll('[data-add-widget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.addWidget;
      if (type) dashboard.addWidget(type);
    });
  });
}

setupTheme();
setupDashboard();
