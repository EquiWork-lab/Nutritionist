import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type MaterialDetail = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  body: string | null;
  is_premium: boolean;
};

const copy = {
  ru: {
    back: "Ко всем материалам",
    free: "Бесплатно",
    premium: "Премиум",
    notFoundTitle: "Материал не найден",
    notFoundBody: "Возможно, ссылка устарела или материал был перемещён.",
    disclaimer: "Работа нутрициолога не заменяет консультацию врача.",
  },
  en: {
    back: "Back to all materials",
    free: "Free",
    premium: "Premium",
    notFoundTitle: "Material not found",
    notFoundBody: "The link may be outdated or the material has been moved.",
    disclaimer: "A nutritionist's work does not replace a doctor's consultation.",
  },
} as const;

const backLink =
  "inline-flex items-center gap-1.5 text-[14px] text-[var(--color-sage-dark)] transition-colors hover:text-[var(--color-wine)]";

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale: Locale = await getLocale();
  const t = copy[locale];

  let material: MaterialDetail | null = null;
  if (isAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("materials")
        .select("id, slug, title, description, body, is_premium")
        .eq("slug", slug)
        .maybeSingle();
      material = (data as MaterialDetail | null) ?? null;
    } catch {
      material = null;
    }
  }

  if (material === null) {
    return (
      <main className="min-h-screen bg-[var(--color-cream)]">
        <SiteHeader />
        <div className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-[var(--font-display)] text-[32px] font-medium text-[var(--color-graphite)] md:text-[36px]">
            {t.notFoundTitle}
          </h1>
          <p className="mt-3 text-[var(--color-ink-muted)]">{t.notFoundBody}</p>
          <Link href="/materials" className={`mt-8 ${backLink}`}>
            ← {t.back}
          </Link>
        </div>
        <SiteFooter />
      </main>
    );
  }

  if (material.is_premium) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user === null) {
      redirect("/login");
    }
  }

  return (
    <main className="min-h-screen bg-[var(--color-cream)]">
      <SiteHeader />
      <article className="mx-auto max-w-2xl px-6 pb-24 pt-14">
        <Link href="/materials" className={backLink}>
          ← {t.back}
        </Link>

        <div className="mt-6">
          <Badge variant={material.is_premium ? "wine" : "neutral"}>
            {material.is_premium ? t.premium : t.free}
          </Badge>
        </div>

        <h1 className="mt-4 font-[var(--font-display)] text-[32px] font-medium leading-[1.1] tracking-[-0.01em] text-[var(--color-graphite)] md:text-[36px]">
          {material.title}
        </h1>
        {material.description ? (
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--color-ink-muted)]">
            {material.description}
          </p>
        ) : null}

        {material.body ? (
          <div className="mt-8 whitespace-pre-line text-[17px] leading-[1.7] text-[var(--color-graphite)]">
            {material.body}
          </div>
        ) : null}

        <p className="mt-12 border-t border-[var(--color-line)] pt-6 text-[13px] text-[var(--color-ink-faint)]">
          {t.disclaimer}
        </p>
      </article>
      <SiteFooter />
    </main>
  );
}
