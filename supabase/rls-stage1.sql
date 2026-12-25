-- ==========================================================================
--  Этап 1 — защита базы (RLS). Запускать в SQL-редакторе Supabase.
--  Часть A — для нынешнего рабочего сайта (есть сейчас).
--  Часть B — наперёд, для кабинета клиента (когда он появится; сейчас этих
--            таблиц в базе нет).
-- ==========================================================================

-- ------------------------------------------------------------------ ЧАСТЬ A
-- Главная защита базы клиентов сейчас — проверка владельца в приложении
-- (lib/auth.ts): кабинет-CRM читает служебным ключом, доступ только владельцу.
-- Ниже — второй рубеж на уровне базы: для таблиц с персональными данными,
-- которые читаются только со стороны сервера, закрываем доступ обычному
-- (клиентскому) входу. Служебный ключ эти правила обходит — это норма,
-- потому что к нему теперь ходит только владелец.

-- clients: уже включён RLS + политика «только своя строка» (оставляем).
alter table public.clients enable row level security;
drop policy if exists "clients self read" on public.clients;
create policy "clients self read"
  on public.clients for select
  using (auth.uid() = auth_user_id);

-- bookings / intake_forms: содержат контакты и ответы анкеты. Включаем RLS
-- без клиентских политик — значит обычный вход не читает их вовсе, только
-- сервер (служебный ключ). Это защищает от случайного чтения с клиента.
alter table public.bookings    enable row level security;
alter table public.intake_forms enable row level security;

-- subscriptions: RLS уже включён; политик нет → обычный вход ничего не читает,
-- только сервер. Оставляем как есть.
alter table public.subscriptions enable row level security;

-- ------------------------------------------------------------------ ЧАСТЬ B
-- Кабинет клиента (дневник веса, замеры, фото, самочувствие). Этих таблиц
-- сейчас НЕТ в базе — применить ВМЕСТЕ с выкладкой кабинета. Правило простое:
-- клиент видит и меняет только свои строки (user_id = auth.uid()).
-- Пример для одной таблицы — повторить для каждой.

-- create table if not exists public.weight_logs (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid not null references auth.users(id) on delete cascade,
--   value_kg numeric, logged_at timestamptz default now(),
--   created_at timestamptz default now()
-- );
-- alter table public.weight_logs enable row level security;
-- drop policy if exists "weight own" on public.weight_logs;
-- create policy "weight own" on public.weight_logs
--   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Повторить для: measurements, wellbeing_checkins, progress_photos (метаданные).

-- Фото — приватный бакет Storage (не public). Политика: пользователь видит
-- только свою папку <uid>/..., доступ по временной (signed) ссылке.
-- Выполнить после создания приватного бакета 'progress-photos':
-- drop policy if exists "photos own read"  on storage.objects;
-- create policy "photos own read" on storage.objects for select
--   using ( bucket_id = 'progress-photos'
--           and (storage.foldername(name))[1] = auth.uid()::text );
-- drop policy if exists "photos own write" on storage.objects;
-- create policy "photos own write" on storage.objects for insert
--   with check ( bucket_id = 'progress-photos'
--                and (storage.foldername(name))[1] = auth.uid()::text );
