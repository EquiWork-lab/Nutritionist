-- ==========================================================================
--  Supabase schema — run in the Supabase SQL editor of EACH project.
--  Portable & idempotent: create table if not exists; drop-then-create for
--  policies. Re-run safely on a fresh Supabase project (see MIGRATION.md).
-- ==========================================================================

-- Products / subscription tiers offered on the site.
create table if not exists public.products (
  id            text primary key,
  name          text not null,
  description   text,
  price_minor   integer not null,          -- kopecks; 22000 = 220.00 BYN
  currency      text not null default 'BYN',
  recurring     boolean not null default false,
  interval      text,                      -- 'month' when recurring
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Clients / leads (the mini-CRM).
create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid references auth.users(id) on delete set null,
  name          text,
  email         text,
  phone         text,
  plan          text,
  status        text not null default 'lead',   -- lead | active | paused | churned
  notes         text,
  created_at    timestamptz not null default now()
);

-- Subscriptions / orders.
create table if not exists public.subscriptions (
  id                uuid primary key default gen_random_uuid(),
  client_id         uuid references public.clients(id) on delete cascade,
  product_id        text references public.products(id),
  order_id          text unique not null,        -- our tracking_id
  status            text not null default 'pending', -- pending|active|failed|canceled
  provider          text,                        -- bepaid | webpay | mock
  provider_ref      text,                        -- gateway transaction id
  recurring_token   text,                        -- card token for auto-charges
  amount_minor      integer,
  currency          text default 'BYN',
  current_period_end timestamptz,
  created_at        timestamptz not null default now()
);

-- Booking requests from the /book page.
create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid,
  name          text,
  email         text,
  preferred_at  timestamptz,
  note          text,
  status        text default 'requested',
  created_at    timestamptz default now()
);

-- Intake questionnaires submitted before a consultation.
create table if not exists public.intake_forms (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid,
  name          text,
  email         text,
  goals         text,
  habits        text,
  restrictions  text,
  activity      text,
  notes         text,
  payload       jsonb,
  created_at    timestamptz default now()
);

-- Educational materials (library). Some are premium (subscribers only).
create table if not exists public.materials (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique,
  title         text,
  description   text,
  body          text,
  is_premium    boolean default false,
  created_at    timestamptz default now()
);

-- Seed materials (2 free, 1 premium). Idempotent via ON CONFLICT.
insert into public.materials (slug, title, description, body, is_premium) values
  (
    'balanced-plate',
    'Метод сбалансированной тарелки',
    'Простой ориентир для состава приёма пищи без подсчёта калорий.',
    'Разделите тарелку: половина — овощи и зелень, четверть — источник белка, четверть — сложные углеводы, плюс немного полезных жиров. Это не жёсткое правило, а спокойный ориентир на каждый день.',
    false
  ),
  (
    'gentle-habits',
    'Маленькие шаги в привычках питания',
    'Как менять рацион постепенно, без запретов и чувства вины.',
    'Выберите одну привычку на пару недель — например, стакан воды до завтрака или овощи в каждый обед. Небольшие устойчивые изменения работают лучше резких ограничений.',
    false
  ),
  (
    'premium-meal-planning',
    'Шаблон недельного планирования (премиум)',
    'Пошаговый шаблон планирования меню и списка покупок на неделю.',
    'Премиальный материал для подписчиков: структура планирования рациона на неделю, готовые чек-листы, шаблоны списка покупок и примеры сбалансированных дней. Материал носит информационный характер и не заменяет консультацию врача.',
    true
  )
on conflict (slug) do nothing;

-- ==========================================================================
--  Row Level Security. After this file, ALSO run supabase/rls-stage1.sql: it
--  closes bookings and intake_forms and removes direct access for the public
--  API roles. The server uses the service-role key, which bypasses RLS.
-- ==========================================================================
alter table public.clients enable row level security;
alter table public.subscriptions enable row level security;
