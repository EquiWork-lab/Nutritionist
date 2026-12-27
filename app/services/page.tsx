import type { Metadata } from "next";
import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, Badge, Button } from "@/components/ui";

// -----------------------------------------------------------------------------
// Services / Форматы работы — static server-rendered catalogue of the three
// ways to work together: a one-off nutrition review, ongoing guidance, and a
// single focused consultation. Each card carries a category badge, a calm
// evidence-informed description, a "what's included" list and a format/duration
// meta line, closing on a per-service booking CTA. The ongoing-support card is
// featured (wine badge + lifted shadow + wine ring). No medical claims; the
// closing note keeps "не заменяет консультацию врача" verbatim in Russian.
// -----------------------------------------------------------------------------

type Service = {
  badge: string;
  featured?: boolean;
  title: string;
  desc: string;
  includes: string[];
  format: string;
  cta: string;
};

type Copy = {
  kicker: string;
  h1: string;
  lede: string;
  includesLabel: string;
  formatLabel: string;
  items: Service[];
  disclaimer: string;
  pricingPrompt: string;
  pricingLink: string;
};

const copy: Record<Locale, Copy> = {
  ru: {
    kicker: "Форматы работы",
    h1: "Как мы можем работать вместе",
    lede:
      "Три формата под разные задачи и темп. Начать можно с любого — на первой встрече мы вместе выберем то, что подходит именно вам.",
    includesLabel: "Что входит",
    formatLabel: "Формат",
    items: [
      {
        badge: "Разбор",
        title: "Разбор питания",
        desc:
          "Подробный анализ вашего рациона и привычек с опорой на доказательный подход. Мы посмотрим, что уже работает, и мягко наметим, что стоит скорректировать — без жёстких запретов и подсчёта каждой калории.",
        includes: [
          "Анкета и дневник питания заранее",
          "Встреча 60 минут онлайн",
          "Письменное резюме с рекомендациями",
        ],
        format: "Онлайн · 60 минут · единоразово",
        cta: "Записаться на разбор",
      },
      {
        badge: "Сопровождение",
        featured: true,
        title: "Сопровождение",
        desc:
          "Спокойная работа в вашем ритме на протяжении месяца. Мы вместе выстраиваем устойчивые привычки, а не разовую диету, и корректируем план по мере того, как меняется ваша жизнь.",
        includes: [
          "Стартовая консультация 60 минут",
          "Еженедельная поддержка в переписке",
          "Гибкая корректировка плана",
          "Доступ к материалам и чек-листам",
        ],
        format: "Онлайн · 4 недели · с обратной связью",
        cta: "Начать сопровождение",
      },
      {
        badge: "Консультация",
        title: "Разовая консультация",
        desc:
          "Короткая встреча под конкретный вопрос: разобрать один момент, сверить направление или задать вопросы. Подходит, когда нужен спокойный взгляд со стороны без долгого сопровождения.",
        includes: [
          "Встреча 45 минут онлайн",
          "Ответы на ваши вопросы",
          "Короткие заметки после встречи",
        ],
        format: "Онлайн · 45 минут · единоразово",
        cta: "Записаться на консультацию",
      },
    ],
    disclaimer:
      "Работа нутрициолога носит образовательный и поддерживающий характер и не заменяет консультацию врача. При необходимости я порекомендую обратиться к профильному специалисту.",
    pricingPrompt: "Стоимость и условия каждого формата —",
    pricingLink: "на странице цен",
  },
  en: {
    kicker: "Ways to work",
    h1: "How we can work together",
    lede:
      "Three formats for different goals and rhythms. You can start with any of them — on our first meeting we'll choose the one that fits you.",
    includesLabel: "What's included",
    formatLabel: "Format",
    items: [
      {
        badge: "Review",
        title: "Nutrition Review",
        desc:
          "A thorough look at your everyday eating and habits, grounded in an evidence-informed approach. We'll notice what already works and gently map what's worth adjusting — no strict bans, no counting every calorie.",
        includes: [
          "Questionnaire and food diary beforehand",
          "60-minute session online",
          "Written summary with recommendations",
        ],
        format: "Online · 60 minutes · one-off",
        cta: "Book a review",
      },
      {
        badge: "Ongoing",
        featured: true,
        title: "Ongoing Support",
        desc:
          "Calm work at your own pace across a month. Together we build steady habits rather than a one-time diet, adjusting the plan as your life changes along the way.",
        includes: [
          "60-minute starter consultation",
          "Weekly support by message",
          "Flexible plan adjustments",
          "Access to materials and checklists",
        ],
        format: "Online · 4 weeks · with feedback",
        cta: "Start ongoing support",
      },
      {
        badge: "Consultation",
        title: "Single Consultation",
        desc:
          "A short meeting for one specific question: to work through a single point, check your direction, or simply ask. A good fit when you want a calm outside perspective without a longer commitment.",
        includes: [
          "45-minute session online",
          "Answers to your questions",
          "Short notes after the meeting",
        ],
        format: "Online · 45 minutes · one-off",
        cta: "Book a consultation",
      },
    ],
    disclaimer:
      "A nutritionist's work is educational and supportive in nature and does not replace a doctor's consultation. Where needed, I'll recommend seeing the appropriate medical specialist.",
    pricingPrompt: "Pricing and terms for each format are",
    pricingLink: "on the pricing page",
  },
};

