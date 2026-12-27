import Link from "next/link";
import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";

type MaterialRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  is_premium: boolean;
};

const copy = {
  ru: {
    kicker: "Библиотека",
    title: "Материалы",
    lede:
      "Разборы, чек-листы и мягкие ориентиры для повседневного питания. Бесплатные материалы открыты всем, премиальные — для авторизованных пользователей.",
    cover: "Обложка материала",
    free: "Бесплатно",
    premium: "Премиум",
    open: "Читать",
    locked: "Войдите, чтобы открыть",
    login: "Войти",
    empty: "Материалы скоро появятся.",
    disclaimer: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    kicker: "Library",
    title: "Materials",
    lede:
      "Reviews, checklists and gentle guidelines for everyday nutrition. Free materials are open to everyone; premium ones require logging in.",
    cover: "Material cover",
    free: "Free",
    premium: "Premium",
    open: "Read",
    locked: "Log in to unlock",
    login: "Log in",
    empty: "Materials are coming soon.",
    disclaimer: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

function LockIcon() {
  return (
    <svg
      aria-hidden
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-[var(--color-ink-faint)]"
    >
      <rect x="4" y="10.5" width="16" height="10" rx="2" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </svg>
  );
}

const cardShell =
  "group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-cream-raised)] shadow-[var(--shadow-soft)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]";

function Cover({ label }: { label: string }) {
  return (
    <div className="flex aspect-[3/2] items-center justify-center bg-[var(--color-cream-sunk)] text-[12px] tracking-[0.02em] text-[var(--color-ink-faint)]">
      {label}
    </div>
  );
}

export default async function MaterialsPage() {
  const locale: Locale = await getLocale();
  const t = copy[locale];

  let materials: MaterialRow[] = [];
  if (isAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("materials")
        .select("id, slug, title, description, is_premium")
        .order("is_premium", { ascending: true })
        .order("created_at", { ascending: true });
      materials = (data as MaterialRow[] | null) ?? [];
    } catch {
      materials = [];
    }
  }

  let isLoggedIn = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isLoggedIn = user !== null;
    } catch {
      isLoggedIn = false;
    }
  }

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />
      <div className="mx-auto max-w-[1180px] px-6 pb-24 pt-16 md:pt-[72px]">
        <header className="max-w-[640px]">
          <div className="mb-3.5 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage-dark)]">
            {t.kicker}
          </div>
          <h1 className="font-[var(--font-display)] text-[40px] font-medium leading-[1.05] tracking-[-0.01em] text-[var(--color-graphite)] md:text-[44px]">
            {t.title}
          </h1>
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--color-ink-muted)]">
            {t.lede}
          </p>
        </header>

        {materials.length === 0 ? (
          <p className="mt-16 text-[var(--color-ink-faint)]">{t.empty}</p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((m: MaterialRow) => {
              const unlocked = !m.is_premium || isLoggedIn;
              const badge = (
                <Badge variant={m.is_premium ? "wine" : "neutral"}>
                  {m.is_premium ? t.premium : t.free}
                </Badge>
              );

              if (unlocked) {
                return (
                  <Link key={m.id} href={`/materials/${m.slug}`} className={cardShell}>
                    <Cover label={t.cover} />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">{badge}</div>
                      <h2 className="mt-3 font-[var(--font-display)] text-[19px] font-medium leading-snug text-[var(--color-graphite)]">
                        {m.title}
                      </h2>
                      {m.description ? (
                        <p className="mt-2 flex-1 text-[14px] leading-[1.5] text-[var(--color-ink-muted)]">
                          {m.description}
                        </p>
                      ) : (
                        <div className="flex-1" />
                      )}
                      <div className="mt-5 text-[14px] font-semibold text-[var(--color-sage-dark)] transition-colors group-hover:text-[var(--color-wine)]">
                        {t.open} →
                      </div>
                    </div>
                  </Link>
                );
              }

              return (
                <div key={m.id} className={cardShell}>
                  <Cover label={t.cover} />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3">
                      {badge}
                      <LockIcon />
                    </div>
                    <h2 className="mt-3 font-[var(--font-display)] text-[19px] font-medium leading-snug text-[var(--color-graphite)]">
                      {m.title}
                    </h2>
                    {m.description ? (
                      <p className="mt-2 flex-1 text-[14px] leading-[1.5] text-[var(--color-ink-muted)]">
                        {m.description}
                      </p>
                    ) : (
                      <div className="flex-1" />
                    )}
                    <div className="mt-5 flex items-center gap-3 text-[13px]">
                      <span className="text-[var(--color-ink-faint)]">{t.locked}</span>
                      <Link
                        href="/login"
                        className="font-semibold text-[var(--color-wine)] underline decoration-[var(--color-wine)]/40 underline-offset-4 hover:decoration-[var(--color-wine)]"
                      >
                        {t.login}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-16 border-t border-[var(--color-line)] pt-6 text-[13px] text-[var(--color-ink-faint)]">
          {t.disclaimer}
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}
