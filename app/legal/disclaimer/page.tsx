import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type Block = { heading: string; body: string[] };

const copy = {
  ru: {
    title: "Дисклеймер",
    updated: "Обновлено: 9 августа 2026 года",
    lede:
      "Пожалуйста, ознакомьтесь с важной информацией о характере услуг перед началом работы.",
    blocks: [
      {
        heading: "Не медицинская услуга",
        body: [
          "Работа нутрициолога не заменяет консультацию врача и не является медицинской услугой. Мы не проводим диагностику, не назначаем лечение и не корректируем медикаментозную терапию.",
          "Информация и рекомендации носят образовательный и консультационный характер.",
        ],
      },
      {
        heading: "Когда нужно обратиться к врачу",
        body: [
          "При наличии хронических заболеваний, острых состояний, беременности, приёма лекарств или других особенностей здоровья необходимо предварительно проконсультироваться с профильным специалистом.",
          "Рекомендации по питанию не следует использовать для самолечения.",
        ],
      },
      {
        heading: "Правовой статус (справочно)",
        body: [
          "Услуги могут оказываться в рамках налога на профессиональный доход (НПД) или деятельности индивидуального предпринимателя (ИП) в Республике Беларусь.",
          "Данная информация приводится исключительно в справочных целях и не является юридической или налоговой консультацией.",
        ],
      },
    ] as Block[],
    note: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    title: "Disclaimer",
    updated: "Updated: 9 August 2026",
    lede:
      "Please read this important information about the nature of the services before starting.",
    blocks: [
      {
        heading: "Not a medical service",
        body: [
          "A nutritionist's work does not replace a doctor's consultation and is not a medical service. We do not diagnose, prescribe treatment, or adjust medication.",
          "The information and recommendations are educational and advisory in nature.",
        ],
      },
      {
        heading: "When to see a doctor",
        body: [
          "If you have chronic conditions, acute states, are pregnant, take medication, or have other health considerations, you must consult a relevant specialist first.",
          "Nutrition recommendations should not be used for self-treatment.",
        ],
      },
      {
        heading: "Legal status (for reference)",
        body: [
          "Services may be provided under the professional income tax (NPD) regime or as an individual entrepreneur (IP) in the Republic of Belarus.",
          "This information is provided for reference only and is not legal or tax advice.",
        ],
      },
    ] as Block[],
    note: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

export default async function DisclaimerPage() {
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
