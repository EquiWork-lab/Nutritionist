import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Accordion, type AccordionItem } from "@/components/ui";
import { PricingTiers, type Tier } from "./pricing-tiers";

// Products / subscription tiers. In a full build these come from the Supabase
// `products` table; here they are seeded so the checkout flow is testable.
const copy = {
  ru: {
    kicker: "Форматы работы",
    title: "Выберите свой ритм",
    lede:
      "Один формат под вашу задачу — от разовой встречи до спокойного месячного сопровождения. Оплата в тестовом режиме (mock); bePaid подключается через переменные окружения.",
    buy: "Оформить",
    buying: "Переход к оплате…",
    error: "Ошибка оплаты",
    recommended: "Рекомендую",
    reassurance:
      "Без автосписаний-сюрпризов: подписку можно отменить в любой момент, а первую встречу — перенести бесплатно за 24 часа.",
    faqTitle: "Вопросы об оплате",
    faq: [
      {
        q: "Как проходит оплата?",
        a: "Оплата картой через bePaid в защищённом окне. В демо-режиме используется тестовый шлюз — реальные деньги не списываются.",
      },
      {
        q: "Можно ли вернуть деньги?",
        a: "Разовую консультацию можно отменить и вернуть оплату не позднее чем за 24 часа до встречи. По сопровождению возвращается неиспользованная часть месяца.",
      },
      {
        q: "В каком формате проходят встречи?",
        a: "Онлайн, по видеосвязи. После встречи вы получаете письменное резюме и рекомендации, к которым можно вернуться в любой момент.",
      },
    ] as AccordionItem[],
    disclaimer:
      "Работа нутрициолога не заменяет консультацию врача. Оплата и выставление чека зависят от правового статуса (ИП / НПД) — см. README.",
    products: [
      {
        id: "single",
        name: "Разовая консультация",
        priceMinor: 8000,
        price: "80 BYN",
        period: "разово",
        desc: "Точечный разбор, когда нужен взгляд со стороны и понятные первые шаги.",
        recurring: false,
        features: ["60 минут онлайн", "Разбор рациона", "Письменное резюме"],
      },
      {
        id: "monthly",
        name: "Месячное сопровождение",
        priceMinor: 22000,
        price: "220 BYN",
        period: "в месяц",
        desc: "Регулярная поддержка и мягкая корректировка — для устойчивых изменений.",
        recurring: true,
        features: ["Стартовая консультация", "Еженедельная поддержка", "Корректировка плана"],
        highlight: true,
      },
      {
        id: "materials",
        name: "Доступ к материалам",
        priceMinor: 3500,
        price: "35 BYN",
        period: "в месяц",
        desc: "Библиотека разборов и шаблонов для самостоятельной работы в своём темпе.",
        recurring: true,
        features: ["Библиотека разборов", "Шаблоны и чек-листы", "Новые материалы каждый месяц"],
      },
    ] as Tier[],
  },
  en: {
    kicker: "Ways to work together",
    title: "Choose your rhythm",
    lede:
      "One format for your goal — from a single session to calm month-long guidance. Payment runs in test mode (mock); bePaid is wired up via environment variables.",
    buy: "Choose",
    buying: "Going to checkout…",
    error: "Payment error",
    recommended: "Recommended",
    reassurance:
      "No surprise charges: cancel a subscription any time, and reschedule your first session free of charge up to 24 hours ahead.",
    faqTitle: "Payment questions",
    faq: [
      {
        q: "How does payment work?",
        a: "By card through bePaid in a secure window. In demo mode a test gateway is used — no real money is charged.",
      },
      {
        q: "Can I get a refund?",
        a: "A one-off consultation can be cancelled and refunded no later than 24 hours before the session. For guidance, the unused part of the month is refunded.",
      },
      {
        q: "What format are the sessions?",
        a: "Online, over video. After each session you receive a written summary and recommendations you can return to any time.",
      },
    ] as AccordionItem[],
    disclaimer:
      "A nutritionist's work does not replace a doctor's consultation. Payment and receipts depend on legal status (sole trader / self-employed) — see README.",
    products: [
      {
        id: "single",
        name: "One-off consultation",
        priceMinor: 8000,
        price: "80 BYN",
        period: "one-time",
        desc: "A focused review when you need an outside view and clear first steps.",
        recurring: false,
        features: ["60 minutes online", "Diet review", "Written summary"],
      },
      {
        id: "monthly",
        name: "Monthly guidance",
        priceMinor: 22000,
        price: "220 BYN",
        period: "per month",
        desc: "Regular support and gentle adjustments — for changes that actually last.",
        recurring: true,
        features: ["Starter consultation", "Weekly support", "Plan adjustments"],
        highlight: true,
      },
      {
        id: "materials",
        name: "Materials access",
        priceMinor: 3500,
        price: "35 BYN",
        period: "per month",
        desc: "A library of reviews and templates to work through at your own pace.",
        recurring: true,
        features: ["Library of reviews", "Templates and checklists", "New materials every month"],
      },
    ] as Tier[],
  },
} as const;

export default async function Pricing() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />

      <section className="mx-auto max-w-[1180px] px-6 py-[72px]">
        <div className="mx-auto mb-12 max-w-[640px] text-center">
          <div className="mb-3.5 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]">
            {t.kicker}
          </div>
          <h1 className="font-[var(--font-display)] text-[44px] font-medium leading-[1.05] text-[var(--color-graphite)]">
            {t.title}
          </h1>
          <p className="mt-3.5 text-[18px] leading-[1.55] text-[var(--color-ink-muted)]">
            {t.lede}
          </p>
        </div>

        <PricingTiers
          products={t.products as Tier[]}
          buyLabel={t.buy}
          buyingLabel={t.buying}
          errorLabel={t.error}
          recommendedLabel={t.recommended}
        />

        <p className="mx-auto mt-8 max-w-[640px] text-center text-[14px] leading-[1.6] text-[var(--color-ink-muted)]">
          {t.reassurance}
        </p>

        <div className="mx-auto mt-16 max-w-[720px]">
          <h2 className="mb-5 font-[var(--font-display)] text-[26px] font-medium text-[var(--color-graphite)]">
            {t.faqTitle}
          </h2>
          <Accordion items={t.faq as AccordionItem[]} />
        </div>

        <p className="mx-auto mt-12 max-w-[720px] text-[12px] leading-[1.6] text-[var(--color-ink-faint)]">
          {t.disclaimer}
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
