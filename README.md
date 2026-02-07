# TERRA - Интерактивное расписание мероприятий бизнес-школы

Современное веб-приложение для управления и просмотра расписания мероприятий бизнес-школы TERRA с недельным календарным видом, поиском и интеграцией с Supabase.

## Возможности

- **Недельный календарь** - интуитивное отображение мероприятий по дням недели
- **Поиск и фильтрация** - быстрый поиск по названию, спикеру, месту проведения
- **Фильтр по типам** - лекции, семинары, воркшопы, нетворкинг, конференции
- **Детальная информация** - модальное окно с полной информацией о мероприятии
- **Real-time обновления** - интеграция с Supabase для актуальных данных
- **Адаптивный дизайн** - работает на всех устройствах
- **Стиль TERRA** - фирменный дизайн с градиентами и световыми эффектами

## Технологии

- **React 18** - современная библиотека для UI
- **Vite** - быстрая сборка и разработка
- **Supabase** - backend-as-a-service для хранения данных
- **date-fns** - работа с датами и временем
- **CSS Variables** - кастомизируемая тема оформления

## Установка

1. Клонируйте репозиторий или скопируйте файлы проекта

2. Установите зависимости:
```bash
npm install
```

3. Создайте файл `.env` на основе `.env.example`:
```bash
cp .env.example .env
```

4. Добавьте ваши учетные данные Supabase в `.env`:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Настройка Supabase

1. Создайте проект на [supabase.com](https://supabase.com)

2. Создайте таблицу `events` с помощью SQL:

```sql
create table events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  speaker text,
  location text,
  event_type text check (event_type in ('lecture', 'seminar', 'workshop', 'networking', 'conference')),
  max_participants integer,
  current_participants integer default 0,
  created_at timestamptz default now()
);

-- Добавьте индексы для оптимизации
create index events_start_time_idx on events(start_time);
create index events_event_type_idx on events(event_type);
```

3. Вставьте тестовые данные (опционально):

```sql
insert into events (title, description, start_time, end_time, speaker, location, event_type, max_participants, current_participants)
values
  ('Основы предпринимательства', 'Введение в предпринимательскую деятельность', '2026-01-20 10:00:00+00', '2026-01-20 12:00:00+00', 'Иванов Петр Сергеевич', 'Аудитория 101', 'lecture', 50, 23),
  ('Практика управления проектами', 'Семинар по Agile и Scrum методологиям', '2026-01-21 14:00:00+00', '2026-01-21 16:00:00+00', 'Смирнова Анна Викторовна', 'Конференц-зал A', 'seminar', 30, 15),
  ('Создание бизнес-плана', 'Практический воркшоп по составлению бизнес-плана', '2026-01-22 11:00:00+00', '2026-01-22 13:00:00+00', 'Козлов Дмитрий Александрович', 'Коворкинг TERRA', 'workshop', 25, 12);
```

## Запуск проекта

### Режим разработки
```bash
npm run dev
```

Приложение будет доступно по адресу `http://localhost:5173`

### Сборка для продакшена
```bash
npm run build
```

### Предпросмотр production-сборки
```bash
npm run preview
```

## Структура проекта

```
business-school-schedule/
├── src/
│   ├── components/           # React компоненты
│   │   ├── WeeklyCalendar.jsx
│   │   ├── WeeklyCalendar.css
│   │   ├── SearchBar.jsx
│   │   ├── SearchBar.css
│   │   ├── EventModal.jsx
│   │   └── EventModal.css
│   ├── lib/                  # Библиотеки и утилиты
│   │   └── supabase.js      # Конфигурация Supabase
│   ├── App.jsx              # Главный компонент
│   ├── App.css              # Стили главного компонента
│   ├── index.css            # Глобальные стили
│   └── main.jsx             # Точка входа
├── .env.example             # Пример переменных окружения
├── package.json
└── README.md
```

## Использование без Supabase

Если у вас еще нет настроенного Supabase, приложение автоматически загрузит тестовые данные для демонстрации функционала. В консоли браузера появится сообщение о том, что используются мок-данные.

## Кастомизация

### Цветовая схема

Все цвета настраиваются через CSS-переменные в `src/index.css`:

```css
:root {
  --bg-primary: #0a0e27;        /* Основной фон */
  --bg-secondary: #0f1535;      /* Вторичный фон */
  --bg-tertiary: #1a2040;       /* Третичный фон */
  --accent-cyan: #00d4ff;       /* Основной акцент */
  --accent-blue: #4a90e2;       /* Вторичный акцент */
  --text-primary: #ffffff;      /* Основной текст */
  --text-secondary: #b8c5d6;    /* Вторичный текст */
  --border-color: rgba(0, 212, 255, 0.2);
  --glow-color: rgba(0, 212, 255, 0.4);
}
```

### Типы мероприятий

Добавьте новые типы в `src/App.jsx`:

```javascript
const EVENT_TYPES = [
  { value: 'lecture', label: 'Лекция' },
  { value: 'seminar', label: 'Семинар' },
  // Добавьте свои типы
  { value: 'webinar', label: 'Вебинар' }
]
```

И добавьте соответствующие стили в `src/components/WeeklyCalendar.css`.

## Лицензия

MIT

## Автор

Создано для бизнес-школы TERRA
