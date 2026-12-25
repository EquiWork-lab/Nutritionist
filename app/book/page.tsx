import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, Field, Button } from "@/components/ui";
import { submitBooking } from "./actions";

const copy = {
  ru: {
    kicker: "Запись",
    title: "Записаться на консультацию",
    lede:
      "Заполните форму — я свяжусь с вами, чтобы согласовать удобное время и формат встречи, и подтвержу запись в течение суток.",
    expectTitle: "Что происходит дальше",
    expect: [
      "Вы получаете подтверждение на email",
      "Присылаю анкету перед встречей",
      "Встреча по видеосвязи",
      "Письменные рекомендации после",
    ],
    bioName: "Анна Иванова",
    bioRole: "Сертифицированный нутрициолог · 6 лет практики",
    formTitle: "Выберите время",
    name: "Имя",
    email: "Email",
    preferred: "Желаемые дата и время",
    note: "Комментарий",
    notePlaceholder: "Расскажите коротко о вашем запросе (необязательно)",
    submit: "Подтвердить запись",
    sentTitle: "Готово!",
    sentBody:
      "Спасибо! Я получила вашу заявку и свяжусь с вами по указанному email, чтобы подтвердить время.",
    backHome: "На главную",
    disclaimer: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    kicker: "Booking",
    title: "Book a consultation",
    lede:
      "Fill out the form and I will get in touch to agree on a convenient time and format for our meeting, and confirm your booking within a day.",
    expectTitle: "What happens next",
    expect: [
      "You get an email confirmation",
      "I send an intake form before the session",
      "A session over video call",
      "Written recommendations after",
    ],
    bioName: "Anna Ivanova",
    bioRole: "Certified nutritionist · 6 years in practice",
    formTitle: "Pick a time",
    name: "Name",
    email: "Email",
    preferred: "Preferred date and time",
    note: "Comment",
    notePlaceholder: "Briefly describe your request (optional)",
    submit: "Confirm booking",
    sentTitle: "All set!",
    sentBody:
      "Thank you! I have received your request and will reach out to the email you provided to confirm a time.",
    backHome: "Back home",
    disclaimer: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

export default async function BookPage({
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
      <section className="mx-auto grid max-w-[1000px] gap-12 px-6 pb-24 pt-16 md:grid-cols-2 md:gap-12">
        {/* Left — what to expect + mini-bio */}
        <div>
          <div className="mb-4 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]">
            {t.kicker}
          </div>
          <h1 className="font-[var(--font-display)] text-[40px] font-medium leading-[1.05] tracking-[-0.01em]">
            {t.title}
          </h1>
          <p className="mt-4 max-w-md text-[17px] leading-[1.55] text-[var(--color-ink-muted)]">
            {t.lede}
          </p>

          <h2 className="mt-9 text-[16px] font-semibold">{t.expectTitle}</h2>
          <ul className="mt-4 grid gap-2.5">
            {t.expect.map((item: string) => (
              <li
                key={item}
                className="flex gap-2.5 text-[15px] leading-[1.5] text-[var(--color-ink-muted)]"
              >
                <span aria-hidden className="text-[var(--color-sage-dark)]">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Mini-bio chip */}
          <div className="mt-9 inline-flex items-center gap-3 rounded-[var(--radius-pill)] border border-[var(--color-line)] bg-[var(--color-cream-raised)] py-2 pl-2 pr-5 shadow-[var(--shadow-soft)]">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[var(--color-cream-sunk)] text-[11px] text-[var(--color-ink-faint)]">
              AI
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-tight">{t.bioName}</div>
              <div className="text-[12px] leading-tight text-[var(--color-ink-faint)]">
                {t.bioRole}
              </div>
            </div>
          </div>
        </div>

        {/* Right — form / confirmation */}
        <Card className="self-start p-9">
          {sent ? (
            <div className="py-6 text-center">
              <h2 className="font-[var(--font-display)] text-[26px] font-medium">
                {t.sentTitle}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.55] text-[var(--color-ink-muted)]">
                {t.sentBody}
              </p>
              <div className="mt-6 flex justify-center">
                <Button href="/" variant="outline">
                  {t.backHome}
                </Button>
              </div>
            </div>
          ) : (
            <form action={submitBooking} className="grid gap-3.5">
              <h2 className="mb-1.5 font-[var(--font-display)] text-[22px] font-medium">
                {t.formTitle}
              </h2>
              <Field label={t.name} name="name" required />
              <Field label={t.email} name="email" type="email" required />
              <Field label={t.preferred} name="preferred_at" type="datetime-local" />
              <Field
                as="textarea"
                label={t.note}
                name="note"
                rows={3}
                placeholder={t.notePlaceholder}
              />
              <div className="mt-1">
                <Button type="submit" variant="sage" className="w-full">
                  {t.submit}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </section>

      <p className="mx-auto max-w-[1000px] px-6 pb-16 text-[12px] text-[var(--color-ink-faint)]">
        {t.disclaimer}
      </p>
      <SiteFooter />
    </main>
  );
}
