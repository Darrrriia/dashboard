# Дашборд UI-виджетов

Учебный проект — интерактивная панель управления UI-компонентами на чистом ООП.
Второе практическое задание по веб-дизайну.

**Автор:** Дарья Пищелина, СПбГУПТД, направление «Прикладная информатика в дизайне», группа 4-МЗ-4.

## Использование нейросети

- **Модель:** Claude Opus 4.7 (1M context) — Anthropic.
- **Что сделано с помощью AI:** архитектура классов (`UIComponent` + наследники), реализация всех виджетов, дизайн-токены и стили, интеграция с API (`open-meteo`, ЦБ РФ через `cbr-xml-daily.ru`), деплой через GitHub Actions, README.

Концепцию и состав виджетов выбирала пользователь, реализацию вела модель.

## Стек

- **HTML5 + современный CSS** (`@layer`, custom properties, Grid)
- **Vanilla JavaScript ES2022** (классы, модули, `AbortController`)
- **Vite** — сборщик и dev-сервер
- **GitHub Pages** через GitHub Actions — автодеплой при каждом пуше в `main`
- **Без внешних библиотек** — только нативные API браузера

## Виджеты

| Виджет | Источник данных |
|---|---|
| Задачи | `localStorage` (CRUD на свойстве класса) |
| Цитата дня | локальный массив в классе |
| Погода в Санкт-Петербурге | API `open-meteo.com` (без ключа) |
| Курсы валют ЦБ РФ | API `cbr-xml-daily.ru/daily_json.js` (без ключа, источник — Центральный банк РФ) |

## Архитектура

```
dashboard/
├── index.html              # Entry HTML
├── main.js                 # Точка входа: инициализация Dashboard и темы
├── js/
│   ├── UIComponent.js      # Абстрактный базовый класс
│   ├── Dashboard.js        # Управляющий класс (Map<id, widget>)
│   ├── ToDoWidget.js       # extends UIComponent
│   ├── QuoteWidget.js      # extends UIComponent
│   ├── WeatherWidget.js    # extends UIComponent (API)
│   └── CurrencyWidget.js   # extends UIComponent (API)
├── styles/
│   ├── main.css            # @layer декларация + импорты
│   ├── reset.css
│   ├── tokens.css          # Дизайн-токены (dark + light темы)
│   └── components.css      # Стили компонентов
├── public/
│   └── favicon.svg
├── vite.config.js
├── .github/workflows/
│   └── deploy.yml          # GitHub Actions → GitHub Pages
└── package.json
```

## Принципы ООП в проекте

- **Инкапсуляция** — внутреннее состояние каждого виджета (задачи, индекс цитаты, ответ API) хранится как свойство класса. Внешний код взаимодействует только через публичные методы.
- **Наследование** — `UIComponent` задаёт общий каркас (шапка с кнопками свернуть/закрыть, body), наследники переопределяют `_renderBody()` и `_renderTitleIcon()`.
- **Полиморфизм** — `Dashboard.addWidget(type)` создаёт виджет любого зарегистрированного типа единообразно через реестр конструкторов.
- **Принцип открытости/закрытости** — добавить новый виджет можно одной строкой в `main.js`, не меняя `Dashboard`.
- **Корректное удаление слушателей** — `AbortController` в базовом классе подписывает все обработчики виджета через `{ signal }`. Один вызов `controller.abort()` в `destroy()` отписывает их пакетно.

## Локальный запуск

```bash
npm install
npm run dev      # http://127.0.0.1:8765/dashboard/
npm run build    # сборка в dist/
npm run preview  # запустить собранную версию локально
```

## Деплой на GitHub Pages

1. Создать публичный репозиторий на GitHub. Имя по умолчанию — `dashboard` (если другое — поменять одну строку в `vite.config.js`, переменная `REPO_BASE`).
2. Инициализировать git, закоммитить, запушить:
   ```bash
   git init
   git add .
   git commit -m "Initial dashboard"
   git branch -M main
   git remote add origin https://github.com/<your-username>/dashboard.git
   git push -u origin main
   ```
3. На GitHub: **Settings → Pages → Source = «GitHub Actions»**.
4. Workflow `Deploy to GitHub Pages` соберёт проект и опубликует. Через ~1 минуту сайт будет доступен по адресу `https://<your-username>.github.io/dashboard/`.

При каждом следующем пуше в `main` сайт обновляется автоматически.
