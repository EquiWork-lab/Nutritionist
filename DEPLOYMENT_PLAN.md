# Nutritionist — план развёртывания и архитектура (Phase 1: тест)

Документ описывает, ЧТО будет сделано, ГДЕ и в каком порядке. Ничего из
существующего (включая `tt-mobile` и любые другие проекты) не затрагивается.
Всё создаётся с нуля, в изолированном окружении.

---

## 0. Гарантии изоляции (важнее всего)

- **Новый, отдельный Vercel-проект** — не связан ни с одним существующим.
  Свои переменные окружения, свой деплой, свой поддомен `*.vercel.app`.
- **Новый, отдельный Supabase-проект** — своя база Postgres, свой Auth.
  Ничего общего с другими базами.
- **Отдельный GitHub-репозиторий** — уже есть: `EquiWork-lab/Nutritionist`.
  Больше ни один репозиторий не трогается.
- **Платежи** — только тестовые (mock / sandbox). Реальных денег нет.
- **Я не выполняю команды на твоём компьютере и не пушу в GitHub.** Я собираю
  код в облаке, отдаю тебе архив/шаблоны, а инфраструктуру (Vercel/Supabase)
  создаёшь ты кликами — я даю точные значения и проверяю результат.

Кто чем владеет по фазам:

| Слой        | Phase 1 (тест, сейчас)         | Phase 2 (боевой, потом)          |
|-------------|--------------------------------|----------------------------------|
| GitHub      | EquiWork-lab/Nutritionist      | перенос в её аккаунт             |
| Хостинг     | новый Vercel-проект (твой)     | её Vercel/Render                 |
| БД + Auth   | новый Supabase-проект (твой)   | её Supabase                      |
| Платежи     | mock → bePaid sandbox          | её мерчант (bePaid/WEBPAY)       |
| Домен       | `nutritionist-…​.vercel.app`   | её домен (напр. annanutrition.by)|

Переезд в Phase 2 = новые аккаунты + новые значения env + redeploy. Ноль правок
в коде (подробно в `MIGRATION.md`).

---

## 1. Архитектура системы

```
Браузер
  │
  ▼
Next.js 16 (App Router)  ──► хостинг: НОВЫЙ Vercel-проект (Hobby, free)
  │   ├─ /                 лендинг (SSR/статик)
  │   ├─ /pricing          тарифы → POST /api/checkout
  │   ├─ /login            magic-link (Supabase Auth)
  │   ├─ /auth/callback    обмен кода на сессию
  │   ├─ /dashboard        мини-CRM (защищён)
  │   ├─ /api/checkout     создаёт заказ + старт оплаты
  │   ├─ /api/pay/webpay   подписанная форма WEBPAY
  │   └─ /api/webhooks/payments  подтверждение оплаты
  │
  ├──► Supabase (НОВЫЙ проект, free): Auth + Postgres + Storage
  │       таблицы: products, clients, subscriptions
  │
  └──► Payment provider (env-выбор): mock | bepaid | webpay
          bePaid = рекомендуется (рекуррент, ЕРИП внутри)
```

Ключ портируемости: всё, что привязано к аккаунту (ключи, БД, домен, платежи),
живёт только в переменных окружения (`.env` / Vercel env). Код — общий и чистый.

---

## 2. Где именно хостим (Phase 1)

- **Vercel**, план **Hobby (free)**. Создаётся **новый проект** под твоим
  Vercel-аккаунтом, имя например `nutritionist-test`.
- Framework preset: **Next.js** (Vercel определит сам). Root Directory: корень
  репозитория. Build/Output: по умолчанию.
- Production branch: `main`. На каждый PR — preview-деплой (изолированный URL).
- Домен на этом этапе: выданный `nutritionist-test.vercel.app`. Свой домен не
  подключаем.
- Честная оговорка: Vercel Hobby формально для некоммерческого использования.
  Для теста это ок. Для её боевого запуска в Phase 2 — либо Vercel Pro, либо
  Render (в репозитории уже лежит `render.yaml`).

Альтернатива хостингу — **Render (free)**, если хочешь именно его: тоже новый
изолированный web-service, конфиг уже готов. По умолчанию предлагаю Vercel как
родной для Next.js.

---

## 3. Дизайн (что выбрано и почему)

