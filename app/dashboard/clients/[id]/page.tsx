import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/config";
import { getLocale, type Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { updateClient } from "./actions";

export const dynamic = "force-dynamic";

type ClientRow = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  plan: string | null;
  status: string;
  notes: string | null;
  created_at: string | null;
};
type SubRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  status: string;
  amount_minor: number | null;
  currency: string | null;
  created_at: string | null;
};
type BookingRow = {
  id: string;
  preferred_at: string | null;
  note: string | null;
  status: string | null;
  created_at: string | null;
};
type IntakeRow = {
  id: string;
  goals: string | null;
  habits: string | null;
  restrictions: string | null;
  activity: string | null;
  notes: string | null;
  created_at: string | null;
};

const copy = {
  ru: {
    back: "← К списку клиентов",
    notConfigured: "Supabase не настроен — данные клиента недоступны.",
    info: "Информация",
    name: "Имя",
    email: "Email",
    phone: "Телефон",
    plan: "План",
    status: "Статус",
    created: "Создан",
    manage: "Статус и заметки",
    notes: "Заметки",
    notesPlaceholder: "Внутренние заметки о клиенте…",
    save: "Сохранить",
    subs: "Подписки и заказы",
    order: "Order",
    product: "Продукт",
    amount: "Сумма",
    date: "Дата",
    noSubs: "Нет подписок.",
    bookings: "Заявки на запись",
    preferred: "Желаемое время",
    note: "Комментарий",
    noBookings: "Нет заявок.",
    intakes: "Анкеты",
    goals: "Цели",
    habits: "Привычки",
    restrictions: "Ограничения",
    activity: "Активность",
    noIntakes: "Нет анкет.",
    disclaimer: "Работа нутрициолога не заменяет консультацию врача.",
    dash: "—",
  },
  en: {
    back: "← Back to clients",
    notConfigured: "Supabase is not configured — client data is unavailable.",
    info: "Information",
    name: "Name",
    email: "Email",
    phone: "Phone",
    plan: "Plan",
    status: "Status",
    created: "Created",
    manage: "Status & notes",
    notes: "Notes",
    notesPlaceholder: "Internal notes about the client…",
    save: "Save",
    subs: "Subscriptions & orders",
    order: "Order",
    product: "Product",
    amount: "Amount",
    date: "Date",
    noSubs: "No subscriptions.",
    bookings: "Booking requests",
    preferred: "Preferred time",
    note: "Note",
    noBookings: "No booking requests.",
    intakes: "Intake forms",
    goals: "Goals",
    habits: "Habits",
    restrictions: "Restrictions",
    activity: "Activity",
    noIntakes: "No intake forms.",
    disclaimer: "A nutritionist's work does not replace a doctor's consultation.",
    dash: "—",
  },
} as const;

function money(minor: number | null, cur: string | null): string {
  if (minor == null) return "—";
  return `${(minor / 100).toFixed(2)} ${cur ?? "BYN"}`;
}

