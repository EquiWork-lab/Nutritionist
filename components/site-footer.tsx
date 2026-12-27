import Link from "next/link";
import { getLocale, type Locale } from "@/lib/i18n";

/**
 * Full-bleed graphite footer: brand + positioning, navigation, legal, contact,
 * with a hairline bottom row carrying the © year and the educational
 * disclaimer. Server component (reads locale from cookie).
 */

const BRAND = "Anna Ivanova Nutrition";

type FooterLink = { href: string; label: { ru: string; en: string } };

const NAV_LINKS: FooterLink[] = [
  { href: "/", label: { ru: "Главная", en: "Home" } },
  { href: "/services", label: { ru: "Услуги", en: "Services" } },
  { href: "/pricing", label: { ru: "Тарифы", en: "Pricing" } },
  { href: "/materials", label: { ru: "Материалы", en: "Materials" } },
];

const LEGAL_LINKS: FooterLink[] = [
  { href: "/legal/privacy", label: { ru: "Конфиденциальность", en: "Privacy" } },
  { href: "/legal/terms", label: { ru: "Условия", en: "Terms" } },
  { href: "/legal/disclaimer", label: { ru: "Дисклеймер", en: "Disclaimer" } },
];

const copy = {
  ru: {
    positioning: "Спокойный, доказательный подход к питанию — без диагнозов и запретов. Не заменяет консультацию врача.",
    navHeading: "Навигация",
    legalHeading: "Документы",
    contactHeading: "Контакты",
    email: "hello@nutritionist.example",
    disclaimer: "Информация на сайте носит образовательный характер и не является медицинской услугой.",
  },
  en: {
    positioning: "A calm, evidence-informed approach to nutrition — no diagnoses, no bans. It does not replace a doctor's consultation.",
    navHeading: "Navigation",
    legalHeading: "Legal",
    contactHeading: "Contact",
    email: "hello@nutritionist.example",
    disclaimer: "Site content is educational in nature and is not a medical service.",
  },
} as const;

export async function SiteFooter() {
  const locale: Locale = await getLocale();
  const t = copy[locale];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--color-graphite)] text-[var(--color-cream)]/80">
      <div className="mx-auto max-w-[1180px] px-6 py-20">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Brand + positioning */}
          <div>
            <div className="mb-3 font-[var(--font-display)] text-[22px] text-[var(--color-cream)]">
              {BRAND}
            </div>
            <p className="max-w-[32ch] text-[14px] leading-[1.6] text-[var(--color-cream)]/60">
              {t.positioning}
            </p>
          </div>

          {/* Nav */}
          <FooterColumn heading={t.navHeading} links={NAV_LINKS} locale={locale} />

          {/* Legal */}
          <FooterColumn heading={t.legalHeading} links={LEGAL_LINKS} locale={locale} />

          {/* Contact */}
          <div>
            <div className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--color-cream)]/50">
              {t.contactHeading}
            </div>
            <a
              href={`mailto:${t.email}`}
              className="text-[14px] text-[var(--color-cream)]/90 hover:text-[var(--color-cream)]"
            >
              {t.email}
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-2 border-t border-[var(--color-cream)]/15 pt-6 text-[12px] text-[var(--color-cream)]/50 sm:flex-row">
          <span className="max-w-[62ch]">{t.disclaimer}</span>
          <span>
            © {year} {BRAND}
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
  locale,
}: {
  heading: string;
  links: FooterLink[];
  locale: Locale;
}) {
  return (
    <div>
      <div className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--color-cream)]/50">
        {heading}
      </div>
      <div className="flex flex-col gap-2.5">
        {links.map((link: FooterLink) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-[14px] text-[var(--color-cream)]/90 hover:text-[var(--color-cream)]"
          >
            {link.label[locale]}
          </Link>
        ))}
      </div>
    </div>
  );
}