Направление: **modern editorial / Scandinavian wellness / premium personal
consulting**. Не клиника, не фитнес-тренер, не «розовый Instagram-блог». Образ:
умная современная женщина, которой доверяют организацию своего питания.

Токены (уже в коде, `app/globals.css`):

- Фон: молочный тёплый `#F6F3EE` (cream)
- Текст: графит `#24221F`
- Акцент: приглушённый шалфей `#7C8A6F` (sage) / тёмный `#5F6C54`
- Много воздуха, max-width ~1024px, крупные заголовки, мягкие карточки
  (rounded-2xl), кнопки-«пилюли», тонкие границы.

Типографика: сейчас системный sans (чтобы гарантированно собиралось). Рекомендую
апгрейд для editorial-ощущения: заголовки — серифный дисплей (напр. **Fraunces**
или **Libre Caslon**), тело — чистый sans (**Inter**). Подключается через
`next/font` без внешних запросов. Это опция — включу, если скажешь.

Экраны:

- **Home**: большой герой с портретом + заголовок «Еда должна помогать вам жить,
  а не управлять вашей жизнью», блок ценностей (3), «Как это работает» (4 шага),
  FAQ, форма заявки, футер с юридическим дисклеймером.
- **Pricing**: 3 тарифа (разовая консультация / месячное сопровождение / доступ
  к материалам), центральный выделен.
- **Login**: minimal, magic-link.
- **Dashboard**: плитки статистики (контакты, активные, лиды, MRR), форма
  добавления контакта, таблица клиентов, таблица подписок/заказов, кнопка выхода.

Самый сильный визуальный апгрейд — **живые профессиональные фото самой девушки**.
Пока стоят заглушки; когда будут фото — вставлю.

---

## 4. Платежи (детально)

Абстракция `PaymentProvider` (`lib/payments/`). Активный провайдер выбирается
переменной `PAYMENT_PROVIDER`. Поток:

```
/pricing → POST /api/checkout
   → пишем заказ (subscriptions, status=pending) в Supabase
   → provider.createCheckout() → redirect на оплату
   → клиент платит
   → провайдер шлёт webhook → /api/webhooks/payments
   → проверяем подпись, ставим status=active, сохраняем токен для автосписаний
   → редирект в /dashboard
```

Провайдеры:

- **mock** (по умолчанию): внутренний «успех» без всякого аккаунта — прогоняем
  весь флоу подписки end-to-end.
- **bePaid sandbox**: тестовые ключи, `PAYMENT_MODE=test`, реальных денег нет.
  Проверяем в т.ч. токенизацию карты для рекуррента. Рекомендуемый провайдер.
- **WEBPAY**: подписанная форма-POST (`/api/pay/webpay`), sandbox
  `securesandbox.webpay.by`. Подпись запроса SHA1, проверка уведомления MD5.
- **ЕРИП**: не отдельная интеграция — доступен как метод внутри bePaid/WEBPAY.

Юридический шлюз (обязательно до реальных платежей): реальный эквайринг
(bePaid/WEBPAY/ЕРИП) требует **ИП/юрлицо + расчётный счёт в белорусском банке**.
На **НПД** он недоступен — оплата на личный счёт, чек через приложение «Налог на
профессиональный доход». Поэтому: держим `mock`/sandbox, пока не появится нужный
статус и счёт. Помним про минимум НПД 45 BYN/мес с 01.07.2026. На сайте — никаких
медицинских формулировок, есть дисклеймер про врача.

---

## 5. Пошаговый план (кто что делает)

Ничего не начинаем без твоего «go». Инфраструктуру создаёшь ты (я не имею доступа
к твоим аккаунтам) — я даю точные значения и проверяю по факту.

### Шаг 1 — Supabase (новый проект)
- Ты: на supabase.com → New project → имя `nutritionist-test`, регион ближе к BY
  (напр. Frankfurt), задаёшь пароль БД.
- Ты: Settings → API → копируешь `Project URL`, `anon public`, `service_role`.
- Ты: SQL Editor → вставляешь `supabase/schema.sql` (уже в репо) → Run.
- Ты: Authentication → URL Configuration → добавляешь в Redirect URLs:
  `http://localhost:3000/auth/callback` и позже прод-URL.
