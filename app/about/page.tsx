import type { Metadata } from "next";
import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui";

// -----------------------------------------------------------------------------
// About / О специалисте — static server-rendered profile: portrait + narrative,
// then a credentials list beside a matted (sample) diploma showcase, closing on
// an accent CTA to book. No medical claims; the narrative states plainly that a
// nutritionist educates and does not diagnose, keeping "не заменяет консультацию
// врача" verbatim in the Russian copy.
// -----------------------------------------------------------------------------

type Credential = { org: string; qual: string; year: string };
type CredentialGroup = { group: string; items: Credential[] };

type Copy = {
  kicker: string;
  name: string;
  role: string;
  p1: string;
  p2: string;
  portraitLabel: string;
  eduKicker: string;
  eduTitle: string;
  groups: CredentialGroup[];
  diplomaCaption: string;
  diplomaNote: string;
  ctaKicker: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
};

const copy: Record<Locale, Copy> = {
  ru: {
    kicker: "О специалисте",
    name: "Анна Иванова",
    role: "Консультант по питанию · нутрициолог",
    p1: "Я помогаю выстроить спокойные, устойчивые отношения с едой — без жёстких диет, подсчёта каждой калории и чувства вины. В основе работы — доказательный подход и уважение к вашему ритму жизни.",
    p2: "Важно сразу обозначить рамки: нутрициолог обучает и сопровождает, но не ставит диагнозы и не назначает лечение. Моя работа не заменяет консультацию врача — при необходимости я порекомендую обратиться к профильному специалисту.",
    portraitLabel: "Портрет · тёплый естественный свет",
    eduKicker: "Квалификация",
    eduTitle: "Образование и квалификация",
    groups: [
      {
        group: "Образование",
        items: [
          { org: "Белорусский государственный университет", qual: "Биология, специализация — физиология человека", year: "2014" },
          { org: "Институт функциональной медицины", qual: "Клиническая нутрициология", year: "2017" },
        ],
      },
      {
        group: "Повышение квалификации",
        items: [
          { org: "Школа диетологии и нутрициологии", qual: "Спортивное питание и восстановление", year: "2019" },
          { org: "Международная ассоциация нутрициологов", qual: "Пищевое поведение и работа с РПП", year: "2021" },
        ],
      },
      {
        group: "Сертификаты",
        items: [
          { org: "Precision Nutrition", qual: "Level 1 Certification", year: "2020" },
          { org: "Ассоциация нутрициологов", qual: "Членство и аккредитация", year: "2022" },
        ],
      },
    ],
    diplomaCaption: "Диплом · учреждение, год",
    diplomaNote: "Образец. Оригиналы документов предоставляются по запросу.",
    ctaKicker: "Первый шаг",
    ctaTitle: "Начнём с разговора",
    ctaText: "Запишитесь на первичную консультацию — обсудим вашу задачу и подберём формат работы.",
    ctaButton: "Записаться",
  },
  en: {
    kicker: "About",
    name: "Anna Ivanova",
    role: "Nutrition consultant · nutritionist",
    p1: "I help you build a calm, steady relationship with food — without harsh diets, counting every calorie, or guilt. The work is evidence-informed and shaped around the rhythm of your life.",
    p2: "One boundary up front: a nutritionist educates and supports, but does not diagnose or prescribe treatment. This work does not replace a doctor's consultation — when needed, I'll suggest seeing the right medical specialist.",
    portraitLabel: "Portrait · warm natural light",
    eduKicker: "Qualifications",
    eduTitle: "Education and qualifications",
    groups: [
      {
        group: "Education",
        items: [
          { org: "Belarusian State University", qual: "Biology, human physiology track", year: "2014" },
          { org: "Institute of Functional Medicine", qual: "Clinical nutrition", year: "2017" },
        ],
      },
      {
        group: "Continuing education",
        items: [
          { org: "School of Dietetics and Nutrition", qual: "Sports nutrition and recovery", year: "2019" },
          { org: "International Association of Nutritionists", qual: "Eating behaviour and disordered eating", year: "2021" },
        ],
      },
      {
        group: "Certificates",
        items: [
          { org: "Precision Nutrition", qual: "Level 1 Certification", year: "2020" },
          { org: "Association of Nutritionists", qual: "Membership and accreditation", year: "2022" },
        ],
      },
    ],
    diplomaCaption: "Diploma · institution, year",
    diplomaNote: "Sample document. Originals available on request.",
    ctaKicker: "First step",
    ctaTitle: "Let's start with a conversation",
    ctaText: "Book a first consultation — we'll talk through your goal and choose the right format to work together.",
    ctaButton: "Book a session",
  },
};