function fmtDate(value: string | null, locale: Locale): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(locale === "ru" ? "ru-RU" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function ClientDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Protect the route when auth is configured.
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");
  }

  const locale: Locale = await getLocale();
  const t = copy[locale];
  const { id } = await params;

  if (!isAdminConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-[var(--color-sage-dark)]">{t.back}</Link>
        <p className="mt-6 rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-4 text-sm text-[var(--color-graphite)]/70">
          {t.notConfigured}
        </p>
      </main>
    );
  }

  const admin = createAdminClient();

  const { data: clientData } = await admin
    .from("clients")
    .select("id,name,email,phone,plan,status,notes,created_at")
    .eq("id", id)
    .maybeSingle();

  if (!clientData) notFound();
  const client = clientData as ClientRow;
  const email = client.email;

  // Subscriptions: by client_id. Bookings & intake forms: matched by email.
  const [subsRes, bookingsRes, intakesRes] = await Promise.all([
    admin
      .from("subscriptions")
      .select("id,order_id,product_id,status,amount_minor,currency,created_at")
      .eq("client_id", client.id)
      .order("created_at", { ascending: false }),
    email
      ? admin
          .from("bookings")
          .select("id,preferred_at,note,status,created_at")
          .eq("email", email)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: null }),
    email
      ? admin
          .from("intake_forms")
          .select("id,goals,habits,restrictions,activity,notes,created_at")
          .eq("email", email)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: null }),
  ]);

  const subs: SubRow[] = (subsRes.data as SubRow[] | null) ?? [];
  const bookings: BookingRow[] = (bookingsRes.data as BookingRow[] | null) ?? [];
  const intakes: IntakeRow[] = (intakesRes.data as IntakeRow[] | null) ?? [];

  const updateWithId = updateClient.bind(null, client.id);

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/dashboard" className="text-sm text-[var(--color-sage-dark)]">{t.back}</Link>
      <h1 className="mt-2 text-3xl font-semibold">{client.name ?? client.email ?? t.dash}</h1>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* Info */}
        <section className="rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-5">
          <h2 className="text-lg font-semibold">{t.info}</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label={t.name} value={client.name ?? t.dash} />
            <Row label={t.email} value={client.email ?? t.dash} />
            <Row label={t.phone} value={client.phone ?? t.dash} />
            <Row label={t.plan} value={client.plan ?? t.dash} />
            <Row label={t.status} value={client.status} />
            <Row label={t.created} value={fmtDate(client.created_at, locale)} />
          </dl>
        </section>

        {/* Status + notes editor */}
        <section className="rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-5">
          <h2 className="text-lg font-semibold">{t.manage}</h2>
          <form action={updateWithId} className="mt-3 space-y-3">
            <label className="block text-sm">
              <span className="text-[var(--color-graphite)]/60">{t.status}</span>
              <select
                name="status"
                defaultValue={client.status}
                className="mt-1 w-full rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm"
              >
                <option value="lead">lead</option>
                <option value="active">active</option>
                <option value="paused">paused</option>
                <option value="churned">churned</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-[var(--color-graphite)]/60">{t.notes}</span>
              <textarea
                name="notes"
                rows={5}
                defaultValue={client.notes ?? ""}
                placeholder={t.notesPlaceholder}
                className="mt-1 w-full rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm"
              />
            </label>
            <button className="rounded-full bg-[var(--color-graphite)] px-5 py-2 text-sm font-medium text-[var(--color-cream)]">
              {t.save}
            </button>
          </form>
        </section>
      </div>

      {/* Subscriptions */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.subs}</h2>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-graphite)]/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-cream)] text-[var(--color-graphite)]/60">
              <tr>
                <th className="px-4 py-3 font-medium">{t.order}</th>
                <th className="px-4 py-3 font-medium">{t.product}</th>
                <th className="px-4 py-3 font-medium">{t.amount}</th>
                <th className="px-4 py-3 font-medium">{t.status}</th>
                <th className="px-4 py-3 font-medium">{t.date}</th>
              </tr>
            </thead>
            <tbody>
              {subs.length === 0 ? (
                <tr><td className="px-4 py-4 text-[var(--color-graphite)]/60" colSpan={5}>{t.noSubs}</td></tr>
              ) : (
                subs.map((s) => (
                  <tr key={s.id} className="border-t border-[var(--color-graphite)]/10">
                    <td className="px-4 py-3 font-mono text-xs">{s.order_id}</td>
                    <td className="px-4 py-3">{s.product_id ?? t.dash}</td>
                    <td className="px-4 py-3">{money(s.amount_minor, s.currency)}</td>
                    <td className="px-4 py-3">{s.status}</td>
                    <td className="px-4 py-3 text-[var(--color-graphite)]/70">{fmtDate(s.created_at, locale)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bookings */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.bookings}</h2>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-graphite)]/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-cream)] text-[var(--color-graphite)]/60">
              <tr>
                <th className="px-4 py-3 font-medium">{t.preferred}</th>
                <th className="px-4 py-3 font-medium">{t.note}</th>
                <th className="px-4 py-3 font-medium">{t.status}</th>
                <th className="px-4 py-3 font-medium">{t.date}</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td className="px-4 py-4 text-[var(--color-graphite)]/60" colSpan={4}>{t.noBookings}</td></tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="border-t border-[var(--color-graphite)]/10">
                    <td className="px-4 py-3">{fmtDate(b.preferred_at, locale)}</td>
                    <td className="px-4 py-3 text-[var(--color-graphite)]/70">{b.note ?? t.dash}</td>
                    <td className="px-4 py-3">{b.status ?? t.dash}</td>
                    <td className="px-4 py-3 text-[var(--color-graphite)]/70">{fmtDate(b.created_at, locale)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Intake forms */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.intakes}</h2>
        <div className="mt-3 space-y-3">
          {intakes.length === 0 ? (
            <p className="rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-4 text-sm text-[var(--color-graphite)]/60">
              {t.noIntakes}
            </p>
          ) : (
            intakes.map((f) => (
              <div key={f.id} className="rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-4 text-sm">
                <p className="text-xs text-[var(--color-graphite)]/50">{fmtDate(f.created_at, locale)}</p>
                <dl className="mt-2 space-y-1.5">
                  <Row label={t.goals} value={f.goals ?? t.dash} />
                  <Row label={t.habits} value={f.habits ?? t.dash} />
                  <Row label={t.restrictions} value={f.restrictions ?? t.dash} />
                  <Row label={t.activity} value={f.activity ?? t.dash} />
                  <Row label={t.notes} value={f.notes ?? t.dash} />
                </dl>
              </div>
            ))
          )}
        </div>
      </section>

      <p className="mt-10 text-xs text-[var(--color-graphite)]/50">{t.disclaimer}</p>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-32 shrink-0 text-[var(--color-graphite)]/50">{label}</dt>
      <dd className="text-[var(--color-graphite)]">{value}</dd>
    </div>
  );
}
