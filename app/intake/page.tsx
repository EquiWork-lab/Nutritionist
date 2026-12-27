import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Field, Button } from "@/components/ui";
import { submitIntake } from "./actions";

type ActivityOption = { value: string; label: string };

type IntakeCopy = {
  kicker: string;
  title: string;
  lede: string;
  secContacts: string;
  secGoal: string;
  secNutrition: string;
  secLifestyle: string;
  secHealth: string;
  name: string;
  email: string;
  goals: string;
  goalsPlaceholder: string;
  habits: string;
  habitsPlaceholder: string;
  restrictions: string;
  restrictionsPlaceholder: string;
  activity: string;
  activityOptions: ActivityOption[];
  notes: string;
  notesPlaceholder: string;
  privacyNote: string;
  submit: string;
  sentTitle: string;
  sentBody: string;
  backHome: string;
  disclaimer: string;
};

const copy: Record<Locale, IntakeCopy> = {
  ru: {
    kicker: "Анкета",
    title: "Анкета клиента",
    lede:
      "Расскажите немного о себе и своих привычках — это займёт 5–7 минут. Чем подробнее ответы, тем персональнее будет сопровождение.",
    secContacts: "Контакты",
    secGoal: "Цель",
    secNutrition: "Питание сейчас",
    secLifestyle: "Образ жизни",
    secHealth: "Здоровье-контекст",
    name: "Имя",
    email: "Email",
    goals: "Ваши цели",
    goalsPlaceholder:
      "Чего вы хотели бы достичь? Например: больше энергии, спокойные отношения с едой, регулярный режим.",
    habits: "Пищевые привычки",
    habitsPlaceholder:
      "Как обычно выглядит ваш день с едой? Завтрак, перекусы, время приёмов пищи.",
    restrictions: "Ограничения и предпочтения",
    restrictionsPlaceholder:
      "Аллергии, непереносимости, продукты, которые вы не едите (необязательно).",
    activity: "Уровень активности",
    activityOptions: [
      { value: "low", label: "Низкий — в основном сидячий образ жизни" },
      { value: "medium", label: "Средний — умеренная активность несколько раз в неделю" },
      { value: "high", label: "Высокий — регулярные тренировки или активная работа" },
    ],
    notes: "Дополнительно",
    notesPlaceholder:
      "Хронические состояния, самочувствие, что ещё мне важно знать о вас? (необязательно)",
    privacyNote: "Эти данные используются только для подготовки ваших рекомендаций.",
    submit: "Отправить анкету",
    sentTitle: "Спасибо за подробные ответы",
    sentBody:
      "Анкета получена — я внимательно изучу её перед нашей консультацией.",
    backHome: "На главную",
    disclaimer: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    kicker: "Intake",
    title: "Client questionnaire",
    lede:
      "Tell me a little about yourself and your habits — it takes 5–7 minutes. The more detail you share, the more personal the guidance will be.",
    secContacts: "Contacts",
    secGoal: "Goal",
    secNutrition: "Nutrition now",
    secLifestyle: "Lifestyle",
    secHealth: "Health context",
    name: "Name",
    email: "Email",
    goals: "Your goals",
    goalsPlaceholder:
      "What would you like to achieve? For example: more energy, a calmer relationship with food, a steady routine.",
    habits: "Eating habits",
    habitsPlaceholder:
      "What does a typical food day look like for you? Breakfast, snacks, meal timing.",
    restrictions: "Restrictions and preferences",
    restrictionsPlaceholder:
      "Allergies, intolerances, foods you avoid (optional).",
    activity: "Activity level",
    activityOptions: [
      { value: "low", label: "Low — mostly sedentary" },
      { value: "medium", label: "Medium — moderate activity a few times a week" },
      { value: "high", label: "High — regular training or an active job" },
    ],
    notes: "Anything else",
    notesPlaceholder:
      "Chronic conditions, how you feel, anything else important for me to know? (optional)",
    privacyNote: "This data is used only to prepare your recommendations.",
    submit: "Submit questionnaire",
    sentTitle: "Thank you for the detailed answers",
    sentBody:
      "Your questionnaire has been received — I will review it carefully before our consultation.",
    backHome: "Back home",
    disclaimer: "A nutritionist's work does not replace a doctor's consultation.",
  },
};

const fieldsetClass =
  "grid gap-3.5 rounded-[16px] border border-[var(--color-line)] bg-[var(--color-cream-raised)] p-6";
const legendClass =
  "px-2 font-[var(--font-display)] text-[19px] font-medium text-[var(--color-graphite)]";

export default async function IntakePage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const locale: Locale = await getLocale();
  const t = copy[locale];
  const params = await searchParams;
  const sent = params.sent === "1";

  return (
    <main className="min-h-screen bg-[var(--color-cream)] text-[var(--color-graphite)]">
      <SiteHeader />
      <section className="mx-auto max-w-2xl px-6 pb-24 pt-16">
        <div className="mb-4 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]">
          {t.kicker}
        </div>
        <h1 className="font-[var(--font-display)] text-[36px] font-medium leading-[1.08] tracking-[-0.01em]">
          {t.title}
        </h1>
        <p className="mt-4 max-w-xl text-[16px] leading-[1.55] text-[var(--color-ink-muted)]">
          {t.lede}
        </p>

        {sent ? (
          <div className="mt-10 rounded-[var(--radius-lg)] bg-[var(--color-sage-tint)] px-8 py-12 text-center">
            <h2 className="font-[var(--font-display)] text-[24px] font-medium">
              {t.sentTitle}
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.55] text-[var(--color-ink-muted)]">
              {t.sentBody}
            </p>
            <div className="mt-6 flex justify-center">
              <Button href="/" variant="outline">
                {t.backHome}
              </Button>
            </div>
          </div>
        ) : (
          <form action={submitIntake} className="mt-10 grid gap-8">
            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>{t.secContacts}</legend>
              <Field label={t.name} name="name" />
              <Field label={t.email} name="email" type="email" required />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>{t.secGoal}</legend>
              <Field
                as="textarea"
                label={t.goals}
                name="goals"
                rows={4}
                placeholder={t.goalsPlaceholder}
              />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>{t.secNutrition}</legend>
              <Field
                as="textarea"
                label={t.habits}
                name="habits"
                rows={4}
                placeholder={t.habitsPlaceholder}
              />
              <Field
                as="textarea"
                label={t.restrictions}
                name="restrictions"
                rows={3}
                placeholder={t.restrictionsPlaceholder}
              />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>{t.secLifestyle}</legend>
              <Field
                as="select"
                label={t.activity}
                name="activity"
                options={t.activityOptions}
              />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>{t.secHealth}</legend>
              <p className="text-[12px] leading-[1.5] text-[var(--color-ink-faint)]">
                {t.privacyNote}
              </p>
              <Field
                as="textarea"
                label={t.notes}
                name="notes"
                rows={3}
                placeholder={t.notesPlaceholder}
              />
            </fieldset>

            <Button type="submit" variant="sage" className="w-full py-4 text-[16px]">
              {t.submit}
            </Button>
          </form>
        )}

        <p className="mt-10 text-[12px] text-[var(--color-ink-faint)]">{t.disclaimer}</p>
      </section>
      <SiteFooter />
    </main>
  );
}
