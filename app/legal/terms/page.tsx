import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type Block = { heading: string; body: string[] };

const copy = {
  ru: {
    title: "Условия использования",
    updated: "Обновлено: 9 августа 2026 года",
    lede:
      "Настоящие условия описывают характер услуг, которые оказываются на этом сайте, и границы ответственности.",
    blocks: [
      {
        heading: "Описание услуг",
        body: [
          "Мы оказываем консультационные услуги в области нутрициологии: разбор рациона, формирование рекомендаций по питанию, подбор привычек и сопровождение в достижении целей, связанных с образом жизни.",
          "Услуги предоставляются онлайн в формате разовых консультаций, сопровождения или доступа к обучающим материалам.",
        ],
      },
      {
        heading: "Что не входит в услуги",
        body: [
          "Услуги носят исключительно консультационно-информационный характер и не являются медицинской услугой.",
          "Мы не ставим диагнозы, не назначаем лечение и не выписываем лекарства. Рекомендации по питанию не заменяют консультацию врача.",
        ],
      },
      {
        heading: "Отсутствие гарантий результата",
        body: [
          "Мы не гарантируем снижение веса, конкретные показатели или иной измеримый результат. Итог зависит от множества индивидуальных факторов и вашего участия.",
        ],
      },
      {
        heading: "Ответственность клиента",
        body: [
          "При наличии заболеваний, беременности, приёма лекарств или иных особенностей здоровья необходимо предварительно проконсультироваться с профильным врачом.",
          "Вы предоставляете достоверную информацию о себе и принимаете решения о применении рекомендаций самостоятельно.",
        ],
      },
      {
        heading: "Оплата",
        body: [
          "Оплата производится через платёжного провайдера. Условия конкретного формата (стоимость, периодичность) указываются на странице с форматами работы.",
        ],
      },
    ] as Block[],
    note: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    title: "Terms of Service",
    updated: "Updated: 9 August 2026",
    lede:
      "These terms describe the nature of the services offered on this site and the limits of responsibility.",
    blocks: [
      {
        heading: "Description of services",
        body: [
          "We provide nutrition-consulting services: diet review, nutrition recommendations, habit design, and support in reaching lifestyle-related goals.",
          "Services are delivered online as one-off consultations, ongoing guidance, or access to educational materials.",
        ],
      },
      {
        heading: "What is not included",
        body: [
          "The services are strictly informational and advisory and are not a medical service.",
          "We do not diagnose, prescribe treatment, or prescribe medication. Nutrition recommendations do not replace a doctor's consultation.",
        ],
      },
      {
        heading: "No guaranteed outcome",
        body: [
          "We do not guarantee weight loss, specific metrics, or any other measurable result. The outcome depends on many individual factors and your own participation.",
        ],
      },
      {
        heading: "Client responsibility",
        body: [
          "If you have any medical conditions, are pregnant, take medication, or have other health considerations, you must consult a relevant physician first.",
          "You provide accurate information about yourself and make your own decisions about applying the recommendations.",
        ],
      },
      {
        heading: "Payment",
        body: [
          "Payment is processed through a payment provider. The terms of each format (price, recurrence) are shown on the pricing page.",
        ],
      },
    ] as Block[],
    note: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

export default async function TermsPage() {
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
