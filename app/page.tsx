import { submitLead } from "./actions";
import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button, Card, Field, Accordion, type AccordionItem } from "@/components/ui";

// Landing page. Copy follows the brand positioning: evidence-informed,
// calm, premium — NO medical claims (no "лечу / диагностирую / гарантирую").
type ValueItem = { title: string; text: string };
type StepItem = { n: string; title: string; text: string };
type LandingCopy = {
  kicker: string;
  h1: string;
  lede: string;
  ctaPrimary: string;
  ctaSecondary: string;
  trust: string;
  portraitChip: string;
  portraitLabel: string;
  valuesKicker: string;
  valuesTitle: string;
  values: ValueItem[];
  processKicker: string;
  processTitle: string;
  steps: StepItem[];
  quote: string;
  quoteAuthor: string;
  faqKicker: string;
  faqTitle: string;
  faqs: AccordionItem[];
  formKicker: string;
  formTitle: string;
  formText: string;
  fieldName: string;
  fieldEmail: string;
  fieldNote: string;
  submit: string;
};

const copy: Record<Locale, LandingCopy> = {
  ru: {
    kicker: "Nutritionist · Консультант по питанию",
    h1: "Еда должна помогать вам жить, а не управлять вашей жизнью.",
    lede:
      "Evidence-informed питание и персональное сопровождение. Без голодных диет, без запретов и без чувства вины — понятные изменения маленькими шагами.",
    ctaPrimary: "Выбрать формат",
    ctaSecondary: "Оставить заявку",
    trust:
      "Онлайн-сопровождение · Не заменяет консультацию врача",
    portraitChip: "Консультант по питанию",
    portraitLabel: "Портрет: тёплый естественный свет",
    valuesKicker: "Подход",
    valuesTitle: "Спокойно, по-честному и по вашему ритму",
    values: [
      {
        title: "Разбор, а не диагноз",
        text: "Помогаю проанализировать пищевые привычки, структуру рациона и образ жизни и составить понятную стратегию питания под вашу реальную жизнь.",
      },
      {
        title: "Маленькие шаги",
        text: "Никаких резких запретов. Постепенные изменения, которые встраиваются в ваш ритм и остаются с вами надолго.",
      },
      {
        title: "Честный подход",
        text: "Современный, спокойный, без псевдонауки и продажи БАДов. Понятно объясняю, почему рекомендую именно это.",
      },
    ],
    processKicker: "Процесс",
    processTitle: "Как это работает",
    steps: [
      { n: "01", title: "Заявка", text: "Оставляете заявку — коротко о цели и текущей ситуации." },
      { n: "02", title: "Разбор", text: "Смотрим рацион, привычки и образ жизни на созвоне." },
      { n: "03", title: "Стратегия", text: "Получаете понятный план маленьких шагов под вашу жизнь." },
      { n: "04", title: "Сопровождение", text: "Поддержка и корректировки, пока изменения не закрепятся." },
    ],
    quote:
      "«Устойчивое питание — это не сила воли, а понятная система, встроенная в вашу обычную жизнь.»",
    quoteAuthor: "— Анна Иванова, консультант по питанию",
    faqKicker: "Вопросы",
    faqTitle: "Частые вопросы",
    faqs: [
      { q: "Это диета?", a: "Нет. Мы не про запреты и голодание, а про устойчивые привычки и понятную структуру питания под вашу жизнь." },
      { q: "Вы ставите диагнозы и назначаете лечение?", a: "Нет. Работа нутрициолога не заменяет консультацию врача и не является медицинской услугой. При заболеваниях нужно обращаться к профильному специалисту." },
      { q: "Как проходит работа?", a: "Онлайн: разбор, письменная стратегия и сопровождение с корректировками. Форматы и цены — на странице «Цены»." },
    ],
    formKicker: "Заявка",
    formTitle: "Оставить заявку",
    formText:
      "Коротко расскажите о цели — свяжусь с вами и предложу подходящий формат работы.",
    fieldName: "Ваше имя",
    fieldEmail: "Email",
    fieldNote: "Ваша цель и текущая ситуация (по желанию)",
    submit: "Отправить заявку",
  },
  en: {
    kicker: "Nutritionist · Nutrition consultant",
    h1: "Food should help you live, not run your life.",
    lede:
      "Evidence-informed nutrition and personal guidance. No crash diets, no bans and no guilt — clear changes in small steps.",
    ctaPrimary: "Choose a format",
    ctaSecondary: "Send a request",
    trust:
      "Online guidance · Does not replace a doctor's consultation",
    portraitChip: "Nutrition consultant",
    portraitLabel: "Portrait: warm natural light",
    valuesKicker: "Approach",
    valuesTitle: "Calm, honest, and paced to your life",
    values: [
      {
        title: "Analysis, not a diagnosis",
        text: "I help you analyse your eating habits, the structure of your diet and lifestyle, and build a clear nutrition strategy for your real life.",
      },
      {
        title: "Small steps",
        text: "No abrupt bans. Gradual changes that fit your rhythm and stay with you for the long run.",
      },
      {
        title: "An honest approach",
        text: "Modern, calm, without pseudoscience or supplement sales. I clearly explain why I recommend what I recommend.",
      },
    ],
    processKicker: "Process",
    processTitle: "How it works",
    steps: [
      { n: "01", title: "Request", text: "You send a request — a short note about your goal and current situation." },
      { n: "02", title: "Review", text: "We look at your diet, habits and lifestyle on a call." },
      { n: "03", title: "Strategy", text: "You get a clear plan of small steps tailored to your life." },
      { n: "04", title: "Support", text: "Guidance and adjustments until the changes stick." },
    ],
    quote:
      "“Sustainable eating isn't willpower — it's a clear system built into your ordinary life.”",
    quoteAuthor: "— Anna Ivanova, nutrition consultant",
    faqKicker: "Questions",
    faqTitle: "Frequently asked questions",
    faqs: [
      { q: "Is this a diet?", a: "No. It's not about bans and starvation, but about sustainable habits and a clear nutrition structure for your life." },
      { q: "Do you diagnose and prescribe treatment?", a: "No. A nutritionist's work does not replace a doctor's consultation and is not a medical service. For medical conditions, please see a relevant specialist." },
      { q: "How does the work go?", a: "Online: a review, a written strategy and support with adjustments. Formats and prices are on the Pricing page." },
    ],
    formKicker: "Request",
    formTitle: "Send a request",
    formText:
      "Tell me briefly about your goal — I'll get in touch and suggest a suitable format.",
    fieldName: "Your name",
    fieldEmail: "Email",
    fieldNote: "Your goal and current situation (optional)",
    submit: "Send request",
  },
};

