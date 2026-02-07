-- Создание таблицы events для расписания мероприятий TERRA
create table if not exists events (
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
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Добавляем индексы для оптимизации запросов
create index if not exists events_start_time_idx on events(start_time);
create index if not exists events_event_type_idx on events(event_type);
create index if not exists events_created_at_idx on events(created_at);

-- Функция для автоматического обновления updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Триггер для автоматического обновления updated_at
drop trigger if exists update_events_updated_at on events;
create trigger update_events_updated_at
  before update on events
  for each row
  execute function update_updated_at_column();

-- Тестовые данные (примеры мероприятий)
insert into events (title, description, start_time, end_time, speaker, location, event_type, max_participants, current_participants)
values
  (
    'Основы предпринимательства',
    'Введение в предпринимательскую деятельность. Рассмотрим основные принципы создания и развития бизнеса.',
    '2026-01-20 10:00:00+00',
    '2026-01-20 12:00:00+00',
    'Иванов Петр Сергеевич',
    'Аудитория 101',
    'lecture',
    50,
    23
  ),
  (
    'Практика управления проектами',
    'Семинар по Agile и Scrum методологиям. Практические кейсы и упражнения.',
    '2026-01-21 14:00:00+00',
    '2026-01-21 16:00:00+00',
    'Смирнова Анна Викторовна',
    'Конференц-зал A',
    'seminar',
    30,
    15
  ),
  (
    'Создание бизнес-плана',
    'Практический воркшоп по составлению бизнес-плана. Разработаем план для вашего стартапа.',
    '2026-01-22 11:00:00+00',
    '2026-01-22 13:00:00+00',
    'Козлов Дмитрий Александрович',
    'Коворкинг TERRA',
    'workshop',
    25,
    12
  ),
  (
    'Финансовый анализ предприятия',
    'Углубленное изучение методов финансового анализа и планирования.',
    '2026-01-23 09:00:00+00',
    '2026-01-23 11:30:00+00',
    'Попова Елена Игоревна',
    'Лекционный зал',
    'lecture',
    60,
    35
  ),
  (
    'Нетворкинг для стартапов',
    'Вечер знакомств для основателей стартапов. Обмен опытом и поиск партнеров.',
    '2026-01-24 18:00:00+00',
    '2026-01-24 20:00:00+00',
    'Новиков Алексей Михайлович',
    'Коворкинг TERRA',
    'networking',
    40,
    28
  ),
  (
    'Годовая конференция TERRA 2026',
    'Главное событие года! Лучшие спикеры, нетворкинг, презентация новых программ.',
    '2026-01-25 10:00:00+00',
    '2026-01-25 18:00:00+00',
    'Команда TERRA',
    'Главный конференц-зал',
    'conference',
    200,
    142
  ),
  (
    'Питч для инвесторов',
    'Воркшоп по подготовке эффективной презентации для инвесторов.',
    '2026-01-26 13:00:00+00',
    '2026-01-26 15:00:00+00',
    'Иванов Петр Сергеевич',
    'Онлайн (Zoom)',
    'workshop',
    35,
    18
  );

-- Включаем Row Level Security (RLS) для безопасности
alter table events enable row level security;

-- Политика: все могут читать события
create policy "Events are viewable by everyone"
  on events for select
  using (true);

-- Политика: только аутентифицированные пользователи могут создавать события
-- (настройте под ваши требования)
create policy "Authenticated users can create events"
  on events for insert
  with check (auth.role() = 'authenticated');

-- Политика: только аутентифицированные пользователи могут обновлять события
create policy "Authenticated users can update events"
  on events for update
  using (auth.role() = 'authenticated');

-- Политика: только аутентифицированные пользователи могут удалять события
create policy "Authenticated users can delete events"
  on events for delete
  using (auth.role() = 'authenticated');

-- Готово! Теперь таблица events настроена и заполнена тестовыми данными