const kickerClass =
  "text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = copy[locale];
  return { title: `${t.name} — ${t.role}` };
}

export default async function AboutPage() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />

      {/* Intro — portrait + narrative */}
      <section className="mx-auto max-w-[1180px] px-6 pt-[72px] pb-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
          <div className="min-w-0">
            <div className="flex aspect-[4/5] items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-cream-sunk)]">
              <span className="px-6 text-center text-[13px] text-[var(--color-ink-faint)]">
                {t.portraitLabel}
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <div className={kickerClass}>{t.kicker}</div>
            <h1 className="mt-4 font-[var(--font-display)] text-[44px] font-medium leading-[1.05] tracking-[-0.02em] text-[var(--color-graphite)]">
              {t.name}
            </h1>
            <div className="mt-3 text-[16px] font-medium text-[var(--color-sage-dark)]">
              {t.role}
            </div>
            <div className="prose mt-6 space-y-4">
              <p className="text-[18px] leading-[1.6] text-[var(--color-ink-muted)]">{t.p1}</p>
              <p className="text-[16px] leading-[1.65] text-[var(--color-ink-muted)]">{t.p2}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Credentials + diploma showcase */}
      <section className="mx-auto max-w-[1180px] px-6 pt-6 pb-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Credentials list */}
          <div className="lg:col-span-7">
            <div className={kickerClass}>{t.eduKicker}</div>
            <h2 className="mt-3 font-[var(--font-display)] text-[28px] font-medium text-[var(--color-graphite)]">
              {t.eduTitle}
            </h2>

            <div className="mt-8 space-y-10">
              {t.groups.map((grp: CredentialGroup) => (
                <div key={grp.group}>
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-faint)]">
                    {grp.group}
                  </h3>
                  <ul className="mt-3">
                    {grp.items.map((item: Credential, i: number) => (
                      <li
                        key={`${grp.group}-${i}`}
                        className="border-t border-[var(--color-line)] py-4 first:border-t-0 first:pt-0"
                      >
                        <div className="text-[13px] text-[var(--color-ink-muted)]">{item.org}</div>
                        <div className="mt-1 text-[16px] text-[var(--color-graphite)]">{item.qual}</div>
                        <div className="tabular mt-1 text-[13px] text-[var(--color-ink-faint)]">
                          {item.year}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Diploma showcase */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="rotate-0 rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-cream-raised)] p-3 shadow-[var(--shadow-soft)] transition-transform duration-300 lg:-rotate-1 lg:hover:rotate-0">
                <img
                  src="/diploma-sample.svg"
                  alt={t.diplomaCaption}
                  className="block w-full rounded-[8px]"
                />
              </div>
              <div className="mt-4 text-[13px] text-[var(--color-ink-muted)]">{t.diplomaCaption}</div>
              <div className="mt-1 text-[12px] text-[var(--color-ink-faint)]">{t.diplomaNote}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-[1180px] px-6 pb-24">
        <div className="flex flex-col items-start gap-6 rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-cream-raised)] p-10 shadow-[var(--shadow-soft)] md:flex-row md:items-center md:justify-between">
          <div className="max-w-[52ch]">
            <div className={kickerClass}>{t.ctaKicker}</div>
            <h2 className="mt-3 font-[var(--font-display)] text-[28px] font-medium text-[var(--color-graphite)]">
              {t.ctaTitle}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-muted)]">{t.ctaText}</p>
          </div>
          <Button href="/book" variant="accent">
            {t.ctaButton}
          </Button>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
