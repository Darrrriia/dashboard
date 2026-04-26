import { UIComponent } from './UIComponent.js';

const ICON = 'M7 7h3a4 4 0 0 1 4 4v6H6v-6a4 4 0 0 1 4-4M14 7h3a4 4 0 0 1 4 4v6h-8v-6a4 4 0 0 1 4-4';
const ICON_REFRESH = 'M3 12a9 9 0 0 1 15.5-6.3M21 4v5h-5M21 12a9 9 0 0 1-15.5 6.3M3 20v-5h5';

const QUOTES = [
  { text: 'Дизайн — это не то, как вещь выглядит. Дизайн — это то, как она работает.', author: 'Стив Джобс' },
  { text: 'Простота — это высшая форма утончённости.', author: 'Леонардо да Винчи' },
  { text: 'Хороший дизайн очевиден. Великий дизайн — прозрачен.', author: 'Джо Спарано' },
  { text: 'Творчество — это интеллект, который веселится.', author: 'Альберт Эйнштейн' },
  { text: 'Когда дизайн и код встречаются, появляется магия.', author: 'Дональд Норман' },
  { text: 'Идеал достигнут не тогда, когда нечего добавить, а когда нечего убрать.', author: 'Антуан де Сент-Экзюпери' },
  { text: 'Лучший способ предсказать будущее — создать его.', author: 'Питер Друкер' },
  { text: 'Не бывает скучных проектов. Есть только скучные подходы к ним.', author: 'Дитер Рамс' },
  { text: 'Делайте проще, но не проще, чем нужно.', author: 'Альберт Эйнштейн' },
  { text: 'Детали — это не детали. Они и есть продукт.', author: 'Чарльз Имз' },
];

export class QuoteWidget extends UIComponent {
  constructor(config) {
    super(config);
    this._currentIndex = -1;
  }

  _renderTitleIcon() {
    return UIComponent.makeIcon(ICON, { className: 'widget__title-icon' });
  }

  _renderBody(body) {
    const figure = document.createElement('figure');
    figure.className = 'stack';
    figure.style.gap = 'var(--space-3)';

    const blockquote = document.createElement('blockquote');
    blockquote.className = 'quote__text';

    const caption = document.createElement('figcaption');
    caption.className = 'quote__author';

    figure.append(blockquote, caption);

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'btn btn--ghost quote__refresh';
    refreshBtn.append(UIComponent.makeIcon(ICON_REFRESH), document.createTextNode('Обновить'));

    refreshBtn.addEventListener('click', () => this._pickRandom(), { signal: this.signal });

    body.append(figure, refreshBtn);

    this._textEl = blockquote;
    this._authorEl = caption;

    this._pickRandom();
  }

  _pickRandom() {
    if (QUOTES.length === 0) return;
    let next;
    if (QUOTES.length === 1) {
      next = 0;
    } else {
      do {
        next = Math.floor(Math.random() * QUOTES.length);
      } while (next === this._currentIndex);
    }
    this._currentIndex = next;
    const quote = QUOTES[next];
    this._textEl.textContent = quote.text;
    this._authorEl.textContent = quote.author;
  }
}