- Я: даю точный шаблон `.env.local` (ниже), проверяю, что таблицы создались.

### Шаг 2 — локальный прогон + mock-тест
- Ты: `npm install` → `npm run dev` в `~/Desktop/nutritionist/Nutritionist`.
- Проверяем: вход по magic-link, /dashboard с реальными данными, форма заявки
  пишет лид, `PAYMENT_PROVIDER=mock` проводит «оплату» до дашборда.

### Шаг 3 — Vercel (новый проект, free)
- Ты: vercel.com → Add New → Project → импорт репо `EquiWork-lab/Nutritionist`
  → **новый** проект `nutritionist-test`.
- Ты: в Settings → Environment Variables вставляешь значения (таблица ниже).
- Ты: Deploy. Получаем `nutritionist-test.vercel.app`.
- Ты: в Supabase добавляешь этот URL + `/auth/callback` в Redirect URLs.
- Я: проверяю деплой по факту (открываю страницы, проверяю роуты).

### Шаг 4 — bePaid sandbox (тест оплат)
- Ты: регистрируешь sandbox-аккаунт bePaid, получаешь тестовые `shop_id` и
  `secret_key`.
- Ты: ставишь `PAYMENT_PROVIDER=bepaid`, `PAYMENT_MODE=test`, вставляешь ключи.
- Я: проверяю end-to-end оплату тестовой картой в sandbox, токенизацию.

### Шаг 5 — (опц.) WEBPAY sandbox
- Аналогично, если захочешь второй провайдер как резерв.

### Шаг 6 — Phase 2 (потом, её аккаунты)
- По `MIGRATION.md`: её Google → её Supabase/Vercel/ключи/домен → гасим твой
  Phase-1 проект. Ноль правок в коде.

---

## 6. Шаблоны

### 6.1 `.env.local` (локально) и Vercel env

```
# Публичный сайт
NEXT_PUBLIC_SITE_URL=http://localhost:3000        # на Vercel = https://<project>.vercel.app
NEXT_PUBLIC_BRAND_NAME=Anna Ivanova Nutrition

# Supabase (Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>       # только сервер, секрет

# Платежи
PAYMENT_PROVIDER=mock                              # mock | bepaid | webpay
PAYMENT_MODE=test                                  # test | live

# bePaid (когда дойдём до Шага 4)
BEPAID_SHOP_ID=
BEPAID_SECRET_KEY=
BEPAID_WEBHOOK_SECRET=

# WEBPAY (опц.)
WEBPAY_STORE_ID=
WEBPAY_SECRET_KEY=
WEBPAY_WEBHOOK_SECRET=
```

### 6.2 Vercel — переменные окружения (Production + Preview)

| Ключ                          | Значение                                   |
|-------------------------------|--------------------------------------------|
| NEXT_PUBLIC_SITE_URL          | https://nutritionist-test.vercel.app       |
| NEXT_PUBLIC_BRAND_NAME        | Anna Ivanova Nutrition                     |
| NEXT_PUBLIC_SUPABASE_URL      | из Supabase                                |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | из Supabase                                |
| SUPABASE_SERVICE_ROLE_KEY     | из Supabase (секрет)                       |
| PAYMENT_PROVIDER              | mock (потом bepaid)                        |
| PAYMENT_MODE                  | test                                       |

### 6.3 Supabase — что запустить
Файл `supabase/schema.sql` из репозитория (таблицы products, clients,
subscriptions + RLS). Redirect URLs: локальный и прод `/auth/callback`.

### 6.4 Vercel — настройки проекта
- Framework Preset: Next.js (авто)
- Root Directory: `/`
- Build Command / Output: по умолчанию
- Node.js: 20+ (авто)

---

## 7. Что я НЕ трогаю

- `tt-mobile` и любые другие репозитории/проекты — вообще.
- Существующие Vercel/Supabase проекты — не переиспользую, создаём новые.
- Твой компьютер — не выполняю на нём команды; ты кликаешь/деплоишь, я веду.

---

## 8. Резюме одним предложением

Изолированный новый стенд: новый Vercel-проект (free) + новый Supabase-проект
(free) + существующий репозиторий, платежи в mock/sandbox, editorial-дизайн, с
готовым планом переноса на её аккаунты в Phase 2 — ничего существующего не
затрагивается.
```