const kicker = "text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]";

export default async function Home() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      {/* Hero — 2-col (copy / portrait) */}
      <section className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-14 px-6 pb-12 pt-16 md:grid-cols-[1.15fr_1fr] md:pt-[72px]">
        <div className="min-w-0">
          <p className={`${kicker} mb-[18px]`}>{t.kicker}</p>
          <h1 className="mb-5 max-w-[11ch] font-[var(--font-display)] text-[40px] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--color-graphite)] md:text-[56px]">
            {t.h1}
          </h1>
          <p className="mb-8 max-w-[34ch] text-[20px] leading-[1.5] text-[var(--color-ink-muted)]">
            {t.lede}
          </p>
          <div className="mb-7 flex flex-wrap gap-[14px]">
            <Button href="/book" variant="accent">
              {t.ctaPrimary}
            </Button>
            <Button href="#contact" variant="outline">
              {t.ctaSecondary}
            </Button>
          </div>
          <p className="text-[13px] text-[var(--color-ink-faint)]">{t.trust}</p>
        </div>

        <div className="relative min-w-0">
          <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-cream-sunk)] p-6 text-center">
            <span className="text-[13px] text-[var(--color-ink-faint)]">{t.portraitLabel}</span>
          </div>
          <div className="absolute bottom-5 left-5 rounded-[var(--radius-pill)] border border-[var(--color-line)] bg-[var(--color-cream-raised)] px-[18px] py-[10px] text-[13px] font-medium text-[var(--color-graphite)] shadow-[var(--shadow-lift)]">
            {t.portraitChip}
          </div>
        </div>
      </section>

      {/* Values — 3-up, borderless, sage top-rule */}
      <section className="mx-auto max-w-[1180px] px-6 py-14">
        <p className={`${kicker} mb-[14px]`}>{t.valuesKicker}</p>
        <h2 className="mb-9 font-[var(--font-display)] text-[32px] font-medium text-[var(--color-graphite)]">
          {t.valuesTitle}
        </h2>
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 md:grid-cols-3">
          {t.values.map((v: ValueItem) => (
            <div key={v.title}>
              <div className="h-px w-8 bg-[var(--color-sage)]" />
              <h3 className="mb-2.5 mt-[18px] font-[var(--font-display)] text-[22px] font-medium text-[var(--color-graphite)]">
                {v.title}
              </h3>
              <p className="text-[16px] leading-[1.6] text-[var(--color-ink-muted)]">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Process — cream-sunk band, 4 steps */}
      <section className="mx-auto max-w-[1180px] px-6 py-4">
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-cream-sunk)] px-6 py-14 md:px-12">
          <p className={`${kicker} mb-[14px]`}>{t.processKicker}</p>
          <h2 className="mb-10 font-[var(--font-display)] text-[32px] font-medium text-[var(--color-graphite)]">
            {t.processTitle}
          </h2>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 md:grid-cols-4">
            {t.steps.map((s: StepItem) => (
              <div key={s.n}>
                <div className="mb-2 font-[var(--font-display)] text-[34px] leading-none text-[var(--color-sage-dark)]">
                  {s.n}
                </div>
                <h3 className="mb-2 text-[18px] font-semibold text-[var(--color-graphite)]">
                  {s.title}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[var(--color-ink-muted)]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Signature / quote strip — full-bleed sage-tint */}
      <section className="mt-14 bg-[var(--color-sage-tint)]">
        <div className="mx-auto max-w-[820px] px-6 py-[72px] text-center">
          <p className="mb-4 font-[var(--font-display)] text-[28px] font-medium italic leading-[1.4] text-[var(--color-graphite)]">
            {t.quote}
          </p>
          <div className="text-[14px] text-[var(--color-ink-faint)]">{t.quoteAuthor}</div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[820px] px-6 py-16">
        <p className={`${kicker} mb-[14px] text-center`}>{t.faqKicker}</p>
        <h2 className="mb-8 text-center font-[var(--font-display)] text-[32px] font-medium text-[var(--color-graphite)]">
          {t.faqTitle}
        </h2>
        <Accordion items={t.faqs} />
      </section>

      {/* Contact / lead form — 2-col band */}
      <section id="contact" className="mx-auto max-w-[1180px] px-6 pb-24 pt-4">
        <Card className="grid grid-cols-1 gap-12 p-8 md:grid-cols-2 md:p-12">
          <div>
            <p className={`${kicker} mb-[14px]`}>{t.formKicker}</p>
            <h2 className="mb-3.5 font-[var(--font-display)] text-[30px] font-medium text-[var(--color-graphite)]">
              {t.formTitle}
            </h2>
            <p className="text-[16px] leading-[1.6] text-[var(--color-ink-muted)]">{t.formText}</p>
          </div>
          <form action={submitLead} className="flex flex-col gap-[14px]">
            <Field label={t.fieldName} name="name" placeholder={t.fieldName} />
            <Field label={t.fieldEmail} name="email" type="email" required placeholder={t.fieldEmail} />
            <Field as="textarea" rows={3} label={t.fieldNote} name="note" placeholder={t.fieldNote} />
            <Button type="submit" variant="sage" className="mt-1 w-full">
              {t.submit}
            </Button>
          </form>
        </Card>
      </section>

      <SiteFooter />
    </main>
  );
}
