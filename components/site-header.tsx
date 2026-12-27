"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { LangSwitch } from "@/components/lang-switch";
import type { Locale } from "@/lib/i18n";

/**
 * Sticky marketing header. Transparent over the hero, then fades to a blurred
 * cream bar with a hairline once the page is scrolled past ~24px. Client
 * component: it owns scroll state and reads the `locale` cookie on the client
 * so it can render fine inside any server page (imported with no props).
 */

const BRAND = "Anna Ivanova Nutrition";

type NavItem = { href: string; label: { ru: string; en: string } };

const NAV: NavItem[] = [
  { href: "/", label: { ru: "Главная", en: "Home" } },
  { href: "/about", label: { ru: "Обо мне", en: "About" } },
  { href: "/services", label: { ru: "Услуги", en: "Services" } },
  { href: "/pricing", label: { ru: "Тарифы", en: "Pricing" } },
  { href: "/materials", label: { ru: "Материалы", en: "Materials" } },
];

const copy = {
  ru: { account: "Кабинет", book: "Запись", openMenu: "Открыть меню", closeMenu: "Закрыть меню" },
  en: { account: "Account", book: "Book", openMenu: "Open menu", closeMenu: "Close menu" },
} as const;

function readLocaleCookie(): Locale {
  if (typeof document === "undefined") return "ru";
  const match = document.cookie.match(/(?:^|;\s*)locale=(en|ru)/);
  return match?.[1] === "en" ? "en" : "ru";
}

export function SiteHeader() {
  const [locale, setLocaleState] = useState<Locale>("ru");
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    // The cookie is only readable after mount; reading it during render would break hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocaleState(readLocaleCookie());
    const onScroll = (): void => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const t = copy[locale];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[var(--color-line)] bg-[var(--color-cream)]/85 backdrop-blur"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-6 py-[14px]">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="font-[var(--font-display)] text-[22px] leading-none text-[var(--color-graphite)]"
        >
          {BRAND}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-[22px] lg:flex">
          {NAV.map((item: NavItem) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[14px] font-medium text-[var(--color-graphite)] transition-colors hover:text-[var(--color-sage-dark)]"
            >
              {item.label[locale]}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LangSwitch locale={locale} onChange={setLocaleState} />
          </div>
          <div className="hidden lg:block">
            <Button href="/login" variant="outline" size="sm">
              {t.account}
            </Button>
          </div>
          <div className="hidden sm:block">
            <Button href="/book" variant="accent" size="sm">
              {t.book}
            </Button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v: boolean) => !v)}
            aria-label={menuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-line-strong)] text-[var(--color-graphite)] lg:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile sheet */}
      {menuOpen ? (
        <div className="fixed inset-0 top-0 z-50 flex flex-col bg-[var(--color-cream)] lg:hidden">
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-6 py-[14px]">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="font-[var(--font-display)] text-[22px] leading-none text-[var(--color-graphite)]"
            >
              {BRAND}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t.closeMenu}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-line-strong)] text-[var(--color-graphite)]"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-1 px-6 py-6">
            {NAV.map((item: NavItem) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[var(--color-line)] py-4 font-[var(--font-display)] text-[26px] text-[var(--color-graphite)]"
              >
                {item.label[locale]}
              </Link>
            ))}

            <div className="mt-8 flex flex-col gap-3">
              <LangSwitch locale={locale} onChange={setLocaleState} />
              <Button href="/login" variant="outline" size="md" className="w-full">
                {t.account}
              </Button>
              <Button href="/book" variant="accent" size="md" className="w-full">
                {t.book}
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
