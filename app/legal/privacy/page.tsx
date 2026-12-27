import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const CONTACT_EMAIL = "info@example.com";

type Block = { heading: string; body: string[] };

const copy = {
  ru: {
    title: "Политика конфиденциальности",
    updated: "Обновлено: 9 августа 2026 года",
    lede:
      "Мы уважаем ваше право на конфиденциальность и собираем только те данные, которые необходимы для оказания консультационных услуг по нутрициологии.",
    blocks: [
      {
        heading: "Какие данные мы собираем",
        body: [
          "Мы собираем данные, которые вы предоставляете самостоятельно: имя, адрес электронной почты, а также ответы на вопросы анкеты (о питании, привычках, целях и самочувствии).",
          "Часть технических данных (например, дата записи или статус оплаты) формируется автоматически в процессе использования сервиса.",
        ],
      },
      {
        heading: "Где хранятся данные",
        body: [
          "Данные хранятся в защищённой инфраструктуре Supabase. Доступ к ним ограничен и предоставляется только для оказания и сопровождения услуг.",
          "Мы не продаём и не передаём ваши данные третьим лицам в маркетинговых целях.",
        ],
      },
      {
        heading: "Как мы используем данные",
        body: [
          "Данные используются для подготовки и проведения консультаций, формирования индивидуальных рекомендаций по питанию и связи с вами по вопросам записи и оплаты.",
        ],
      },
      {
        heading: "Ваши права",
        body: [
          "Вы можете запросить копию своих данных, их исправление или удаление. Для этого напишите нам на указанный ниже адрес.",
        ],
      },
      {
        heading: "Контакты",
        body: [
          `По любым вопросам, связанным с обработкой данных, напишите нам: ${CONTACT_EMAIL}.`,
        ],
      },
    ] as Block[],
    note: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    title: "Privacy Policy",
    updated: "Updated: 9 August 2026",
    lede:
      "We respect your privacy and collect only the data needed to provide nutrition-consulting services.",
    blocks: [
      {
        heading: "What data we collect",
        body: [
          "We collect the data you provide yourself: your name, email address, and your answers to the intake questionnaire (about nutrition, habits, goals, and wellbeing).",
          "Some technical data (for example, a booking date or payment status) is generated automatically while you use the service.",
        ],
      },
      {
        heading: "Where data is stored",
        body: [
          "Data is stored in the secure Supabase infrastructure. Access is limited and granted only to deliver and support the services.",
          "We do not sell or share your data with third parties for marketing purposes.",
        ],
      },
      {
        heading: "How we use data",
        body: [
          "Data is used to prepare and run consultations, create individual nutrition recommendations, and contact you about bookings and payments.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "You may request a copy of your data, its correction, or its deletion. To do so, write to the address below.",
        ],
      },
      {
        heading: "Contact",
        body: [
          `For any questions related to data processing, write to us: ${CONTACT_EMAIL}.`,
        ],
      },
    ] as Block[],
    note: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

export default async function PrivacyPage() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />
      <article className="prose mx-auto max-w-3xl px-6 pb-24 pt-16 md:pt-[72px]">
        <h1 className="font-[var(--font-display)] text-[32px] font-medium leading-[1.1] tracking-[-0.01em] text-[var(--color-graphite)] md:text-[36px]">
          {t.title}
        </h1>
        <p className="mt-3 text-[13px] text-[var(--color-ink-faint)]">{t.updated}</p>
        <p className="mt-6 text-[18px] leading-[1.6] text-[var(--color-ink-muted)]">{t.lede}</p>

        <div className="mt-10 flex flex-col">
          {t.blocks.map((block: Block, i: number) => (
            <section
              key={block.heading}
              className={i > 0 ? "mt-8 border-t border-[var(--color-line)] pt-8" : ""}
            >
              <h2 className="font-[var(--font-display)] text-[22px] font-medium text-[var(--color-graphite)]">
                {block.heading}
              </h2>
              {block.body.map((paragraph: string, j: number) => (
                <p key={j} className="mt-3 text-[17px] leading-relaxed text-[var(--color-ink-muted)]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <p className="mt-12 rounded-[var(--radius-md)] bg-[var(--color-sage-tint)] px-5 py-4 text-[14px] text-[var(--color-sage-dark)]">
          {t.note}
        </p>
      </article>
      <SiteFooter />
    </main>
  );
}