const kickerClass =
  "text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = copy[locale];
  return { title: t.h1 };
}

export default async function ServicesPage() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />

      <section className="mx-auto max-w-[1180px] px-6 pt-[72px] pb-24">
        {/* Header */}
        <div className="max-w-[640px]">
          <div className={kickerClass}>{t.kicker}</div>
          <h1 className="mt-4 font-[var(--font-display)] text-[44px] font-medium leading-[1.05] tracking-[-0.02em] text-[var(--color-graphite)]">
            {t.h1}
          </h1>
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--color-ink-muted)]">
            {t.lede}
          </p>
        </div>

        {/* Service cards — 2-up */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
          {t.items.map((sv: Service) => (
            <Card
              key={sv.title}
              highlight={sv.featured}
              className={`flex flex-col p-8 ${
                sv.featured ? "shadow-[var(--shadow-lift)]" : ""
              }`}
            >
              <div>
                <Badge variant={sv.featured ? "wine" : "sage"}>{sv.badge}</Badge>
              </div>

              <h3 className="mt-4 font-[var(--font-display)] text-[24px] font-medium text-[var(--color-graphite)]">
                {sv.title}
              </h3>

              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--color-ink-muted)]">
                {sv.desc}
              </p>

              <div className="mt-5 text-[13px] font-semibold uppercase tracking-[0.04em] text-[var(--color-ink-faint)]">
                {t.includesLabel}
              </div>
              <ul className="mt-3 flex flex-col gap-2.5">
                {sv.includes.map((inc: string, i: number) => (
                  <li key={i} className="flex gap-2.5 text-[14px] text-[var(--color-graphite)]">
                    <span aria-hidden className="text-[var(--color-sage)]">
                      ✓
                    </span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>

              {/* Format / duration meta */}
              <div className="mt-6 border-t border-[var(--color-line)] pt-4 text-[13px] text-[var(--color-ink-faint)]">
                <span className="font-medium text-[var(--color-ink-muted)]">
                  {t.formatLabel}:
                </span>{" "}
                {sv.format}
              </div>

              {/* Per-service CTA pinned to the card base */}
              <div className="mt-auto pt-6">
                <Button href="/book" variant={sv.featured ? "accent" : "sage"}>
                  {sv.cta}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Closing disclaimer + pricing link */}
        <div className="mt-14 max-w-[68ch] border-t border-[var(--color-line)] pt-8">
          <p className="text-[14px] leading-[1.65] text-[var(--color-ink-muted)]">
            {t.disclaimer}
          </p>
          <p className="mt-4 text-[15px] text-[var(--color-ink-muted)]">
            {t.pricingPrompt}{" "}
            <a
              href="/pricing"
              className="font-medium text-[var(--color-sage-dark)] underline decoration-[var(--color-line-strong)] underline-offset-4 hover:text-[var(--color-wine)] hover:decoration-[var(--color-wine)]"
            >
              {t.pricingLink}
            </a>
            .
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
