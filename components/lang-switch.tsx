"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import type { Locale } from "@/lib/i18n";

/**
 * Small RU | EN toggle. Persists the choice via the setLocale server action,
 * then refreshes the current route so server components re-render.
 */
export function LangSwitch({
  locale,
  onChange,
}: {
  locale: Locale;
  onChange?: (next: Locale) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Locale): void {
    if (next === locale) return;
    onChange?.(next);
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  const options: Locale[] = ["ru", "en"];

  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-line-strong)] text-xs font-semibold"
      aria-busy={pending}
    >
      {options.map((opt: Locale) => (
        <button
          key={opt}
          type="button"
          onClick={() => choose(opt)}
          disabled={pending}
          aria-pressed={locale === opt}
          className={`px-3 py-1.5 uppercase transition-colors disabled:opacity-60 ${
            locale === opt
              ? "bg-[var(--color-sage-dark)] text-[var(--color-cream-raised)]"
              : "text-[var(--color-ink-faint)] hover:text-[var(--color-graphite)]"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
